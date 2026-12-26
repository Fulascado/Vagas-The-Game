// Só as ruas modulares usam unidades absolutas no projeto de arte. A física do Jogo
// continua recebendo frações, inclusive nas portas, no histórico da fila e no save.
import { prepararFolhaSprites } from './sprites.js?v=41';
import { VERSAO } from './imagens.js?v=41';
import { pintarPeca } from './masmorra_arte.js?v=41';
const B = 512,
  ar = Math.round,
  lim = (v, a, b) => Math.max(a, Math.min(v, b));
const acessibilidade = matchMedia('(prefers-reduced-motion: reduce)');
export const efeitos = (j) => !acessibilidade.matches;
function tela(w, h = w) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
function rect(c, x, y, w, h, cor) {
  c.fillStyle = cor;
  c.fillRect(ar(x), ar(y), ar(w), ar(h));
}
function texto(c, t, x, y, tam, w, cor = '#fff3c8') {
  c.font = 'bold ' + tam + 'px monospace';
  c.textAlign = 'center';
  c.fillStyle = cor;
  c.fillText(t, ar(x), ar(y), w);
}
const artes = {},
  pendentes = {};
function imagem(id) {
  if (!(id in pendentes)) {
    const a = new Image();
    pendentes[id] = true;
    a.onload = () => {
      // A folha já transparente não precisa de outro corte. Uma peça com
      // fundo colorido usa o mesmo filtro tolerante da turma, só na carga.
      const piso=['calcada','asfalto','praca'].includes(id);
      artes[id] = piso ? a : prepararFolhaSprites(a,true);
      if (['calcada', 'praca', 'asfalto'].includes(id)) revisao++;
    };
    a.onerror = () => {
      artes[id] = null;
    };
    a.src = './assets/v33/' + id + '.webp?v=' + VERSAO;
  }
  return artes[id];
}
function halo(cor) {
  const a = tela(160),
    c = a.getContext('2d'),
    z = c.createRadialGradient(80, 80, 0, 80, 80, 80);
  z.addColorStop(0, cor + 'd0');
  z.addColorStop(0.43, cor + '65');
  z.addColorStop(1, cor + '00');
  rect(c, 0, 0, 160, 160, z);
  return a;
}
const ouro = halo('#ffb14c'),
  rosa = halo('#fc286d'),
  azul = halo('#00eaff');
function acender(c, a, x, y, w, h, q) {
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = q;
  c.drawImage(a, x - w / 2, y - h / 2, w, h);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
}
// Altura do prédio e centro do letreiro, medidos na peça sem a margem magenta.
export const medidas = {
  foto: [190, 0.6, 0.44, 0.6],
  terminal: [164, 0.56, 0.36, 0.73],
  cartorio: [202, 0.5, 0.41, 0.71],
  oficina: [186, 0.5, 0.41, 0.61],
  comum1: [182, 0.5, 0.46, 0.73],
  comum2: [181, 0.5, 0.44, 0.8],
  comum3: [163, 0.5, 0.4, 0.76],
  comum4: [164, 0.5, 0.38, 0.68],
  inferninho: [188, 0.5, 0.37, 0.7],
  karaoke: [182, 0.5, 0.41, 0.42],
  tattoo: [184, 0.5, 0.36, 0.6],
  calcadao: [207, 0.5, 0.4, 0.71],
  sobrado: [256, 0.5, 0.5, 0.5],
  // Os dois últimos números, quando existem: altura da placa e tamanho máximo da letra.
  fariaFina: [268, 0.496, 0.652, 0.4, 17, 16],
  boiNaLinha: [239, 0.5, 0.255, 0.37, 34, 23],
  fiveKings: [256, 0.5, 0.4, 0.57, 29, 25],
  shoppingBombom: [259, 0.5, 0.212, 0.75, 31, 26],
  arenaParmeira: [291, 0.5, 0.485, 0.64, 38, 29],
  banca: [162, 0.5, 0.186, 0.58, 17, 14]
};
const dimensoes = {
  arvore: [154, 174, 26, 18],
  poste: [76, 172, 14, 12],
  banco: [105, 57, 92, 19],
  carro: [134, 74, 126, 44],
  orelhao: [46, 86, 18, 12],
  placa: [74, 66, 12, 10],
  ponto: [186, 114, 0, 0],
  marquise: [198, 38, 0, 0],
  lixeira: [32, 42, 24, 18],
  alvo: [46, 79, 34, 16],
  caixa: [28, 85, 28, 16],
  carrinho: [102, 110, 84, 26],
  balas: [90, 59, 84, 22],
  carroAzul: [142, 70, 134, 42],
  perua: [172, 81, 164, 44],
  chuva: [62, 78, 19, 12],
  carta: [33, 22, 0, 0],
  mesa: [78, 64, 64, 28],
  barraca: [172, 164, 150, 30],
};
export function bairro(w, h, ruas, avenidas) {
  const m = {
    grande: true,
    w,
    h,
    ruas,
    avenidas,
    objetos: [],
    pracas: [],
    npcs: [],
    props: [],
    doors: [],
    colliders: [],
    bounds: { x: 0, y: 0, w: 1, h: 1 },
    espacoGrupo: 47
  };
  const pos = (x, y) => ({ x: x / w, y: y / h });
  function bloco(x, y, l, a) {
    m.colliders.push({ ...pos(x - l / 2, y - a), w: l / w, h: a / h });
  }
  function por(id, x, y, nome = '', largura = 0) {
    const f = medidas[id],
      d = dimensoes[id],
      l = largura || (f ? 310 : d[0]),
      a = f ? f[0] : d[1];
    const o = { id, x, y, l, a, nome, f, base: y, alpha: 1 };
    m.objetos.push(o);
    if (f) bloco(x, y - 5, l - 6, a * 0.62);
    else if (id === 'ponto') {
      bloco(x - l * 0.43, y, 10, 12);
      bloco(x + l * 0.43, y, 10, 12);
    } else if (d[2]) bloco(id === 'poste' ? x - 24 : x, y, d[2], d[3]);
    return o;
  }
  function saida(id, label, x, y, destino, spawn) {
    m.doors.push({ id, label, ...pos(x - 54, y - 32), w: 108 / w, h: 70 / h, proximaCena: destino, spawn });
  }
  return { m, pos, por, saida, bloco };
}
let revisao = 0;
// O chão mudou (parede secreta aberta): os pedaços guardados são pintados de novo.
export const repintarChao = () => { revisao++; };
export function entrarRua(j) {
  const m = j.mapa;
  if (j.rua) for (const p of j.rua.cache) p.a.width = p.a.height = 0;
  j.rua = null;
  if (!m.grande) return;
  const es = new Set(['calcada', 'praca', 'asfalto']);
  if (m.interior) es.clear(); // o chão da masmorra é desenhado pelo próprio mapa
  for (const o of m.objetos) if (!o.pinta) es.add(o.id);
  for(const id of es){if(artes[id]===null)delete pendentes[id];imagem(id)}
  j.rua = { cache: [], tick: 0, vista: [], capas: [], dx: 0, dy: 0, total: 0 };
}
// Ladeira: a rua continua plana na conta (colisão, saves, missões). Só o desenho desce `m.ladeira` pixels por pixel andado.
export const desnivel = (j, x) => (j.mapa?.ladeira || 0) * (x - j.camera.x);
export function cameraRua(j, dt) {
  const a = j.rua,
    p = j.jogador,
    port = j.canvas.width < j.canvas.height;
  const z = Math.max(
    j.canvas.width / (port ? 480 : 960),
    j.canvas.height / j.worldH,
    j.canvas.width / j.worldW
  );
  const w = j.canvas.width / z,
    h = j.canvas.height / z,
    k = 1 - Math.exp(-dt * 8);
  const anda = p.andandoAgora && efeitos(j),
    vx = anda ? p.direcao.x : 0,
    vy = anda ? p.direcao.y : 0;
  a.dx += (vx * 65 - a.dx) * k;
  a.dy += (vy * 48 - a.dy) * k;
  j.zoomAtual=z;
  // Primeira visita: a câmera desce a rua de verdade, com o nome do lugar na tela.
  if (a.panorama) {
    const q = lim((performance.now() - a.panorama) / 3000, 0, 1), s = q * q * (3 - 2 * q), [[ax, ay], [bx, by]] = j.mapa.passeio;
    j.camera.x = lim(ax + (bx - ax) * s, w / 2, j.worldW - w / 2); j.camera.y = lim(ay + (by - ay) * s, h / 2, j.worldH - h / 2);
    return;
  }
  j.camera.x += (lim(p.x * j.worldW + a.dx, w / 2, j.worldW - w / 2) - j.camera.x) * k;
  j.camera.y +=
    (lim(p.y * j.worldH + a.dy + (port ? 50 : -Math.min(h * 0.15, 81)), h / 2, j.worldH - h / 2) - j.camera.y) *
    k;
}
// As texturas são espelhadas nas bordas para que as trincas continuem no pedaço vizinho.
function piso(c, id, x, y, w, h) {
  const a = artes[id];
  rect(c, x, y, w, h, id === 'asfalto' ? '#333643' : '#4d5867');
  if (!a) return;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  const passo = id === 'asfalto' ? 256 : 192;
  for (let v = Math.floor(y / passo); v * passo < y + h; v++)
    for (let u = Math.floor(x / passo); u * passo < x + w; u++) {
      c.save();
      c.translate((u + (u & 1)) * passo, (v + (v & 1)) * passo);
      c.scale(u & 1 ? -1 : 1, v & 1 ? -1 : 1);
      c.drawImage(a, 0, 0, passo, passo);
      c.restore();
    }
  c.restore();
}
function pintarPiso(m, a, x, y) {
  const c = a.getContext('2d');
  c.setTransform(1, 0, 0, 1, -x, -y);
  if (m.piso) { m.piso(c, x, y, B); return; }
  piso(c, 'calcada', x, y, B, B);
  for (const [u, v, w, h] of m.pracas)
    if (u < x + B && v < y + B && u + w > x && v + h > y) piso(c, 'praca', u, v, w, h);
  const M = m.meia || 110;
  for (let k = 0; k < 2; k++)
    for (const t of k ? m.avenidas : m.ruas) {
      c.save();
      if (k) c.transform(0, 1, 1, 0, 0, 0);
      const u = k ? y : x,
        v = k ? x : y;
      if (t + M + 11 >= v && t - M - 11 < v + B) {
        rect(c, u, t - M - 10, B, M * 2 + 20, '#9c8976');
        rect(c, u, t - M - 5, B, M * 2 + 10, '#172031');
        piso(c, 'asfalto', u, t - M, B, M * 2);
        for (let i = u; i < u + B; i += 64) {
          rect(c, i, t - 1, 34, 3, '#c59e54');
          rect(c, i, t - M - 11, 2, 7, '#343446');
          rect(c, i, t + M + 4, 2, 7, '#343446');
        }
        if (!k) for (const q of m.faixas || []) for (let z = -M + 10; z <= M - 16; z += 24) rect(c, q - 28, t + z, 56, 13, '#d4cdb2a0');
        for (const q of k ? m.ruas : m.avenidas) {
          if (k) piso(c, 'asfalto', q - 118, t - 110, 236, 220);
          for (let z = -90; z <= 90; z += 24)
            for (const b of [-185, 128]) rect(c, q + b, t + z, 55, 13, '#d4cdb2a0');
        }
      }
      c.restore();
    }
  rect(c, x, y, B, B, '#060f2550');
  for (const o of m.objetos) {
    if (o.x + o.l < x || o.x - o.l > x + B || o.y + 210 < y || o.y - 40 > y + B) continue;
    if (o.f) {
      c.globalAlpha = 0.27;
      c.drawImage(ouro, o.x - o.l * 0.69, o.y - 120, o.l * 1.38, 212);
      c.globalAlpha = 1;
      rect(c, o.x - o.l / 2 - 4, o.y - 5, o.l + 8, 7, '#130e20aa');
    }
    if (o.f || o.id === 'poste') {
      for (let i = 0; i < 45; i++) {
        const t = i * 3 + 12;
        rect(
          c,
          o.x + Math.sin(o.x + i * 7.68) * 32 - 12,
          o.y + t,
          5 + ((i * 37) % 34),
          1 + (i % 2),
          i % 3 === 0 ? '#45c5fa1b' : '#ffb65c21'
        );
      }
    }
  }
}
function chao(j, x, y, w, h) {
  const a = j.rua,
    m = j.mapa;
  a.tick++;
  for (let v = Math.floor(y / B); v < Math.ceil((y + h) / B); v++)
    for (let u = Math.floor(x / B); u < Math.ceil((x + w) / B); u++) {
      const id = v * 64 + u;
      let p = null,
        velho = null;
      for (let i = 0; i < a.cache.length; i++) {
        const b = a.cache[i];
        if (b.id === id) {
          p = b;
          break;
        }
        if (!velho || b.uso < velho.uso) velho = b;
      }
      if (!p) {
        if (a.cache.length < 10 || velho.uso === a.tick) {
          p = { a: tela(B) };
          a.cache.push(p);
        } else p = velho;
        p.id = id;
        p.rev = -1;
      }
      if (p.rev !== revisao) {
        pintarPiso(m, p.a, u * B, v * B);
        p.rev = revisao;
      }
      p.uso = a.tick;
      // Inclinado, um fio de sobra esconde a emenda entre os pedaços.
      if (m.ladeira) j.ctx.drawImage(p.a, u * B, v * B, B + 1, B + 1); else j.ctx.drawImage(p.a, u * B, v * B);
    }
}
function reserva(c, o) {
  const { id, l: w, a: h } = o;
  if (o.f) {
    rect(c, 0, 0, w, h, '#243247');
    rect(c, 5, 22, w - 10, h - 25, '#795752');
    rect(c, w / 2 - 24, h - 81, 48, 81, '#20283b');
    for (const i of [0.1, 0.67]) rect(c, w * i, h - 72, w * 0.22, 51, '#ffbd66');
    return;
  }
  if (id === 'arvore' || id === 'chuva') {
    rect(c, w / 2 - 6, 13, 12, h - 13, '#664238');
    c.beginPath();
    c.ellipse(w / 2, h * 0.34, w / 2, h * 0.33, 0, 0, 7);
    c.fillStyle = id === 'chuva' ? '#9958cc' : '#2a6652';
    c.fill();
    return;
  }
  if (id === 'poste' || id === 'placa') {
    rect(c, w / 2 - 4, 6, 8, h, '#253041');
    rect(c, 0, 0, w, 26, id === 'poste' ? '#ffd57e' : '#313646');
    return;
  }
  if (id === 'carta') {
    rect(c, 0, 0, w, h, '#ffe6b7');
    rect(c, 14, 7, 9, 9, '#be4754');
    return;
  }
  if (id === 'mesa') {
    for (const i of [0, 54]) rect(c, i, 21, 24, 34, '#db8c36');
    rect(c, 22, 8, 36, 54, '#282337');
    rect(c, 16, 10, 48, 35, '#f6bc43');
    rect(c, 31, 0, 8, 20, '#585d30');
    return;
  }
  rect(c, 0, 0, w, h, '#161d2e');
  rect(c, 3, 3, w - 6, h - 6, id === 'caixa' ? '#337080' : '#904d3d');
  for (let i = 9; i < h - 4; i += 11) rect(c, 5, i, w - 10, 3, '#35263c');
  if (id === 'alvo') {
    rect(c, 0, 14, w, 47, '#bb4c3f');
    texto(c, 'X', w / 2, 49, 32, w);
  }
}
// Na ladeira o prédio fica reto: embaixo dele entra um pé de pedra que cresce para o lado da descida, com degrau na porta.
function degrau(c, o, S) {
  const w = o.l - 8, x = o.x - w / 2, y = o.y - 4, cai = S * w / 2; c.fillStyle = '#1b2130'; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x + w, y - 2); c.lineTo(x + w, y + cai + 6); c.lineTo(x, y - cai + 6); c.fill();
  c.save(); c.clip(); for (let v = 0; v < 6; v++) for (let u = 0; u < w / 34 + 1; u++) rect(c, x + u * 34 - (v % 2) * 17 + 1, y + v * 11, 32, 9, (u + v) % 3 ? '#39435a' : '#465069'); c.restore();
  rect(c, x, y - 3, w, 4, '#5d6981'); for (let i = 0; i < 2; i++) { rect(c, o.x - 30 - i * 5, y + i * 6, 60 + i * 10, 6, i ? '#5a657c' : '#6c778f'); rect(c, o.x - 30 - i * 5, y + i * 6, 60 + i * 10, 1.5, '#8b96ac'); }
}
function pintar(j, o, t, fx) {
  const c = j.ctx,
    { id, x, y, l: w, a: h, f, nome } = o;
  let tampa = false;
  const alto = o.pinta && h > 88 && id !== 'escada' && id !== 'elevador';
  if (f || alto || id === 'arvore' || id === 'ponto' || id === 'marquise' || id === 'poste') {
    for (let i = -1; i < j.npcs.length; i++) {
      const p = i < 0 ? j.jogador : j.npcs[i],
        v = p.y * j.worldH + 14 - y;
      if (p.visible !== false && Math.abs(p.x * j.worldW - x) < w * 0.5 + 6 && v >= -h && v < (f || alto ? 0 : 47)) {
        tampa = true;
        break;
      }
    }
  }
  o.alpha = fx ? o.alpha + ((tampa ? (f ? 0.45 : 0.25) : 1) - o.alpha) * 0.25 : tampa ? (f ? 0.45 : 0.25) : 1;
  c.save();
  c.globalAlpha = o.alpha;
  c.translate(x - w / 2, y - h);
  if (id !== 'marquise') {
    c.fillStyle = '#080b1d77';
    c.beginPath();
    c.ellipse(w / 2, h - 3, w * 0.47, Math.min(11, h / 7), 0, 0, 7);
    c.fill();
  }
  const img = !o.pinta && artes[id];
  if (o.pinta) pintarPeca(c, o.pinta, w / 2, h);
  else if (img) c.drawImage(img, 0, 0, w, h);
  else reserva(c, o);
  if (f && nome) {
    const u = w * f[1],
      v = h * f[2],
      l = w * f[3],
      falha = fx && (t + x * 11) % 8130 < 92;
    const placa = f[4] || 26;
    rect(c, u - l / 2, v - placa / 2, l, placa, '#141b2a');
    const cor =
      id === 'foto' || id === 'comum3' || id === 'karaoke' || id === 'fariaFina'
        ? '#65faff'
        : id === 'terminal' || id === 'inferninho' || id === 'shoppingBombom'
          ? '#ff87a5'
          : id === 'calcadao' || id === 'arenaParmeira' ? '#8dffb0'
          : '#ffdc88';
    texto(c, nome, u, v + (f[5] || 18) / 3, Math.min(f[5] || 21, l * 0.145), l - 6, falha ? '#585563' : cor);
    if (!falha)
      acender(c, cor === '#65faff' || cor === '#8dffb0' ? azul : cor === '#ff87a5' ? rosa : ouro, u, v, w, 96, 0.28 * o.alpha);
    acender(c, ouro, w * 0.26, h - 25, 181, 154, 0.17 * o.alpha);
  } else if (nome) {
    const yy = id === 'ponto' ? 19 : id === 'placa' ? 16 : h * 0.48;
    rect(c, 0, yy - 10, w, 20, '#101c31');
    texto(c, nome, w / 2, yy + 5, 14, w - 4);
  }
  c.restore();
  if (id === 'poste') {
    acender(c, ouro, x + 14, y - 14, 266, 172, 0.26);
    acender(c, ouro, x + 20, y - 148, 100, 92, 0.36);
    if (fx)
      for (let k = 0; k < 4; k++)
        rect(c, x + 21 + Math.sin(t / 330 + k + x) * 22, y - 146 + Math.cos(t / 187 + k) * 14, 3, 2, '#ffecc3');
  }
}
function madrugada(c,m,t,x,y,w,h,fx){
  if(m.interior)return;
  for(const rua of m.ruas){
    if(rua+138<y||rua-154>y+h)continue;
    for(let i=0;i<5;i++){
      const u=326+i*700,v=rua+(i%2?79:-72);
      if(u<x-42||u>x+w+42)continue;
      c.fillStyle='#111a26';c.beginPath();c.ellipse(u,v,23,10,0,0,7);c.fill();
      for(let k=-3;k<=3;k++)rect(c,u+k*5,v-5,2,11,'#485462');
      if(fx)for(let k=0;k<5;k++){
        const q=(t/2460+k/5+i*.35)%1,s=24+q*48;
        c.globalAlpha=.12*Math.sin(Math.PI*q);
        c.drawImage(azul,u+Math.cos(k+q*6)*12-s/2,v-q*65-s/2,s,s)
      }
      c.globalAlpha=1;
    }
    if(!fx)continue;
    // Tráfego distante na camada do piso. Não empurra o grupo nem cria
    // uma colisão móvel em cima do jogador quando o navegador volta à aba.
    const u=((t+rua*42)%21500)*.27-245,v=rua+80;
    const arte=artes[['carro','carroAzul','perua'][((t+rua*42)/21500|0)%3]]||artes.carro;
    if(u>x-188&&u<x+w+160&&arte){
      acender(c,ouro,u+95,v-19,177,74,.36);
      acender(c,rosa,u-60,v-17,112,51,.3);
      c.drawImage(arte,u-67,v-70,134,70)
    }
    for(let k=0;k<8;k++){
      const u=x-x%350+k*173+(t/27)%350-320;
      rect(c,u,rua-21+Math.sin(t/610+k)*31,4+Math.cos(t/123+k)*3,3,'#c09549')
    }
  }
}
export function desenharRua(j, t) {
  const c = j.ctx,
    a = j.rua,
    m = j.mapa,
    w = j.canvas.width / j.zoomAtual,
    h = j.canvas.height / j.zoomAtual,
    x = j.camera.x - w / 2,
    y = j.camera.y - h / 2,
    fx = efeitos(j);
  const S = m.ladeira || 0, folga = Math.abs(S) * w / 2, desce = (u, fn) => { if (!S) { fn(); return; } c.save(); c.translate(0, S * (u - j.camera.x)); fn(); c.restore(); };
  if (S) { c.save(); c.transform(1, S, 0, 1, 0, -S * j.camera.x); }
  chao(j, x, y - folga, w, h + folga * 2);
  madrugada(c,m,t,x,y - folga,w,h + folga * 2,fx);
  m.noChao?.(c, j, t);
  if (S) c.restore();
  m.fundo?.(c, j, t, x, y, w, h, desce);
  let n = 0,
    b = 0;
  for (let i = 0; i < m.objetos.length; i++) {
    const o = m.objetos[i],
      r = o.l / 2 + 48;
    if (o.x + r < x || o.x - r > x + w || o.y + 50 < y - folga || o.y - o.a > y + h + folga) continue;
    if (o.id === 'marquise' || o.id === 'arvore' || o.id === 'ponto') a.capas[b++] = o;
    else a.vista[n++] = o;
  }
  // Reutiliza a lista ordenada. Só os atores mudam de posição.
  for (let i = -1; i < j.npcs.length; i++) {
    const p = i < 0 ? j.jogador : j.npcs[i];
    if (
      p.visible === false ||
      p.x * m.w < x - 64 ||
      p.x * m.w > x + w + 64 ||
      p.y * m.h < y - 20 - folga ||
      p.y * m.h > y + h + 96 + folga
    )
      continue;
    p.base = p.y * m.h + 14;
    p.atorRua = true;
    a.vista[n++] = p;
  }
  for (let i = 1; i < n; i++) {
    let o = a.vista[i],
      k = i;
    while (k && a.vista[k - 1].base > o.base) {
      a.vista[k] = a.vista[k - 1];
      k--;
    }
    a.vista[k] = o;
  }
  for (let i = 0; i < n; i++) {
    const o = a.vista[i];
    // Um clarão fraco nas costas separa roupa e pele escuras do asfalto molhado.
    desce(o.atorRua ? o.x * m.w : o.x, () => {
      if (o.atorRua) { acender(c, ouro, o.x * m.w, o.base - 34, 96, 112, m.interior ? 0.16 : 0.34); j.desenharPessoa(o, t); }
      else { if (S && o.f) degrau(c, o, S); if (S && (o.id === 'perua' || o.id.startsWith('carro') && o.id !== 'carrinho')) { c.translate(o.x, o.y); c.rotate(Math.atan(S)); c.translate(-o.x, -o.y); } pintar(j, o, t, fx); }
    });
  }
  for (let i = 0; i < b; i++) desce(a.capas[i].x, () => pintar(j, a.capas[i], t, fx));
  m.frente?.(c, j, t, x, y, w, h, desce);
  m.porCima?.(c, j, t, desce);
  a.total = n + b;
  if (j.debug) {
    j.desenharDebugMundo();
    j.desenharDebugPes();
  }
  if (!j.cutsceneAtiva) {
    const alvo = m.guia?.(j);
    for (let i = 0; i < j.props.length; i++) {
      const p = j.props[i];
      if (!p.interactable || p.escondido || p === alvo) continue;
      const u = p.x * m.w,
        v = p.y * m.h + S * (p.x * m.w - j.camera.x);
      if (u < x - 30 || u > x + w + 30 || v < y || v > y + h + 110) continue;
      // Começo de missão: a mesma bolinha dourada das outras ruas.
      if (p.missao) {
        const y = v - (p.altura || 64) - 32 - Math.abs(Math.sin(t / 320)) * (fx ? 6 : 0);
        c.beginPath(); c.arc(u, y, 13, 0, 7); c.fillStyle = '#ffcf5c'; c.fill(); c.strokeStyle = '#231b32'; c.lineWidth = 3; c.stroke();
        texto(c, '!', u, y + 7, 20, 22, '#141828');
        continue;
      }
      texto(c, p.loja ? '$' : '✦', u, v - (p.altura || 64) - 4, 19, 23, '#ffdf91');
    }
    if (alvo) {
      const u = alvo.x * m.w,
        v = alvo.y * m.h - (alvo.altura || 58) - 15 + S * (alvo.x * m.w - j.camera.x);
      let dx = u - j.camera.x,
        dy = v - j.camera.y;
      const z = Math.min(
        1,
        (w * 0.45) / Math.max(1, Math.abs(dx)),
        (h * (j.toque ? 0.27 : 0.36)) / Math.max(1, Math.abs(dy))
      );
      c.save();
      c.translate(j.camera.x + z * dx, j.camera.y + z * dy);
      c.fillStyle = '#ffcf5c';
      c.strokeStyle = '#231b32';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 16, 0, 7);
      c.fill();
      c.stroke();
      if (z < 1) c.rotate(Math.atan2(dy, dx));
      texto(c, z < 1 ? '➤' : '!', 0, 7, 21, 24, '#141828');
      c.restore();
    }
    if (j.fotoAte > t) {
      c.save();
      c.translate(j.camera.x, j.camera.y);
      rect(c, -158, -93, 316, 178, '#fff6d6');
      rect(c, -149, -84, 298, 132, '#234057');
      const grupo =

        (a.turmaFoto ||= ['lusga', 'pradola', 'cinegrafista', 'rodrigo', 'zelington'].map((id) =>
          j.pessoaDoGrupo(id)
        ));
      for (let i = 0; i < grupo.length; i++)
        j.sprites.desenhar(
          c,
          grupo[i],
          (i - (grupo.length - 1) / 2) * 55,
          31,
          'parado',
          'baixo',
          0,
          grupo[i].id === 'gato' ? 42 : 76
        );
      texto(c, 'Vila da Saideira • 03h17', 0, 73, 17, 290, '#292039');
      c.restore();
    }
  }
}
// Cada WebP de morador guarda dois corpos e o retrato. Em caso de falha, até
// o retrato recebe uma silhueta identificável, sem bloquear o diálogo.
export function morador(c, id, x, y, tamanho, quadro) {
  const img = imagem(id);
  if (img) c.drawImage(img, quadro * 190, 0, 190, 190, x - tamanho / 2, y - tamanho, tamanho, tamanho);
  else {
    rect(c, x - 11, y - 33, 22, 29, '#214360');
    rect(c, x - 12, y - 52, 24, 22, '#d28a62');
    rect(c, x - 12, y - 56, 24, 8, '#392544');
    rect(c, x - 8, y - 45, 4, 4, '#191832');
    rect(c, x + 5, y - 45, 4, 4, '#191832');
  }
}
export const retratoRua = (c, id, x, y, tamanho) => morador(c, id, x, y, tamanho, 2);
export const brilho = (c, x, y, w, h, q) => acender(c, ouro, x, y, w, h, q);
export function prepararMoradores(m) {
  for (const id of m.povo || []) imagem(id);
  for (const p of m.npcs) if (p.morador) imagem(p.id);
}
