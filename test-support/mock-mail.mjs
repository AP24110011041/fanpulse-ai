// Test-only transport; never loaded by npm start or the hosted Worker.
import { appendFileSync } from 'node:fs';
const original=globalThis.fetch;
globalThis.fetch=async (url,options)=>{
 if(url==='https://api.resend.com/emails'){
  if(!process.env.TEST_MAIL_OUTBOX)throw Error('Missing mock outbox.');
  const mail=JSON.parse(options.body);
  appendFileSync(process.env.TEST_MAIL_OUTBOX,JSON.stringify(mail)+'\n',{mode:0o600});
  return Response.json({id:'mock-delivery'});
 }
 return original(url,options);
};
