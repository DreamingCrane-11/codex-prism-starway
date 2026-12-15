import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compileRuntimeBundle} from '../codex-prism/src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../codex-prism/src/config/schema.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const html=fs.readFileSync(new URL('../codex-prism/test/renderer.browser.mjs',import.meta.url),'utf8').split('const html = '+String.fromCharCode(96))[1].split(String.fromCharCode(96)+';')[0];
const cfg=normalizeConfig({themeMode:'dark',liquidGlass:true,mascot:{enabled:false},intensity:70,wallpaper:{enabled:true,scene:'starway',position:'right',dim:18,blur:0,convOverlay:9,bubbleAlpha:54}});
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}}),errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errs.push('network request')});
 await p.setContent(html);await p.evaluate(src=>{
  window.__codexPrismHostCall=()=>{};
  document.querySelector('[data-app-action-timeline-scroll]').insertAdjacentHTML('afterbegin','<section data-turn-transcript style="max-width:700px;margin:40px auto;font:16px/1.7 system-ui"><div data-conversation-role="user"><div data-user-message-bubble style="width:fit-content;margin:0 0 28px auto;padding:10px 18px">太阳帆是怎么转动的？</div></div><div data-live-response-surface><div data-conversation-role="assistant"><div id="a" data-markdown-text-style="assistant-message"><p>三组太阳帆各自沿倾斜轨道公转，最外侧的一组逆向运行。</p><p>帆面翻转时，亮度随角度变化。经过球壳背面时，遮挡会让远处的帆逐渐消失。</p><pre style="padding:12px;background:#0e1328a1;border-radius:9px"><code>const periods = [21, 27, -33]</code></pre><p>剩余额度降低时，公转和翻转一起放慢。</p></div></div></div><div id="empty" data-markdown-text-style="assistant-message"></div><div data-conversation-role="user"><div id="wrong" data-markdown-text-style="assistant-message"> </div></div></section>');
  Function('location',src)({protocol:'app:',host:'-',pathname:'/index.html',search:''})
 },compileRuntimeBundle(cfg).script);
 await p.waitForSelector('.starway-orbit');await p.waitForTimeout(600);
 const props=sel=>p.locator(sel).evaluate(e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.backgroundImage,s.borderRadius,s.backdropFilter]});
 const user=await props('[data-user-message-bubble]'),bot=await props('#a');
 console.log('matched material',bot[0],bot[2],bot[3]);assert.notEqual(bot[0],'rgba(0, 0, 0, 0)');assert.deepEqual(bot,user);
 for(const id of ['#wrong','#empty'])assert.equal((await props(id))[0],'rgba(0, 0, 0, 0)');
 const feed=n=>p.evaluate(n=>window.__codexPrismQuota(n),n);
 const lum=()=>p.locator('.starway-orbit').evaluate(e=>Number(getComputedStyle(e).opacity));
 await feed(0);await p.waitForTimeout(480);assert(await lum()>.36);assert(await lum()<1);
 // Wait for a rendered frame at the target, including on busy Windows hosts.
 const settled=target=>p.waitForFunction(t=>{
   const canvas=document.querySelector('.starway-orbit');
   if(!canvas)return false;
   const opacity=Number(getComputedStyle(canvas).opacity);
   return t===1?opacity===1:Math.abs(opacity-t)<.01;
 },target,{timeout:4000});
 await settled(.36);assert.deepEqual(await props('#a'),bot);
 await feed(25);await settled(.68);
 await feed(null);await settled(1);
 await p.evaluate(c=>window.__codexPrismApplyHostState(c,false),{...cfg,wallpaper:{...cfg.wallpaper,bubbleAlpha:78}});
 assert.deepEqual(await props('#a'),await props('[data-user-message-bubble]'));assert.notEqual((await props('#a'))[0],bot[0]);
 await p.locator('#a code').evaluate(e=>{e.textContent='x'.repeat(1100)});
 const long=await p.locator('#a').evaluate(e=>[e.scrollWidth<=e.clientWidth+1,e.querySelector('pre').scrollWidth>e.querySelector('pre').clientWidth]);assert.deepEqual(long,[true,true]);
 await p.evaluate(()=>window.__codexPrismDispose());assert.equal(await p.evaluate(()=>typeof window.__codexPrismQuota),'undefined');
 await p.goto(new URL('../preview.html',import.meta.url).href);
 await p.waitForSelector('.starway-orbit');
 const speed=()=>p.evaluate(()=>sky.speed());
 for(const [pct,s] of [[0,.3],[25,.65],[100,1]]){
  await p.evaluate(q=>sky.setQuota(q),pct);await p.waitForTimeout(1680);assert(Math.abs((await speed())-s)<.001);
 }
 await p.evaluate(()=>{sky.setQuota(0);patch({quotaEffects:false})});await p.waitForTimeout(1700);assert.equal(await speed(),1);
 assert.deepEqual(errs,[]);console.log('Live material, independence, contrast setting, overflow, fade, speed and reset passed');
}finally{await browser.close()}
