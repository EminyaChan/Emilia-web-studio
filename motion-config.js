export const defaultMotion={
 textDuration:820,textDelay:115,textRise:24,textTrigger:.78,textEffect:'rise',textGradient:true,textSections:{},
 cardEffect:'expand',cardDuration:470,cardHover:true,scrollDamping:.14,
 desktopVideo:'/assets/eas-unlock-scroll-hd.mp4',mobileVideo:'/assets/eas-unlock-scroll-mobile-hd.mp4',
 videoStart:0,videoEnd:0,idleRate:1,filmLength:1,idlePlay:true,autoFollowFilm:true,glowMode:'original',fadeDuration:.8
};
export const videoPath='/api/editor?action=video&id=';
export const videoId=/^[a-f0-9]{40}\.mp4$/;
export function validateMotion(input){
 if(input===undefined)return {...defaultMotion};
 if(!input||typeof input!=='object'||Array.isArray(input))return null;
 const p={...defaultMotion};
 const limits={textDuration:[150,2000],textDelay:[0,400],textRise:[0,60],textTrigger:[.45,.98],cardDuration:[100,1200],
 scrollDamping:[.05,1],videoStart:[0,300],videoEnd:[0,300],idleRate:[.25,2],filmLength:[.55,1.5],fadeDuration:[.2,3]};
 const choices={textEffect:['rise','fade','none'],cardEffect:['expand','fade','none'],glowMode:['original','fade']};
 for(const [k,v] of Object.entries(input)){
  if(k==='textGradient'){if(typeof v!=='boolean')return null;p[k]=v;}
  else if(k==='textSections'){
   if(!v||typeof v!=='object'||Array.isArray(v))return null;
   const ids=['nav','hero','selected','brand','projects','case','services','pricing','process','about','faq','contact'];
   const keys=['textDuration','textDelay','textRise','textTrigger'];
   p[k]={};
   for(const [id,opts] of Object.entries(v)){
    if(!ids.includes(id)||!opts||typeof opts!=='object'||Array.isArray(opts))return null;
    const section={};
    for(const [name,val] of Object.entries(opts)){
     if(name==='textEffect'){if(!['gradient','rise','fade','none'].includes(val))return null;}
     else if(!keys.includes(name)||typeof val!=='number'||!Number.isFinite(val)||val<limits[name][0]||val>limits[name][1])return null;
     section[name]=val;
    }
    if(Object.keys(section).length)p[k][id]=section;
   }
  }
  else if(k in limits){const [lo,hi]=limits[k];if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)return null;p[k]=v;}
  else if(k in choices){if(!choices[k].includes(v))return null;p[k]=v;}
  else if(k==='cardHover'||k==='idlePlay'||k==='autoFollowFilm'){if(typeof v!=='boolean')return null;p[k]=v;}
  else if(k==='desktopVideo'||k==='mobileVideo'){
   if(typeof v!=='string'||v.length>1700||/[\\\s\x00-\x1f]/.test(v))return null;
   if(v.startsWith(videoPath)){if(!videoId.test(v.slice(videoPath.length)))return null;}
   else if(v!==defaultMotion.desktopVideo&&v!==defaultMotion.mobileVideo){
    try{const url=new URL(v);if(url.protocol!=='https:'||url.username||url.password)return null;}catch{return null;}
   }
   p[k]=v;
  }
 }
 if(p.videoEnd!==0&&p.videoEnd<p.videoStart+.25)return null;
 return p;
}
