// npm run web:build  ->  ./web-build  (static site, works from any sub-folder, e.g. https://name.github.io/repo/)
const {execSync}=require('child_process');const fs=require('fs');const path=require('path');
execSync('npx expo export --platform web --output-dir web-build',{stdio:'inherit'});
const out=path.join(__dirname,'..','web-build');
const files=[];(function walk(d){fs.readdirSync(d).forEach(f=>{const p=path.join(d,f);fs.statSync(p).isDirectory()?walk(p):files.push(p)})})(out);
// absolute "/_expo/.." and "/assets/.." -> relative, so it works under a repo sub-path
files.filter(f=>/\.(html|js)$/.test(f)).forEach(f=>{let t=fs.readFileSync(f,'utf8');t=t.replace(/(["'(])\/(_expo|assets)\//g,'$1$2/');t=t.replace(/getSnapshotBeforeUpdate\(\)\{return \w+&&void 0!==this\._componentRef\?\.getBoundingClientRect\?this\._componentRef\.getBoundingClientRect\(\):null\}/g,'getSnapshotBeforeUpdate(){return null}');t=t.split('-apple-system,BlinkMacSystemFont,"Segoe UI"').join('Inter,-apple-system,BlinkMacSystemFont,"Segoe UI"');fs.writeFileSync(f,t)});
{const ix=path.join(out,'index.html');let t=fs.readFileSync(ix,'utf8');const d=new Date(Date.now()+5.5*3600e3).toISOString().slice(5,16).replace('T',' ');const sha=(process.env.GITHUB_SHA||'local').slice(0,7);t=t.replace('</head>','<meta name="kz-build" content="'+d+' IST · '+sha+'">\n</head>');fs.writeFileSync(ix,t)}
fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log('Done: web-build/');
