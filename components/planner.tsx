'use client';
import DailyList from './daily-list';
import {beijingDay} from '../shared/domain.mjs';
import './goal-steps.css';
import Completion from './completion';
import DialogLayer from "./dialog-layer";
import {useState} from 'react';
import {api} from '../client/api.mjs';
import {Plus,Check,Trash2,Pencil,Target,StickyNote,Wallet,TrendingUp,X} from 'lucide-react';
const yuan=(n:number)=>new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);
export default function Planner({mode,s}:{s:any;mode:'notes'|'forecast'}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[form,setForm]=useState(''),[edit,setEdit]=useState<any>(null),[filter,setFilter]=useState('all'),[remove,setRemove]=useState<any>(null);
 const [savings,setSavings]=useState(false);
 const [selected,setSelected]=useState('');
 const today=beijingDay(), day=selected||today;
 const [record,setRecord]=useState<any>(null);
 const [steps,setSteps]=useState('');
 async function save(body:any){setBusy(true);setError('');try{await api('/api/life',body);window.dispatchEvent(new Event('orbit:changed'));return true;}catch(e){setError((e as Error).message);return false;}finally{setBusy(false)}}
 if(!s)return <div className="panel empty">正在整理你的计划…{error}</div>;
 const goals=s.goals||[],notes=s.notes||[],f=s.forecast||{},summary=s.forecastSummary||{};
 const open=(type:string,item:any=null)=>{setError('');setSteps('');setSavings(Boolean(item?.target||item?.saved));setEdit(item);setForm(type)};
 const goalType=<div className="goal-type">
  <div className="goal-switch" role="group" aria-label="目标类型">
   {[false,true].map(value=><button key={String(value)} type="button" aria-pressed={savings===value}
    onClick={()=>setSavings(value)}>{savings===value&&<Check size={16} aria-hidden/>}{value?'储蓄目标':'普通目标'}</button>)}
  </div>
  <div className="form-grid" style={savings?undefined:{display:'none'}}>
   <label>目标金额（元）<input type="number" name="target" disabled={!savings} required min="0.01" max="1000000" step="0.01" placeholder="例如 500" defaultValue={edit?.target?edit.target/100:''}/></label>
   <label>已存金额（元）<input type="number" name="saved" disabled={!savings} min="0" max="1000000" step="0.01" defaultValue={(edit?.saved||0)/100}/></label>
  </div>
  {!savings&&Boolean(edit?.target||edit?.saved)&&<p role="alert">保存为普通目标后，将清除目标金额和已存金额，保留关联待办。</p>}
 </div>;
 function amounts(fields:FormData){
  return {target:Math.round(Number(fields.get('target')||0)*100),saved:Math.round(Number(fields.get('saved')||0)*100)};
 }
 return <div className="planner">{error&&<p className="chat-error" role="alert">{error}</p>}{mode==='notes'?<><div className="planner-top"><div><h2>待办清单</h2><p className="muted">{goals.filter((g:any)=>!g.done).length} 个进行中的目标 · {notes.filter((n:any)=>!n.done).length} 项待办</p></div><button className="primary" onClick={()=>open('note')}><Plus size={17}/>写个待办</button><button className="outline" onClick={()=>open('goal')}><Target size={16}/>添加目标</button><button className="outline" onClick={()=>open('group')}><Plus size={16}/>新建目标组</button></div>
 <DailyList date={day} today={today} notes={notes} busy={busy} select={d=>setSelected(d===today?'':d)}
  add={()=>open('daily')} edit={n=>open('note',n)}
  toggle={n=>void save({action:'updateNote',id:n.id,done:!n.done})}
  remove={n=>setRemove({action:'deleteNote',id:n.id})}/>
 <section className="goal-grid">{!goals.length?<button className="goal-create panel" onClick={()=>open('goal')}><Target size={28}/><strong>你的下一站，想去哪里？</strong><span>攒旅行基金、学一项技能，或好好生活。</span></button>:goals.map((g:any)=>{const linked=notes.filter((n:any)=>n.goalId===g.id),done=linked.filter((n:any)=>n.done).length,pct=g.target?Math.min(100,g.saved/g.target*100):linked.length?done/linked.length*100:g.done?100:0;return <article className={'panel goal-card '+(g.done?'is-done':'')} key={g.id}><div className="panel-top"><span className="goal-emblem"><Target size={20}/></span><span className="tag">{g.done?'已完成':g.deadline||'按自己的节奏'}</span><button className="icon-btn" aria-label="编辑目标" onClick={()=>open('goal',g)}><Pencil size={14}/></button><button className="icon-btn" aria-label="删除目标" onClick={()=>setRemove({action:'deleteGoal',id:g.id})}><Trash2 size={14}/></button></div><h3>{g.title}</h3>{g.target>0?<p className="goal-amount">¥ {yuan(g.saved)} <small>/ {yuan(g.target)}</small></p>:<p className="muted">{done}/{linked.length} 项关联待办已完成</p>}<div className="budget-track"><i style={{width:pct+'%'}}/></div><div className="goal-bottom"><span>{Math.round(pct)}% 的小小进展</span><button className="text-btn" disabled={busy} onClick={()=>void save({action:'updateGoal',id:g.id,done:!g.done})}>{g.done?'重新开启':'标记完成'} <Check size={13}/></button></div>
 <details className="goal-steps" open={linked.length>0 && linked.length<=5}>
  <summary>小目标 · {done}/{linked.length}</summary>
  {linked.map((n:any)=><div key={n.id}>
   <input type="checkbox" aria-label={n.title} checked={n.done} disabled={busy} onChange={()=>void save({action:'updateNote',id:n.id,done:!n.done})}/>
   <button type="button" onClick={()=>open('note',n)} style={{textDecoration:n.done?'line-through':'none'}}>{n.title}</button>
   {n.done&&<button className="step-record" onClick={()=>setRecord(n)}>{n.completion||n.completionImages?.length?'查看备注':'＋ 完成备注'}{n.completionImages?.length>0?' · '+n.completionImages.length+'图':''}</button>}
  </div>)}
 </details>
 <button className="text-btn" onClick={()=>open('group',g)}>＋ 批量添加小目标</button>
 </article>})}</section><div className="panel notes-panel"><div className="panel-top"><h2><StickyNote size={18}/> 我的待办</h2><div className="filters" role="group" aria-label="待办筛选">{[['all','全部'],['todo','待完成'],['done','已完成']].map(([v,l])=><button key={v} onClick={()=>setFilter(v)} aria-pressed={filter===v} data-active={filter===v}>{filter===v&&<Check size={14} aria-hidden/>}{l}</button>)}</div></div>{notes.filter((n:any)=>filter==='all'||(filter==='done'?n.done:!n.done)).length===0?<div className="empty"><StickyNote size={28}/><h3>给未来的自己留个提醒</h3><p>可以关联一个目标，也可以只记下眼前的小事。</p><button className="outline" onClick={()=>open('note')}>添加第一条待办</button></div>:notes.filter((n:any)=>filter==='all'||(filter==='done'?n.done:!n.done)).map((n:any)=><div className={'note-row '+(n.done?'completed':'')} key={n.id}><button className={'check-btn '+(n.done?'checked':'')} disabled={busy} aria-label={n.done?'取消完成':'完成待办'} onClick={()=>void save({action:'updateNote',id:n.id,done:!n.done})}>{n.done&&<Check size={16}/>}</button><div className="note-content"><strong>{n.title}</strong>{n.done&&(n.goalId||n.completion||n.completionImages?.length>0)&&<button className="step-record" onClick={()=>setRecord(n)}>{n.completion||'完成备注'}{n.completionImages?.length>0?' · '+n.completionImages.length+'图':''}</button>}{n.content&&<p>{n.content}</p>}<div>{n.goalId&&<span className="tag">◎ {goals.find((g:any)=>g.id===n.goalId)?.title||'独立待办'}</span>}{n.due&&<span className="note-due">{n.due} {n.startTime?n.startTime+' – '+n.endTime:'截止'}</span>}</div></div><button className="icon-btn" aria-label="编辑待办" onClick={()=>open('note',n)}><Pencil size={15}/></button><button className="icon-btn" aria-label="删除待办" onClick={()=>setRemove({action:'deleteNote',id:n.id})}><Trash2 size={15}/></button></div>)}</div></>:<><div className="forecast-intro panel"><span className="eyebrow">PLAN YOUR NEXT CHAPTER</span><h2>{summary.month} 的生活，提前心中有数。</h2><p>这里是预计数，不会自动记成实际收入。到账后再记账，才能看清计划与现实。</p></div><div className="forecast-stats"><div className="panel"><span><TrendingUp size={16}/>预计到手收入</span><strong>¥ {yuan(summary.income||0)}</strong><small>工资＋奖金＋其他收入－扣款</small></div><div className="panel"><span><Wallet size={16}/>预计可存金额</span><strong className={summary.available<0?'warm':'mint'}>¥ {yuan(summary.available||0)}</strong><small>预计到手收入－预计生活支出</small></div><div className="panel"><span><Target size={16}/>距离储蓄目标</span><strong>¥ {yuan(summary.gap||0)}</strong><small>{summary.gap>0?'还需增加收入或减少支出':'预计可以达到目标'}</small></div></div><div className="forecast-grid"><form key={JSON.stringify(f)} className="panel forecast-form" onSubmit={async e=>{e.preventDefault();const body:any={action:'forecast'};new FormData(e.currentTarget).forEach((v,k)=>body[k]=Math.round(Number(v)*100));await save(body);}}><h2>我的下月计划</h2><p className="muted">按你已知的金额填写，可随时调整。</p><div className="forecast-fields">{[['salary','预计工资'],['bonus','预计奖金／加班'],['deductions','预计扣款／社保'],['other','其他预计收入'],['expenses','预计生活支出'],['savingTarget','希望下月存下'],['currentSavings','目前已有存款']].map(([key,label])=><label key={key}>{label}<span>元</span><input name={key} type="number" step="0.01" min="0" max="1000000" defaultValue={(f[key]||0)/100} required/></label>)}</div><button className="primary full" disabled={busy}>{busy?'保存中…':'保存我的规划'}</button></form><div className="panel forecast-details"><h2>我的储蓄路线</h2><div className="forecast-equation"><div><span>预计到手</span><b>¥ {yuan(summary.income||0)}</b></div><div><span>− 预计支出</span><b>¥ {yuan(f.expenses||0)}</b></div><div className="equation-result"><span>＝ 下月可存</span><b>¥ {yuan(summary.available||0)}</b></div></div><div className="budget-track"><i style={{width:(f.savingTarget?Math.max(0,Math.min(100,summary.available/f.savingTarget*100)):0)+'%'}}/></div><p className="muted">储蓄目标 ¥ {yuan(f.savingTarget||0)} · 预计月末存款 ¥ {yuan(summary.balance||0)}</p><div className="forecast-tip">{summary.available<0?'预计支出超过收入，可以和团团一起看看哪些花销能够调整。':summary.gap>0?`距离目标还差 ¥ ${yuan(summary.gap)}。先确保生活必需，再循序渐进存钱。`:'为未来留一点余地，也为现在保留一点快乐。'}</div><h3>关联的储蓄目标</h3>{goals.filter((g:any)=>g.target>0&&!g.done).length?goals.filter((g:any)=>g.target>0&&!g.done).map((g:any)=><div className="saving-goal" key={g.id}><span>{g.title}</span><small>还差 ¥ {yuan(Math.max(0,g.target-g.saved))}</small></div>):<p className="muted">在「目标待办」添加储蓄目标，让每一笔积累有方向。</p>}</div></div></>}
{record&&<Completion item={record} close={()=>setRecord(null)} save={save} error={error}/>}
{form==='group'&&<DialogLayer className="planner-dialog">
 <div className="modal panel" role="dialog" aria-modal="true" aria-label="目标组">
  <button className="icon-btn modal-close dialog-close" aria-label="关闭" disabled={busy} onClick={()=>setForm('')}><X/></button>
  <h2>{edit?'添加小目标':'新建目标组'}</h2>
  <form onSubmit={async e=>{
   e.preventDefault();
   const data=new FormData(e.currentTarget);
   const fields=edit?{}:{...Object.fromEntries(data),...amounts(data)};
   const titles=steps.split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
   if(titles.some(t=>t.length>120))return setError('每行最多 120 字，请缩短小目标。');
   if(await save({action:'goalGroup',id:edit?.id,...fields,steps:titles}))setForm('');
  }}>
   {edit?<strong>{edit.title}</strong>:<><label>大目标<input name="title" required autoFocus maxLength={80} placeholder="例如：准备毕业答辩"/></label>
   {goalType}<label>目标日期（可选）<input type="date" name="deadline"/></label></>}
   <label>小目标 · 每行一项，最多 100 项<textarea rows={7} required value={steps} onChange={e=>setSteps(e.target.value)} placeholder={'整理研究结果\n制作答辩幻灯片\n模拟答辩'}/></label>
   <p className="muted">可以直接粘贴清单，保存后可逐项编辑日期和备注。</p>
   {error&&<p role="alert" className="chat-error">{error}</p>}
   <button className="primary full" disabled={busy||!steps.trim()}>{busy?'保存中…':(edit?'添加':'创建目标组 · ')+steps.split(/\r?\n/).filter(t=>t.trim()).length+' 项'}</button>
  </form>
 </div>
 </DialogLayer>}
{form&&form!=='group'&&<DialogLayer className="planner-dialog" onClick={()=>setForm('')}><div className="modal panel" role="dialog" aria-modal="true" aria-label={form==='goal'?'编辑目标':'编辑待办'} onClick={e=>e.stopPropagation()}><button className="icon-btn modal-close dialog-close" aria-label="关闭" onClick={()=>setForm('')}><X/></button><h2>{edit?'编辑':form==='goal'?'种下一个':'写个'}{form==='goal'?'目标':'待办'}</h2><form onSubmit={async e=>{e.preventDefault();const data=new FormData(e.currentTarget);
 const fields=Object.fromEntries(data);
 if(form==='goal'){
  if(!savings&&(edit?.target||edit?.saved)&&!window.confirm('转为普通目标并清除原有金额？关联待办将保留。'))return;
  Object.assign(fields,amounts(data));
 }
 if(await save({action:form==='goal'?(edit?'updateGoal':'goal'):(edit?'updateNote':'note'),...(edit?{id:edit.id}:{}),...fields})){
  if(form!=='goal' && fields.due && (form==='daily'||fields.due!==edit?.due))setSelected(String(fields.due));
  setForm('');
 }}}><label>{form==='goal'?'目标名称':'记下什么'}<input name="title" maxLength={form==='goal'?80:120} required defaultValue={edit?.title||''} autoFocus placeholder={form==='goal'?(savings?'例如：旅行基金':'例如：课程作业'):'例如：周五整理本月账单'}/></label>{form==='goal'?<>{goalType}<label>目标日期（可选）<input type="date" name="deadline" defaultValue={edit?.deadline||''}/></label></>:<><label>补充内容<textarea name="content" maxLength={2000} rows={4} defaultValue={edit?.content||''} placeholder="写下步骤、想法，或者一个温柔的提醒…"/></label><label>关联目标（可选）<select name="goalId" defaultValue={edit?.goalId||''}><option value="">独立待办</option>{goals.map((g:any)=><option value={g.id} key={g.id}>{g.title}</option>)}</select></label><label>清单日期 / 截止日期<input name="due" type="date" required={form==='daily'} defaultValue={form==='daily'?day:edit?.due||''}/></label>
 <div className="daily-times">
  <label>开始（可选）<input type="time" name="startTime" defaultValue={edit?.startTime||''}/></label>
  <label>结束（可选）<input type="time" name="endTime" defaultValue={edit?.endTime||''}/></label>
 </div></>}<button className="primary full" disabled={busy}>{busy?'保存中…':'保存'}</button></form>{error&&<p className="chat-error">{error}</p>}</div></DialogLayer>}
{remove&&<DialogLayer className="planner-dialog"><div className="modal panel" role="dialog" aria-modal="true" aria-label="确认删除"><h2>确认删除？</h2><p className="muted">删除目标时，关联待办会保留并变为独立待办。此操作不可撤销。</p><button className="outline" onClick={()=>setRemove(null)}>取消</button><button className="danger full" disabled={busy} onClick={async()=>{if(await save(remove))setRemove(null)}}>确认删除</button></div></DialogLayer>}</div>;
}
