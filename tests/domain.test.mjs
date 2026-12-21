import test from 'node:test';import assert from 'node:assert/strict';
import {newState,applyChange,forecastSummary,validateBackup} from '../shared/domain.mjs';
import {createWorkspace} from '../shared/workspace.mjs';
test('income projections stay separate from received money, with deductions and saving shortfall',()=>{let s=newState();s=applyChange(s,{action:'forecast',salary:800000,bonus:100000,deductions:120000,other:20000,expenses:300000,savingTarget:550000,currentSavings:200000});const f=forecastSummary(s);assert.equal(f.income,800000);assert.equal(f.available,500000);assert.equal(f.gap,50000);assert.equal(f.balance,700000);assert.equal(s.transactions.length,0);assert.throws(()=>applyChange(s,{action:'forecast',salary:-1}));});
test('goal deletion preserves its notes and removes their association',()=>{let s=applyChange(newState(),{action:'goal',title:'旅行',target:100000,saved:0});const goalId=s.goals[0].id;s=applyChange(s,{action:'note',title:'查车票',content:'比较价格',goalId});s=applyChange(s,{action:'updateNote',id:s.notes[0].id,done:true});assert(s.notes[0].done);s=applyChange(s,{action:'deleteGoal',id:goalId});assert.equal(s.notes.length,1);assert.equal(s.notes[0].goalId,'');assert.throws(()=>applyChange(s,{action:'note',title:'x',goalId:'missing'}));});
test('AI proposes changes without writing; confirmation executes once',async()=>{let state=newState(),calls=0;const handle=createWorkspace({load:()=>structuredClone(state),save:x=>state=x,configured:()=>true,complete:async()=>{calls++;if(calls===1)return {choices:[{message:{tool_calls:[{id:'a',type:'function',function:{name:'read_workspace',arguments:'{"scope":"goals"}'}}]}}]};if(calls===2)return {choices:[{message:{tool_calls:[{id:'b',type:'function',function:{name:'propose_change',arguments:JSON.stringify({action:'note',title:'验收备忘',content:'测试'})}}]}}]};return {choices:[{message:{content:'请确认这项建议。'}}]};}});let r=await handle('/api/chat','POST',{message:'帮我记个备忘'});assert.equal(r.status,200);assert.equal(state.notes.length,0);assert.equal(state.pending.length,1);const id=state.pending[0].id;r=await handle('/api/chat/actions','POST',{id,accept:true});assert.equal(r.status,200);assert.equal(state.notes.length,1);assert.equal(state.pending.length,0);assert.equal((await handle('/api/chat/actions','POST',{id,accept:true})).status,404);assert.equal((await handle('/api/life','POST',{action:'shell',command:'bad'})).status,400);});
test('failed AI calls do not fabricate history or alter workspace data',async()=>{let state=newState();const before=JSON.stringify(state);const h=createWorkspace({load:()=>structuredClone(state),save:x=>state=x,configured:()=>true,complete:async()=>{throw Error('测试网络失败')}});assert.equal((await h('/api/chat','POST',{message:'你好'})).status,400);assert.equal(JSON.stringify(state),before);});
test('backup validation rejects malformed records, accepts personal state and removes pending actions',()=>{const s=newState();assert.deepEqual(validateBackup(s),s);assert.throws(()=>validateBackup({...s,notes:[null]}));assert.throws(()=>validateBackup({...s,forecast:{salary:'not money'}}));assert.equal(validateBackup({...s,pending:[{id:'old'}]}).pending.length,0);});

import {notesForDay} from '../shared/domain.mjs';
test('daily lists keep dates, time order and completion across backup and edits',()=>{
 const due='2026-12-21', tomorrow='2026-12-22';
 const task={action:'note',title:'阅读',due,startTime:'10:00',endTime:'11:00'};
 let s=applyChange(newState(),task);
 const id=s.notes[0].id;
 s=applyChange(s,{...task,due:tomorrow});
 s=applyChange(s,{...task,startTime:'08:00'});
 s=applyChange(s,{action:'note',title:'自由安排',due});
 s=applyChange(s,{action:'updateNote',id,done:true});
 s=validateBackup(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(notesForDay(s.notes,due).map(n=>n.startTime),['08:00','10:00',undefined]);
 assert.equal(notesForDay(s.notes,due)[1].done,true);
 assert.equal(notesForDay(s.notes,tomorrow)[0].done,false);
 s=applyChange(s,{action:'updateNote',id,due:tomorrow,startTime:'',endTime:''});
 assert.equal(notesForDay(s.notes,tomorrow).length,2);
 assert.equal(s.notes.find(n=>n.id===id).startTime,undefined);
 for(const invalid of [{due:''},{endTime:''},{startTime:'24:00'},{endTime:'09:00'},{endTime:'10:00'}])
  assert.throws(()=>applyChange(s,{...task,...invalid}));
});
