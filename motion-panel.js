window.emiliaUploadVideo=async(file,progress)=>{
 const give=(v)=>progress?.(v);
 if(!file||file.size>60*1024*1024||!(file.type==='video/mp4'||(!file.type&&/\.mp4$/i.test(file.name))))throw Error('请选择 60 MiB 以内的 MP4。');
 const response=await fetch('/api/editor?action=video-upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({size:file.size})});
 const data=await response.json();if(!response.ok)throw Error(response.status===401?'登录已过期，请刷新后登录。':'无法开始上传，或改用 MP4 链接。');
 const url=new URL(data.uploadUrl);if(url.protocol!=='https:'||!/(?:^|\.)vercel-storage\.com$/.test(url.hostname))throw Error('上传地址未验证。');
 await new Promise((resolve,reject)=>{
  const x=new XMLHttpRequest();x.open('PUT',url.href);x.setRequestHeader('Content-Type','video/mp4');
  x.upload.onprogress=e=>{if(e.lengthComputable)give(e.loaded/e.total)};
  x.onload=()=>x.status>=200&&x.status<300?resolve():reject(Error('影片上传没完成，请重试或使用 MP4 链接。'));
  x.onerror=()=>reject(Error('网络中断，请重试或使用 MP4 链接。'));
  x.ontimeout=()=>reject(Error('上传超时，请重试。'));x.timeout=180000;
  x.send(file.type==='video/mp4'?file:new Blob([file],{type:'video/mp4'}));
 });
 give(1);return data.url;
};
window.mountEmiliaMotion=(container,draft,changed,api,working)=>{
 const E=(tag,copy)=>{const e=document.createElement(tag);if(copy)e.textContent=copy;return e};
 const B=(label,fn)=>{const e=E('button',label);e.type='button';e.onclick=fn;return e};
 const defs={textDuration:820,textDelay:115,textRise:24,textTrigger:.78,textEffect:'rise',textGradient:true,textSections:{},cardEffect:'expand',cardDuration:470,cardHover:true,scrollDamping:.14,desktopVideo:'/assets/eas-unlock-scroll-hd.mp4',mobileVideo:'/assets/eas-unlock-scroll-mobile-hd.mp4',videoStart:0,videoEnd:0,idleRate:1,filmLength:1,idlePlay:true,autoFollowFilm:true,glowMode:'original',fadeDuration:.8};
 const value=k=>draft[k]??defs[k],save=(k,v)=>{draft[k]=v;changed();};
 const page=E('section');page.className='panel motion-panel';
 page.append(E('h2','动效工作台'),E('p','先试效果，再点页面底部的「更新预览站」。不会改正式网站。'));
 let grid;
 function group(label,open=false){const box=E('details');box.open=open;grid=E('div');grid.className='grid';box.append(E('summary',label),grid);page.append(box);return box}
 const refresh=[];
 function field(k,label,spec,scale=1){
   const wrap=E('label');wrap.className='row';wrap.append(E('span',label));
   const select=Array.isArray(spec)&&typeof spec[0]==='string';const n=E(select?'select':'input');
   if(select){for(let i=0;i<spec.length;i+=2)n.add(new Option(spec[i+1],spec[i]));}
   else if(spec===true){n.type='checkbox';n.style.width='auto';n.style.justifySelf='start';}
   else{n.type='number';[n.min,n.max,n.step]=spec;n.inputMode='decimal';}
   const show=()=>{if(n.type==='checkbox')n.checked=value(k);else n.value=select?value(k):Number((value(k)/scale).toFixed(3))};
   n.onchange=()=>{if(select)save(k,n.value);else if(n.type==='checkbox')save(k,n.checked);else if(n.validity.valid&&Number.isFinite(n.valueAsNumber))save(k,+(n.valueAsNumber*scale).toFixed(5));else show()};
   show();refresh.push(show);wrap.append(n);grid.append(wrap);
 }
 group('01　全站默认文字动效',true);
 field('textEffect','效果',['rise','上浮淡入','fade','只淡入','none','关闭入场效果']);
 field('textGradient','加上紫粉渐层扫过文字',true);
 field('textDuration','入场时长（秒）',[.15,2,.01],1000);
 field('textDelay','每项错开（秒）',[0,.4,.005],1000);
 field('textRise','上浮距离（像素）',[0,60,1]);
 field('textTrigger','滚到屏幕的哪个位置触发（%）',[45,98,1],.01);
 const parts=[
  ['nav','顶部导航','Emilia Art Studio · Work · WhatsApp','#top'],
  ['hero','首页首屏','Emilia Art Studio · 首屏简介','#story'],
  ['selected','影片前的精选作品','Selected work / 精选作品','#process'],
  ['brand','品牌宣言','Make it clear. Make it memorable.','#manifesto'],
  ['projects','作品与案例列表','Projects & case studies / 项目与案例','#work'],
  ['case','点开作品后的详情','案例标题、介绍与详情文字','#work'],
  ['services','服务区','What I do / 创意服务','#services'],
  ['pricing','报价与配套','Website · Social Monthly · One-time Design','#studio-pricing'],
  ['process','合作流程','How a project runs / 合作流程','#workflow'],
  ['about','关于我','I’m Emilia. / 我是 Emilia。','#about'],
  ['faq','常见问题','FAQ / 常见问题','#faq'],
  ['contact','联系与页脚','Contact / 联系我','#contact']
 ];
 const partBox=group('02　分区标题与文字：选择你要调的位置',true);
 const part=E('select');part.id='motion-text-zone';part.setAttribute('aria-label','网页位置');
 for(const [id,label] of parts)part.add(new Option(label,id));
 const partLabel=E('label');partLabel.className='row';partLabel.append(E('span','网页位置'),part);
 const location=E('p');location.className='meta';
 const fields=E('div');fields.className='grid';
 const demo=E('div');demo.className='motion-live';const demoTitle=E('strong');const demoText=E('p','这里只试播当前所选的网页分区，不会发布。');demo.append(demoTitle,demoText);
 const overrideSpec=[
  ['textDuration','入场时长（秒）',.15,2,.01,1000],
  ['textDelay','每项错开（秒）',0,.4,.005,1000],
  ['textRise','上浮距离（像素）',0,60,1,1],
  ['textTrigger','滚到屏幕的哪个位置触发（%）',45,98,1,.01]
 ];
 function section(){return draft.textSections?.[part.value]??{}}
 function patchSection(key,v){
  const id=part.value, next={...section()};
  if(v===undefined)delete next[key];else next[key]=v;
  const sections={...(draft.textSections||{})};
  if(Object.keys(next).length)sections[id]=next;else delete sections[id];
  save('textSections',sections);
 }
 function refreshPart(){
  const [id,label,example,anchor]=parts.find(([id])=>id===part.value);
  demoTitle.textContent=example;
  const link=E('a','去网页看看');link.href='/'+anchor;link.target='_blank';link.rel='noopener noreferrer';
  location.replaceChildren(document.createTextNode('控制「'+label+'」：'+example+'。 '),link);
  const opts=section();
  const mode=E('select');mode.setAttribute('aria-label','这一区的文字效果');
  for(const [v,t] of [['','沿用全站'],['gradient','渐层上浮'],['rise','只上浮淡入'],['fade','只淡入'],['none','关闭这段动效']])mode.add(new Option(t,v));
  mode.value=opts.textEffect??'';mode.onchange=()=>patchSection('textEffect',mode.value||undefined);
  const wrap=E('label');wrap.className='row';wrap.append(E('span','这一区的文字效果'),mode);fields.replaceChildren(wrap);
  for(const [k,title,min,max,step,scale] of overrideSpec){
   const row=E('label');row.className='row';const input=E('input');input.type='number';input.min=min;input.max=max;input.step=step;input.inputMode='decimal';
   input.placeholder='全站 '+Number((value(k)/scale).toFixed(3));input.value=opts[k]===undefined?'':Number((opts[k]/scale).toFixed(3));
   input.onchange=()=>{if(input.value==='')patchSection(k,undefined);else if(input.validity.valid&&Number.isFinite(input.valueAsNumber))patchSection(k,+(input.valueAsNumber*scale).toFixed(5));else refreshPart()};
   row.append(E('span',title),input);fields.append(row);
  }
 }
 part.onchange=refreshPart;refreshPart();refresh.push(refreshPart);
 partBox.append(partLabel,location,fields,E('p','数值留空就用全站设置。导航、首屏和品牌宣言保留原本的运镜；渐层叠在原动效上。'),demo,B('试播这个分区的文字',()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const opt=section(),mode=opt.textEffect||value('textEffect');
  if(mode==='none')return;
  const gradient=mode==='gradient'||(!opt.textEffect&&value('textGradient'));
  for(const [i,n] of [demoTitle,demoText].entries()){
   n.getAnimations().forEach(a=>a.cancel());
   n.classList.toggle('motion-preview-gradient',gradient);
   const a=n.animate([{opacity:.15,translate:'0 '+(mode==='fade'?0:(opt.textRise??value('textRise')))+'px',backgroundPosition:'100% 0'},{opacity:1,translate:'0 0',backgroundPosition:'0 0'}],{duration:opt.textDuration??value('textDuration'),delay:i*(opt.textDelay??value('textDelay')),fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
   a.finished.then(()=>n.classList.remove('motion-preview-gradient'),()=>{});
  }
 }));
 group('03　首屏作品卡片、案例展开与网页滚动',true);
 field('cardEffect','打开案例',['expand','原位展开','fade','淡入详情','none','无过渡']);
 field('cardDuration','案例展开时长（秒）',[.1,1.2,.01],1000);
 field('cardHover','首屏卡片悬停动效',true);
 field('scrollDamping','滚动跟手程度（越高越直接）',[.05,1,.01]);
 const film=group('04　首屏影片与白色片尾',true);
 field('filmLength','滚完整段影片所需距离（倍率）',[.55,1.5,.01]);
 field('videoStart','起播位置（秒）',[0,300,.1]);
 field('videoEnd','结束位置（秒，0 = 完整片尾）',[0,300,.1]);
 field('idlePlay','停手时继续播',true);
 field('autoFollowFilm','停手后跟着影片自动滚到案例',true);
 field('idleRate','停手时播放速度（×）',[.25,2,.01]);
 field('glowMode','片尾光效',['original','保留原视频','fade','追加淡白']);
 field('fadeDuration','追加淡白时长（秒）',[.2,3,.1]);
 const row=E('div');row.className='buttons motion-actions';const note=E('p');note.className='meta';note.setAttribute('role','status');
 let device='desktopVideo';
 const url=E('input');url.type='url';url.placeholder='https://…/video.mp4';url.setAttribute('aria-label','影片 MP4 链接');
 const urlLabel=E('label');urlLabel.className='row';urlLabel.append(E('span','粘贴 MP4 直链，或上传视频文件'),url);
 const preview=E('video');preview.controls=true;preview.playsInline=true;preview.muted=true;preview.preload='none';preview.hidden=true;
 const desktop=B('电脑片源',()=>switchTo('desktopVideo')),mobile=B('手机片源',()=>switchTo('mobileVideo'));
 function switchTo(k){
  device=k;desktop.setAttribute('aria-pressed',String(k==='desktopVideo'));mobile.setAttribute('aria-pressed',String(k==='mobileVideo'));
  url.value=value(k);preview.pause();preview.removeAttribute('src');preview.load();preview.hidden=true;note.textContent='';
 }
 function commit(){
  const s=url.value.trim();
  if(!/^https:\/\/[^\s]+$/i.test(s)&&!/^\/assets\/[\w.-]+\.mp4$/.test(s)&&!/^\/api\/editor\?action=video&id=[a-f\d]{40}\.mp4$/.test(s)){note.textContent='请贴可以直接播放的 HTTPS MP4 链接。';return false;}
  if(s!==value(device))save(device,s);return true;
 }
 url.onchange=commit;url.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit();}};
 preview.onloadedmetadata=()=>{if(value('videoStart')<preview.duration)preview.currentTime=value('videoStart');preview.playbackRate=value('idleRate');};
 preview.ontimeupdate=()=>{const end=value('videoEnd');if(end>value('videoStart')&&preview.currentTime>=end)preview.pause()};
 preview.onerror=()=>{note.textContent='试播失败，请确认是可打开的 MP4 直链。';};
 const file=E('input');file.type='file';file.accept='video/mp4,.mp4';file.hidden=true;
 const upload=B('上传 MP4',()=>file.click());
 file.onchange=async()=>{
   const f=file.files[0],k=device;file.value='';if(!f)return;upload.disabled=true;working(1);note.textContent='准备上传…';
   try{const v=await window.emiliaUploadVideo(f,x=>note.textContent='上传 '+Math.round(100*x)+'%');save(k,v);if(device===k)url.value=v;note.textContent='已上传。试播确认后，再更新预览站。'}
   catch(e){note.textContent=e.message||'上传失败。'}finally{upload.disabled=false;working(-1);}
 };
 row.append(desktop,mobile,B('试播',()=>{
  if(!commit())return;
  if(value('videoEnd')&&value('videoEnd')<value('videoStart')+.25){note.textContent='结束时间至少比起播晚 0.25 秒。';return}
  preview.hidden=false;preview.src=value(device);note.textContent='';preview.play().catch(()=>{});
 }),upload,file);
 film.append(row,urlLabel,E('p','最多 60 MiB。横版和竖版可分开换。选取起止时间只改变网页播放区间，不改原文件。'),note,preview);switchTo(device);
 const buttons=E('div');buttons.className='buttons';
 const cardDemo=E('span','案例卡片');cardDemo.className='motion-card';
 buttons.append(B('试案例展开',()=>{
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&value('cardEffect')!=='none')cardDemo.animate([{opacity:.2,scale:value('cardEffect')==='expand'?.72:1},{opacity:1,scale:1}],{duration:value('cardDuration'),easing:'cubic-bezier(.22,1,.36,1)'});
 }),cardDemo,B('恢复默认动效',()=>{
  if(!confirm('恢复动效和视频的默认设置？'))return;
  Object.assign(draft,defs,{textSections:{}});refresh.forEach(f=>f());switchTo(device);changed();
 }));page.append(buttons);container.replaceChildren(page);
};
