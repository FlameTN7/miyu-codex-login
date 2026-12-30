const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawn,execFileSync} = require('node:child_process');
const {mkdtempSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {createInterface} = require('node:readline');
const bin=join(__dirname,'../codex-login/bin/miyu-codex');

function env(t,mode) {
  const dir=mkdtempSync(join(tmpdir(),'test-login-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return {MIYU_STATE_DIR:join(dir,mode),PATH:__dirname+':'+process.env.PATH,
    OPENAI_API_KEY:'dummy',CODEX_API_KEY:'dummy'};
}
async function start(t,mode='ok') {
  const child=spawn(bin,['serve'],{env:env(t,mode),stdio:['pipe','pipe','inherit']});
  t.after(()=>child.stdin.end());
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
  const read=async()=>JSON.parse((await lines.next()).value);
  const write=m=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...m})+'\n');
  assert.equal((await read()).method,'hello');
  write({id:'hello',result:{}});
  const ask=(call,text)=>write({id:call,method:'driver.call',params:{call,params:{model:'mock'},
    request:{system:'hello',messages:[{role:'user',blocks:[{type:'text',text,private:'private-secret'},
      {type:'reasoning',text:'private-secret'}]}]}}});
  return {read,ask,write};
}

for(const mode of ['none','api']) test('reject '+mode,async t=>{
  const {ask,read}=await start(t,mode);
  ask('a','hi');
  assert.equal((await read()).result.error.class,'auth');
});
test('cancel and stream independent calls',async t=>{
  const {ask,read,write}=await start(t);
  ask('a','hang-test');
  write({method:'driver.cancel',params:{call:'a'}});
  ask('b','你好');
  const blocks=[];
  for(let i=0;i<4;i++){
    const {params}=await read();
    assert.equal(params.call,'b');
    blocks.push(...params.deltas);
  }
  assert.equal(blocks[0].start.kind,'text');
  assert.equal(blocks.map(b=>b.text?.text).join(''),'模拟成功');
  assert.equal(blocks[3].end.index,0);
  assert.deepEqual((await read()).result.usage,{uncached:20,cache_read:4,cache_write:0,
    output:10,reasoning:2,context:34});
});
test('models and quota',async t=>{
  const {ask,read,write}=await start(t);
  write({id:2,method:'driver.models',params:{}});
  assert.deepEqual((await read()).result.models,[{id:'mock',tools:false,vision:false}]);
  ask('c','limit-test');
  assert.equal((await read()).result.error.class,'quota');
  assert.match(execFileSync(bin,['limits'],{env:env(t,'ok'),encoding:'utf8'}),/12%/);
});
