import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { Readable } from 'node:stream';
import { resolve } from 'node:path';
import app from '../worker.mjs';
const path=process.env.DB_PATH||'data/fanpulse.sqlite';
if(path!==':memory:')mkdirSync(resolve(path,'..'),{recursive:true});
const db=new DatabaseSync(path);
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS bootstrap (id INTEGER PRIMARY KEY); CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
if(db.prepare('SELECT id FROM bootstrap WHERE id=1').get()){
 db.prepare('INSERT OR IGNORE INTO migrations VALUES (?)').run('0000_fanpulse.sql');
}
const migrations=new URL('../drizzle/',import.meta.url);
for(const file of readdirSync(migrations).filter(x=>x.endsWith('.sql')).sort()){
 if(db.prepare('SELECT 1 FROM migrations WHERE name=?').get(file))continue;
 db.exec('BEGIN IMMEDIATE');
 try{
  if(!db.prepare('SELECT 1 FROM migrations WHERE name=?').get(file)){
   db.exec(readFileSync(new URL(file,migrations),'utf8'));db.prepare('INSERT INTO migrations VALUES (?)').run(file);
  }
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}
const DB={ prepare(sql){const s=db.prepare(sql);let vals=[];return{bind(...v){vals=v;return this}, async first(){return s.get(...vals)||null},async all(){return {results:s.all(...vals)}},async run(){return {meta:{changes:Number(s.run(...vals).changes)}}}}}};
const port=Number(process.env.PORT||3000);
createServer(async (req,res)=>{
 try{
 const origin=process.env.APP_ORIGIN||'http://localhost:'+port;
 const headers=new Headers(req.headers);headers.delete('cf-connecting-ip');headers.set('x-fanpulse-peer',req.socket.remoteAddress||'local');
 const request=new Request(new URL(req.url,origin),{method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Readable.toWeb(req),duplex:'half'})});
 const r=await app.fetch(request,{...process.env,DB});
 res.writeHead(r.status,Object.fromEntries(r.headers));
 if(r.body)Readable.fromWeb(r.body).pipe(res);else res.end();
 }catch(e){console.error(e);res.writeHead(500);res.end('Server error');}
}).listen(port,process.env.HOST||'127.0.0.1',()=>console.log('FanPulse listening on '+port));
