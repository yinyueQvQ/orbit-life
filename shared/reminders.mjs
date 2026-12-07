import {memoReminderTimestamp} from './memos.mjs';

export function dueReminders(state,hour=9){
 const records=[...(state.notes||[]).filter(n=>!n.done&&n.due).map(n=>({id:'note:'+n.id,title:n.title,date:n.due,kind:'note',recordId:n.id})),...(state.goals||[]).filter(g=>!g.done&&g.deadline).map(g=>({id:'goal:'+g.id,title:g.title,date:g.deadline,kind:'goal',recordId:g.id}))];
 const deadlines=records.map(r=>({...r,at:Date.parse(r.date+'T'+String(hour).padStart(2,'0')+':00:00+08:00'),key:r.id+':'+r.date+':'+hour})).filter(r=>Number.isFinite(r.at));
 const memos=(state.memos||[]).filter(m=>m.remindAt).map(m=>{
  const id='memo:'+m.id,at=memoReminderTimestamp(m.remindAt);
  return {id,title:m.title||m.content.slice(0,60),date:m.remindAt.replace('T',' '),kind:'memo',recordId:m.id,at,key:id+':'+m.remindAt};
 }).filter(r=>Number.isFinite(r.at));
 return [...deadlines,...memos].sort((a,b)=>a.at-b.at);
}
