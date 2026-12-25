import p from 'puppeteer-core';import fs from 'fs';import http from 'http';
const [q,out]=process.argv.slice(2);
const js=fs.readFileSync('bundle.js');const s=http.createServer((a,b)=>{if(a.url.includes('bundle')){b.setHeader('content-type','text/javascript');b.end(js)}else{b.setHeader('content-type','text/html');b.end('<body><script type=module src=/bundle.js></script>')}}).listen(0);
const b=await p.launch({executablePath:'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:200000,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message));g.on('console',m=>console.log(m.type(),m.text().slice(0,300)));
await g.goto(`http://localhost:${s.address().port}/?${q}`);await g.waitForFunction('window.done',{timeout:150000,polling:500});
const d=await g.evaluate('window.done');console.log(d.s,d.ms|0);fs.writeFileSync(out,Buffer.from(d.url.split(',')[1],'base64'));await b.close();s.close();
