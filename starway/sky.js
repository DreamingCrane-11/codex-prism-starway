/* Six local skies. Use only the visible composer controls and the native picker. */
function starwayPlates(){return __SKIES__}
function mountStarwaySky(doc,win,changed){
  const de=doc.documentElement, plates=starwayPlates(), reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
  const names=['初探','筑塔','入轨','浮空城','戴森球','极光云城'], levels=['轻量','中','高','超高','Max','Ultra'],keys=['low','medium','high','xhigh','max','ultra'];
  let quota=null,from=1,to=1,since=-Infinity;
  const speed=()=>.30+.70*energy();
  function energy(){
    const u=Math.min(1,Math.max(0,(win.performance.now()-since)/1600));
    return from+(to-from)*u*u*(3-2*u)
  }
  const motionLayer=createStarwayMotion(doc,win,speed);
  function setQuota(n){
    quota=Number.isFinite(n)&&n>=0&&n<=100?Math.round(n):null;
    if(config)sync()
  }
  function refreshEnergy(){
    const target=quota===null||config.quotaEffects===false?1:Math.sqrt(quota/100);
    if(target!==to){from=energy();to=target;since=moving()?win.performance.now():-Infinity}
    if(field){
      field.style.setProperty('--sw-lum',String(.36+.64*to));
      field.style.setProperty('--sw-shade',String(.23*(1-to)));
      field.style.setProperty('--sw-ease',moving()?'1.6s':'0s')
    }
  }
  const tones=['#86f8e3','#ffc083','#94d8ff','#8bfff3','#ffb064','#d1adff'], rim=['#1ccab8','#ff9573','#468df2','#14cae9','#f84c53','#8264ff'], light=['#06776d','#a55018','#185eac','#076372','#982826','#7339bc'],mult=[.43,.71,1,1.17,1.31,1.43];
  let model='',openTicket=0;
  let config,host,field,policy=-1,value=-1,last=2,source,version=0,goal=-1,active=-1,fade,flash,loading,dead=false;
  const style=doc.createElement('style');
  style.id='starway-local-light';
  style.textContent=keys.map((key,i)=>'html[data-starway-sky="'+key+'"]{--starway-tone:'+tones[i]+';--starway-rim:'+rim[i]+';--cp-edge:linear-gradient(110deg,'+rim[i]+','+tones[i]+' 52%,'+rim[i]+')!important;--cp-tint:'+tones[i]+'!important;--codex-prism-intensity:var(--starway-power)!important}html[data-starway-sky="'+key+'"][data-codex-prism-theme="light"]{--cp-tint:'+light[i]+'!important}').join('\n')+
  '.starway-field{position:absolute;inset:0;overflow:hidden;pointer-events:none;isolation:isolate}.starway-field>img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:right center;display:block}@media(min-aspect-ratio:4/3){.starway-field>img.sw-max{object-position:40% center}}.starway-field>.sw-wave{position:absolute;inset:-12% auto -12% -55%;width:44%;pointer-events:none;mix-blend-mode:screen;opacity:0;background:linear-gradient(90deg,transparent,var(--starway-tone) 43%,white 49%,var(--starway-tone) 54%,transparent)}';
  style.textContent+='.starway-field>.starway-orbit{opacity:var(--sw-lum,1);transition:opacity var(--sw-ease,0s) ease-in-out}.starway-field::after{content:"";position:absolute;inset:0;background:#030815;pointer-events:none;opacity:var(--sw-shade,0);transition:opacity var(--sw-ease,0s) ease-in-out}';
  doc.head.append(style);
  function parse(raw){
    const s=(raw||'').trim().toLowerCase().slice(0,108).replace(/[-_]/g,' ');
    if(!s)return -1;
    if(/\bultra\b/.test(s))return 5;
    if(/\bmax(?:imum)?\b|最大/.test(s))return 4;
    if(/\b(x\s*high|extra\s*high|very\s*high)\b|超高|极高|最高|超強|超强|極高/.test(s))return 3;
    if(/\b(high|strong)\b|(?:^|推理|强度|強度|[\s·，：:])高(?:$|[档檔\s·，,）)])/.test(s))return 2;
    if(/\b(medium|normal|moderate)\b|中等|适中|適中|(?:^|推理|强度|強度|[\s·，：:])中(?:$|[档檔\s·，,）)])/.test(s))return 1;
    if(/\b(light|low|minimal|none)\b|轻量|輕量|最低|极低|極低|(?:^|推理|强度|強度|[\s·，：:])低(?:$|[档檔\s·，,）)])/.test(s))return 0;
    return -1
  }
  function modelTitle(raw){
    let t=String(raw||'').trim().slice(0,84);
    if(/^(auto|automatic|自动|自動)$/i.test(t))return '自动';
    if(/^gpt[- ]reserve$/i.test(t))return 'GPT Reserve';
    const m=t.match(/(?:\bgpt[-\s]?)?(\d+(?:\.\d+)?)[-\s]*(astra|luna|sol|terra|codex(?:[- ]mini)?|mini|nano|pro)\b/i);
    if(m)return m[1]+' '+m[2].toLowerCase().replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
    const v=t.match(/\bgpt[- ]?\d+(?:\.\d+)?[a-z]?\b/i);
    return v?v[0].replace(/^gpt[- ]?/i,'GPT-'):''
  }
  function sample(){
    if(!source?.isConnected)return;
    const mark=source.querySelector('[data-model-selection-label]');
    const attr=k=>source.getAttribute(k);
    const label=[mark?.getAttribute('data-model-selection-label'),mark?.textContent,attr('data-selected-model'),attr('aria-label'),attr('title'),source.innerText].map(modelTitle).find(Boolean)||'';
    const exact=attr('data-selected-reasoning-effort')||attr('data-reasoning-effort');
    // A picker can measure multiple hidden effort labels. Never join them into a selection.
    const n=exact&&exact!=='true'?parse(exact):[attr('aria-label'),attr('title'),source.querySelector('[data-reasoning-effort]:not([aria-hidden=true]):only-child')?.dataset.reasoningEffort,source.querySelectorAll('[data-reasoning-effort]').length<2?source.innerText:''].map(parse).find(i=>i>=0)??-1;
    if(value===n&&label===model)return;
    value=n;model=label;
    if(n>=0)last=n;
    if(config)sync()
  }
  const spy=new win.MutationObserver(sample);
  function observe(next){
    if(dead||source===next)return;
    spy.disconnect();source=next;
    if(!source){value=-1;model='';openTicket++;if(config)changed?.();return}
    spy.observe(source,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-selected-reasoning-effort','data-reasoning-effort','data-selected-model','data-model-selection-label','aria-label','title']});
    sample()
  }
  function openPicker(kind,notify){
    const trigger=source?.closest('button,[role=button]')||source;
    const usable=e=>e?.isConnected&&e.getClientRects().length&&!e.closest('[disabled],[aria-disabled=true],[data-disabled]:not([data-disabled=false]),[inert],[hidden],[aria-hidden=true]');
    if(!usable(trigger))return false;
    const ticket=++openTicket,start=win.performance.now();
    let toggled=false,seen;
    const find=()=>{
      if(dead||ticket!==openTicket||!trigger.isConnected)return;
      const elapsed=win.performance.now()-start;
      const ref=trigger.getAttribute('aria-controls'),target=ref?doc.getElementById(ref):null;
      const views=Array.from(doc.querySelectorAll('[data-model-picker-view]')).filter(usable);
      const panel=views.find(v=>target&&(target.contains(v)||v.contains(target)))||(views.length===1?views[0]:null);
      if(panel){
        seen=panel;
        const v=panel.getAttribute('data-model-picker-view');
        if(v===(kind==='model'?'advanced':'simple')){
          const option=kind==='model'?'[data-model-picker-list] [data-model-selected=true],[data-model-picker-list] [role=menuitemradio][aria-checked=true]':'[data-reasoning-slider]';
          const choice=panel.querySelector(option);
          if(usable(choice))choice.focus({preventScroll:true});
          if(choice||elapsed>550)return
        }else if(!toggled&&['advanced','simple'].includes(v)){
          const toggle=panel.querySelector('[data-model-picker-view-toggle]:not([data-interactive=false])');
          if(usable(toggle)){toggled=true;toggle.click()}
        }
      }else if(seen)return;
      if(elapsed<1150)win.setTimeout(find,45);
      else if(!panel&&!doc.querySelector('[role=menu],[role=listbox],[data-reasoning-slider]'))notify('请从输入框打开原生模型选择器')
    };
    trigger.focus({preventScroll:true});
    if(trigger.getAttribute('aria-expanded')!=='true')trigger.click();
    win.setTimeout(find,32);
    return true
  }
  const linked=()=>!!(config?.enabled&&config.wallpaper.enabled&&config.wallpaper.scene==='starway');
  const index=()=>policy<0?last:policy;
  function palette(day){
    const n=index();
    return day?[tones[n],light[n],['#227190','#8f4612','#2f5593','#02626a','#9a3112','#5642ab'][n],rim[n]]:
      [['#c4ffee','#86f8e3','#47d3ce','#309cbe'],['#ffe9c9','#ffc083','#ff9573','#df75a1'],['#d4efff','#94d8ff','#6daaff','#5479ff'],['#f3ffff','#8bfff3','#39dfe6','#669fff'],['#fff3c6','#ffb064','#ff6838','#fa2456'],['#ede1ff','#d1adff','#9370ff','#42d9ec']][n]
  }
  function power(live=false){return Math.min(1,(config?.intensity||0)/100*(linked()?mult[index()]:1))*(.36+.64*(live?energy():to))}
  function clear(){
    motionLayer.release();
    version++;fade?.cancel();flash?.cancel();fade=flash=loading=null;
    field?.remove();field=host=null;active=goal=-1;
    de.removeAttribute('data-starway-sky');de.style.removeProperty('--starway-power');
  }
  const moving=()=>!reduce.matches&&de.dataset.reducedMotion!=='true'&&!config.performanceMode&&['smooth','ultra'].includes(config.motionLevel);
  function stop(){
    fade?.cancel();flash?.cancel();fade=flash=null;
    if(field){
      const drawn=field.querySelectorAll('img');
      for(let i=0;i<drawn.length-1;i++)drawn[i].remove();
      field.querySelectorAll('.sw-wave').forEach(e=>e.remove())
    }
  }
  function motionChanged(){
    if(!config)return;
    if(!moving())stop();
    motionLayer.sync(field,active,config,moving())
  }
  reduce.addEventListener('change',motionChanged);
  function draw(n){
    motionChanged();
    if(goal===n)return;
    const tag=++version;goal=n;
    if(n===active){loading=null;return}
    // On rapid changes, shorten the current dissolve and keep only the most recent target.
    if(fade){fade.updatePlaybackRate(3.8);flash?.updatePlaybackRate(3.8)}
    const image=doc.createElement('img');image.alt='';image.decoding='async';image.draggable=false;
    if(n===4)image.className='sw-max';loading=image;image.src=plates[n];
    image.decode().then(async()=>{
      if(tag!==version||!field?.isConnected||loading!==image)return;
      if(fade&&moving())await fade.finished.catch(()=>{});
      if(tag!==version||!field?.isConnected||loading!==image)return;
      stop();
      loading=null;
      const old=field.querySelector('img');
      field.insertBefore(image,motionLayer.top()||null);
      const previous=active;active=n;field.dataset.starwayScene=keys[n];
      motionLayer.sync(field,n,config,moving());
      if(!old||!moving()||!image.animate){old?.remove();return}
      const duration=1050;
      const forward=n>previous;
      const mask=position=>({maskImage:'linear-gradient(106deg,'+(forward?'#000 38%,transparent 62%':'transparent 38%,#000 62%')+')',maskSize:'345% 100%',maskPosition:position+'% 50%',maskRepeat:'no-repeat'});
      const frameset=win.CSS?.supports('mask-position','50% 50%')?[mask(forward?100:0),mask(forward?0:100)]:[{opacity:0},{opacity:1}];
      const f=fade=image.animate(frameset,{duration,easing:'ease-in-out'});
      f.onfinish=()=>{old.remove();if(fade===f)fade=null};
      if(!config.ambientGlow||!config.intensity)return;
      const sweep=doc.createElement('div');sweep.className='sw-wave';field.append(sweep);
      const frames=[{transform:'translateX(0%) skew(-17deg)',opacity:0},{transform:'translateX(170%) skew(-17deg)',opacity:.21*power(),offset:.44},{transform:'translateX(390%) skew(-17deg)',opacity:0}];
      flash=sweep.animate(n<previous?frames.reverse().map(({transform,opacity})=>({transform,opacity})):frames,{duration,easing:'ease-in-out'});
      const a=flash;a.onfinish=a.oncancel=()=>{sweep.remove();if(flash===a)flash=null};
    }).catch(()=>{if(tag===version){goal=-1;loading=null}})
  }
  function sync(){
    if(dead)return;
    if(!linked()||!host){if(field)clear();refreshEnergy();changed?.();return}
    if(!field){
      field=doc.createElement('div');field.className='starway-field';field.setAttribute('aria-hidden','true');
      host.insertBefore(field,host.querySelector('.cp-wp-dim')||null)
    }
    if(host.id!=='wc'){
      const b=config.wallpaper.blur||0;
      field.style.inset=(-2*b)+'px';field.style.filter=b?'blur('+b+'px)':'none'
    }
    refreshEnergy();
    const n=index();
    de.dataset.starwaySky=keys[n];de.style.setProperty('--starway-power',String(power()));
    draw(n);changed?.()
  }
  function apply(cfg,layer){
    if(dead)return;
    config=cfg;
    if(host!==layer&&field)clear();
    host=layer;sync()
  }
  function preference(i){policy=i;if(linked())sync()}
  function simulate(i,name){if(name)model=name;policy=-1;last=value=i;if(config)sync()}
  function pauseMotion(value){motionLayer.freeze(value);changed?.()}
  function destroy(){dead=true;spy.disconnect();reduce.removeEventListener('change',motionChanged);source=null;clear();motionLayer.destroy();style.remove()}
  return {setQuota,quota:()=>quota,speed,observe,apply,preference,simulate,power,palette,index,linked,destroy,names,levels,plates,keys,openPicker,model:()=>model,effort:()=>value,policy:()=>policy,known:()=>value>=0,paused:motionLayer.paused,pauseMotion,moving}
}
