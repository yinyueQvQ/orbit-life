import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { notesForDay } from '../shared/domain.mjs';

type Task = { id:string; title:string; startTime?:string; endTime?:string; done:boolean };
type Props = {
  date:string; today:string; notes:Task[]; busy:boolean;
  select:(date:string)=>void; add:()=>void;
  edit:(task:Task)=>void; toggle:(task:Task)=>void; remove:(task:Task)=>void;
};

export default function DailyList({ date, today, notes, busy, select, add, edit, toggle, remove }:Props) {
  const tasks = notesForDay(notes, date);
  function shift(offset:number) {
    const next = new Date(date + 'T00:00:00Z');
    next.setUTCDate(next.getUTCDate() + offset);
    if (next.getUTCFullYear() > 0 && next.getUTCFullYear() <= 9999) select(next.toISOString().slice(0,10));
  }
  return <section className="panel daily-list">
    <div className="daily-head">
      <h2><CalendarDays size={18}/>每日任务清单</h2>
      <span className="muted" aria-live="polite">已完成 {tasks.filter((n:Task)=>n.done).length} / {tasks.length}</span>
    </div>
    <div className="daily-controls">
      <button className="icon-btn" aria-label="前一天" onClick={()=>shift(-1)}><ChevronLeft size={18}/></button>
      <input aria-label="清单日期" type="date" min="0001-01-01" max="9999-12-31" value={date}
        onChange={e=>{if(e.target.value && e.target.validity.valid) select(e.target.value)}}/>
      <button className="icon-btn" aria-label="后一天" onClick={()=>shift(1)}><ChevronRight size={18}/></button>
      <button className="text-btn" onClick={()=>select(today)}>今天</button>
      <button className="primary" onClick={add}><Plus size={16}/>添加当天任务</button>
    </div>
    {!tasks.length && <p className="muted">这一天还没有安排。添加任务时可以选填时间段。</p>}
    {tasks.map((task:Task)=><div className="daily-task" key={task.id}>
      <input type="checkbox" disabled={busy} checked={task.done} aria-label={task.title} onChange={()=>toggle(task)}/>
      <button className="daily-title" onClick={()=>edit(task)}>
        <small>{task.startTime ? task.startTime+' – '+task.endTime : '不限时间'}</small>
        {task.done ? <s>{task.title}</s> : task.title}
      </button>
      <button className="icon-btn" aria-label={'编辑'+task.title} onClick={()=>edit(task)}><Pencil size={15}/></button>
      <button className="icon-btn" aria-label={'删除'+task.title} onClick={()=>remove(task)}><Trash2 size={15}/></button>
    </div>)}
  </section>;
}
