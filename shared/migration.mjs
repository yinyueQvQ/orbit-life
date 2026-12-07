import {normalizeState,validateBackup,addFocusDuration} from './domain.mjs';
const lists=['habits','checks','transactions','goals','documentPlans','notes','memos','focusSessions','journal','journalReports'];
export function migrationCounts(state){return Object.fromEntries(lists.map(k=>[k,state[k]?.length||0]));}
export function mergeLocalData(current,incoming){
 const target=structuredClone(normalizeState(current));
 const source=validateBackup(normalizeState(incoming));
 const added=Object.fromEntries(lists.map(k=>[k,0]));
 for(const key of lists){
  const ids=new Set(target[key].map(x=>x.id));
  for(const item of source[key]){
   if(ids.has(item.id))continue;if(key==='journalReports'&&target.journalReports.length>=50)continue;
   if(key==='checks'&&target.checks.some(x=>x.habit===item.habit&&x.date===item.date))continue;
   // Preserve cloud records on ID collision; importing never edits existing data.
   if(['habits','goals','notes','transactions'].includes(key)&&['habits','goals','notes','transactions'].some(k=>k!==key&&target[k].some(x=>x.id===item.id)))throw Error('记录编号冲突，请先分别导出备份');
   target[key].push(structuredClone(item));ids.add(item.id);added[key]++;
   if(key==='focusSessions')addFocusDuration(target.profile,item.durationSeconds??item.minutes*60);
  }
 }
 target.transactions.sort((a,b)=>b.date.localeCompare(a.date));
 target.focusSessions.sort((a,b)=>(b.completedAt||b.date).localeCompare(a.completedAt||a.date));
 validateBackup(target);
 return {state:target,added};
}
