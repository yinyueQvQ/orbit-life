import { chunkSize, filePrefix, maxFileSize } from '../shared/memos.mjs';
import { api } from './api.mjs';


function encode(bytes) {
 let raw = '';
 for (let i=0; i<bytes.length; i+=16384) raw += String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(raw);
}

export async function pickFiles(input) {
 const items = input ? Array.from(input) : [await window.OrbitMobile.pickFile()];
 return Promise.all(items.map(async item => {
  if (item.size > maxFileSize) throw Error('单个文件不能超过 8 MB');
  const bytes = item.base64 !== undefined ? Uint8Array.from(atob(item.base64), c=>c.charCodeAt(0)) : new Uint8Array(await item.arrayBuffer());
  if (!bytes.length || bytes.length > maxFileSize || item.name.length>180) throw Error('请选择非空、8 MB 以内且文件名不超过 180 字的文件');
  return {name:item.name, size:bytes.length, parts:[], bytes};
 }));
}

export async function uploadFiles(files, uploaded, request=api) {
 const result=[];
 for (const {name,size,parts,bytes} of files) {
  if (!bytes) { result.push({name,size,parts}); continue; }
  const ids=[];
  for(let i=0; i<size; i+=chunkSize) {
   const id='file-'+crypto.randomUUID();
   await request('/api/media',{id,dataUrl:filePrefix+encode(bytes.subarray(i,i+chunkSize))});
   uploaded.push(id);
   ids.push(id);
  }
  result.push({name,size,parts:ids});
 }
 return result;
}

export async function readFile(file, request=api) {
 const bytes=new Uint8Array(file.size);
 let offset=0;
 for (const id of file.parts) {
  const {dataUrl}=await request('/api/media/'+id);
  if (!dataUrl.startsWith(filePrefix)) throw Error('附件格式错误');
  const part=atob(dataUrl.slice(filePrefix.length));
  if (part.length!==Math.min(chunkSize,file.size-offset)) throw Error('附件不完整，请重新同步');
  for(let i=0;i<part.length;i++) bytes[offset++]=part.charCodeAt(i);
 }
 if(offset!==file.size)throw Error('附件不完整');
 return bytes;
}

export async function downloadFile(file) {
 const bytes=await readFile(file);
 if(window.OrbitMobile)return window.OrbitMobile.saveFile(file.name,encode(bytes));
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
 link.download=file.name;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

export async function analyzeFile(file) {
 const bytes=await readFile(file);
 let text;
 if (/\.pdf$/i.test(file.name)) text=(await (await import('./pdf.mjs')).extractPdf(bytes.buffer)).map(page=>page.text.trim()).join('\n');
 else {
  try { text=new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
  catch { throw Error('请先将文件转换为 UTF-8 文本'); }
 }
 if(!text.trim()||text.length>30000||text.includes('\0')) throw Error('请使用含 1 至 30000 字的文本文件或文字版 PDF');
 return (await api('/api/memos/analyze',{text})).summary;
}
