// Starway 4 | integration test for an isolated renderer and a temporary Prism library.
// No app session or real profile is accessed. Run in the root of the Starway folder.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {compileRuntimeBundle} from './codex-prism/src/runtime/bundle-compiler.mjs';
import {selectWallpaperFile,transferWallpaper} from './codex-prism/src/daemon/wallpaper-media.mjs';
import {saveWallpaperBuffer,readConfig,writeConfig,updateConfigPatch} from './codex-prism/src/config/store.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const dir=fileURLToPath(new URL('./',import.meta.url));
const home=fs.mkdtempSync(path.join(os.tmpdir(),'starway-test-'));
const gallery=path.join(dir,'主题与壁纸'), files=['星环天梯.png','星环天梯-循环.mp4'];
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.setDefaultTimeout(4800);
 const issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('unexpected network request')});
 const fixture=fs.readFileSync(path.join(dir,'codex-prism/test/renderer.browser.mjs'),'utf8').split('const html = `')[1].split('`;')[0];
 await page.setContent(fixture);
 await page.locator('[data-composer-surface-variant]').evaluate(e=>e.insertAdjacentHTML('beforeend','<button id="effort" data-composer-navigation-target="reasoning" aria-expanded="false" aria-controls="native" data-selected-reasoning-effort="low"><span data-model-selection-label="gpt-6.3-astra">6.3 Astra</span><span aria-hidden="true" data-reasoning-effort="ultra">Ultra</span></button>'));
 await page.evaluate(()=>{
   const trigger=document.querySelector('#effort'),label=trigger.querySelector('[data-model-selection-label]');
   let view='simple';
   trigger.onclick=()=>{
     const panel=document.createElement('div');panel.id='native';panel.setAttribute('role','menu');
     panel.style.cssText='position:fixed;top:120px;left:100px;background:white;z-index:4000;color:black';
     document.body.append(panel);trigger.setAttribute('aria-expanded','true');
     function draw(){
       panel.dataset.modelPickerView=view;
       panel.innerHTML='<button data-model-picker-view-toggle data-interactive="true">切换</button>'+(view==='simple'?'<button data-reasoning-slider>强度滑杆</button><button id="pickUltra">Ultra</button>':'<div data-model-picker-list><button id="pickSol" role="menuitemradio">6.2 Sol</button></div>');
       panel.firstElementChild.onclick=()=>{view=view==='simple'?'advanced':'simple';draw()};
       panel.querySelector('#pickSol,#pickUltra').onclick=()=>{
         if(view==='advanced'){label.textContent='6.2 Sol';label.dataset.modelSelectionLabel='gpt-6.2-sol'}
         else trigger.dataset.selectedReasoningEffort='ultra';
         panel.remove();trigger.setAttribute('aria-expanded','false')
       }
     } draw()
   }
 });
 const cfg=writeConfig({language:'zh-CN',themeMode:'dark',mascot:{enabled:false}},home);
 const {script}=compileRuntimeBundle(cfg);
 await page.evaluate(s=>{
   window.ops=[];
   window.__codexPrismHostCall=m=>ops.push(JSON.parse(m));
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async str=>window.copied=str}});
   Function('location',s)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
 },script);
 const hub=page.locator('#starway-menu'),dock=page.locator('#codex-prism-dock-host');
 const btn=name=>hub.getByRole('button',{name,exact:true});
 const attach=async config=>{
  await transferWallpaper({evaluate:code=>page.evaluate(code)},config,home);
  assert(await page.evaluate(c=>window.__codexPrismApplyHostState(c,true),config));
 };
 const pop=async()=>page.evaluate(()=>window.ops.splice(0));
 const patch=async()=>{
   const patches=(await pop()).filter(m=>m.type==='patchConfig');
   assert(patches.length>0);const data=patches.at(-1).patch;
   if(data.wallpaper)selectWallpaperFile(readConfig(home).wallpaper,data.wallpaper);
   return updateConfigPatch(data,home)
 };
 await hub.waitFor({state:'attached'});assert.equal(await hub.locator('.stage').isVisible(),false);
 await hub.locator('.handle').click();
 const reopen=async()=>{await page.waitForTimeout(235);await page.keyboard.press('Alt+Shift+s')};
 const caption=hub.locator('.cap .name');
 assert.equal(await caption.innerText(),'6.3 Astra');
 assert.equal(await hub.locator('.gradeText').innerText(),'轻量');
 await btn('切换模型').click();await page.locator('#pickSol').waitFor();
 assert.equal(await page.locator('[data-model-selection-label]').getAttribute('data-model-selection-label'),'gpt-6.3-astra');
 await page.locator('#pickSol').click();await reopen();
 assert.equal(await caption.innerText(),'6.2 Sol');await btn('推理强度').click();
 await page.locator('#pickUltra').waitFor();assert.equal(await page.locator('#effort').getAttribute('data-selected-reasoning-effort'),'low');
 await page.locator('#pickUltra').click();await reopen();assert.equal(await hub.locator('.gradeText').innerText(),'Ultra');
 await page.locator('#effort').evaluate(e=>e.setAttribute('data-selected-reasoning-effort','low'));
 await page.waitForTimeout(180);assert.equal(await hub.getAttribute('data-form'),'painter');
 assert.equal((await pop()).filter(m=>m.type==='patchConfig').length,0);
 console.log('Native view handoff, explicit model and effort choices and label readback passed');
 await btn('外观设置').click();await btn('轨道漫游').click(); await btn('确认应用').click();
 const start=await patch();assert.equal(start.wallpaper.dim,18);assert.equal(start.accent,'cobalt');
 await btn('壁纸').click();await btn('推理联动').click();await btn('跟随推理强度').click();
 const linked=await patch();assert.equal(linked.wallpaper.scene,'starway');
 assert(await page.evaluate(c=>window.__codexPrismApplyHostState(c,false),linked));
 const visible=async level=>{
   await page.locator('#codex-prism-wallpaper-layer [data-starway-scene="'+level+'"]').waitFor({state:'attached',timeout:3300});
   assert.equal(await page.locator('html').getAttribute('data-codex-prism-tint'),'1');
   const rim=await page.evaluate(()=>document.documentElement.style.getPropertyValue('--codex-prism-tone-1'));
   assert.equal(rim,({low:'#86f8e3',medium:'#ffc083',high:'#94d8ff',xhigh:'#8bfff3',max:'#ffb064',ultra:'#d1adff'})[level]);
   return page.evaluate(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--codex-prism-intensity').trim()));
 };
 const choose=n=>page.locator('#effort').evaluate((el,n)=>el.setAttribute('data-selected-reasoning-effort',n),n);
 assert(Math.abs(await visible('low')-.301)<.001);
 await choose('medium');assert(Math.abs(await visible('medium')-.497)<.001);
 await page.waitForTimeout(1200);
 await page.locator('#effort').evaluate(el=>{el.removeAttribute('data-selected-reasoning-effort');el.dataset.composerNavigationTarget='reasoning';el.textContent='推理强度：高'});
 assert.equal(await visible('high'),.7);
 await page.locator('#effort').evaluate(el=>el.setAttribute('aria-label','Reasoning effort: Extra high'));
 assert(Math.abs(await visible('xhigh')-.819)<.001);
 await choose('max');assert(Math.abs(await visible('max')-.917)<.001);
 await choose('ultra');assert.equal(await visible('ultra'),1);
 assert.equal(await hub.locator('.gradeText').textContent(),'Ultra  ·  极光云城');
 assert.equal(await page.locator('.starway-orbit').getAttribute('data-sky'),'5');
 await page.waitForTimeout(1250);
 assert.equal(await page.locator('.starway-field img').count(),1);
 await btn('初探').click();await visible('low');await choose('medium');await page.waitForTimeout(130);
 assert.equal(await page.locator('html').getAttribute('data-starway-sky'),'low');
 await btn('跟随推理强度').click();await visible('medium');
 await page.locator('#effort').evaluate(el=>el.outerHTML='<button id="effort" data-selected-reasoning-effort="xhigh">超高</button>');await visible('xhigh');
 await page.locator('#effort').evaluate(el=>{el.textContent='Model';el.setAttribute('data-selected-reasoning-effort','')});
 await hub.getByText(/未识别档位/).waitFor();
 await page.emulateMedia({reducedMotion:'reduce'});await choose('minimal');await visible('low');
 assert.equal(await page.locator('.starway-field').evaluate(el=>el.getAnimations({subtree:true}).length),0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 console.log('Effort controls, replacement, unknown / fixed, power and reduced motion passed');
 await btn('静态星环').click();await btn('打开图库').click();
 assert.equal(await dock.locator('#prism-panel').getAttribute('data-active-tab'),'wallpaper');
 for(const name of files){
  await dock.locator('input[type=file]').setInputFiles(path.join(gallery,name));
  await page.waitForFunction(()=>window.ops.some(x=>x.type==='wallpaperCommit'),null,{timeout:13000});
  const ops=await pop(),begin=ops.find(x=>x.type==='wallpaperStart');
  const bytes=Buffer.from(ops.filter(x=>x.type==='wallpaperChunk').map(o=>o.data).join(''),'base64');
  assert(bytes.equals(fs.readFileSync(path.join(gallery,name))));assert(begin.thumb?.length>20);
  const saved=saveWallpaperBuffer({...begin,buffer:bytes},home);
  await attach(saved.config);
  console.log('Imported',name,bytes.length,saved.fileName);
 }
 await page.keyboard.press('Alt+Shift+p');
 await page.keyboard.press('Alt+Shift+s');
 assert.equal(await page.locator('.starway-field').count(),0);assert.equal(await page.locator('.starway-orbit').count(),0);
 assert.equal(await page.locator('html').getAttribute('data-starway-sky'),null);
 await btn('外观设置').click();await btn('壁纸').click();
 assert.equal(await btn('动态星环').getAttribute('aria-pressed'),'true');
 await btn('静态星环').click();await btn('应用壁纸').click();
 const still=await patch();assert.equal(still.wallpaper.name,files[0]);await attach(still);
 await page.waitForFunction(()=>document.querySelector('#codex-prism-wallpaper-layer img')?.naturalWidth===1672);
 await btn('动态星环').click();await btn('应用壁纸').click();
 const film=await patch();assert.equal(film.wallpaper.name,files[1]);await attach(film);
 await page.waitForFunction(()=>document.querySelector('#codex-prism-wallpaper-layer video')?.currentTime>0.12);
 const info=await page.locator('#codex-prism-wallpaper-layer video').evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.loop,v.muted]);
 console.log('Prism video',info);assert.deepEqual(info,[1920,1080,20,true,true]);
 await btn('光学调节').click();await btn('光线与景深').click();await hub.getByRole('slider',{name:'底色遮罩'}).press('ArrowRight');
 assert.equal((await patch()).wallpaper.dim,19);
 await btn('动效与声音').click();await btn('任务反馈').click();await btn('任务流光').click();assert.equal((await patch()).taskFlow,false);
 await btn('演示任务反馈').click();
 await page.waitForTimeout(240);
 await page.keyboard.press('Alt+Shift+s');
 assert.equal(await hub.locator('.tagline>div:last-child').innerText(),'测试中');
 await btn('查看角色立绘').click();
 assert(await hub.locator('.art img').evaluate(n=>n.naturalWidth>0));
 await page.keyboard.press('Escape');
 await btn('外观设置').click();await btn('系统').click();await btn('复制主题').click();
 assert.equal(await page.evaluate(()=>window.copied),fs.readFileSync(path.join(gallery,'星环天梯-深色主题.txt'),'utf8'));
 await btn('Prism 设置').click();assert.equal(await dock.locator('#prism-panel').getAttribute('data-active-tab'),'appearance');
 await page.keyboard.press('Alt+Shift+p');await page.waitForTimeout(220);await hub.locator('.handle').click({button:'right'});assert(await hub.locator('.handle').isHidden());
 await page.keyboard.press('Alt+Shift+s');assert(await hub.locator('.stage').isVisible());await page.keyboard.press('Escape');
 await page.evaluate(()=>window.__codexPrismDispose());assert.equal(await hub.count(),0);assert.equal(await dock.count(),0);
 assert.equal(await page.locator('#starway-local-light').count(),0);
 assert.deepEqual(issues,[]);console.log('Local integration passed');
}finally{await browser.close()}

