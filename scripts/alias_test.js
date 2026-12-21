const { JSDOM, VirtualConsole } = require('jsdom'); const fs=require('fs'),path=require('path'); const dir=process.argv[2];
let html=fs.readFileSync(path.join(dir,'index.html'),'utf8').replace(/<link[^>]+>/g,'').replace(/<script src="(\w+\.js)"><\/script>/g,(m,f)=>'<script>'+fs.readFileSync(path.join(dir,f),'utf8')+'</script>');
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:'https://example.org/'});
dom.window.localStorage.setItem('pn-calc-state-v1',JSON.stringify({species:'dog',bw:10,state:'adult_neutered',items:[{id:'sr_15237',g:80},{id:'sr_10220',g:50},{id:'fdc_168880',g:100}]}));
const s=dom.window.document.createElement('script'); s.textContent=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).slice(1).join('\n;\n'); // skip the table-label helper
dom.window.eval(s.textContent);
setTimeout(()=>{const d=dom.window.document;console.log('items after alias:',[...d.querySelectorAll('.it-name')].map(x=>x.textContent).join(' | '));
 const t=[...d.querySelectorAll('#table tr')].find(r=>/EPA/.test(r.textContent)); console.log('EPA row:',t&&t.textContent.replace(/\s+/g,' '));
 console.log(errs.length?errs.join('\n'):'NO ERRORS');},50);
