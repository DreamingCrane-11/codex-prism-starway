/* Starway 2 — original renderer, GPL-3.0-only, 2026-12-15.
 * A self-contained, nonmodal input surface for appearance settings.
 * No reads of user prompts or host conversation data. */
function mountStarway(doc, win, api) {
  const files=['__MP4__','__PNG__'];
  const forms=__FORMS__,view='__THUMB__',sky=api.sky;
  const sections=[['pilot','界面预设'],['world','壁纸'],['light','光学调节'],['wave','动效与声音'],['gear','系统']];
  const looks=[
    ['轨道漫游','Orbit','planet',18,0,47,54,9,82,70,'smooth','cobalt'],
    ['专注阅读','Focus','book',43,2,70,78,24,40,28,'reduced','amber'],
    ['深空静默','Silence','moon',72,5,92,94,44,0,0,'off','mono']
  ].map(([name,en,sign,dim,blur,panelAlpha,bubbleAlpha,convOverlay,glassStrength,intensity,motionLevel,accent])=>({
    name,en,sign,patch:{themeMode:'dark',darkPalette:'obsidian',accent,glassStrength,intensity,motionLevel,liquidGlass:glassStrength>0,ambientGlow:intensity>0,
      wallpaper:{dim,blur,panelAlpha,bubbleAlpha,convOverlay,fit:'cover',position:'right'}}
  }));
  const svgPaths={
    pilot:'M2 1q0 5 5.5 6L12 4l4.5 3Q22 6 22 1q2 7-3 10l3 1-4 4-2 5-4 2-4-2-2-5-4-4 3-1Q0 8 2 1ZM6.5 12Q7 16 11 16L9.5 13ZM17.5 12L14.5 13 13 16Q17 16 17.5 12ZM10 19l2 1.5 2-1.5Z',
    world:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M5.5 5.3Q12 10 18.5 5.3M5.5 18.7Q12 14 18.5 18.7M12 2.5q-9 10 0 19 9-10 0-19Z',
    light:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2M4.2 19.8l2-2M17.8 6.2l2-2',
    wave:'M2 8h3v8H2zM7.6 3h3v18h-3zM13.3 6h3v12h-3zM19 9h3v6h-3z',
    gear:'M9.7 1h4.6l.6 3.2 1.9.8 2.8-1.7 3.1 3.2-1.8 2.7.8 1.8 2.1.4v3.2l-2.8.8-.8 1.6 1.3 2.1-2.7 2.8-2.8-1.5-1.6.5-.6 2.1h-4l-.6-2.5-1.6-.7L5 21.4l-2.9-3L3.5 16l-.6-1.6L.4 14v-4l2.7-.5.7-1.7L2.2 5.5l3-2.9 2.5 1.5 1.6-.5ZM16.4 12a4.4 4.4 0 1 0-8.8 0 4.4 4.4 0 1 0 8.8 0Z',
    planet:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 11c-6 6-4 9 6 5s14-12 7-10',
    book:'M12 6C8 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-6-1-10 1v14',
    moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14ZM18 2v6m-3-3h6',
    play:'M6 3l15 9-15 9z',image:'M3 4h18v16H3ZM3 17l6-7 5 6 3-3 4 5M16 8a1 1 0 1 0 .1 0Z',
    off:'M3 3l18 18M5 7a9 9 0 0 0 12 12m2-2A9 9 0 0 0 7 5',
    ok:'M4 12l5 5L20 6',cross:'M5 5l14 14M5 19 19 5',next:'M8 4l8 8-8 8',back:'M16 4l-8 8 8 8',
    copy:'M8 8h12v13H8zM4 16V3h11',folder:'M2 19V5h8l2 3h10l-2 11z',eye:'M1 12q11-15 22 0-11 15-22 0ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
    glass:'M3 7l4-4h10l4 4v10l-4 4H7l-4-4ZM14 7l-7 7m10-3-5 5',
    sparkle:'M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z',
    music:'M9 18V5l12-2v13M9 18a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0ZM21 16a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0Z',
    menu:'M12 1.5 21 8l-9 14L3 8Z M3 8h18M12 1.5 8 8l4 14 4-14Z',
    refresh:'M4 11a8 8 0 1 1 2 7M4 4v7h7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 3',
    move:'M12 2v20M2 12h20M8 6l4-4 4 4M6 8l-4 4 4 4m10 2-4 4-4-4m10-10 4 4-4 4',
    models:'M3 7l9-5 9 5-9 5z M3 12l9 5 9-5M3 17l9 5 9-5',
    effort:'M2 13h4l3-8 5 14 3-9 2 3h3',
    input:'M8 4h8m-4 0v16m-4 0h8M2 8h4m12 0h4'
  };
  const hub=doc.createElement('div');hub.id='starway-menu';
  const root=hub.attachShadow({mode:'open'}),ac=new AbortController(), opts={signal:ac.signal};
  const listen=(t,n,fn,extra)=>t.addEventListener(n,fn,{...opts,...extra});
  const el=(p,cl,txt,tag='div')=>{const e=doc.createElement(tag);e.className=cl;if(txt!=null)e.textContent=txt;p.append(e);return e};
  const icon=(p,name)=>{
    const s=doc.createElementNS('http://www.w3.org/2000/svg','svg'),a=doc.createElementNS(s.namespaceURI,'path');
    s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class',name);
    a.setAttribute('d',svgPaths[name]);s.append(a);p.append(s);return s
  };
  const btn=(p,cl,title,sign,click)=>{
    const e=el(p,cl,null,'button');e.type='button';e.setAttribute('aria-label',title);e.title=title;
    if(sign)icon(e,sign);e.onclick=click;return e
  };
  const img=(p,url,cl)=>{const i=el(p,cl,null,'img');i.draggable=false;i.alt='';i.src=url;return i};
  const pressed=(e,v)=>e.setAttribute('aria-pressed',String(!!v));
  const focus=e=>e?.focus({preventScroll:true});
  const focused=()=>root.activeElement;
  const fmt=v=>('0'+v).slice(-2);
  let ctx,sound=!!api.preview,cur=0,sub=-1,oldFocus,toastTimer,closeTimer,pending=false,down,blockedClick=false,
      chosen=0,watch=[],details=[],adjusting=false,lastWheel=0,clockTimer,disposed=false,phase='idle';
  const small=()=>win.innerWidth<755;
  const quiet=()=>['off','reduced'].includes(api.read().motionLevel)||win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tone(key='tap'){
    if(!sound || disposed || !win.AudioContext || !win.navigator.userActivation?.hasBeenActive)return;
    try{
      ctx??=new win.AudioContext();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      const notes=({open:[784,1174.66,1568,2349.3],tap:[1108.73,1661.22],page:[987.77,1318.5,1975.5],ok:[880,1318.5,1760,2637],close:[1046.5,783.99],back:[1318.51,987.77]})[key];
      notes.forEach((f,i)=>{
        const t=ctx.currentTime+.009+i*(key==='tap'?.027:.042), dur=key==='tap'?.12:.31;
        const osc=ctx.createOscillator(),amp=ctx.createGain();
        osc.type='sine';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*1.002,t+dur);
        amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.026/(1+i*.35),t+.006);
        amp.gain.exponentialRampToValueAtTime(.0001,t+dur);osc.connect(amp).connect(ctx.destination);osc.start(t);osc.stop(t+dur+.01);
      });
    }catch{}
  }
  el(root,'',__CSS__,'style');
  const handle=btn(root,'handle','星环菜单 · 向下拖动或 Alt + Shift + S','menu',e=>{if(!blockedClick||!e.detail)toggle();blockedClick=false});
  handle.title+=' · 右键隐藏';handle.setAttribute('aria-keyshortcuts','Alt+Shift+S');handle.setAttribute('aria-expanded','false');
  const wrap=el(root,'wrap');wrap.hidden=true;
  const stage=el(wrap,'stage',null,'section');stage.setAttribute('role','dialog');stage.setAttribute('aria-label','星环菜单');
  const card=el(stage,'glass pilotCard');
  const top=el(card,'cap');el(top,'crest');const modelCaption=el(top,'name');el(top,'crest flip');
  const portrait=el(card,'portrait');
  el(portrait,'halo');el(portrait,'platform');el(portrait,'base');
  const portraitBtn=btn(portrait,'portraitBtn','查看角色立绘',null,()=>showArt(portraitBtn));
  const artViews=['正面','侧面','背面'];
  const pictures=[];
  function portraitFrame(parent){
    const e=el(parent,'sheetViewport');
    pictures.push(e);
  }
  portraitFrame(portraitBtn);el(portrait,'scan');
  const deck=el(card,'readout');
  const status=el(deck,'tagline'),gradeText=el(status,'gradeText','Codex');const stateText=el(status,'','待命');
  const meter=el(deck,'meter');const bar=el(meter,'level');
  const line=el(deck,'data');el(line,'','光效强度');const points=el(line,'points');
  const info=el(card,'signoff'),clock=el(info,'time');const title=el(info,'outfit');
  const nav=el(stage,'spine',null,'nav');nav.setAttribute('aria-label','主分类');
  const stack=el(stage,'column');const list=el(stack,'choices glass');const strip=el(stack,'legend');
  const pop=el(stage,'branch glass');pop.hidden=true;
  const mini=btn(stack,'mini','查看角色立绘',null,()=>showArt(mini));
  portraitFrame(mini);const miniName=el(mini,'');icon(mini,'next');
  const gallery=el(stage,'gallery glass');gallery.hidden=true;
  const ghead=el(gallery,'subhead'),galleryName=el(ghead,'name');
  const gclose=btn(ghead,'fold','关闭立绘','cross',()=>hideArt());
  const art=btn(gallery,'art','切换到下一视角',null,()=>angle(facing+1));portraitFrame(art);
  const switches=el(gallery,'forms'),viewTabs=el(gallery,'sides');
  let caller,facing=0,form=-1,manual=-1,renderToken=0,displayed='',compact=true;
  const options=['随档位','小画师','少女','成女'].map((label,i)=>{
    const b=btn(switches,'form',label,null,()=>{manual=i-1;updateArt();tone()});b.textContent=label;return b
  });
  const directions=artViews.map((label,idx)=>{
    const b=btn(viewTabs,'side',label,null,()=>angle(idx));b.textContent=label;return b
  });
  function angle(idx,play=true){
    facing=(idx+3)%3;
    updateArt();
    directions.forEach((b,n)=>pressed(b,n===facing));if(play)tone()
  }
  function updateArt(){
    const actual=sky.effort(),idx=manual>=0?manual:actual<0?1:Math.floor(actual/2);
    const label=sky.model()||'当前模型',eff=sky.levels[actual]||'未识别';
    modelCaption.textContent=miniName.textContent=galleryName.textContent=label;
    gradeText.textContent=sky.linked()?eff+'  ·  '+sky.names[sky.index()]:eff;
    deck.title=manual>=0?'已固定立绘 · '+forms[idx].name:'立绘随档位 · '+forms[idx].name;
    options.forEach((b,n)=>pressed(b,n===manual+1));
    const id=idx+'-'+facing;
    if(displayed===id)return;
    displayed=id;
    const token=++renderToken,spec=forms[idx], [x,w]=spec.views[facing];
    const loader=doc.createElement('img');loader.src=spec.src;
    loader.decode().then(()=>{
      if(token!==renderToken||disposed)return;
      const change=form!==idx;
      form=idx;
      hub.dataset.form=spec.key;hub.dataset.angle=String(facing);
      for(const part of pictures){
        part.style.aspectRatio=w+' / '+spec.h;part.style.setProperty('--ar',String(w/spec.h));
        const figure=loader.cloneNode(false);
        figure.className='triptych';figure.draggable=false;figure.alt=spec.name+' · '+artViews[facing];
        figure.style.transform='translateX('+(-100*x/spec.w)+'%)';
        part.replaceChildren(figure);
        if(part.offsetWidth&&!quiet()&&!api.read().performanceMode){
          part.getAnimations().forEach(a=>a.cancel());
          part.animate([{opacity:.16,filter:'brightness(1.55)'},{opacity:1,filter:'brightness(1)'}],{duration:change?390:200,easing:'ease-out'})
        }
      }
    }).catch(()=>{if(token===renderToken)displayed=''})
  }
  angle(0,false);
  function showArt(from){caller=from;gallery.hidden=false;wrap.classList.add('enlarge');hub.setAttribute('show-art','');focus(directions[facing]);tone('page')}
  function hideArt(restore=true){gallery.hidden=true;wrap.classList.remove('enlarge');hub.removeAttribute('show-art');if(restore){focus(caller?.offsetWidth?caller:compact?portraitBtn:nodes[cur]);tone('back')}}
  const toast=el(root,'toast');toast.hidden=true;toast.setAttribute('role','status');
  const escape=btn(stage,'escape','返回快捷菜单','cross',()=>home());escape.title='返回快捷菜单 · Esc';
  const quick=el(stage,'quick glass'),primary=el(quick,'primary'),choices=el(quick,'quickList');choices.hidden=true;
  const qHeader=el(primary,'qHeader');el(qHeader,'','会话控制');
  btn(qHeader,'qClose','收起菜单','cross',()=>close());
  function entry(kind,text,sign){
    const b=btn(primary,'qAction',text,null,()=>choose(kind));
    icon(el(b,'qOrb'),sign);const block=el(b,'qText');el(block,'qLabel',text);const v=el(block,'qValue');icon(b,'next');
    return {b,v}
  }
  const modelAction=entry('model','切换模型','models'),effortAction=entry('effort','推理强度','effort');
  const qFoot=el(primary,'qFoot');
  const appearance=btn(qFoot,'qSettings','外观设置','gear',()=>settingsPage());el(appearance,'','外观设置');
  const mute=btn(qFoot,'qSound','菜单音效开关','music',setSound);
  const models=['6.3 Astra','6.2 Sol','6.2 Astra','6.1 Terra','6 Luna'];
  let kindOpen='';
  function home(focusFirst=true){
    resetBranch();compact=true;wrap.classList.add('compact');wrap.style.left=wrap.style.top='';
    quick.hidden=false;choices.hidden=true;primary.hidden=false;kindOpen='';watch=[];
    update();place();if(focusFirst)focus(modelAction.b)
  }
  function settingsPage(){
    compact=false;wrap.classList.remove('compact');wrap.style.left=wrap.style.top='';
    quick.hidden=true;place();activate(0,true);tone('page')
  }
  function collapseChoices(){
    choices.hidden=true;primary.hidden=false;focus(kindOpen==='effort'?effortAction.b:modelAction.b);kindOpen=''
  }
  function choose(kind){
    tone('page');
    if(!api.preview){
      if(sky.openPicker(kind,notify))close(false);
      else notify('未找到可用的输入框选择器，请打开对话后重试');
      return
    }
    const power=kind==='effort',items=power?sky.levels:models;
    kindOpen=kind;choices.replaceChildren();primary.hidden=true;choices.hidden=false;
    const head=el(choices,'qHeader');el(head,'',power?'推理强度':'切换模型');btn(head,'qClose','返回','cross',collapseChoices);
    const rows=items.map((name,i)=>{
      const b=btn(choices,'qPick',name,null,()=>{
        const max=name==='6 Luna'?4:5;
        sky.simulate(power?i:Math.min(Math.max(sky.effort(),0),max),power?sky.model():name);
        collapseChoices();tone('ok')
      });
      el(b,'',name);
      if(power)el(b,'qMeta',sky.names[i]);
      icon(b,'ok');pressed(b,power?sky.effort()===i:sky.model()===name);
      b.disabled=power&&sky.model()==='6 Luna'&&i===5;
      if(b.disabled)b.title='此模型不支持 Ultra';
      return b
    });
    focus(rows.find(e=>e.getAttribute('aria-pressed')==='true')||rows[0])
  }
  const nodes=sections.map(([sign,name],i)=>{
    const b=btn(nav,'disc',name,sign,()=>activate(i));el(b,'tip',name);
    b.style.setProperty('--i',i);b.title=name+' · '+(i+1);return b;
  });
  [1,2,3,4].forEach((n,i)=>{
    const b=btn(portrait,'socket p'+i,'前往'+sections[n][1],sections[n][0],()=>activate(n));
    b.tabIndex=-1;el(b,'leader');b.title=sections[n][1]
  });
  doc.body.append(hub);
  function tick(){const now=new Date();clock.textContent=fmt(now.getHours())+':'+fmt(now.getMinutes())}
  function notify(t){
    if(disposed)return;
    clearTimeout(toastTimer);toast.textContent=t;toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,2350)
  }
  function row(name,sign,cb,active){
    const i=list.childElementCount;
    const b=btn(list,'row',name,null,()=>{if(!pending)cb(i)});
    b.style.setProperty('--n',i);
    icon(el(b,'orb'),sign);el(b,'rowtitle',name);const end=el(b,'end');icon(end,'next');
    if(active)watch.push((s,w)=>pressed(b,active(s,w)));
    return b;
  }
  const eq=(s,p)=>Object.keys(p).every(k=>typeof p[k]==='object'?eq(s[k],p[k]):s[k]===p[k]);
  const match=s=>looks.findIndex(x=>eq(s,x.patch));
  function screen(s){
    hub.hidden=!s.enabled;
    hub.toggleAttribute('quiet',quiet());
    if(!s.enabled)close(false);
    if(wrap.hidden)return;
    updateArt();modelAction.v.textContent=sky.model()||'打开模型列表';
    effortAction.v.textContent=sky.levels[sky.effort()]||'打开档位选择';
    pressed(mute,sound);mute.title=sound?'关闭菜单音效':'开启菜单音效';
    const k=match(s);
    title.textContent=looks[k]?.name||'自定义';
    const v=s.ambientGlow?Math.round(api.sky.power()*100):0;
    bar.style.width=(compact?(sky.effort()+1)*100/6:v)+'%';points.textContent=v+' / 100';
    meter.title=compact?'推理强度 · '+(sky.levels[sky.effort()]||'未识别'):'光效强度 · '+v+'%';
    stateText.textContent=({idle:'待命',working:'处理中',editing:'编辑中',testing:'测试中',running:'运行中',approval:'等待确认',done:'已完成',error:'出错',stopped:'已停止'})[phase]||'待命';
    card.dataset.run=phase;
    for(const fn of watch)fn(s,s.wallpaper);
    if(!adjusting)for(const fn of details)fn(s,s.wallpaper);
  }
  function update(){screen(api.read())}
  function deliver(p){api.patch(p,true);update()}
  function place(){
    const sw=win.innerWidth,sh=win.innerHeight;
    const size=compact?Math.min(1.04,(sw-26)/406,(sh-52)/258):small()?Math.min(1,(sw-18)/352,(sh-40)/420):Math.min(.94,(sw-56)/908,(sh-(sh<610?42:132))/460);
    wrap.style.setProperty('--zoom',String(Math.floor(size*100)/100));
    if(!small())wrap.classList.remove('mobileDetail');
    else if(!pop.hidden&&sub>=0)wrap.classList.add('mobileDetail');
    if(!pop.hidden)locate()
  }
  function locate(){
    const r=list.children[sub];
    if(!r)return;
    const top=stack.offsetTop+r.offsetTop+r.offsetHeight*.5, y=Math.min(Math.max(top-32,0),414-pop.offsetHeight);
    pop.style.top=Math.round(y)+'px';pop.style.setProperty('--pointer',Math.round(top-y)+'px')
  }
  function resetBranch(){
    sub=-1;pop.hidden=true;pop.replaceChildren();details=[];adjusting=false;
    wrap.classList.remove('mobileDetail');for(const b of list.children)b.classList.remove('chosen');
    stage.removeAttribute('data-detail');
  }
  function back(sonic=true){
    const b=list.children[sub];resetBranch();if(sonic)tone('back');focus(b||nodes[cur])
  }
  function branch(i,title,detailsFn,first=false){
    if(!first&&!pop.hidden&&sub===i){back();return}
    resetBranch();sub=i;const b=list.children[i];b.classList.add('chosen');pop.hidden=false;
    stage.dataset.detail='1';
    const cap=el(pop,'subhead');el(cap,'name',title);
    btn(cap,'fold','返回上一级','cross',()=>back());
    const inner=el(pop,'inner');
    detailsFn(inner);update();place();
    if(!first){tone('page');if(small())focus(cap.lastElementChild)}
    if(!quiet())pop.animate([{opacity:0,transform:'perspective(900px) rotateY(-22deg) scaleX(.7) translateX(-18px)'},{opacity:1,transform:'perspective(900px) rotateY(0) scaleX(1) translateX(0)'}],{duration:245,easing:'cubic-bezier(.14,.78,.29,1)'});
  }
  function responder(p,apply,label='确认应用'){
    const f=el(p,'decision');
    btn(f,'yes',label,'ok',()=>{apply();tone('ok');back(false)});
    btn(f,'no','取消','cross',()=>back())
  }
  function gauge(p,label,number){
    const g=el(p,'gauge');el(g,'',label);const rail=el(g,'tube');el(rail,'').style.width=number+'%';el(g,'value',number+'%')
  }
  function describe(i,first){
    const item=looks[i],w=item.patch.wallpaper;
    branch(i,item.name,p=>{
      const art=el(p,'previewArt'),thumb=img(art,view,'');thumb.style.filter='brightness('+(1-w.dim/110)+') blur('+w.blur*.32+'px)';
      let old=-2;details.push(()=>{const n=api.sky.linked()?api.sky.index():-1;if(n!==old){thumb.src=n<0?view:api.sky.plates[n];old=n}});
      el(art,'word',item.en);
      const stats=el(p,'gauges');
      gauge(stats,'光效',item.patch.intensity);gauge(stats,'遮罩',w.dim);gauge(stats,'玻璃',item.patch.glassStrength);
      const confirmed=el(p,'applied');
      details.push(s=>{confirmed.textContent=eq(s,item.patch)?'已装备':'应用此界面预设？'});
      responder(p,()=>{deliver(item.patch);notify(item.name+'　·　已装备')})
    },first)
  }
  function slider(p,label,id,max=100,group='wallpaper'){
    const line=el(p,'range',null,'label');const headline=el(line,'label');el(headline,'',label);
    const out=el(headline,'value',null,'output'),control=el(line,'',null,'input');control.type='range';control.min=0;control.max=max;control.setAttribute('aria-label',label);
    function paint(v){control.value=v;control.style.setProperty('--pct',v*100/max+'%');out.textContent=v+(id==='blur'?' px':'%')}
    function data(){const v=Number(control.value);return group?{[group]:{[id]:v}}:{[id]:v}}
    details.push((s,w)=>paint((group?w:s)[id]));
    control.oninput=()=>{adjusting=true;paint(+control.value);api.patch(data(),false)};
    control.onchange=()=>{adjusting=false;deliver(data())};
    control.onblur=()=>{if(adjusting)control.onchange()}
  }
  function flag(p,label,id){
    const b=btn(p,'flag',label,null,()=>{deliver({[id]:!api.read()[id]});tone()});el(b,'',label);el(b,'knob');details.push(s=>pressed(b,s[id]))
  }
  function setSound(){
    sound=!sound;update();api.onSound?.(sound);if(sound)tone('open');notify(sound?'菜单音效已开启':'菜单音效已关闭')
  }
  function pick(i,id){
    const w=api.read().wallpaper,media=w.library.find(m=>m.file===files[id]);
    const label=['动态星环','静态星环','纯色背景'][id];
    branch(i,label,p=>{
      const art=el(p,'previewArt large');
      if(id!==2)img(art,view,'');else icon(art,'off');
      el(p,'desc',id===0?'1920 × 1080　/　20 s　/　30 fps':id===1?'1672 × 941　/　PNG':'关闭壁纸，保留图库');
      if(id===2||media)responder(p,()=>{
        deliver({wallpaper:media?{...media,enabled:true,scene:'',kind:id===0?'video':'image',position:'right',fit:'cover',recent:[media.file,...w.recent.filter(x=>x!==media.file)].slice(0,12)}:{enabled:false}});
        notify(label+'　·　已切换')
      },'应用壁纸');
      else {
        el(p,'desc','先导入随附的 '+(id===0?'MP4':'PNG')+' 文件');
        btn(p,'wide','打开图库',null,()=>{close(false);api.library()}).textContent='打开图库'
      }
    })
  }
  function build(){
    resetBranch();list.replaceChildren();watch=[];strip.replaceChildren();
    const caption=el(strip,'cat',sections[cur][1]);el(strip,'slot',fmt(cur+1)+' / 05');
    if(cur===0)looks.forEach((x,i)=>row(x.name,x.sign,()=>describe(i,false),s=>eq(s,x.patch)));
    if(cur===1){
      row('推理联动','sparkle',i=>branch(i,'推理联动',p=>{
        const sky=api.sky;
        const info=el(p,'skyInfo');
        const select=n=>{
          sky.preference(n);
          if(!sky.linked()){
            const w=api.read().wallpaper;
            deliver({wallpaper:{enabled:true,scene:'starway',fit:'cover',position:'right',recent:['starway',...w.recent.filter(f=>f!=='starway')].slice(0,12)}})
          }
          update();tone('ok')
        };
        const follow=btn(p,'select autoSky','跟随推理强度',null,()=>select(-1));
        el(follow,'','跟随推理强度');icon(follow,'ok');
        sky.names.forEach((name,n)=>{
          const b=btn(p,'select skyOption',name,null,()=>select(n));
          img(b,sky.plates[n],'');el(b,'',name);el(b,'grade',sky.levels[n]);icon(b,'ok');
          details.push(()=>pressed(b,sky.linked()&&sky.policy()===n))
        });
        details.push(()=>{
          const on=sky.linked(),k=sky.index(),auto=sky.policy()<0;
          pressed(follow,on&&auto);
          info.textContent=!on?'跟随推理或选择固定场景':(auto?(sky.known()?(api.preview?'模拟':'跟随')+' · '+sky.levels[k]:'未识别档位'):'本窗口固定')+'　/　'+sky.names[k]
        });
        el(p,'skyTip','点选图片仅切换场景，不改变模型设置。')
      }),(s,w)=>w.enabled&&w.scene==='starway');
      ['动态星环','静态星环','纯色背景'].forEach((title,i)=>row(title,['play','image','off'][i],n=>pick(n,i),(s,w)=>i===2?!w.enabled:w.enabled&&!w.scene&&w.file===files[i]));
      if(!api.preview)row('本地图库','folder',()=>{close(false);api.library()})
    }
    if(cur===2){
      row('光线与景深','light',i=>branch(i,'光线与景深',p=>{slider(p,'底色遮罩','dim',90);slider(p,'景深模糊','blur',24);slider(p,'对话蒙版','convOverlay',85)}));
      row('玻璃材质','glass',i=>branch(i,'玻璃材质',p=>{flag(p,'液态玻璃','liquidGlass');slider(p,'折射强度','glassStrength',100,'');slider(p,'面板浓度','panelAlpha');slider(p,'气泡浓度','bubbleAlpha')}));
      row('环境光晕','sparkle',i=>branch(i,'环境光晕',p=>{flag(p,'环境光晕','ambientGlow');slider(p,'光效强度','intensity',100,'');flag(p,'额度联动','quotaEffects');const hint=el(p,'skyTip');details.push(s=>{const q=sky.quota();hint.textContent=!s.quotaEffects?'使用原始亮度和速度':q===null?'暂无额度数据，保持原速':(api.preview?'模拟剩余 ':'额度剩余 ')+q+'% · 亮度与速度同步变化'})}));
    }
    if(cur===3){
      const motionToggle=row('背景动效','planet',()=>{
        sky.pauseMotion(!sky.paused());update();tone();
        notify(sky.paused()?'背景动效已暂停':sky.linked()&&sky.moving()?'背景动效已恢复':'在推理联动和顺滑动效下生效')
      });
      const indicator=motionToggle.lastElementChild;indicator.replaceChildren();el(indicator,'knob');watch.push(()=>pressed(motionToggle,!sky.paused()));
      row('界面动效','wave',i=>branch(i,'界面动效',p=>{
        ['关闭','轻微','顺滑','灵动'].forEach((txt,j)=>{
          const value=['off','reduced','smooth','ultra'][j];
          const b=btn(p,'select',txt,null,()=>{deliver({motionLevel:value});tone()});el(b,'',txt);icon(b,'ok');
          details.push(s=>pressed(b,s.motionLevel===value))
        })
      }));
      row('任务反馈','input',i=>branch(i,'任务反馈',p=>{
        flag(p,'任务流光','taskFlow');flag(p,'输入时暂停视频','inputPriority');
        btn(p,'wide','演示任务反馈',null,()=>{close(false);if(api.demo()===false)notify('请先打开一个对话')}).textContent='演示任务反馈'
      }));
      const b=row('菜单音效','music',setSound);const tail=b.lastElementChild;tail.replaceChildren();el(tail,'knob');watch.push(()=>pressed(b,sound));
    }
    if(cur===4){
      row('复制主题','copy',async()=>{
        if(pending)return;pending=true;
        try{await win.navigator.clipboard.writeText(__THEME__);notify('已复制「星环天梯」深色主题码');tone('ok')}
        catch{notify('剪贴板不可用，请复制主题文件全文')}
        finally{pending=false}
      });
      if(api.preview)row('欣赏壁纸','eye',()=>{close(false);api.zen()});
      else row('Prism 设置','gear',()=>{close(false);api.settings()});
      row('操作说明','book',i=>branch(i,'操作说明',p=>{
        for(const [a,b] of [['呼出','Alt + Shift + S'],['手势','Alt + 按住左键下划'],['分类','滚轮 / ↑ ↓ / 1–5'],['选择','Tab / 回车'],['返回','Esc / ←'],['移动','拖动左侧名字栏']]){
          const h=el(p,'guide');el(h,'',a);el(h,'',b)
        }
      }));
      row('收起','cross',()=>close())
    }
    update()
  }
  function activate(i,first=false){
    if(!first&&i===cur&&!pop.hidden){back();return}
    const prev=cur;cur=(i+5)%5;
    const pos=[0,75,150,225,300];
    nodes.forEach((b,k)=>{
      const idx=(k-cur+5)%5,was=(k-prev+5)%5;
      b.style.top=pos[idx]+'px';b.style.setProperty('--rank',idx);b.tabIndex=idx===0?0:-1;
      pressed(b,idx===0);b.getAnimations().forEach(a=>a.cancel());
      if(!quiet()){
        const steps=first?[{transform:'translateY('+(-pos[idx]*.56-34)+'px) scale(.3)',opacity:0},{transform:'translateY(4px) scale(1.06)',offset:.76,opacity:1},{transform:'none',opacity:1}]:
          Math.abs(idx-was)>=3?[{transform:'translateY('+(pos[was]-pos[idx])+'px)',opacity:.65},{transform:'translate(-13px,'+((pos[was]-pos[idx])*.96)+'px) scale(.6)',opacity:0,offset:.33},{transform:'translate(-12px,'+((idx>was?1:-1)*32)+'px) scale(.75)',opacity:0,offset:.5},{transform:'none',opacity:1}]:
          [{transform:'translateY('+(pos[was]-pos[idx])+'px)'},{transform:'translateY(-2px)',offset:.82},{transform:'none'}];
        b.animate(steps,{duration:first?315:310,delay:first?38*idx:0,easing:'cubic-bezier(.2,.71,.23,1)',fill:'backwards'})
      }
    });
    build();focus(nodes[cur]);if(!first)tone('page');
    if(!quiet())stack.animate([{opacity:0,transform:'translateX(-19px) scaleX(.58)'},{opacity:1,transform:'none'}],{duration:215,delay:first?150:80,fill:'backwards',easing:'cubic-bezier(.21,.8,.23,1)'})
  }
  function blocked(){return doc.querySelector('dialog[open],[aria-modal="true"]')||api.blocked?.()||!api.read().enabled}
  function open(first=false,at){
    if(disposed||blocked())return;
    clearTimeout(closeTimer);wrap.classList.remove('fading');hideArt(false);handle.hidden=false;
    if(wrap.hidden)oldFocus=doc.activeElement;
    wrap.hidden=false;hub.setAttribute('data-shown','');handle.setAttribute('aria-expanded','true');
    home();
    if(at&&win.innerWidth>885){
      const k=parseFloat(wrap.style.getPropertyValue('--zoom'));
      const tx=Math.max(206*k+18,Math.min(win.innerWidth-206*k-18,at.x+72*k));
      const ty=Math.max(132*k+12,Math.min(win.innerHeight-132*k-12,at.y+98*k));
      wrap.style.left=tx+'px';wrap.style.top=ty+'px'
    }else{wrap.style.left='';wrap.style.top=''}
    tick();clearInterval(clockTimer);clockTimer=setInterval(tick,15000);place();
    tone('open')
  }
  function close(restore=true){
    if(wrap.hidden||wrap.classList.contains('fading'))return;
    if(adjusting)focused()?.blur();
    clearInterval(clockTimer);wrap.classList.add('fading');hub.removeAttribute('data-shown');
    handle.setAttribute('aria-expanded','false');tone('close');
    if(restore&&oldFocus?.isConnected)focus(oldFocus);oldFocus=null;
    const end=()=>{wrap.hidden=true;wrap.classList.remove('fading');hideArt(false);resetBranch()};
    if(quiet()||doc.hidden)end();else closeTimer=setTimeout(end,165)
  }
  function toggle(){if(wrap.hidden||wrap.classList.contains('fading'))open();else close()}
  function flare(x,y){
    if(quiet())return;
    const mark=el(root,'flare');mark.style.left=x+'px';mark.style.top=y+'px';
    for(let i=0;i<7;i++){const shard=el(mark,'shard');shard.style.setProperty('--a',(i*360/7+14)+'deg');shard.style.setProperty('--r',(24+Math.random()*26)+'px')}
    setTimeout(()=>mark.remove(),510)
  }
  function gesture(e){
    if(!down||down.id!==e.pointerId)return;
    const dy=e.clientY-down.y,dx=e.clientX-down.x;
    if(down.kind==='move'){
      const halfX=wrap.offsetWidth/2+12,halfY=wrap.offsetHeight/2+6;
      const x=Math.min(win.innerWidth-halfX,Math.max(halfX,down.ox+dx)),y=Math.min(win.innerHeight-halfY,Math.max(halfY,down.oy+dy));
      wrap.style.left=x+'px';wrap.style.top=y+'px';return
    }
    if(Math.abs(dx)>56&&dy<40){stopGesture();return}
    if(dy>6&&down.kind==='handle')handle.style.setProperty('--pull',Math.min(28,dy*.54)+'px');
    if(dy>48&&Math.abs(dx)<dy*.82){
      const start=down;stopGesture();blockedClick=start.kind==='handle';flare(start.x,start.y);open(false,start.kind==='air'?start:null)
    }
  }
  function stopGesture(){down=null;handle.style.removeProperty('--pull')}
  listen(handle,'pointerdown',e=>{if(e.button!==0)return;blockedClick=false;down={id:e.pointerId,x:e.clientX,y:e.clientY,kind:'handle'};handle.setPointerCapture(e.pointerId)});
  listen(handle,'contextmenu',e=>{e.preventDefault();e.stopPropagation();close(false);handle.hidden=true;notify('已隐藏　·　Alt + Shift + S 恢复')});
  listen(top,'pointerdown',e=>{
    if(e.button!==0||small())return;
    const r=wrap.getBoundingClientRect();top.setPointerCapture(e.pointerId);down={id:e.pointerId,x:e.clientX,y:e.clientY,ox:r.left+r.width/2,oy:r.top+r.height/2,kind:'move'}
  });
  listen(doc,'pointerdown',e=>{
    if(e.composedPath().includes(hub))return;
    if(api.preview&&e.target.closest?.('#effort')&&compact&&gallery.hidden){
      if(!choices.hidden)collapseChoices();
      return
    }
    const empty=e.button===0&&(e.altKey||api.blank?.(e.target))&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.target.closest?.('input,textarea,a,button,select,[contenteditable],[role=button],dialog,[aria-modal=true],pre,code')&&!blocked();
    if(!wrap.hidden)close(false);
    if(empty){down={id:e.pointerId,x:e.clientX,y:e.clientY,kind:'air'};if(e.altKey)e.preventDefault()}
  },{capture:true});
  listen(doc,'pointermove',gesture,{capture:true});listen(doc,'pointerup',stopGesture,{capture:true});listen(doc,'pointercancel',stopGesture,{capture:true});
  listen(win,'blur',stopGesture);
  listen(stage,'pointerdown',e=>{if(e.button===0&&e.target.closest?.('button'))flare(e.clientX,e.clientY)});
  listen(stage,'wheel',e=>{
    if(compact||!gallery.hidden||Math.abs(e.deltaY)<2||e.ctrlKey||e.target.closest('input,.branch'))return;
    e.preventDefault();e.stopPropagation();
    const now=performance.now();if(now-lastWheel<260)return;
    lastWheel=now;activate(cur+(e.deltaY>0?1:-1))
  },{passive:false});
  listen(doc,'focusin',e=>{if(!wrap.hidden&&!e.composedPath().includes(hub)&&!(api.preview&&compact&&gallery.hidden&&e.target.closest?.('#effort')))close(false)});
  listen(win,'resize',()=>{wrap.style.left='';wrap.style.top='';place()});
  listen(win,'keydown',e=>{
    if(e.defaultPrevented||e.isComposing||!api.read().enabled)return;
    const inside=e.composedPath().includes(hub);
    if(e.altKey&&e.shiftKey&&!e.metaKey&&!e.ctrlKey&&e.code==='KeyS'&&!blocked()){e.preventDefault();e.stopPropagation();if(!e.repeat)toggle();return}
    if(!inside||wrap.hidden||e.ctrlKey||e.altKey||e.metaKey)return;
    const active=focused();
    if(!gallery.hidden){
      if(e.key==='Escape')hideArt();
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angle(facing+(e.key==='ArrowRight'?1:-1));focus(directions[facing])}
      else return
    }
    else if(compact){
      if(e.key==='Escape'){if(choices.hidden)close();else collapseChoices()}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        const rows=[...(choices.hidden?primary:choices).querySelectorAll('button:not(:disabled)')],n=e.key==='ArrowDown'?1:-1;
        focus(rows[(rows.indexOf(active)+n+rows.length)%rows.length])
      }else if(choices.hidden&&e.key==='1')choose('model');
      else if(choices.hidden&&e.key==='2')choose('effort');
      else if(choices.hidden&&e.key===',')settingsPage();
      else return
    }
    else if(e.key==='Escape'){if(pop.hidden)home();else back()}
    else if(active?.tagName==='INPUT')return;
    else if(e.key==='ArrowLeft'){if(!pop.hidden)back();else focus(nodes[cur])}
    else if(e.key==='ArrowRight'){if(pop.hidden&&list.contains(active))active.click();else if(pop.hidden)focus(list.firstElementChild);else focus(pop.querySelector('input,.yes,.wide,.flag,.select')||pop.querySelector('button'))}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const n=e.key==='ArrowDown'?1:-1;
      if(list.contains(active)){const a=[...list.children];focus(a[(a.indexOf(active)+n+a.length)%a.length])}
      else if(pop.contains(active)){const a=[...pop.querySelectorAll('button,input')];focus(a[(a.indexOf(active)+n+a.length)%a.length])}
      else activate(cur+n)
    }else if(/^[1-5]$/.test(e.key))activate(Number(e.key)-1);else return;
    e.preventDefault();e.stopPropagation()
  },{capture:true});
  update();
  return {open,close,toggle,update,setSound,getSound:()=>sound,setPhase(v){if(phase!==v){phase=v;update()}},
    destroy(){disposed=true;clearInterval(clockTimer);clearTimeout(closeTimer);clearTimeout(toastTimer);ac.abort();ctx?.close().catch(()=>{});hub.remove()}}
}
