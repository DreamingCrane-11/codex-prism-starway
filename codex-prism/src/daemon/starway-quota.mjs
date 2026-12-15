// Starway 4.1 | GPL-3.0-only | Local, bounded rate-limit summaries, 2026-12-15.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const TTL=6*3600_000, MAX_BYTES=512*1024;
const isFile=/^rollout-[a-z0-9-]+\.jsonl$/i;
export function remaining(snapshot,now=Date.now()){
  if(!snapshot || snapshot.at>now+60000 || now-snapshot.at>TTL)return null;
  const active=snapshot.windows.filter(w=>w.reset>now);
  return active.length?Math.round(Math.min(...active.map(w=>100-w.used))):null;
}
export function readLimitEvent(line){
  // Reject chat, tool, and reasoning records before parsing. Never serialize the input.
  if(line.length>16384 || !line.startsWith('{"timestamp"') ||
    !/^.{0,104}"type":"event_msg","payload":\{"type":"token_count",/.test(line))return null;
  try{
    const {timestamp,payload}=JSON.parse(line),limits=payload.rate_limits;
    const at=Date.parse(timestamp);
    if(!Number.isFinite(at)||!limits||(limits.limit_id && limits.limit_id!=='codex'))return null;
    const windows=[];
    for(const w of [limits.primary,limits.secondary]){
      if(!Number.isFinite(w?.used_percent)||w.used_percent<0||w.used_percent>100||!Number.isFinite(w.resets_at))continue;
      windows.push({reset:w.resets_at*1000,used:w.used_percent})
    }
    return windows.length?{at,windows}:null
  }catch{return null}
}
function inspect(file){
  const fd=fs.openSync(file,'r');
  try{
    const size=fs.fstatSync(fd).size,n=Math.min(size,MAX_BYTES);
    const buf=Buffer.alloc(n);
    const bytes=fs.readSync(fd,buf,0,n,size-n);
    let end=bytes;
    while(end>0){
      const from=buf.lastIndexOf(10,end-1)+1;
      if(end-from<16384 && buf[from]===123){
        const h=buf.toString('utf8',from,Math.min(end,from+175));
        if(h.includes('"type":"token_count"')){
          const record=readLimitEvent(buf.toString('utf8',from,end));
          if(record)return record;
        }
      }
      end=from-1;
    }
  }finally{fs.closeSync(fd)}
  return null
}
function calendar(t){
  const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0'));
}
export function createQuotaReader(base=path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'sessions')){
  let next=0,best=null,cache=new Map();
  return function read(enabled,now=Date.now()){
    if(!enabled){next=0;best=null;cache.clear();return null}
    if(now>=next){
      next=now+10000;
      const candidates=[];
      for(const rel of new Set([calendar(now).join('/'),calendar(now-TTL).join('/')])){
        const directory=path.join(base,rel);
        try{
          if(fs.lstatSync(directory).isSymbolicLink())continue;
          for(const ent of fs.readdirSync(directory,{withFileTypes:true})){
            if(!ent.isFile()||!isFile.test(ent.name))continue;
            const file=path.join(directory,ent.name),s=fs.lstatSync(file);
            if(s.isFile()&&s.mtimeMs>=now-TTL)candidates.push({file,mtime:s.mtimeMs,size:s.size});
          }
        }catch{}
      }
      const current=new Map();
      for(const {file,mtime,size} of candidates.sort((a,b)=>b.mtime-a.mtime).slice(0,3)){
        try{
          const prev=cache.get(file);
          const rec=prev?.mtime===mtime&&prev.size===size?prev.rec:inspect(file);
          current.set(file,{mtime,size,rec});
          if(rec&&rec.at<=now+60000&&(!best||rec.at>best.at))best=rec;
        }catch{}
      }
      cache=current;
      if(!current.size)best=null;
    }
    return remaining(best,now)
  }
}
