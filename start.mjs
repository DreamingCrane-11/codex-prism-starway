// Starway 4 · 2026-12-15 · GPL-3.0-only
// Standalone per-user launcher. No login hooks, tasks, or changes to other Prism installs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawn} from 'node:child_process';
import {readConfig, getPaths, saveWallpaperBuffer, updateConfigPatch, readRuntimeState} from './codex-prism/src/config/store.mjs';
import {probeCodexPackage,launchCodexViaHelperSync} from './codex-prism/src/platform/codex-env.mjs';
import {runDaemon,readExistingDaemonPid,stopDaemonAndWait} from './codex-prism/src/daemon/daemon.mjs';
import {compileRuntimeBundle} from './codex-prism/src/runtime/bundle-compiler.mjs';
const self=fileURLToPath(import.meta.url),root=path.dirname(self),media=path.join(root,'主题与壁纸');
const homeDir=path.join(root,'Data'),paths=getPaths(homeDir),mode=process.argv[2]||'--launch';
const shell=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
const mediaList=[['星环天梯.png','image/png'],['星环天梯-循环.mp4','video/mp4']];
function info(s){
  execFileSync(shell,['-NoLogo','-NoProfile','-NonInteractive','-Command',
    "Add-Type -AssemblyName System.Windows.Forms;[void][System.Windows.Forms.MessageBox]::Show('"+s.replaceAll("'","''")+"','Codex 星环','OK','Information')"],{windowsHide:true,stdio:'ignore'})
}
function prepare(){
  if(fs.existsSync(paths.configFile))return readConfig(homeDir);
  const assets=mediaList.map(([name,mime])=>({name,mime,buffer:fs.readFileSync(path.join(media,name))}));
  for(const asset of assets)saveWallpaperBuffer(asset,homeDir);
  return updateConfigPatch({
    enabled:true,themeMode:'dark',darkPalette:'obsidian',accent:'cobalt',intensity:70,
    glassStrength:82,ambientGlow:true,liquidGlass:true,performanceMode:false,motionLevel:'smooth',
    inputPriority:true,freezeOnScroll:true,blurSaver:true,mascot:{enabled:false},
    wallpaper:{enabled:true,scene:'starway',fit:'cover',position:'right',dim:18,blur:0,panelAlpha:47,bubbleAlpha:54,convOverlay:9,
      recent:['starway',...readConfig(homeDir).wallpaper.recent]}
  },homeDir);
}
function inspect(){
  if(!fs.existsSync(paths.configFile))throw new Error('Run --prepare first');
  const cfg=readConfig(homeDir),wall=cfg.wallpaper;
  const script=compileRuntimeBundle(cfg).script;
  const files=mediaList.every(([name])=>wall.library.some(item=>item.name===name&&fs.readFileSync(path.join(paths.wallpapersDir,item.file)).equals(fs.readFileSync(path.join(media,name)))));
  const ok=cfg.enabled&&wall.enabled&&wall.scene==='starway'&&files&&script.includes('starway-orbit')&&script.includes('极光云城')&&script.includes('戴森球')&&script.length<2000000;
  return {ok,files,scene:wall.scene,motion:cfg.motionLevel,bundleSize:script.length,daemon:!!readExistingDaemonPid(homeDir)};
}
async function session(){
  if(readExistingDaemonPid(homeDir))return;
  const born=Date.now();let attached=false,absent=0;
  // Let the theme worker finish shutdown cooperatively after the app closes.
  const monitor=setInterval(()=>{
    const s=readRuntimeState(homeDir);
    if(s?.daemonPid===process.pid&&s.attachedWindows>0){attached=true;absent=0;return}
    if(s?.daemonPid===process.pid&&['waiting-for-codex','bare-codex-running'].includes(s.status))absent++;else absent=0;
    if(attached?absent>=4:Date.now()-born>90000){
      clearInterval(monitor);
      if(readExistingDaemonPid(homeDir)!==process.pid)return;
      if(!attached)spawn(process.execPath,[self,'--notice'],{windowsHide:true,detached:true,stdio:'ignore'}).unref();
      stopDaemonAndWait(15000,homeDir).catch(()=>{});
    }
  },3000);
  try{await runDaemon({homeDir})}finally{clearInterval(monitor)}
}
async function start(){
  if(mode==='--prepare'){prepare();const status=inspect();console.log(JSON.stringify(status));if(!status.ok)process.exitCode=1;return}
  if(mode==='--check'){
    const status=inspect(),p=await probeCodexPackage({force:true});
    console.log(JSON.stringify({...status,installed:p.installed,version:p.version,requiresExit:!!p.bareCodexRunning}));
    if(!status.ok||!p.installed)process.exitCode=1;return
  }
  if(mode==='--stop'){await stopDaemonAndWait(15000,homeDir);return}
  if(mode==='--session'){await session();return}
  if(mode==='--notice'){info('星环未能在 90 秒内载入。请从托盘完全退出 Codex，再用“Codex 星环”打开。原版仍可正常使用。');return}
  if(mode!=='--launch')throw new Error('Unknown command');
  prepare();
  const result=launchCodexViaHelperSync();
  if(!result.ok)throw new Error('Launch failed');
  if(result.bareCodexRunning){
    info('当前 Codex 正在普通模式下运行。请保存工作，从系统托盘完全退出 Codex，然后再次打开“Codex 星环”。当前会话已保留。');return
  }
  if(!readExistingDaemonPid(homeDir))spawn(process.execPath,[self,'--session'],{windowsHide:true,stdio:'ignore',detached:true,cwd:root}).unref();
}
start().catch(e=>{
  process.exitCode=1;
  if(mode==='--launch'||mode==='--session')info('星环未能启动。请检查 Microsoft Store 版 Codex 与本机 PowerShell 策略。仍可通过官方快捷方式使用 Codex。');
  else console.error(e.message);
});
