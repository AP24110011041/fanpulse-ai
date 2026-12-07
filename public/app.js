const root=document.querySelector('#app'),notice=document.querySelector('#notice');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,act,id='',cls='')=>`<button type="button" class="${cls}" data-act="${act}" data-id="${esc(id)}">${esc(label)}</button>`;
const input=(label,name,options='')=>`<label>${label}<input name="${name}" required ${options}></label>`;
const area=(label,name,options='')=>`<label>${label}<textarea name="${name}" required ${options}></textarea></label>`;
const form=(id,label,fields,submit)=>`<section class="panel slide"><h2>${label}</h2><form class="stack" data-form="${id}">${fields}<div><button class="primary">${submit}</button></div></form></section>`;
const empty=s=>`<p class="empty">${s}</p>`;
const actionId=()=>state.item?.id;
const actionPage=location.pathname==='/auth/action';
const emailAction=actionPage?Object.fromEntries(new URLSearchParams(location.search)):null;
if(actionPage)history.replaceState(null,'','/auth/action');
let slug=location.pathname.match(/^\/c\/([a-z0-9-]+)\/?$/)?.[1]||'';
let state={me:null,hub:null,view:'hub',back:'hub',item:null,authMode:'signup',afterAuth:'hub',filter:'all',mail:null,authEmail:''};
let flashTimer;
function flash(s,err=false){notice.textContent=s;notice.className=err?'err':'';clearTimeout(flashTimer);flashTimer=setTimeout(()=>{notice.textContent=''},6000);}
async function api(path,data){
 const r=await fetch('/api/'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 let rs;try{rs=await r.json()}catch{throw new Error('The server did not respond. Please try again.')}
 if(!r.ok)throw new Error(rs.error||'Something went wrong.');return rs;
}
async function refresh(){state.me=await api('me');if(slug)state.hub=await api('hub/'+slug);}
function header(){return `<header class="bar"><a class="brand" href="/"><img src="/icon.svg" alt="">FanPulse AI</a><div class="cluster">${state.me.user?`<span class="meta">${esc(state.me.user.name)}</span>${button('Sign out','logout','','ghost')}`:button('Sign in','auth','signin','ghost')}</div></header>`}
function home(){
 if(state.view==='create')return form('create','Create your hub',input('Creator or community name','title','maxlength="80"')+input('Public link slug','slug','pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="40" placeholder="your-creator-name"')+area('Tell fans why to join','bio','maxlength="360"'),'Create hub');
 return `<section class="hero"><span class="eyebrow">The fan-to-action workspace</span><h1>Good ideas deserve <span>more than a DM.</span></h1><p class="muted">Give your fans one link to find their people, pitch ideas, and help bring the best ones to life.</p><div class="cluster">${button('Create a creator hub','create','','primary')}</div></section>${state.me.hubs.length?`<section class="section"><h2>Your hubs</h2><div class="grid">${state.me.hubs.map(h=>`<article class="card"><h3><a href="/c/${esc(h.slug)}">${esc(h.title)}</a></h3><p class="meta">/c/${esc(h.slug)}</p></article>`).join('')}</div></section>`:`<div class="grid">${[['01 / Gather','Give fans one link','A home for communities, pitches, and active projects.'],['02 / Review','Find what’s worth acting on','Keep private offers separate and use evidence-backed AI triage when configured.'],['03 / Mobilize','Publish a clear next step','Turn an approved pitch into a real action fans can join.']].map(x=>`<article class="card"><span class="eyebrow">${x[0]}</span><h3>${x[1]}</h3><p class="muted">${x[2]}</p></article>`).join('')}</div>`}`;
}
function auth(){
 const signup=state.authMode==='signup',recover=state.authMode==='recover';
 if(state.mail){
  const reset=state.mail==='recovery';
  return `<section class="panel"><h2>Check your email</h2><p class="muted">${reset?'If there’s a matching account, you’ll get a password reset link.':'Open the verification link from FanPulse, then return and sign in with your password. If you already verified your email, just sign in.'}</p>${button('Return to sign in','auth','signin','primary')}</section>`;
 }
 const emailOptions='type="email" autocomplete="email" maxlength="150" value="'+esc(state.authEmail)+'"';
 return form('auth',signup?'Create your account':recover?'Reset your password':'Welcome back',
 (signup?input('Display name','name','autocomplete="name" maxlength="60"'):'')+input('Email','email',emailOptions)+
 (recover?'':input('Password','password',signup?'type="password" minlength="12" maxlength="160" autocomplete="new-password"':'type="password" maxlength="160" autocomplete="current-password"'))+
 ((signup||recover)?'<p class="muted">Firebase sends the email link for FanPulse. Other members can’t see your email.</p>':''),
 signup?'Send verification link':recover?'Send reset link':'Sign in')+
 '<div class="cluster slide">'+button(signup||recover?'Back to sign in':'New here? Create an account','auth',signup||recover?'signin':'signup','ghost')+
 (!recover&&!signup?button('Forgot password?','auth','recover','ghost'):'')+'</div>';
}
function emailActionView(){
 if(!emailAction?.oobCode||!['verifyEmail','resetPassword'].includes(emailAction.mode))
  return '<div class="wrap"><section class="panel"><h1>Link unavailable</h1><p>Request a new verification or password reset link from FanPulse.</p><a href="/">Go to FanPulse</a></section></div>';
 const reset=emailAction.mode==='resetPassword';
 return '<div class="wrap">'+form('emailaction',reset?'Choose a new password':'Confirm your FanPulse email',
 reset?input('New password','password','type="password" minlength="12" maxlength="160" autocomplete="new-password"'):'<p>Continue only if you asked to create a FanPulse account.</p>',
 reset?'Reset password':'Verify email')+'</div>';
}
function hub(){
 const {hub:h,groups,actions}=state.hub;
 const nav=`<div class="tabs" aria-label="Hub actions">${button('Hub home','hub')}${button('Send a private pitch','private')}${h.isOwner?button('Creator inbox','inbox','','primary')+button('New community','newgroup'):''}</div>`;
 let v;
 if(state.view==='newgroup')v=form('newgroup','New community',input('Name','name','maxlength="70"')+area('What is this group about?','description','maxlength="300"'),'Create community');
 else if(state.view==='private')v=form('private','Private pitch',`<p class="muted">Only you and the creator can read this. Avoid adding sensitive or unnecessary contact details.</p>`+input('Title','title','maxlength="100"')+area('Tell the creator what you’re proposing','body','maxlength="2500"'),'Send privately');
 else if(state.view==='group'){
  const {group:g,pitches}=state.item;
  v=`<h2>${esc(g.name)}</h2><p class="muted">${esc(g.description)}</p><div class="grid">${pitches.map(p=>`<article class="card"><h3>${esc(p.title)}</h3><p class="meta">${esc(p.author_name)} · ${p.votes} votes · ${p.live?'Live action':'Submitted'}</p>${button('Open discussion','pitch',p.id)}</article>`).join('')||empty('No ideas here yet. Share the first one.')}</div>`+form('idea','Pitch an idea',`<p class="muted">Members can read and discuss your pitch. Creators may use AI to summarize it, so don’t include private information.</p>`+input('Title','title','maxlength="100"')+area('What should the community do?','body','maxlength="2500"'),'Post to community');
 }else if(state.view==='pitch'){
  const {pitch:p,comments}=state.item;
  v=`<article class="panel"><h2>${esc(p.title)}</h2><p class="meta">${esc(p.author_name)} · ${p.kind==='private'?'Private pitch':p.votes+' votes'}</p><p class="preserve">${esc(p.body)}</p>${p.kind==='idea'?button(p.voted?'Remove vote':'Vote for this','vote',p.id):''}</article>`;
  if(p.kind==='idea')v+=`<section class="section stack"><h2>Discussion</h2>${comments.map(c=>`<article class="card"><strong>${esc(c.author_name)}</strong><p class="preserve">${esc(c.body)}</p></article>`).join('')||empty('Start the conversation.')}</section>`+form('comment','Add a comment',area('Comment','body','maxlength="1000"'),'Post comment')+form('report','Report a concern privately',input('Why should the creator review this?','reason','minlength="4" maxlength="300"'),'Send report');
 }else if(state.view==='inbox'){
  const ps=state.item.filter(p=>state.filter==='all'||(state.filter==='opportunities'?p.review?.opportunity:!p.review));
  v=`<h2>Creator inbox</h2><p class="muted">Private by default. Only you decide what goes live. ${state.me.ai?'AI review is connected.':'AI provider not configured. Manual review is available.'}</p><div class="tabs">${[['all','All'],['unreviewed','Needs review'],['opportunities','Opportunities']].map(([id,l])=>button(l,'filter',id,state.filter===id?'primary':'')).join('')}</div><div class="stack">${ps.map(p=>`<article class="card"><span class="chip">${p.kind==='private'?'Private pitch':p.hidden?'Hidden':p.action_id?'Live action':'Community idea'}</span><h3>${esc(p.title)}</h3><p class="meta">${esc(p.author_name)}${p.group_name?' · '+esc(p.group_name):''}${p.reports?' · '+p.reports+' report'+(p.reports===1?'':'s'):''}</p>${(state.reportDetails||[]).filter(r=>r.pitch===p.id).map(r=>`<p class="meta">Private report: ${esc(r.reason)}</p>`).join('')}<p class="preserve">${esc(p.body)}</p>${p.review?`<div class="review"><strong>${p.review.mode==='ai'?'AI':'Manual'} review · ${esc(p.review.category)}</strong><p>${esc(p.review.summary)}</p><p class="meta">${esc(p.review.evidence)}</p><p>${esc(p.review.next_step)}</p></div>`:'<p class="meta">Needs review</p>'}<div class="cluster">${state.me.ai&&p.kind==='idea'?button('Run AI review','triage',p.id):''}${button('Review manually','manual',p.id)}${p.kind==='idea'&&!p.action_id&&!p.hidden?button('Publish action','publish',p.id,'primary'):''}${p.kind==='idea'?button(p.hidden?'Restore visibility':'Hide from community',p.hidden?'restore':'hide',p.id,'ghost'):''}</div></article>`).join('')||empty('No pitches in this view yet.')}</div>`;
 }else if(state.view==='publish')v=form('publish','Publish the action',`<p class="muted">This appears on your public hub. Don’t include information from private pitches.</p>`+input('Public title','title','maxlength="100" value="'+esc(state.item.title)+'"')+area('One clear next step for volunteers','next_step','maxlength="600"'),'Publish now');
 else if(state.view==='manual')v=form('manual','Review the pitch',`<p class="muted">${esc(state.item.title)}</p>`+input('Category','category','maxlength="35"')+area('Summary','summary','maxlength="300"')+input('Suggested next step','next_step','maxlength="240"')+'<label class="check"><input type="checkbox" name="opportunity"> Flag as an opportunity</label>','Save review');
 else v=`<section class="hero"><span class="eyebrow">Creator hub</span><h1>${esc(h.title)}</h1><p class="muted preserve">${esc(h.bio)}</p>${button('Copy hub link','copy','','primary')}</section>
 <section class="section"><h2>Find your people</h2><div class="grid">${groups.map(g=>`<article class="card"><h3>${esc(g.name)}</h3><p class="muted">${esc(g.description)}</p>${button(g.joined||h.isOwner?'Open community':'Join community',g.joined||h.isOwner?'group':'join',g.id)}</article>`).join('')||empty('No communities yet.')}</div></section>
 <section class="section"><h2>Actions you can join</h2><div class="grid">${actions.map(a=>`<article class="card"><span class="chip">Live action</span><h3>${esc(a.title)}</h3><p class="preserve">${esc(a.next_step)}</p><p class="meta">${a.volunteers} volunteer${a.volunteers===1?'':'s'}</p>${button(a.joined?'Leave action':'Volunteer',a.joined?'unvolunteer':'volunteer',a.id,'primary')}</article>`).join('')||empty('No action cards have been published yet.')}</div></section>`;
 return nav+v;
}
function paint(){root.innerHTML=`<div class="wrap">${header()}${state.view==='auth'?auth():slug?hub():home()}</div>`;root.setAttribute('aria-busy','false');}
const needs=(view)=>{if(state.me.user)return false;state.afterAuth=view;state.view='auth';state.authMode='signup';paint();return true;};
async function inbox(){const r=await api('hub/'+slug+'/inbox');state.item=r.pitches;state.reportDetails=r.reportDetails;state.view='inbox';}
async function group(id){state.item=await api('group/'+id);state.view='group';}
async function pitch(id){state.item=await api('pitch/'+id);state.view='pitch';}
async function click(a,id){
 if(a==='auth'){if(state.view!=='auth')state.afterAuth=state.view;state.authMode=id;state.mail=null;state.view='auth';}
 if(a==='logout'){await api('logout',{});state.view='hub';await refresh();}
 if(a==='create'&&!needs('create'))state.view='create';
 if(a==='hub'){await refresh();state.view='hub';}
 if(a==='private'&&!needs('private'))state.view='private';
 if(a==='newgroup')state.view='newgroup';
 if(a==='inbox')await inbox();
 if(a==='copy'){await navigator.clipboard.writeText(location.origin+'/c/'+slug);flash('Public hub link copied.');}
 if(a==='group'&&!needs('group:'+id))await group(id);
 if(a==='join'&&!needs('join:'+id)){await api('group/'+id+'/join',{});await refresh();await group(id);}
 if(a==='pitch')await pitch(id);
 if(a==='vote'){await api('pitch/'+id+'/vote',{remove:!!state.item.pitch.voted});await pitch(id);}
 if((a==='volunteer'||a==='unvolunteer')&&!needs(a+':'+id)){await api('action/'+id+'/volunteer',{remove:a==='unvolunteer'});await refresh();}
 if(a==='filter')state.filter=id;
 if(a==='triage'){await api('pitch/'+id+'/triage',{});await inbox();flash('AI review added.');}
 if(a==='hide'||a==='restore'){await api('pitch/'+id+'/moderate',{hidden:a==='hide'});await inbox();flash(a==='hide'?'Pitch and any linked action are hidden.':'Pitch visibility restored.');}
 if(a==='manual'||a==='publish'){state.item=state.item.find(p=>p.id===id);state.view=a;}
 paint();
}
async function finishAuth(){
 state.mail=null;state.authEmail='';await refresh();
 const [v,id]=state.afterAuth.split(':');state.view='hub';
 if(id){await click(v,id);return;}
 state.view=['create','private'].includes(v)?v:'hub';paint();
}
root.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;b.disabled=true;try{await click(b.dataset.act,b.dataset.id)}catch(err){flash(err.message,true)}finally{b.disabled=false}});
root.addEventListener('submit',async e=>{
 const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();const submit=f.querySelector('button');submit.disabled=true;
 const a=Object.fromEntries(new FormData(f));try{
 switch(f.dataset.form){
 case 'auth':{
 state.authEmail=a.email;const r=await api('auth',{...a,mode:state.authMode});
 if(r.mail){state.mail=r.mail;paint();return;}
 await finishAuth();return;}
 case 'emailaction':await api('auth/action',{mode:emailAction.mode,code:emailAction.oobCode,password:a.password});
 emailAction.oobCode='';root.innerHTML='<div class="wrap"><section class="panel"><h1>All set</h1><p>You can now sign in with your password.</p><a href="/?signin=1">Go to sign in</a></section></div>';return;
 case 'create':{const r=await api('hubs',a);location.assign('/c/'+r.slug);return;}
 case 'newgroup':await api('hub/'+slug+'/groups',a);await refresh();state.view='hub';flash('Community created.');break;
 case 'private':await api('hub/'+slug+'/pitches',{...a,kind:'private'});state.view='hub';flash('Private pitch sent to the creator.');break;
 case 'idea':{const r=await api('hub/'+slug+'/pitches',{...a,kind:'idea',group:state.item.group.id});await pitch(r.id);flash('Idea posted.');break;}
 case 'comment':{const id=state.item.pitch.id;await api('pitch/'+id+'/comment',a);await pitch(id);break;}
 case 'report':{const id=state.item.pitch.id;await api('pitch/'+id+'/report',a);await pitch(id);flash('Report sent privately to the creator.');break;}
 case 'publish':await api('pitch/'+actionId()+'/publish',a);await inbox();flash('Action published to your hub.');break;
 case 'manual':await api('pitch/'+actionId()+'/triage',{...a,manual:true,opportunity:a.opportunity==='on'});await inbox();flash('Review saved.');break;
 }paint();
 }catch(err){flash(err.message,true)}finally{submit.disabled=false;}
});
if(actionPage){root.innerHTML=emailActionView();root.setAttribute('aria-busy','false');}else try{await refresh();if(location.search==='?signin=1'&&!state.me.user){state.view='auth';state.authMode='signin';}paint()}catch(err){root.setAttribute('aria-busy','false');root.innerHTML=`<div class="wrap"><h1>FanPulse AI</h1><p>${esc(err.message)}</p><a href="/">Go to the home page</a></div>`;}
