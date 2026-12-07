import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,applyChange,publicState} from '../shared/domain.mjs';
import {aiPlan,localPlan,validatePlan} from '../shared/plans.mjs';
import {dueReminders} from '../shared/reminders.mjs';
import {createWorkspace} from '../shared/workspace.mjs';
const input={title:'课程安排',start:'2026-10-28',end:'2026-10-30',filename:'课程.pdf',pages:[{page:1,text:'第一章阅读并整理笔记。第二章完成练习和复习。'}]};
test('PDF plans require explicit atomic confirmation and deduplicate retry; deletion retains goals and focus history',()=>{
 const plan=localPlan(input),original=newState();const state=applyChange(original,{action:'plan',plan,planId:'document-1',createGoal:true});assert.equal(original.notes.length,0);assert.equal(state.goals.length,1);assert.equal(state.notes.length,2);assert.equal(state.notes[0].goalId,state.goals[0].id);assert.equal(state.notes[0].sourcePages[0],1);assert.equal(applyChange(state,{action:'plan',plan,planId:'document-1',createGoal:true}).notes.length,2);
 const focused=applyChange(state,{action:'focus',minutes:30,noteId:state.notes[0].id,label:state.notes[0].title});assert.equal(focused.focusSessions[0].noteId,state.notes[0].id);const deleted=applyChange(focused,{action:'deletePlan',id:'document-1'});assert.equal(deleted.notes.length,0);assert.equal(deleted.goals.length,1);assert.equal(deleted.focusSessions.length,1);assert.equal(deleted.focusSessions[0].noteId,'');
 assert.throws(()=>validatePlan({...plan,tasks:[{...plan.tasks[0],date:'2026-11-15'}]}),/超出/);assert.throws(()=>applyChange(original,{action:'plan',plan:{...plan,tasks:[...plan.tasks,{title:'bad'}]},planId:'invalid',createGoal:true}));assert.equal(original.goals.length,0);
});
test('AI draft does not write workspace; malformed response and nonexistent source pages are rejected',async()=>{
 let state=newState(),writes=0;const workspace=createWorkspace({load:()=>state,save:s=>{writes++;state=s},configured:()=>true,complete:async()=>({choices:[{message:{content:JSON.stringify({summary:'建议安排',tasks:[{title:'阅读第一章',content:'整理要点',date:'2026-10-28',minutes:40,pages:[1]}]})}}]})});const response=await workspace('/api/plans/draft','POST',input);assert.equal(response.status,200);assert.equal(response.data.draft.tasks[0].minutes,40);assert.equal(writes,0);assert.equal(state.notes.length,0);
 await assert.rejects(()=>aiPlan(async()=>({choices:[{message:{content:'not json'}}]}),input),/有效计划/);await assert.rejects(()=>aiPlan(async()=>({choices:[{message:{content:JSON.stringify({tasks:[{title:'伪造页码',date:'2026-10-28',minutes:10,pages:[99]}]})}}]}),input),/不存在/);
});
test('reminders use Beijing time and remove completed/deleted tasks while respecting changed dates',()=>{
 let state=applyChange(newState(),{action:'plan',plan:localPlan(input),planId:'remind-plan'});const item=dueReminders(state,9)[0];assert.equal(item.at,Date.parse('2026-10-28T01:00:00Z'));const id=state.notes[0].id;state=applyChange(state,{action:'updateNote',id,due:'2026-10-30'});assert.equal(dueReminders(state,9).find(r=>r.recordId===id).date,'2026-10-30');state=applyChange(state,{action:'updateNote',id,done:true});assert(!dueReminders(state).some(r=>r.recordId===id));state=applyChange(state,{action:'deletePlan',id:'remind-plan'});assert.equal(dueReminders(state).length,0);assert.deepEqual(publicState({profile:{},notes:[]}).documentPlans,[]);
});

test('memo reminders use the selected Beijing minute and can be moved or cleared', () => {
 const memo={action:'memo',content:'定时备忘',remindAt:'2026-12-10T18:35'};
 let state=applyChange(newState(),memo);
 const [reminder]=dueReminders(state);
 assert.equal(reminder.kind,'memo');
 assert.equal(reminder.at,Date.parse('2026-12-10T10:35:00Z'));
 const change={action:'updateMemo',id:state.memos[0].id};
 assert.throws(()=>applyChange(state,{...change,remindAt:'2026-02-30T18:35'}));
 state=applyChange(state,{...change,remindAt:'2026-12-10T18:45'});
 assert.notEqual(dueReminders(state)[0].key,reminder.key);
 assert.deepEqual(dueReminders(applyChange(state,{...change,remindAt:''})),[]);
});
