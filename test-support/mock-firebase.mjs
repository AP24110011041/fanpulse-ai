// Test-only transport for the Firebase Auth REST contract. No real email is sent.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
const original=globalThis.fetch;
globalThis.fetch=async (input,options)=>{
 const url=new URL(input);
 if(url.origin!=='https://identitytoolkit.googleapis.com')return original(input,options);
 const stateFile=process.env.TEST_IDP_STATE,outbox=process.env.TEST_MAIL_OUTBOX;
 if(!stateFile||!outbox)throw Error('Missing fixture paths.');
 const state=JSON.parse(readFileSync(stateFile,'utf8'));
 const {users,codes}=state,p=JSON.parse(options.body);
 const op=url.pathname.split(':').at(-1);
 const byEmail=users[p.email],byToken=Object.values(users).find(u=>u.token===p.idToken);
 const fail=(message)=>Response.json({error:{message}},{status:400});
 const save=()=>writeFileSync(stateFile,JSON.stringify(state),{mode:0o600});
 const summary=u=>({localId:u.localId,email:u.email,emailVerified:u.emailVerified,displayName:u.displayName});
 if(op==='signUp'){
  if(byEmail)return fail('EMAIL_EXISTS');
  const u={localId:randomUUID(),token:randomUUID(),email:p.email,password:p.password,emailVerified:false};
  users[u.email]=u;save();return Response.json({...summary(u),idToken:u.token});
 }
 if(op==='signInWithPassword'){
  if(!byEmail||byEmail.password!==p.password)return fail('INVALID_LOGIN_CREDENTIALS');
  return Response.json({...summary(byEmail),idToken:byEmail.token});
 }
 if(op==='lookup')return byToken?Response.json({users:[summary(byToken)]}):fail('INVALID_ID_TOKEN');
 if(op==='update'){
  if(p.oobCode){
   const c=codes[p.oobCode];if(c?.type!=='VERIFY_EMAIL')return fail('INVALID_OOB_CODE');
   const u=users[c.email];u.emailVerified=true;delete codes[p.oobCode];save();return Response.json(summary(u));
  }
  if(!byToken)return fail('INVALID_ID_TOKEN');
  byToken.displayName=p.displayName;save();return Response.json(summary(byToken));
 }
 if(op==='sendOobCode'){
  const u=p.requestType==='VERIFY_EMAIL'?byToken:byEmail;
  if(u){
   const code=randomUUID();
   codes[code]={email:u.email,type:p.requestType};save();
   appendFileSync(outbox,JSON.stringify({email:u.email,type:p.requestType,code})+'\n',{mode:0o600});
  }
  return Response.json({email:u?.email||p.email});
 }
 if(op==='resetPassword'){
  const c=codes[p.oobCode];if(c?.type!=='PASSWORD_RESET')return fail('INVALID_OOB_CODE');
  const u=users[c.email];u.password=p.newPassword;u.token=randomUUID();delete codes[p.oobCode];save();return Response.json({email:u.email});
 }
 throw Error('Unexpected Firebase operation.');
};
