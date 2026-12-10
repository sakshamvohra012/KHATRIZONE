// npm run web:build  ->  ./web-build  (static site, works from any sub-folder, e.g. https://name.github.io/repo/)
const {execSync}=require('child_process');const fs=require('fs');const path=require('path');
execSync('npx expo export --platform web --output-dir web-build',{stdio:'inherit'});
const out=path.join(__dirname,'..','web-build');
const files=[];(function walk(d){fs.readdirSync(d).forEach(f=>{const p=path.join(d,f);fs.statSync(p).isDirectory()?walk(p):files.push(p)})})(out);
// absolute "/_expo/.." and "/assets/.." -> relative, so it works under a repo sub-path
files.filter(f=>/\.(html|js)$/.test(f)).forEach(f=>{let t=fs.readFileSync(f,'utf8');t=t.replace(/(["'(])\/(_expo|assets)\//g,'$1$2/');fs.writeFileSync(f,t)});
fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log('Done: web-build/');
