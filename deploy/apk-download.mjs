import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';import {APP_VERSION} from '../shared/config.mjs';
// The standalone daily build is published as an immutable Git object.
async function androidAsset(){
 if(APP_VERSION==='2.9.3')return {
  url:'https://raw.githubusercontent.com/yinyueQvQ/orbit-life/3a15b30e5ae81d405e8880e979e17784548c2c44/Orbit-Life-Android.apk',
  size:38142047,digest:'sha256:24e5a38546f08c8424534484735a56d2402cae539c6204398a6ac36fc84bbfef'
 };
 const metadata=await fetch('https://api.github.com/repos/yinyueQvQ/orbit-life/releases/tags/v'+APP_VERSION,{headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
 if(!metadata.ok)throw Error('新版安装包正在准备，请稍后重试');
 const release=await metadata.json(),asset=release.assets.find(a=>a.name==='Orbit-Life-Android.apk');
 if(!asset||!/^sha256:[a-f0-9]{64}$/.test(asset.digest||'')||asset.size>80000000)throw Error('安装包校验信息尚未就绪');
 return {...asset,url:'https://github.com/yinyueQvQ/orbit-life/releases/download/v'+APP_VERSION+'/Orbit-Life-Android.apk'};
}
let pending;
export async function ensureApk(dataDir){
 const dir=path.join(dataDir,'downloads'),file=path.join(dir,'Orbit-Life-Android-'+APP_VERSION+'.apk');
 try{const stat=await fs.stat(file);if(stat.size>1000000)return {file,size:stat.size}}catch{}
 if(!pending)pending=(async()=>{const asset=await androidAsset();const response=await fetch(asset.url,{signal:AbortSignal.timeout(120000)});if(!response.ok)throw Error('安装包获取失败，请稍后重试');const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length!==asset.size||'sha256:'+createHash('sha256').update(bytes).digest('hex')!==asset.digest)throw Error('安装包校验失败，已停止下载');await fs.mkdir(dir,{recursive:true});await fs.writeFile(file+'.part',bytes);await fs.rename(file+'.part',file);return {file,size:bytes.length};})().finally(()=>{pending=null});
 return pending;
}
