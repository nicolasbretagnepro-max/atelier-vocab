const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const {transformHtml}=require('../tools/build-app.cjs');
const source=fs.readFileSync('index.html','utf8');
test('the Android page embeds every script and needs no compiler, CDN or service worker',()=>{
 const {html,app}=transformHtml(source);
 assert.doesNotMatch(html,/https?:\/\/|text\/babel|\.jsx|serviceWorker/);
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
 assert.deepEqual(scripts,['./vendor/react.js','./vendor/react-dom.js','./native.js','./learning-engine.js','./routine-engine.js','./routine-ui.js','./crossword-engine.js','./crossword-ui.js','./app.js']);
 new Function(app);assert.match(app,/React\.createElement/);
});
test('the build stops when index.html no longer has the expected structure',()=>{
 assert.throws(()=>transformHtml(source.replace('<div id="root"></div>','')),/Racine/);
});
test('the website never loads the Android bridge',()=>{
 assert.doesNotMatch(source,/native\.js|reminder-engine\.js/);
});
