import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
import {accountSchema,nodeStore} from '../server/store.mjs';import {createAccountAPI} from '../server/accounts.mjs';
const password='orbit-test-long-password';
function setup(){const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON;');db.exec(accountSchema);const api=createAccountAPI({store:nodeStore(db),complete:async()=>{throw Error('AI mock')}});return {db,api};}
async function request(api,path,body,token){const r=await api(new Request('https://orbit.test'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-Orbit-Client':'native',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined}));return {status:r.status,headers:r.headers,data:await r.json()};}
test('accounts use hashed passwords, isolate user data, and require authenticated sessions',async()=>{const {db,api}=setup();try{assert.equal((await request(api,'/api/life')).status,401);const alice=await request(api,'/api/auth/register',{username:'alice',password}),bob=await request(api,'/api/auth/register',{username:'bob',password});assert.equal(alice.status,200);assert(alice.data.recoveryCode);assert.match(alice.headers.get('set-cookie'),/HttpOnly/);const stored=db.prepare('SELECT password_hash FROM orbit_users WHERE username=?').get('alice').password_hash;assert.notEqual(stored,password);assert.match(stored,/^scrypt-v1/);let r=await request(api,'/api/life',{action:'habit',name:'阅读',goal:'20分钟',category:'学习',icon:'📖',_requestId:'same-action',_revision:0},alice.data.token);assert.equal(r.status,200);r=await request(api,'/api/life',{action:'habit',name:'阅读',goal:'20分钟',category:'学习',icon:'📖',_requestId:'same-action',_revision:0},alice.data.token);assert.equal(r.data.replayed,true);assert.equal((await request(api,'/api/life',null,alice.data.token)).data.habits.length,1);assert.equal((await request(api,'/api/life',null,bob.data.token)).data.habits.length,0);assert.equal((await request(api,'/api/life',{action:'budget',amount:100,_revision:0},alice.data.token)).status,409);const exported=(await request(api,'/api/account/export',null,alice.data.token)).data;assert(!JSON.stringify(exported).includes(password));assert(!JSON.stringify(exported).includes(stored));await request(api,'/api/auth/logout',{},alice.data.token);assert.equal((await request(api,'/api/life',null,alice.data.token)).status,401);}finally{db.close()}});
test('password recovery rotates credentials and invalidates earlier sessions',async()=>{const {db,api}=setup();try{const created=await request(api,'/api/auth/register',{username:'recover_user',password});const invalid=await request(api,'/api/auth/recover',{username:'recover_user',recoveryCode:'bad',password:'a-new-long-passphrase'});assert.equal(invalid.status,400);const recovered=await request(api,'/api/auth/recover',{username:'recover_user',recoveryCode:created.data.recoveryCode,password:'a-new-long-passphrase'});assert.equal(recovered.status,200);assert.notEqual(recovered.data.recoveryCode,created.data.recoveryCode);assert.equal((await request(api,'/api/life',null,created.data.token)).status,401);assert.equal((await request(api,'/api/auth/login',{username:'recover_user',password})).status,401);assert.equal((await request(api,'/api/auth/login',{username:'recover_user',password:'a-new-long-passphrase'})).status,200);}finally{db.close()}});
test('cross-origin account writes are rejected',async()=>{const {db,api}=setup();try{const response=await api(new Request('https://orbit.test/api/auth/register',{method:'POST',headers:{Origin:'https://attacker.test'},body:'{}'}));assert.equal(response.status,403);}finally{db.close()}});

import {uploadFiles,readFile} from '../client/attachments.mjs';
import {chunkSize} from '../shared/memos.mjs';
test('group and attachment round trip across sessions; files stay private and are removed with the memo',async()=>{
 const {db,api}=setup();
 try{
  const auth={username:'owner',password};
  const owner=(await request(api,'/api/auth/register',auth)).data.token;
  const other=(await request(api,'/api/auth/register',{...auth,username:'second'})).data.token;
  const session=token=>async(path,body)=>{
   const result=await request(api,path,body,token);
   assert.equal(result.status,200,result.data.error);
   return result.data;
  };
  const send=session(owner);
  await send('/api/life',{action:'goalGroup',title:'大目标',steps:['初稿','修订']});
  const bytes=Uint8Array.from({length:chunkSize+19},(_,i)=>i%256);
  const files=await uploadFiles([{name:'附件.bin',bytes,size:bytes.length}],[],send);
  const path='/api/media/'+files[0].parts[0];
  assert.equal((await request(api,path,null,other)).status,404);
  assert.equal((await request(api,'/api/life',{action:'memo',content:'',files},other)).status,400);
  await send('/api/life',{action:'memo',content:'',files});
  for(let device=0;device<2;device++){
   const read=session((await request(api,'/api/auth/login',auth)).data.token);
   const {goals,notes,memos}=await read('/api/life');
   assert.deepEqual(notes.map(n=>n.goalId),[goals[0].id,goals[0].id]);
   assert.equal(notes[0].done,device===1);
   assert.deepEqual(await readFile(memos[0].files[0],read),bytes);
   if(!device)await read('/api/life',{action:'updateNote',id:notes[0].id,done:true});
  }
  const {state}=await send('/api/account/export');
  assert.equal(state._media.length,2);
  await send('/api/life',{action:'deleteMemo',id:state.memos[0].id});
  assert.equal((await request(api,path,null,owner)).status,404);
 }finally{db.close()}
});
