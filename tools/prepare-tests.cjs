// Équivalent multiplateforme de tests/bootstrap.ps1 : le compilateur vient de npm, avec la même empreinte.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const expected='558a1f7f5ffe218499dcfe5e4fe28d8c890553131b2f718fd4c547be2e09c484';
const data=fs.readFileSync(path.join(path.dirname(require.resolve('@babel/standalone/package.json')),'babel.min.js'));
if(crypto.createHash('sha256').update(data).digest('hex')!==expected)throw new Error('Babel checksum mismatch');
fs.writeFileSync(path.join(__dirname,'../tests/babel.min.cjs'),data);
