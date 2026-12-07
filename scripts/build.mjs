import { mkdirSync, readFileSync, writeFileSync, cpSync, existsSync } from 'node:fs';
mkdirSync('dist/server', {recursive:true});
const assets=Object.fromEntries(['index.html','app.js','style.css','icon.svg'].map(n=>[n,readFileSync('public/'+n,'utf8')]));
const worker=readFileSync('worker.mjs','utf8').replace("import assets from './assets.mjs';","const assets="+JSON.stringify(assets)+";");
writeFileSync('dist/server/index.js',worker);
writeFileSync('assets.mjs','export default '+JSON.stringify(assets)+';\n');
cpSync('drizzle','dist/drizzle',{recursive:true});
if(existsSync('.openai/hosting.json')) cpSync('.openai','dist/.openai',{recursive:true});
