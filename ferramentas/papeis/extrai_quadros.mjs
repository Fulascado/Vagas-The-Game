import {abrir} from './h.mjs'; import fs from 'fs';
const x=await abrir({cap:8,cena:'biblioteca',flags:{vista_biblioteca:true}});
await x.ev(async()=>{const P=await import('./js/poses.js?v=51');for(const i of ['rodrigo','octaviano','danilo','lusga','muriludo','pradola','zelington','gato'])P.posesDe(i);await __g().sprites.carregarFolhas(['lusga','muriludo','pradola','zelington','bichos','danilo']);await __g().sprites.carregarOctaviano();await new Promise(r=>setTimeout(r,2500))});
const r=await x.ev(async()=>{const s=__g().sprites,P=await import('./js/poses.js?v=51'),o=[];const put=(id,k,f)=>o.push({id,k,png:(()=>{const q=document.createElement('canvas');q.width=f.canvas.width;q.height=f.canvas.height;q.getContext('2d').drawImage(f.canvas,0,0);return q.toDataURL()})(),w:f.largura,h:f.altura,ref:f.alturaRef,ax:f.ancoraX??null});
 s.porLinha[0].forEach((f,i)=>put('rodrigo','a'+i,f));s.porLinha[3].forEach((f,i)=>put('cinegrafista','a'+i,f));s.octaviano.sprites.forEach((f,i)=>put('octaviano','a'+i,f));
 for(const i of ['danilo','lusga','muriludo','pradola','zelington'])s.folhas[i].sprites.forEach((f,k)=>put(i,'a'+k,f));s.folhas.bichos.sprites.slice(0,4).forEach((f,k)=>put('gato','a'+k,f));
 for(const i of ['rodrigo','octaviano','danilo','lusga','muriludo','pradola','zelington','gato'])P.posesDe(i).forEach((f,k)=>put(i,'l'+k,f));
 for(const i of ['rodrigo','cinegrafista','octaviano','danilo','lusga','muriludo','pradola','zelington','gato']){const c=document.createElement('canvas');c.width=c.height=320;s.pintarRetrato(c,{id:i},'neutro');put(i,'r',{canvas:c,largura:320,altura:320,alturaRef:320})}
 return o});
const m={};for(const f of r){fs.writeFileSync(`./base/${f.id}_${f.k}.png`,Buffer.from(f.png.split(',')[1],'base64'));(m[f.id]||={})[f.k]=[f.w,f.h,f.ref,f.ax]}
fs.writeFileSync('./base/meta.json',JSON.stringify(m));console.log(JSON.stringify(m));await x.fim();
