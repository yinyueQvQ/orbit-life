import test from 'node:test';import assert from 'node:assert/strict';import {newState,applyChange,normalizeState} from '../shared/domain.mjs';
import {validateBackup} from '../shared/domain.mjs';
import {habitTimerProgress} from '../client/habit-timer.mjs';
test('habit CRUD, schedules, archive and dated check editing preserve data correctly',()=>{let s=applyChange(newState(),{action:'habit',name:'阅读',goal:'20分钟',category:'学习',icon:'📖',days:[1,3,5]},'2026-10-27');const h=s.habits[0].id;assert.deepEqual(s.habits[0].days,[1,3,5]);s=applyChange(s,{action:'updateHabit',id:h,name:'晨读',archived:true});assert.equal(s.habits[0].name,'晨读');assert(s.habits[0].archived);s=applyChange(s,{action:'check',id:h,date:'2026-10-25',done:true,note:'补记'},'2026-10-27');const id=s.checks[0].id;s=applyChange(s,{action:'updateCheck',id,date:'2026-10-26',note:'更正日期'},'2026-10-27');assert.equal(s.checks[0].date,'2026-10-26');assert.equal(s.checks[0].note,'更正日期');assert.throws(()=>applyChange(s,{action:'check',id:h,date:'2099-01-01',done:true}));s=applyChange(s,{action:'deleteCheck',id});assert.equal(s.checks.length,0);s=applyChange(s,{action:'deleteHabit',id:h});assert.equal(s.habits.length,0);});
test('custom focus durations and session idempotence survive normalization',()=>{let s=normalizeState({habits:[],profile:{focus:15}});s=applyChange(s,{action:'timerSettings',minutes:75,breakMinutes:10});assert.equal(s.timerSettings.minutes,75);s=applyChange(s,{action:'focus',minutes:75,sessionId:'session-1',label:'复习'});s=applyChange(s,{action:'focus',minutes:75,sessionId:'session-1',label:'复习'});assert.equal(s.profile.focus,90);assert.equal(s.focusSessions.length,1);assert.throws(()=>applyChange(s,{action:'timerSettings',minutes:0,breakMinutes:5}));assert.throws(()=>applyChange(s,{action:'focus',minutes:721}));});

test('habit countdown uses elapsed wall time and stops at zero', () => {
 const timer={startedAt:1000,target:1800};
 assert.deepEqual(habitTimerProgress(timer,1000),{elapsed:0,display:1800,ready:false});
 assert.deepEqual(habitTimerProgress(timer,1800000),{elapsed:1799,display:1,ready:false});
 assert.deepEqual(habitTimerProgress(timer,3601000),{elapsed:1800,display:0,ready:true});
 assert.deepEqual(habitTimerProgress({...timer,target:0,endedAt:31000},40000),{elapsed:30,display:30,ready:true});
});

test('timed check-ins retain duration through retries, editing and backups', () => {
 const day='2026-11-29';
 const initial=applyChange(newState(),{action:'habit',name:'阅读',goal:'30分钟',category:'学习',icon:'📖'},day);
 const action={action:'check',id:initial.habits[0].id,date:day,done:true};
 const timed=applyChange(initial,{...action,durationSeconds:1800},day);
 const retried=applyChange(timed,action,day);
 const edited=applyChange(retried,{action:'updateCheck',id:retried.checks[0].id,note:'读了一章'},day);
 assert.equal(edited.checks.length,1);
 assert.equal(validateBackup(JSON.parse(JSON.stringify(edited))).checks[0].durationSeconds,1800);
 assert.equal(edited.profile.focus,0);
 assert.throws(()=>applyChange(initial,{...action,durationSeconds:-1},day),/时长无效/);
});

test('second-precision focus is idempotent and carries partial minutes into totals', () => {
 const first={action:'focus',sessionId:'seconds-1',durationSeconds:29};
 let state=applyChange(newState(),first);
 state=applyChange(state,first);
 assert.equal(state.focusSessions.length,1);
 assert.equal(state.focusSessions[0].durationSeconds,29);
 assert.equal(state.profile.focus,0);
 state=applyChange(state,{...first,sessionId:'seconds-2',durationSeconds:32});
 assert.equal(state.profile.focus,1);
 assert.equal(state.profile.focusRemainderSeconds,1);
 assert.equal(validateBackup(state).focusSessions[0].durationSeconds,32);
});

test('paused habit time freezes and each saved round adds only once to a daily check', () => {
 const timer={startedAt:1000,target:60,pausedAt:21500};
 assert.deepEqual(habitTimerProgress(timer,121500),{elapsed:20,display:40,ready:false});
 assert.deepEqual(habitTimerProgress({startedAt:101000,target:60},161000),{elapsed:60,display:0,ready:true});
 assert.equal(habitTimerProgress({startedAt:1000,target:0,pausedAt:21500,endedAt:121500},200000).elapsed,20);
 const day='2026-12-08';
 let state=applyChange(newState(),{action:'habit',name:'阅读',goal:'读一页',category:'学习',icon:'📖'},day);
 const check={action:'check',id:state.habits[0].id,date:day,done:true};
 state=applyChange(state,{...check,durationSeconds:120},day);
 const first={...check,durationSeconds:25,timerSessionId:'round-a'};
 state=applyChange(state,first,day);
 state=applyChange(state,{...check,durationSeconds:35,timerSessionId:'round-b'},day);
 state=applyChange(state,first,day);
 assert.equal(state.checks.length,1);
 assert.equal(validateBackup(state).checks[0].durationSeconds,180);
});
