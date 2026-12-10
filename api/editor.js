import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {get,put,issueSignedToken,presignUrl,head} from '@vercel/blob';
import base from '../defaults.js';
import {defaultMotion,validateMotion,videoPath,videoId} from '../motion-config.js';
const defaults={...base,motion:defaultMotion};

const statePath='studio/preview-content.json';
const cookie='__Host-emilia-preview-editor';
const sessionSeconds=12*60*60;
const secret=()=>process.env.EMILIA_EDITOR_PASS||'';
const hash=x=>createHash('sha256').update(x).digest();
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&timingSafeEqual(hash(a),hash(b));
const signature=v=>createHmac('sha256',secret()).update('emilia-preview/v1/'+v).digest('base64url');
const auth=req=>{
 const value=req.headers.cookie?.match(/(?:^|;\s*)__Host-emilia-preview-editor=([^;]+)/)?.[1]||'';
 const [until,nonce,mac]=value.split('.');
 return secret().length>=32&&/^\d{10}$/.test(until)&&/^[a-f0-9]{24}$/.test(nonce||'')&&
 Number(until)>Date.now()/1000&&same(mac,signature(until+'.'+nonce));
};
const options={access:'private'};
const assets=/^[a-f0-9]{32}\.(?:jpg|png|webp|gif)$/;
const imgApi='/api/editor?action=media&id=';
const json=(res,status,data)=>res.status(status).json(data);
const message=(res,status,error)=>json(res,status,{error});
const text=(v,limit)=>typeof v==='string'&&v.trim().length&&v.length<=limit;
function safeImage(v){
 if(typeof v!=='string'||v.length>1800||/[\\\s\x00-\x1f]/.test(v))return false;
 if(v.startsWith(imgApi))return assets.test(v.slice(imgApi.length));
 try{const url=new URL(v);return url.protocol==='https:'&&!url.username&&!url.password}catch{return false}
}
function clean(input){
 if(!input||typeof input!=='object')return;
 const motion=validateMotion(input.motion);if(!motion)return;
 const state={fields:{},cases:{},motion};
 for(const [k,d] of Object.entries(defaults.fields)){
  const v=input.fields?.[k]??d;
  if(k==='heroImage'?!safeImage(v):!text(v,/Text/.test(k)?1800:240))return;
  state.fields[k]=v;
 }
 for(const [slug,original] of Object.entries(defaults.cases)){
  const data=input.cases?.[slug]??original;
  if(!data||!Array.isArray(data.media)||!data.media.length||data.media.length>15||!data.media.every(safeImage))return;
  const row={media:data.media};
  for(const k of ['title','zh','enText','zhText']){
   if(!text(data[k],k.endsWith('Text')?1800:240))return;
   row[k]=data[k];
  }
  state.cases[slug]=row;
 }
 return state;
}
function decodeImage(data){
 const m=typeof data==='string'&&data.match(/^data:(image\/(jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/);
 if(!m||m[3].length>3495256)return;
 const b=Buffer.from(m[3],'base64');
 if(b.length<12||b.length>2.5*1024*1024)return;
 const ext=m[2], h=b.subarray(0,12).toString('latin1');
 if(!(ext==='jpeg'?b[0]===255&&b[1]===216&&b[2]===255:ext==='png'?b.subarray(0,8).toString('hex')==='89504e470d0a1a0a':ext==='gif'?/^GIF8[79]a/.test(h):h.startsWith('RIFF')&&h.slice(8)==='WEBP'))return;
 return {buf:b,mime:m[1],ext:ext==='jpeg'?'jpg':ext};
}
async function readContent(publicRead=false){
 // One store document for all editable data. Public reads reuse a short edge cache.
 const blob=await get(statePath,{...options,useCache:publicRead});
 if(!blob)return defaults;
 if(blob.statusCode!==200)throw Error('Storage read failed');
 const state=JSON.parse(await new Response(blob.stream).text());
 return clean(state)||defaults;
}
function fromSameSite(req){
 return req.headers.origin==='https://'+req.headers.host&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin');
}
export default async function handler(req,res){
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Robots-Tag','noindex');
 const action=req.query.action||'state', method=req.method;
 if(typeof action!=='string')return message(res,400,'Invalid action');
 try{
  if(method==='GET'&&action==='media'){
    const id=req.query.id;if(typeof id!=='string'||!assets.test(id))return message(res,404,'Image not found');
    const b=await get('studio/media/'+id,options);
    if(b?.statusCode!==200)return message(res,404,'Image not found');
    res.statusCode=200;res.setHeader('Content-Type',b.blob.contentType);
    res.setHeader('Cache-Control','public, max-age=31536000, immutable');
    await pipeline(Readable.fromWeb(b.stream),res);return;
  }
  if((method==='GET'||method==='HEAD')&&action==='video'){
    const id=req.query.id;if(typeof id!=='string'||!videoId.test(id))return message(res,404,'Video not found');
    if(!auth(req)){
      const {motion}=await readContent(false);
      if(![motion.desktopVideo,motion.mobileVideo].includes(videoPath+id))return message(res,404,'Video not found');
    }
    const pathname='studio/video/'+id;
    const operation=method==='HEAD'?'head':'get';
    const token=await issueSignedToken({pathname,operations:[operation],validUntil:Date.now()+60*60*1000});
    const {presignedUrl}=await presignUrl(token,{operation,pathname,access:'private'});
    res.setHeader('Cache-Control','private, max-age=180');res.statusCode=307;res.setHeader('Location',presignedUrl);res.end();return;
  }
  if(method==='GET'&&action==='public'){
    let content;try{content=await readContent(false)}catch{content=defaults}
    res.setHeader('Cache-Control','public, max-age=0, s-maxage=12, stale-while-revalidate=15');
    return json(res,200,{content});
  }
  const verified=auth(req);
  if(method==='GET'&&action==='state'){
    if(!verified)return json(res,200,{authenticated:false});
    return json(res,200,{authenticated:true,content:await readContent(false)});
  }
  if(!['POST','PUT'].includes(method))return message(res,405,'Method not allowed');
  if(!fromSameSite(req)||!(req.headers['content-type']||'').startsWith('application/json'))return message(res,403,'Same-origin JSON required');
  if(method==='POST'&&action==='login'){
    if(secret().length<32)return message(res,503,'Editor not configured');
    if(!same(req.body?.password,secret()))return message(res,401,'Incorrect passcode');
    const prefix=(Math.floor(Date.now()/1000)+sessionSeconds)+'.'+randomBytes(12).toString('hex');
    res.setHeader('Set-Cookie',cookie+'='+prefix+'.'+signature(prefix)+'; Max-Age='+sessionSeconds+'; Path=/; HttpOnly; Secure; SameSite=Strict');
    return json(res,200,{authenticated:true});
  }
  if(method==='POST'&&action==='logout'){
    res.setHeader('Set-Cookie',cookie+'=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict');
    return json(res,200,{authenticated:false});
  }
  if(!verified)return message(res,401,'Login required');
  if(method==='PUT'&&action==='state'){
    const body=req.body;
    if(body&&body.motion===undefined)body.motion=(await readContent()).motion;
    const content=clean(body);if(!content)return message(res,422,'Check the text and image links');
    for(const source of new Set([content.motion.desktopVideo,content.motion.mobileVideo])){
      if(source.startsWith(videoPath)){
        const info=await head('studio/video/'+source.slice(videoPath.length));
        if(info.contentType!=='video/mp4')return message(res,422,'Video is not an MP4');
      }
    }
    await put(statePath,JSON.stringify(content),{...options,allowOverwrite:true,contentType:'application/json'});
    return json(res,200,{content});
  }
  if(method==='POST'&&action==='video-upload'){
    const size=req.body?.size;
    if(!Number.isSafeInteger(size)||size<1||size>60*1024*1024)return message(res,422,'MP4 file must be under 60 MiB');
    const id=randomBytes(20).toString('hex')+'.mp4', pathname='studio/video/'+id;
    const constraints={allowedContentTypes:['video/mp4'],maximumSizeInBytes:size};
    const token=await issueSignedToken({pathname,operations:['put'],validUntil:Date.now()+15*60*1000,...constraints});
    const {presignedUrl}=await presignUrl(token,{operation:'put',pathname,access:'private',addRandomSuffix:false,...constraints});
    return json(res,200,{uploadUrl:presignedUrl,url:videoPath+id});
  }
  if(method==='POST'&&action==='upload'){
    const image=decodeImage(req.body?.data);if(!image)return message(res,422,'Use a supported image up to 2.5 MiB');
    const id=createHash('sha256').update(image.buf).digest('hex').slice(0,32)+'.'+image.ext;
    await put('studio/media/'+id,image.buf,{...options,allowOverwrite:true,contentType:image.mime});
    return json(res,200,{url:imgApi+id});
  }
  return message(res,404,'Unknown action');
 }catch(e){
  console.error('Emilia editor request failed',e?.name||'Error');
  if(res.headersSent){res.destroy();return}
  return message(res,503,'Preview storage unavailable, please retry');
 }
}
