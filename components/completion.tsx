import {useRef,useState} from 'react';
import DialogLayer from './dialog-layer';
import JournalGallery from './journal-gallery';
import {prepareImage} from '../client/images.mjs';
import {api} from '../client/api.mjs';

type Photo={id:string,dataUrl?:string};
export default function Completion({item,close,save,error}:{
 item:any,close:()=>void,save:(body:any)=>Promise<boolean>,error:string
}){
 const input=useRef<HTMLInputElement>(null);
 const [photos,setPhotos]=useState<Photo[]>(()=> (item.completionImages||[]).map((id:string)=>({id})));
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function add(file?:File){
  setBusy(true);setMessage('');
  try{
   let photo;
   if(file){
    if(file.size>8388608)throw Error('请选择 8 MB 以内的图片');
    photo=await prepareImage(await file.arrayBuffer(),file.type);
   }else{
    const picked=await (window as any).OrbitMobile.pickImage();
    photo=await prepareImage(Uint8Array.from(atob(picked.base64),c=>c.charCodeAt(0)).buffer,picked.mime);
   }
   setPhotos(list=>[...list,photo]);
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 return <DialogLayer className="planner-dialog">
  <form className="modal panel completion-form" role="dialog" aria-modal="true" aria-label="完成备注" onSubmit={async e=>{
   e.preventDefault();
   const completion=new FormData(e.currentTarget).get('completion');
   setBusy(true);setMessage('');
   try{
    const ids=[];
    for(const photo of photos)ids.push(photo.dataUrl?(await api('/api/media',photo) as any).id:photo.id);
    if(await save({action:'updateNote',id:item.id,completion,completionImages:ids}))close();
   }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
  }}>
   <h2>完成备注</h2><p>{item.title}</p>
   <textarea name="completion" rows={4} maxLength={1000} disabled={busy} defaultValue={item.completion||''} placeholder="记录成果或感受，也可以只放图片…"/>
   <div className="completion-photos">{photos.map((photo,i)=><div key={photo.id}>
    {photo.dataUrl?<img src={photo.dataUrl} alt="待保存图片"/>:<JournalGallery ids={[photo.id]} title="完成照片"/>}
    <button type="button" disabled={busy} onClick={()=>setPhotos(photos.filter(p=>p!==photo))}>移除第 {i+1} 张</button>
   </div>)}</div>
   <input hidden ref={input} type="file" accept="image/*" onChange={e=>{
    const file=e.target.files?.[0];e.target.value='';if(file)void add(file);
   }}/>
   <button className="outline" type="button" disabled={busy||photos.length>=6} onClick={()=>{
    if((window as any).OrbitMobile?.pickImage)void add();else input.current?.click();
   }}>＋ 添加图片 · {photos.length}/6</button>
   {(message||error)&&<p role="alert">{message||error}</p>}
   <div className="dialog-buttons"><button type="button" disabled={busy} onClick={close}>取消</button>
    <button className="primary" disabled={busy}>{busy?'处理中…':'保存备注'}</button></div>
  </form>
 </DialogLayer>
}
