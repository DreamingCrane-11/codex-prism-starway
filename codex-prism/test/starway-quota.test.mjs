import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {readLimitEvent,remaining,createQuotaReader} from '../src/daemon/starway-quota.mjs';
const now=Date.now();
function fixture(a,b,id='codex'){
  return JSON.stringify({timestamp:new Date(now).toISOString(),ordinal:1,type:'event_msg',payload:{type:'token_count',rate_limits:{limit_id:id,primary:{used_percent:a,resets_at:now/1000+60},secondary:{used_percent:b,resets_at:now/1000+90000}}}})
}
test('Use the more restrictive active window, expire and reset cleanly',()=>{
  const value=readLimitEvent(fixture(89,40));
  assert.equal(remaining(value,now),11);
  assert.equal(remaining(value,now+61000),60);
  assert.equal(remaining(value,now+7*3600000),null);
  assert.equal(remaining(readLimitEvent(fixture(100,0)),now),0);
  assert.equal(remaining(readLimitEvent(fixture(0,0)),now),100);
  assert.equal(remaining(readLimitEvent(fixture(18,97)),now),3);
});
test('Ignore unrelated events, malformed windows and other products',()=>{
  for(const s of [fixture('50',-5),fixture(100,100,'review'),fixture(90,90).replace('token_count','message'),fixture(80,80).slice(0,-2),''])assert.equal(remaining(readLimitEvent(s),now),null);
});
test('Bounded sampler skips chat records and incomplete writes, honors opt-out',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'starway-meter-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const d=new Date(now),sub=path.join(root,String(d.getFullYear()),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0'));
 fs.mkdirSync(sub,{recursive:true});
 const file=path.join(sub,'rollout-test-01.jsonl');
 fs.writeFileSync(file,'x'.repeat(610000)+'\n'+fixture(25,55)+'\n'+JSON.stringify({type:'message',value:fixture(33,98)})+'\n'+fixture(10,10).slice(0,-4));
 const q=createQuotaReader(root);assert.equal(q(true,now),45);assert.equal(q(false,now),null);
 assert.equal(q(true,now+15000),45);assert.equal(q(true,now+7*3600000),null);
});
