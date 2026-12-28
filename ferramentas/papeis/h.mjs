import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const R=process.env.RAIZ||'../..', T={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',jpeg:'image/jpeg',mp3:'audio/mpeg',webmanifest:'application/json'};
export async function abrir({ w=960,h=540,cap=4,cena='avenida_arena',entrada=null,flags={},opcoes={},equipe=['rodrigo','octaviano','danilo','lusga','muriludo'],ativos=['rodrigo','octaviano','danilo','muriludo'],toque=false,extra={},iniciar=true }={}) {
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),p=path.join(R,u==='/'?'index.html':u);fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}
    if(u.endsWith('js/main.js'))b=Buffer.from(b+'\n;window.__g=()=>jogoAtual;window.__cap=carregarCapitulo;window.__save=save;window.__menu=mostrarMenu;');
    r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/plain','content-length':b.length});r.end(b)})}); await new Promise(k=>srv.listen(0,k));
  const url='http://127.0.0.1:'+srv.address().port, b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio']});
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:toque,isMobile:toque,userAgent:toque?'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148':undefined}), p=await c.newPage(), erros=[];
  p.on('pageerror',e=>erros.push('ERRO '+e.message)); p.on('console',m=>{if(m.type()==='error')erros.push('CONSOLE '+m.text())}); p.on('response',r=>{if(r.status()>=400)erros.push(r.status()+' '+r.url())});
  await c.route(u=>!u.href.startsWith(url)&&!u.href.startsWith('blob')&&!u.href.startsWith('data'),r=>r.abort()); await p.goto(url+'/?direto=1',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>window.__cap,null,{timeout:12000}).catch(e=>{console.log(erros);throw e});
  if(iniciar){ await p.evaluate(async a=>{const {rpgInicial}=await import('./js/rpg.js?v=54').catch(()=>import('./js/rpg.js'));const s=window.__save,r=rpgInicial();r.equipe=a.equipe;r.ativos=a.ativos;r.nivel=12;r.contos=300;
    for(let i=1;i<a.cap;i++)s.capitulosConcluidos.push(i); s.caps[a.cap]={flags:{rotaDefinida:true,guiaVisto:true,['abertura_'+a.cap]:true,...a.flags},conversas:{},cena:a.cena,entrada:a.entrada,rpg:r,versao:2,...a.extra}; Object.assign(s.opcoes,a.opcoes); window.__cap(a.cap)},{cap,cena,entrada,flags,opcoes,equipe,ativos,extra});
    await p.waitForFunction(()=>window.__g()?.mapa,null,{timeout:60000}); await p.waitForTimeout(700);}
  const x={p,b,srv,erros,url,
    ev:(f,a)=>p.evaluate(f,a), foto:n=>p.screenshot({path:`/tmp/t/${n}.jpg`,type:'jpeg',quality:82}),
    ir:async(X,Y)=>{await p.evaluate(([X,Y])=>{const j=__g();j.jogador.x=X/j.worldW;j.jogador.y=Y/j.worldH;j.posicionarSeguidores(true);j.reiniciarTrilha?.()},[X,Y]);await p.waitForTimeout(700)},
    alvo:()=>p.evaluate(()=>{const a=__g().alvoProximo();return a&&a.id}),
    // avança falas e escolhe opções pelo texto, clicando como o jogador
    falar:async(ops=[],aoFoto)=>{const t=[];ops=[...ops];for(let i=0;i<160;i++){await p.waitForTimeout(45);const s=await p.evaluate(()=>{const j=__g();const bs=[...document.querySelectorAll('#ui button, #app button')].filter(b=>b.offsetParent&&!b.closest('#game-hud')&&!b.closest('#touch-controls'));return{l:j.livre,d:!!j.aguardarAvanco,txt:document.querySelector('#ui')?.innerText?.replace(/\s+/g,' ').slice(0,260)||'',bs:bs.map(b=>b.innerText.replace(/\s+/g,' ').trim())}});
      if(s.l&&!s.d)break; if(s.d){t.push(s.txt);if(aoFoto)await aoFoto(s.txt);await p.evaluate(()=>__g().aguardarAvanco?.());continue}
      if(ops.length){const o=ops[0],k=s.bs.findIndex(b=>o.length<3?b.endsWith(' '+o):b.includes(o));if(k>=0){ops.shift();t.push('>> '+o);await p.evaluate(o=>{[...document.querySelectorAll('#ui button, #app button')].find(b=>b.offsetParent&&!b.closest('#game-hud')&&(t=>o.length<3?t.trim().endsWith(' '+o):t.includes(o))(b.innerText.replace(/\s+/g,' '))).click()},o)}}}
      return t},
    E:()=>p.keyboard.press('e'), fim:async()=>{await b.close();srv.close()}};
  return x;
}
