// Starway 4.2 · GPL-3.0-only. Synthetic fixtures only, no desktop connection.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../codex-prism/src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../codex-prism/src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
const cfg=normalizeConfig({themeMode:'dark',liquidGlass:true,mascot:{enabled:false},intensity:78,
  wallpaper:{enabled:true,scene:'starway',position:'right',dim:18,panelAlpha:47,convOverlay:9}});
const browser=await chromium.launch({headless:true,channel:'msedge'});
const host=`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
*{box-sizing:border-box} body{margin:0;font:14px/1.55 "Segoe UI","Microsoft Yahei",sans-serif;color:var(--cp-ink)}
[data-app-shell-frame],.settings-dialog{display:flex;height:100vh}
main,[data-settings-panel]{min-width:0;flex:1} aside,.settings-dialog-sidebar{width:min(29%,238px);padding:22px 12px;border-right:1px solid #8882}
.settings-dialog-backdrop{position:fixed;inset:0;background:#0005}
.settings-dialog{position:fixed;inset:0;margin:auto;width:min(94vw,1120px);height:min(86vh,765px);border-radius:24px;overflow:hidden}
.settings-dialog,.settings-dialog-sidebar,[class~="electron:bg-surface"]{background:var(--color-surface,#222)}
input,button,select{font:inherit;color:inherit;background:transparent;border:none;text-align:left}
input[type=search],select{border-radius:9px;border:1px solid var(--cp-line);background:var(--cp-hover);padding:6px 12px}
input[type=search]{width:100%;margin-bottom:16px} select{max-width:40%}
.sidebar-item{position:relative;display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:10px;width:100%;margin:3px 0}
.sidebar-item:hover{background:var(--cp-hover)} .sidebar-item span{width:18px;font-size:17px;text-align:center}
h1,h2{font-weight:600;font-size:21px;margin:0}h2{font-size:15px;margin:24px 0 10px}
.h-full{height:100%}.page{display:flex;flex-flow:column;padding:32px 4% 0}
.scrollbar-stable{min-height:0;overflow:auto;padding-bottom:48px}
[data-settings-search-entry]{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px var(--settings-row-padding-inline,0px)}
[data-settings-search-entry]+[data-settings-search-entry]{border-top:1px solid var(--cp-line)}
small{display:block;font-size:13px;color:var(--color-text-secondary);margin-top:4px}
input[role=switch]{flex-shrink:0;appearance:none;margin:0;width:34px;height:20px;border-radius:12px;background:#8886;cursor:pointer}
input[role=switch]:checked{background:#4388ee}
input[role=switch]:before{content:"";display:block;margin:3px;width:14px;height:14px;background:white;border-radius:50%}
input[role=switch]:checked:before{translate:14px 0}
</style><body><div id="root"><div data-app-shell-frame><aside data-app-shell-left-panel-appearance>对话列表</aside>
<main data-app-shell-main-surface><div data-app-action-timeline-scroll>会话正文
<div data-composer-placement="thread"><div data-composer-surface-variant="default"><div data-composer-input-layout data-rich-text-layout><div class="ProseMirror" contenteditable="true"><p><br></p></div></div><button id="effort" data-composer-navigation-target="reasoning" data-selected-reasoning-effort="ultra">Ultra</button></div></div></div></main>
</div></div></body></html>`;
const nav=`<nav class="sidebar-navigation"><input type="search" data-sidebar-header-search placeholder="搜索设置">
<div data-settings-nav-scroll-container>${['通用','外观','快捷键','个性化','通知','数据控制','关于'].map((label,i)=>
  '<button class="sidebar-item" '+(i===0?'aria-current="page"':'')+'><span class="text-codex-icon-active">'+['⚙','◐','⌨','✧','♧','▥','ⓘ'][i]+'</span>'+label+'</button>').join('')}</div></nav>`;
const group='[--settings-row-padding-inline:initial] [--settings-surface-background:initial] rounded-2xl border border-default';
const rows=[
  ['界面语言','选择 Codex 使用的显示语言。','简体中文'],
  ['默认编辑器','选择打开项目文件时使用的编辑器。','Visual Studio Code'],
  ['启动时恢复窗口','继续上次打开的会话。',true],
  ['发送消息','选择发送消息时使用的按键。','Enter'],
  ['完成时通知','任务完成后接收桌面通知。',true],
  ['保持唤醒','运行任务时阻止电脑自动休眠。',false]
].map(([name,hint,state])=>`<div data-settings-search-entry><label>${name}<small>${hint}</small></label>
${typeof state==='string'?'<select><option>'+state+'</option></select>':'<input type="checkbox" role="switch" '+(state?'checked':'')+'>'}</div>`);
const panel=modal=>`<div data-settings-panel class="isolate h-full"><div class="page flex h-full electron:bg-surface ${modal?'settings-dialog-content':''}">
<h1 class="settings-dialog-panel-header">通用</h1><div class="h-full" style="min-height:0"><div class="scrollbar-stable h-full">
<div class="group/settings"><h2>偏好设置</h2><div id="card" class="${group}">${rows.slice(0,3).join('')}</div>
<h2>会话与任务</h2><div class="${group}">${rows.slice(3).join('')}</div></div></div></div></div></div>`;
const modal=`<div class="settings-dialog-backdrop"></div><div role="dialog" aria-modal="true" class="settings-dialog">
<div class="sidebar settings-dialog-sidebar">${nav}</div>${panel(true)}</div>`;
try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network request')});
  await p.setContent(host);
  await p.evaluate(src=>{
    window.__codexPrismHostCall=()=>{};
    Function('location',src)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },compileRuntimeBundle(cfg).script);
  await p.waitForSelector('html[data-starway-sky="ultra"] .starway-orbit',{timeout:6500});
  const sky=await p.locator('.starway-orbit').elementHandle();
  const style=(s,k)=>p.locator('css:light='+s).evaluate((e,k)=>getComputedStyle(e).getPropertyValue(k),k);
  const apply=c=>p.evaluate(c=>window.__codexPrismApplyHostState(c,false),normalizeConfig({...cfg,...c}));
  const active='[data-settings-nav-scroll-container] [aria-current="page"]';
  const clear='rgba(0, 0, 0, 0)';
  async function verify(){
    assert.equal(await style('.page','background-color'),clear);
    assert.match(await style('[data-settings-panel]','background-color'),/ \/ 0\./);
    assert.match(await style('#card','background-color'),/ \/ 0\./);
    assert.notEqual(await style('#card','border-radius'),'0px');
    assert.match(await style(active,'background-image'),/linear-gradient/);
    assert(await p.locator('.scrollbar-stable').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const toggle=p.getByRole('switch').first();
    await toggle.click();
    assert.equal(await toggle.isChecked(),false);
    await toggle.press('Space');
    assert.equal(await toggle.isChecked(),true);
  }
  await p.evaluate(markup=>document.body.insertAdjacentHTML('beforeend',markup),modal);
  await verify();
  assert.equal(await style('#root main','opacity'),'0');
  assert.equal(await style('#root aside','opacity'),'0');
  assert.equal(await style('.settings-dialog','background-color'),clear);
  assert.match(await style('.settings-dialog-sidebar','backdrop-filter'),/blur/);
  if(process.argv[2])await p.screenshot({path:process.argv[2]});
  const shadow=await style(active,'box-shadow');
  await p.evaluate(()=>window.__codexPrismQuota(0));
  await p.waitForFunction(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--codex-prism-intensity'))<.45);
  assert.notEqual(await style(active,'box-shadow'),shadow);
  assert(await sky.evaluate(el=>el.isConnected));
  await p.evaluate(()=>{
    document.querySelectorAll('.settings-dialog,.settings-dialog-backdrop').forEach(e=>e.dataset.state='closed');
  });
  assert.equal(await style('#root main','opacity'),'1');
  await p.evaluate(()=>{
    document.querySelectorAll('.settings-dialog,.settings-dialog-backdrop').forEach(e=>e.remove());
    document.body.insertAdjacentHTML('beforeend','<div role="dialog" id="other"><div data-settings-panel class="contents">MCP</div></div>');
  });
  assert.equal(await style('#root aside','opacity'),'1');
  assert.equal(await style('#root main','opacity'),'1');
  assert.equal(await style('#other .contents','background-image'),'none');
  await p.evaluate(([left,right])=>{
    document.querySelector('#other').remove();
    document.querySelector('aside').innerHTML=left;
    document.querySelector('main').innerHTML=right;
  },[nav,panel(false)]);
  await p.setViewportSize({width:820,height:680});
  await verify();
  await apply({themeMode:'light'});
  await verify();
  await apply({performanceMode:true});
  assert.equal(await style('[data-settings-panel]','backdrop-filter'),'none');
  await apply({wallpaper:{enabled:false}});
  assert.notEqual(await style('.page','background-color'),clear);
  assert.equal(await style('#card','background-color'),clear);
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.deepEqual(errors,[]);
  console.log('Settings modal, full page, native controls, quota, light, performance, unmount and opt-out passed');
}finally{await browser.close()}
