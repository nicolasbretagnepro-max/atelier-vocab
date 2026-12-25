// Construit www/ pour l'application Android : JSX précompilé, React embarqué, aucun CDN.
const fs=require('node:fs'),path=require('node:path');
const Babel=require('@babel/standalone'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),out=path.join(root,'www');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const write=(file,text)=>{const target=path.join(out,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,text);};
const compile=(source,filename)=>Babel.transform(source,{presets:['react'],filename}).code;
function replaceOnce(html,from,to,label){
  const parts=html.split(from);
  if(parts.length!==2)throw new Error(`${label} : ${parts.length-1} occurrence(s) dans index.html, une seule attendue`);
  return parts.join(to);
}
function transformHtml(source){
  let html=source;
  const [,appSource]=html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/)||[];
  if(!appSource)throw new Error('Bloc JSX principal introuvable dans index.html');
  html=replaceOnce(html,`<script type="text/babel">${appSource}</script>`,'<script src="./app.js"></script>','Application');
  html=html.replace(/<script type="text\/babel" src="\.\/([\w-]+)\.jsx(?:\?[^"]*)?"><\/script>/g,'<script src="./$1.js"></script>');
  html=html.replace(/<script src="https:\/\/cdnjs[^"]*\/(react(?:-dom)?)\.production\.min\.js"[^>]*><\/script>/g,'<script src="./vendor/$1.js"></script>');
  html=html.replace(/\s*<script src="https:\/\/cdnjs[^"]*\/babel\.min\.js"[^>]*><\/script>/,'');
  // Les fichiers sont déjà dans l'APK : un service worker ne ferait que servir d'anciennes versions.
  html=html.replace(/\s*<!-- Service Worker registration -->\s*<script>[\s\S]*?<\/script>/,'');
  html=replaceOnce(html,'<div id="root"></div>','<div id="root"></div>\n<script src="./native.js"></script>','Racine');
  for(const side of ['top','bottom'])html=replaceOnce(html,`padding-${side}: env(safe-area-inset-${side});`,`padding-${side}: var(--safe-area-inset-${side}, env(safe-area-inset-${side}));`,`Marge ${side}`);
  if(/text\/babel|cdnjs|serviceWorker/.test(html))throw new Error('Une dépendance web subsiste dans la page de l’application');
  return {html,app:compile(appSource,'index.jsx')};
}
async function build(){
  fs.rmSync(out,{recursive:true,force:true});
  const {html,app}=transformHtml(read('index.html'));
  write('index.html',html);write('app.js',app);
  for(const name of ['routine-ui','crossword-ui'])write(`${name}.js`,compile(read(`${name}.jsx`),`${name}.jsx`));
  for(const file of ['learning-engine.js','routine-engine.js','crossword-engine.js','crossword-worker.js','crossword.css','manifest.json','icon-192.png','icon-512.png','data/qcm-reviewed.json']){
    write(file,fs.readFileSync(path.join(root,file)));
  }
  for(const name of ['react','react-dom'])write(`vendor/${name}.js`,fs.readFileSync(path.join(path.dirname(require.resolve(`${name}/package.json`)),`umd/${name}.production.min.js`)));
  await esbuild.build({entryPoints:[path.join(root,'native/bridge.mjs')],bundle:true,minify:true,format:'iife',target:'es2020',outfile:path.join(out,'native.js'),logLevel:'warning'});
  console.log('Application construite dans www/');
}
module.exports={transformHtml};
if(require.main===module)build().catch(error=>{console.error(error);process.exit(1);});
