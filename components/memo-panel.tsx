'use client';
import DialogLayer from "./dialog-layer";

import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Clipboard, Pin, Plus, X } from 'lucide-react';
import { api } from '../client/api.mjs';
import { findMemos, memoCategories, memoLimits, memoSections } from '../shared/memos.mjs';
import { pickFiles, uploadFiles, downloadFile, analyzeFile } from '../client/attachments.mjs';
import './memo-panel.css';
type Attachment = {name:string; size:number; parts:string[]; bytes?:Uint8Array};

type Section = keyof typeof memoSections;
const sectionTabs: (Section | '')[] = ['', ...Object.keys(memoSections) as Section[]];
export type Memo = { files?:Attachment[]; id: string; title: string; content: string; section: Section; category: string; pinned: boolean; remindAt?: string; updatedAt: string };
type Dialog = { type: 'edit'; memo?: Memo } | { type: 'delete'; memo: Memo };
type MemoChange = { files?:Attachment[]; action: 'memo' | 'updateMemo' | 'deleteMemo'; id?: string; title?: string; content?: string; category?: string; section?: Section; pinned?: boolean; remindAt?: string };
const pageSize = 48;

async function copyText(value: string) {
 const copied = await navigator.clipboard?.writeText(value).then(() => true, () => false);
 if (copied) return;
 const previous = document.activeElement;
 const field = document.createElement('textarea');
 field.value = value;
 field.readOnly = true;
 field.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none';
 document.body.appendChild(field);
 try {
  field.select();
  if (!document.execCommand('copy')) throw Error('无法自动复制，请选中正文后手动复制。');
 } finally {
  field.remove();
  if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
 }
}

export default function MemoPanel({ memos, onChange }: { memos: Memo[]; onChange: () => Promise<void> }) {
 const [section, setSection] = useState<Section | ''>('');
 const [category, setCategory] = useState('');
 const [query, setQuery] = useState('');
 const [limit, setLimit] = useState(pageSize);
 const [dialog, setDialog] = useState<Dialog | null>(null);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 const [status, setStatus] = useState('');
 const [files,setFiles]=useState<Attachment[]>([]);
 const picker=useRef<HTMLInputElement>(null);
 const [analysis,setAnalysis]=useState<{name:string;summary:string}|null>(null);
 const writing = useRef(false);
 async function attach(input?:FileList) {
  if(writing.current)return;
  writing.current=true;
  setBusy(true);setError('');
  try {
   if(files.length+(input?.length??1)>6)throw Error('每条备忘最多 6 个附件');
   setFiles([...files,...await pickFiles(input)]);
  } catch(e){setError((e as Error).message);}
  finally {writing.current=false;setBusy(false);}
 }
 async function useFile(file:Attachment,analyze=false){
  if(writing.current)return;
  if(analyze&&!window.confirm('将此文件提取出的文字发给 DeepSeek 分析，可能产生费用。请确认内容适合分享。继续吗？'))return;
  writing.current=true;
  setBusy(true);setError('');setStatus(analyze?'正在提取文字并分析…':'正在读取附件…');
  try{
   if(analyze)setAnalysis({name:file.name,summary:await analyzeFile(file)});
   else await downloadFile(file);
  }catch(e){setError((e as Error).message);}
  finally{writing.current=false;setBusy(false);setStatus('');}
 }
 const visible: Memo[] = useMemo(() => findMemos(memos, { section, category, query }), [memos, section, category, query]);

 function open(next: Dialog | null) {
  if (writing.current) return;
  setError('');
  setStatus('');
  setFiles(next?.memo?.files||[]);
  setDialog(next);
 }

 async function save(change: MemoChange, message: string) {
  if (writing.current) return;
  writing.current = true;
  setBusy(true);
  setError('');
  setStatus('');
  const uploaded:string[]=[];
  try {
   if(change.files)change.files=await uploadFiles(change.files,uploaded);
   await api('/api/life', change);
   uploaded.length=0;
   setFiles([]);
   await onChange();
   if (change.action === 'memo') {
    setSection(change.section ?? 'temporary');
    setCategory('');
    setQuery('');
    setLimit(pageSize);
   }
   setDialog(null);
   setStatus(message);
  } catch (reason) {
   await Promise.allSettled(uploaded.map(id=>api('/api/media/'+id,undefined,'DELETE')));
   setError(reason instanceof Error ? reason.message : '备忘未保存，请重试。');
  } finally {
   writing.current = false;
   setBusy(false);
  }
 }

 function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const content = String(form.get('content') || '');
  if (!content.trim()&&!files.length) { setError('请填写正文或添加附件。'); return; }
  const id = dialog?.memo?.id;
  const retention = form.get('section') as Section;
  void save({ action: id ? 'updateMemo' : 'memo', id, content, files, title: String(form.get('title') || ''), category: String(form.get('category')), section: retention, pinned: form.has('pinned'), remindAt: String(form.get('remindAt') || '') }, '已保存备忘。');
 }

 return <div className="memo-space">
  <section className="v2-card memo-controls" aria-label="筛选备忘">
   <div className="memo-row">
    <div className="space-tabs memo-tabs" role="group" aria-label="备忘分区">
     {sectionTabs.map(key => <button key={key} type="button" aria-pressed={section === key} data-active={section === key} onClick={() => { setSection(key); setLimit(pageSize); }}>{key ? memoSections[key] : '全部'}</button>)}
    </div>
    <button className="v2-primary" type="button" disabled={busy} onClick={() => open({ type: 'edit' })}><Plus size={16}/> 新建备忘</button>
   </div>
   <div className="v2-form memo-filters">
    <label>搜索备忘<input type="search" value={query} placeholder="搜索标题、正文、附件名或分类" onChange={event => { setQuery(event.target.value); setLimit(pageSize); }}/></label>
    <label>分类<select value={category} onChange={event => { setCategory(event.target.value); setLimit(pageSize); }}><option value="">全部分类</option>{memoCategories.map(value => <option key={value}>{value}</option>)}</select></label>
   </div>
  </section>

  <p role="status" className="memo-feedback">{status}</p>
  {error && !dialog && <p className="v2-error" role="alert">{error}</p>}
  {visible.length ? <div className="memo-grid">
   {visible.slice(0, limit).map(memo => <article className="v2-card memo-card" key={memo.id}>
    <div className="memo-row"><span className="v2-muted">{memoSections[memo.section]} · {memo.category}</span>{memo.pinned && <span className="memo-pin"><Pin size={14}/> 已置顶</span>}</div>
    {memo.title && <h2>{memo.title}</h2>}
    {memo.remindAt && <time className="v2-muted">{memo.remindAt.replace('T', ' ')}（北京时间）提醒</time>}
    {memo.content&&<p className="memo-content">{memo.content}</p>}
    {memo.files?.map(file=><div key={file.parts[0]} className="memo-file">
     <strong>{file.name}</strong> · {Math.ceil(file.size/1024)} KB
     <div className="memo-actions">
      <button type="button" disabled={busy} className="v2-secondary" onClick={()=>void useFile(file)}>下载</button>
      {/\.(pdf|txt|md|csv|json|log)$/i.test(file.name)&&<button type="button" disabled={busy} className="v2-secondary" onClick={()=>void useFile(file,true)}>AI 分析</button>}
     </div>
    </div>)}
    <div className="memo-actions">
     {memo.content&&<button type="button" className="v2-secondary" onClick={async () => { setError(''); setStatus(''); try { await copyText(memo.content); setStatus('已复制正文。'); } catch { setError('无法自动复制，请选中正文后手动复制。'); } }}><Clipboard size={15}/> 复制</button>}
     <button type="button" className="v2-secondary" disabled={busy} onClick={() => open({ type: 'edit', memo })}>编辑</button>
     <button type="button" className="v2-secondary" disabled={busy} onClick={() => void save({ action: 'updateMemo', id: memo.id, pinned: !memo.pinned }, memo.pinned ? '已取消置顶。' : '已设为首页提醒。')}>{memo.pinned ? '取消置顶' : '置顶到首页'}</button>
     <button type="button" className="v2-secondary" disabled={busy} onClick={() => open({ type: 'delete', memo })}>删除</button>
    </div>
   </article>)}
  </div> : <div className="v2-card v2-empty">{memos.length ? '没有符合条件的备忘。' : '还没有备忘。先存一句想留下的话吧。'}</div>}
  {limit < visible.length && <button className="v2-secondary" onClick={() => setLimit(limit + pageSize)}>加载更多（剩余 {visible.length - limit} 条）</button>}

  {analysis&&<DialogLayer><section className="v2-dialog" role="dialog" aria-modal="true" aria-label="附件分析">
   <button className="v2-icon dialog-close" aria-label="关闭" onClick={()=>setAnalysis(null)}><X/></button>
   <h2>附件分析</h2><p className="memo-delete-summary">{analysis.name}</p>
   <p className="memo-content">{analysis.summary}</p>
   <button className="v2-primary" disabled={busy} onClick={()=>void copyText(analysis.summary).then(()=>{setAnalysis(null);setStatus('已复制分析结果。');},()=>setError('请手动选中复制'))}>复制结果</button>
   {error&&<p role="alert">{error}</p>}
  </section></DialogLayer>}
  {dialog && <DialogLayer>
   <section className="v2-dialog" role="dialog" aria-modal="true" aria-labelledby="memo-dialog-title">
    <button type="button" className="v2-icon dialog-close" aria-label="关闭" disabled={busy} onClick={() => open(null)}><X size={20}/></button>
    <h2 id="memo-dialog-title">{dialog.type === 'delete' ? '删除这条备忘？' : dialog.memo ? '编辑备忘' : '新建备忘'}</h2>
    {dialog.type === 'delete' ? <>
     <p className="v2-muted memo-delete-summary">{dialog.memo.title || dialog.memo.content.slice(0, 100) || dialog.memo.files?.[0]?.name} · 备忘和附件删除后无法撤销。</p>
     <button type="button" className="v2-danger" disabled={busy} onClick={() => void save({ action: 'deleteMemo', id: dialog.memo.id }, '已删除备忘。')}>{busy ? '正在删除…' : '确认删除'}</button>
    </> : <form className="v2-form" onSubmit={submit}>
     <div className="v2-form-grid">
      <label>分区<select name="section" defaultValue={dialog.memo?.section || section || 'temporary'}>{Object.entries(memoSections).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>分类<select name="category" defaultValue={dialog.memo?.category || category || '其他'}>{memoCategories.map(value => <option key={value}>{value}</option>)}</select></label>
     </div>
     <label>标题（选填）<input name="title" defaultValue={dialog.memo?.title} maxLength={memoLimits.title}/></label>
     <label>正文<textarea name="content" rows={5} required={!files.length} maxLength={memoLimits.content} defaultValue={dialog.memo?.content} placeholder="例如：保持好奇，慢慢向前。"/></label>
     <div className="memo-file" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void attach(e.dataTransfer.files);}}>
      <input hidden ref={picker} type="file" multiple onChange={e=>{if(e.target.files?.length)void attach(e.target.files);e.target.value='';}}/>
      <button type="button" className="v2-secondary" disabled={busy||files.length>=6} onClick={()=>{if('OrbitMobile' in window)void attach();else picker.current?.click();}}>＋ 添加附件 · {files.length}/6</button>
      <p className="v2-muted">可拖入文件，每个最多 8 MB。保存后可分析文字版 PDF 和 UTF-8 文本。临时区不会自动删除。</p>
      {files.map((f,i)=><div className="memo-row" key={i}><span>{f.name} · {Math.ceil(f.size/1024)} KB</span><button type="button" disabled={busy} className="v2-secondary" onClick={()=>setFiles(files.filter((_,j)=>i!==j))}>移除</button></div>)}
     </div>
     <label>提醒时间（可选，北京时间）<input type="datetime-local" name="remindAt" defaultValue={dialog.memo?.remindAt || ''}/></label>
     <p className="v2-muted">保存时间后，可在顶部铃铛开启本设备通知。</p>
     <label className="memo-pin-field"><input type="checkbox" name="pinned" defaultChecked={dialog.memo?.pinned} /> 置顶到首页</label>
     <button className="v2-primary" disabled={busy}>{busy ? '正在保存…' : '保存备忘'}</button>
    </form>}
    {error && <p className="v2-error" role="alert">{error}</p>}
   </section>
  </DialogLayer>}
 </div>;
}
