const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const {outputs}=require('../tools/build.cjs');
test('the committed files match their sources',()=>{
 for(const [file,text] of Object.entries(outputs()))assert.ok(fs.readFileSync(file,'utf8')===text,`${file} n’est pas à jour : lancer « node tools/build.cjs » puis committer`);
});
test('the page needs no compiler and no third-party script',()=>{
 for(const file of ['index.html','sw.js'])assert.doesNotMatch(fs.readFileSync(file,'utf8'),/babel|\.jsx|https?:\/\//,file);
});
test('the committed scripts start together in the order of the page',()=>{
 let rendered=null;const ctx=vm.createContext({console,setTimeout,clearTimeout,navigator:{},document:{getElementById:()=>({nodeType:1})},localStorage:{getItem:()=>null,setItem:()=>{}}});ctx.window=ctx.self=ctx;
 for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script src="\.\/([^"?]+)/g)){
  if(file==='app.js')ctx.ReactDOM={createRoot:()=>({render:element=>{rendered=element;}})};
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 }
 assert.equal(rendered.type.name,'App');assert.equal(ctx.React.version,'18.2.0');
});
