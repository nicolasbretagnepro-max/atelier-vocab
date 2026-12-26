// Prépare les fichiers servis par GitHub Pages : node tools/build.cjs, puis committer le résultat.
// 1. Compile le JSX dans app.js. 2. Écrit partout une version tirée du contenu, pour renouveler le cache hors ligne.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const sha=text=>crypto.createHash('sha256').update(text).digest('hex');
const BABEL='tests/babel.min.cjs',BABEL_SHA='558a1f7f5ffe218499dcfe5e4fe28d8c890553131b2f718fd4c547be2e09c484';
const STAMPED=['index.html','sw.js','crossword-worker.js'];

// app: le JSX principal, remplaçable par les pages de vérification locales.
function bundle(app=read('app.jsx')){
  if(!fs.existsSync(path.join(root,BABEL))||sha(read(BABEL))!==BABEL_SHA)throw new Error(`${BABEL} absent ou différent de Babel 7.23.5 (voir tests/bootstrap.ps1)`);
  const Babel=require(path.join(root,BABEL));
  const compile=(source,filename)=>Babel.transform(source,{presets:['react'],filename,minified:true,comments:false}).code;
  return ['// Fichier produit par tools/build.cjs : modifier les .jsx, jamais ce fichier.',
    compile(read('routine-ui.jsx'),'routine-ui.jsx'),compile(read('crossword-ui.jsx'),'crossword-ui.jsx'),compile(app,'app.jsx'),''].join('\n');
}
function outputs(){
  const files={'app.js':bundle(),...Object.fromEntries(STAMPED.map(file=>[file,read(file)]))};
  const stamp=(text,version)=>text.replace(/\?v=\w+/g,`?v=${version}`).replace(/"atelier-vocab-v18-\w+"/,`"atelier-vocab-v18-${version}"`);
  const assets=[...files['sw.js'].matchAll(/"\.\/([\w./-]+)(?:\?v=\w+)?"/g)].map(match=>match[1]);
  const version=sha(Object.entries(files).map(([file,text])=>file+stamp(text,'')).join('\n')
    +assets.filter(file=>!(file in files)).map(file=>file+sha(fs.readFileSync(path.join(root,file)))).join('\n')).slice(0,10);
  return Object.fromEntries(Object.entries(files).map(([file,text])=>[file,stamp(text,version)]));
}
module.exports={bundle,outputs};
if(require.main===module)for(const [file,text] of Object.entries(outputs())){fs.writeFileSync(path.join(root,file),text);console.log('Écrit',file);}
