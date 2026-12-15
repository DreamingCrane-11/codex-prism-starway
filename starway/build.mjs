// Starway 4.1 | GPL-3.0-only | Offline, Node.js 22+
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {compileRuntimeBundle} from '../codex-prism/src/runtime/bundle-compiler.mjs';
const url=f=>new URL(f,import.meta.url),read=f=>fs.readFileSync(url(f),'utf8').replaceAll('\r\n','\n');
const media=f=>fs.readFileSync(url('media/'+f));
const paper=f=>fs.readFileSync(url('../主题与壁纸/'+f));
const avif=f=>'data:image/avif;base64,'+media(f+'.avif').toString('base64');
const files=['星环天梯-循环.mp4','星环天梯.png'];
const lib=files.map((name,i)=>({name,mime:i?'image/png':'video/mp4',file:'active-wallpaper-'+createHash('sha256').update(paper(name)).digest('hex').slice(0,24)+(i?'.png':'.mp4')}));
function render(preview){
  const plates=Array.from({length:6},(_,i)=>avif((preview?'sky-':'small-')+i));
  const forms=JSON.parse(read('forms.json')).map(f=>({...f,src:avif(f.key+(preview?'-full':'-opt'))}));
  return [read('motion.js'),read('sky.js').replace('__SKIES__',JSON.stringify(plates)),read('menu.js').replace('__FORMS__',JSON.stringify(forms))].join('\n')
    .replace('__MP4__',lib[0].file).replace('__PNG__',lib[1].file)
    .replace('__THEME__',JSON.stringify(paper('星环天梯-深色主题.txt').toString().trim()))
    .replace('__CSS__',()=>JSON.stringify(read('menu.css')+'\n'+read('quick.css')))
    .replace('__THUMB__','data:image/webp;base64,'+media('preview.webp').toString('base64'));
}
fs.writeFileSync(url('../codex-prism/src/runtime/runtime-entry.js'),read('entry.js')+'\n'+render(false)+'\n');
const bundle=compileRuntimeBundle({});
if(bundle.script.length>=2000000)throw Error('Runtime exceeds budget');
console.log('Built',bundle.version,bundle.script.length);
const config={...JSON.parse(read('../codex-prism/config.example.json')),themeMode:'dark',darkPalette:'obsidian',accent:'cobalt',glassStrength:82,intensity:70,wallpaper:{enabled:true,dim:18,blur:0,panelAlpha:47,bubbleAlpha:54,convOverlay:9,fit:'cover',position:'right',kind:'video',scene:'starway',recent:[],...lib[0],library:lib}};
const html=read('demo.html').replace('__ORBIT__',()=>render(true)).replace('__CONFIG__',JSON.stringify(config)).replace('__PICTURE__',paper(files[1]).toString('base64')).replace('__VIDEO__',paper(files[0]).toString('base64'));
fs.writeFileSync(url('../preview.html'),html);
