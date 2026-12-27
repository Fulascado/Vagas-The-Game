// Minigame da fechadura. Um grampo procura o ponto certo e o canivete gira o tambor.
// Quanto mais perto do ponto, mais o tambor gira. Forçar no lugar errado gasta o grampo até ele quebrar.
// O quadro acompanha a tela: as contas usam 480 x 500 no centro, e o cenário enche o que sobra dos lados (mx) e em cima (my).
import { Base, CONFIRMA, limita, arred } from './minigames.js?v=51';
import { ehToque } from './telas.js?v=51';
import { TAU, K, baixa, fixo, oval, forma, caixa, traco, em } from './comida_arte.js?v=51';

// `certo` é a meia largura do ponto que abre e `perto` a distância em que o tambor ainda mexe, em radianos. `dura` é quantos segundos o grampo aguenta torto.
export const FECHADURAS = {
  cadeado: { nome: 'Cadeado de latão', certo: 0.15, perto: 0.85, dura: 1.35 },
  porta: { nome: 'Fechadura de porta', certo: 0.11, perto: 0.68, dura: 1.15 },
  tetra: { nome: 'Fechadura tetra', certo: 0.075, perto: 0.5, dura: 0.95 }
};
// Quantas fechaduras o Pradoca já abriu e o que isso muda.
export const MAOS = [
  { de: 0, nome: 'Curioso' },
  { de: 3, nome: 'Chaveiro de bairro', ganho: 'ponto certo 10% maior' },
  { de: 8, nome: 'Mão leve', ganho: 'ponto certo 20% maior e um grampo a mais' },
  { de: 16, nome: 'Ouvido de cofre', ganho: 'ponto certo 30% maior e ele sente o clique mesmo com pressa' },
  { de: 30, nome: 'Mestre das travas', ganho: 'ponto certo 40% maior e mais um grampo' }
];
export const maoDe = n => MAOS.reduce((r, m, i) => n >= m.de ? i : r, 0);
export const grampos = (pradoca, mao = 0) => pradoca ? 5 + (mao >= 2) + (mao >= 4) : 3;

const LIMITE = 1.35, CX = 240, CY = 226, PINOS = 5;
const um = l => l[Math.floor(Math.random() * l.length)];
const FALAS = {
  pradola: {
    comeca: { cadeado: ['(clic) Latão, cinco pinos. Esse eu abro conversando.', '(clic) Cadeado de bicicleta. Já abri o meu três vezes. Perdi a chave três vezes.'], porta: ['(clic) Fechadura de porta quer carinho. Força ela já teve de todo mundo.', '(clic) Igual à da minha avó. Ela trancava o doce.'], tetra: ['(clic) Tetra. Agora sim. Ninguém respira.', '(clic) Essa é das boas. Se eu suar, é emoção.'] },
    sente: ['Opa. Senti. É aqui.', 'Esse pino falou comigo.', '(clic) Esse clique não foi o canivete.', 'Para tudo. Bem aí.'],
    preso: ['Travou. Solta e procura outro canto.', 'Não é aí. Força não abre nada na vida.', 'Alivia. O grampo está chorando.'],
    quebra: ['Quebrou. Acontece com todo mundo.', 'Esse era o meu preferido. O próximo também é.', 'Descansa, guerreiro. Próximo.'],
    abre: ['(clic) Pronto. É hobby. Tem até campeonato.', '(clic) Abriu. Depois eu tranco de novo, por educação.', '(clic) Viu? Conversando.'],
    perde: ['Hoje ela não quis. A gente respeita.']
  },
  rodrigo: {
    comeca: { cadeado: ['Já vi isso em três filmes. É só mexer até abrir.'], porta: ['Deixa comigo. Eu faço as minhas próprias cenas de ação.'], tetra: ['Essa tem quatro lados. Eu tenho dois braços. Vamos ver.'] },
    sente: [], preso: ['Ela está emperrada ou sou eu?', 'Alguém tem manteiga?', 'O contrarregra colou isso aqui.'],
    quebra: ['Esse clipe segurava o roteiro da cena 12.', 'Quebrou sozinho. Eu nem estava olhando.', 'Falta clipe nesta produção.'],
    abre: ['ABRIU! Viram? Uma tomada só.', 'Na minha frente nenhuma porta fica fechada. Só a do banco.'],
    perde: ['Fechadura cenográfica. Não é para abrir.']
  }
};
// Quando o Pradoca ficou em casa, às vezes ele ajuda pelo telefone.
const VIVA_VOZ = ['📱 Pradoca no viva-voz: “Esquerda. A sua. A outra sua.”', '📱 Pradoca no viva-voz: “Escuta a fechadura.” Ela não disse nada.', '📱 Pradoca no viva-voz: “Peraí, chegou mensagem.”'];

export class Fechadura extends Base {
  // o = { tipo, pradoca: ele está junto?, longe: ele atende o telefone?, mao: 0 a 4, turma: [ids], ensina: mostra a explicação antes }
  constructor(jogo, o) {
    const toque = ehToque();
    super(jogo, FECHADURAS[o.tipo].nome, toque
      ? 'Arraste o dedo para mexer o <b>grampo</b>. Segure <b>GIRAR</b> para testar: se o tambor travar, solte e procure outro ponto. Forçar quebra o grampo.'
      : 'O mouse ou <b>← →</b> mexem o <b>grampo</b>. Segure <b>E</b> ou o clique para girar: se o tambor travar, solte e procure outro ponto. Forçar quebra o grampo.', 480, 500);
    if (o.pradoca) this.ajuda += '<br><br>O Pradoca sente um <b>clique</b> quando o grampo passa devagar pelo ponto certo.';
    const F = FECHADURAS[o.tipo], mao = o.pradoca ? o.mao || 0 : 0, k = o.pradoca ? 1.35 * (1 + mao * 0.1) : 1;
    Object.assign(this, { o, toque, quem: o.pradoca ? 'pradola' : 'rodrigo', certo: F.certo * k, perto: F.perto * (o.pradoca ? 1.15 : 1), dura: F.dura * (o.pradoca ? 1.5 : 1), pressa: mao >= 3 ? 1.7 : 0.95 });
    this.gente = [this.quem, ...(o.turma || []).filter(id => id !== this.quem)];
    this.total = this.resta = grampos(o.pradoca, mao); this.alvo = (Math.random() * 2 - 1) * (LIMITE - 0.12);
    // Começa em qualquer lugar que não seja o ponto, para nunca abrir sem querer.
    do this.pos = (Math.random() * 2 - 1) * LIMITE; while (Math.abs(this.pos - this.alvo) < 0.45);
    Object.assign(this, { t: 0, mx: 0, my: 0, lado: 0, giro: 0, gasto: 0, quebrou: 0, girando: false, vel: 0, dentro: false, estalo: -9, faisca: -9, treme: 0, espera: 0, abriu: 0, perdeu: 0, preso: 0, pino: 0, graos: [], pulo: [0, 0, 0, 0, 0], fala: '', falaEm: -9 });
    this.dizer('comeca');
  }
  ajustar(r) { const a = r.width / (r.height || 1); if (a > 0.96) { this.H = 500; this.W = Math.round(limita(500 * a, 480, 1200)); } else { this.W = 480; this.H = Math.round(limita(480 / a, 500, 780)); } this.mx = (this.W - 480) / 2; this.my = (this.H - 500) / 2; }
  ponto(e) { const p = super.ponto(e); return { x: p.x - this.mx, y: p.y - this.my }; }
  rodar() { const p = super.rodar(); if (!this.o.ensina) this.comecar(); return p; }
  montar() {
    this.el.classList.add('fechadura');
    const c = this.canvas; c.style.touchAction = 'none'; const dedos = new Map();
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); if (e.pointerType === 'mouse') { this.mirar(this.ponto(e).x); this.girar(true); } else dedos.set(e.pointerId, this.ponto(e).x); });
    c.addEventListener('pointermove', e => { const x = this.ponto(e).x; if (e.pointerType === 'mouse') this.mirar(x); else if (dedos.has(e.pointerId)) { this.mexer((x - dedos.get(e.pointerId)) * 0.0082); dedos.set(e.pointerId, x); } });
    for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, e => { dedos.delete(e.pointerId); if (e.pointerType === 'mouse') this.girar(false); });
    if (this.toque) { this.controles.innerHTML = '<button type="button" class="mini-forca primary">SEGURE PARA GIRAR</button>'; this.segurar(this.controles.firstChild, () => this.girar(true), () => this.girar(false)); }
  }
  entrada(t, baixou) {
    if (t === 'arrowleft' || t === 'a') this.lado = baixou ? -1 : this.lado === -1 ? 0 : this.lado; else if (t === 'arrowright' || t === 'd') this.lado = baixou ? 1 : this.lado === 1 ? 0 : this.lado;
    else if (CONFIRMA.includes(t)) this.girar(baixou);
  }
  livre() { return this.comecou && !this.fim && !this.abriu && !this.perdeu; }
  girar(sim) { this.girando = sim && this.livre(); }
  mirar(x) { this.mexer(limita((x - CX) / 200, -1, 1) * LIMITE - this.pos); }
  // Com o tambor virado, o grampo fica preso no lugar.
  mexer(d) { if (!this.livre() || this.girando || this.giro > 0.04 || this.espera > 0) return; const antes = this.pos; this.pos = limita(this.pos + d, -LIMITE, LIMITE); this.andou = (this.andou || 0) + this.pos - antes; }
  // Até onde o tambor gira com o grampo onde ele está: 1 abre.
  teto() { const d = Math.abs(this.pos - this.alvo); return d <= this.certo ? 1 : Math.max(0.05, 0.93 * (1 - limita((d - this.certo) / this.perto, 0, 1))); }
  dizer(qual, forca = true) { if (!forca && this.t - this.falaEm < 2.6) return; const F = FALAS[this.quem], l = qual === 'comeca' ? F.comeca[this.o.tipo] : F[qual]; if (!l.length) return; this.fala = qual === 'quebra' && !this.o.pradoca && this.o.longe && Math.random() < 0.5 ? um(VIVA_VOZ) : um(l); this.falaEm = this.t; }
  passo(dt) {
    const j = this.jogo, a = j.audio; this.t += dt; if (!dt) return;
    this.graos = this.graos.filter(g => (g.vida -= dt) > 0); for (const g of this.graos) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 620 * dt; g.giro += g.gv * dt; }
    if (this.abriu) { this.giro = 1; if (this.t - this.abriu > 1.7) this.acabar(true); return; }
    if (this.perdeu) { if (this.t - this.perdeu > 1.7) this.acabar(false); return; }
    if (this.espera > 0) { this.espera -= dt; this.giro = Math.max(0, this.giro - dt * 5); this.andou = 0; return; }
    if (this.lado) this.mexer(this.lado * 0.72 * dt);
    const v = (this.andou || 0) / dt; this.andou = 0; this.vel += (v - this.vel) * Math.min(1, dt * 14);
    if (Math.abs(v) > 0.2 && Math.random() < dt * 14) { const i = Math.floor(Math.random() * PINOS); this.pulo[i] = 1; a?.beep(1500 + Math.random() * 500, 0.012, 'square', 0.018); }
    this.pulo = this.pulo.map(p => Math.max(0, p - dt * 7));
    // O clique que só o Pradoca sente: passou devagar por cima do ponto.
    const dentro = Math.abs(this.pos - this.alvo) <= this.certo; if (dentro && !this.dentro && this.o.pradoca && this.giro < 0.04 && Math.abs(this.vel) < this.pressa && Math.abs(this.vel) > 0.01) { this.estalo = this.t; this.pulo = [1, 1, 1, 1, 1]; a?.beep(2300, 0.03, 'square', 0.1); setTimeout(() => a?.beep(1500, 0.04, 'square', 0.08), 45); j.vibrar?.(18); this.dizer('sente', false); } this.dentro = dentro;
    if (this.girando) {
      const teto = this.teto(), antes = this.pino; this.giro = Math.min(teto, this.giro + dt * 1.5); this.pino = Math.floor(this.giro * PINOS + 0.02);
      if (this.pino > antes) { a?.beep(420 + this.pino * 90, 0.04, 'square', 0.1); j.vibrar?.(10); }
      if (this.giro >= 1) { this.abrir(); return; }
      if (this.giro >= teto - 0.001) {
        this.preso += dt; this.treme = 1; this.gasto += dt * (0.75 + (1 - teto) * 0.75) / this.dura; this.tique = (this.tique || 0) - dt; if (this.tique <= 0) { this.tique = 0.1; a?.beep(90 + this.gasto * 130, 0.04, 'sawtooth', 0.06); j.vibrar?.(12); } if (this.preso > 0.25) this.dizer('preso', false);
        if (this.gasto >= 1) this.quebrar();
      }
    } else { this.preso = 0; this.treme = 0; if (this.giro > 0) { this.giro = Math.max(0, this.giro - dt * 3.6); this.pino = Math.floor(this.giro * PINOS + 0.02); if (!this.giro) a?.beep(150, 0.04, 'square', 0.07); } }
    this.info.textContent = `${this.resta} grampo${this.resta === 1 ? '' : 's'}`;
  }
  // Sem tela de resultado: são muitas fechaduras por subida, e o jogo já conta o que aconteceu.
  acabar(venceu) { this.fim = true; this.resultado = { venceu, limpo: venceu && !this.quebrou, quebrou: this.quebrou }; this.sair(); }
  quebrar() {
    const a = this.jogo.audio; this.quebrou++; this.resta--; this.gasto = 0; this.preso = 0; this.treme = 0; this.girando = false; this.espera = 0.75; this.partiu = this.t; a?.beep(1900, 0.05, 'square', 0.16); a?.ruido?.(0.12, 3000, 0.16); this.jogo.vibrar?.(90);
    const g = this.angulo(); for (let i = 0; i < 9; i++) this.graos.push({ x: CX + Math.cos(g) * (30 + i * 10), y: CY + Math.sin(g) * (30 + i * 10), vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 180, giro: g, gv: (Math.random() - 0.5) * 20, r: i < 3 ? 13 : 4, vida: 0.9, cor: i < 3 ? '#c9d2de' : '#ffe08a' });
    if (this.resta <= 0) { this.perdeu = this.t; this.dizer('perde'); a?.derrota?.(); } else this.dizer('quebra'); this.info.textContent = `${this.resta} grampo${this.resta === 1 ? '' : 's'}`;
  }
  abrir() {
    const a = this.jogo.audio; this.abriu = this.t || 0.001; this.girando = false; this.treme = 0; this.pino = PINOS; this.dizer('abre'); a?.beep(200, 0.08, 'square', 0.18); a?.impacto?.(); setTimeout(() => a?.vitoriaBatalha?.(), 220); this.jogo.vibrar?.([30, 40, 60]);
    for (let i = 0; i < 34; i++) this.graos.push({ x: CX + (Math.random() - 0.5) * 80, y: CY, vx: (Math.random() - 0.5) * 420, vy: -160 - Math.random() * 300, giro: 0, gv: 9, r: 4 + Math.random() * 4, vida: 0.8 + Math.random() * 0.6, cor: um(['#ffd34e', '#fff3b0', '#ff9d3c', '#ffffff']) });
  }
  angulo() { return -Math.PI / 2 + this.pos; }

  // ================= desenho =================
  pintar(c, agora) {
    const { mx, my, W, H, o } = this, tr = this.treme && !this.fim ? (Math.random() - 0.5) * (2 + this.gasto * 5) : 0; c.save(); c.translate(mx, my);
    fixo(c, `fech ${o.tipo} ${W} ${H}`, -mx, -my, W, H, g => FUNDO[o.tipo](g, -mx, -my, W, H));
    const q = 0.75 + 0.25 * Math.sin(agora / 230) * Math.sin(agora / 370), luz = c.createRadialGradient(CX, CY - 20, 40, CX, CY - 20, Math.max(330, W * 0.5)); luz.addColorStop(0, `rgba(255,214,130,${0.2 * q})`); luz.addColorStop(0.5, 'rgba(30,14,10,.12)'); luz.addColorStop(1, 'rgba(8,6,16,.78)'); c.fillStyle = luz; c.fillRect(-mx, -my, W, H);
    const ab = this.abriu ? limita((this.t - this.abriu - 0.12) / 0.4, 0, 1) : 0;
    if (ab && o.tipo !== 'cadeado') { const l = 70 * ab, x = -mx, g = c.createLinearGradient(x, 0, x + l + 190 * ab, 0); g.addColorStop(0, '#fff3c0'); g.addColorStop(l / (l + 190 * ab), '#ffd770'); g.addColorStop(l / (l + 190 * ab) + 0.01, '#ffcf6a90'); g.addColorStop(1, '#ffcf6a00'); c.fillStyle = g; c.fillRect(x, -my, l + 190 * ab, H); }
    if (ab === 0 || ab === 1) fixo(c, `fech corpo ${o.tipo} ${ab}`, 60, 0, 360, 400, g => CORPO[o.tipo](g, ab)); else baixa(c, 60, 0, 360, 400, g => CORPO[o.tipo](g, ab)); this.placas(c);
    baixa(c, 40, 20, 400, 400, g => this.pintarTambor(g, tr, agora), 1.5);
    for (const g of this.graos) { c.save(); c.globalAlpha = Math.min(1, g.vida * 3); c.translate(g.x, g.y); c.rotate(g.giro); c.fillStyle = K; c.fillRect(-g.r - 1, -3, g.r * 2 + 2, 6); c.fillStyle = g.cor; c.fillRect(-g.r, -2, g.r * 2, 4); c.restore(); }
    const e = this.t - this.estalo; if (e < 0.55) { c.globalAlpha = 1 - e / 0.55; c.strokeStyle = '#ffe88a'; c.lineWidth = 4; c.beginPath(); c.arc(CX, CY, 30 + e * 110, 0, TAU); c.stroke(); c.font = "900 22px 'DM Mono', monospace"; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = K; c.strokeText('CLIC', CX, CY - 84 - e * 30); c.fillStyle = '#ffe88a'; c.fillText('CLIC', CX, CY - 84 - e * 30); c.globalAlpha = 1; }
    this.painel(c, agora); this.pessoas(c, agora); c.restore();
  }
  // Letras gravadas, em pixel fino para dar para ler.
  placas(c) { c.textAlign = 'center'; for (const [texto, x, y, t, cor, luz] of LETRAS[this.o.tipo]) { c.font = `900 ${t}px 'DM Mono', monospace`; if (luz) { c.fillStyle = luz; c.fillText(texto, x, y + 1.5); } c.fillStyle = cor; c.fillText(texto, x, y); } }
  // Tambor que gira, a chave de tensão embaixo e o grampo em cima.
  pintarTambor(c, tr, agora) {
    const g90 = this.giro * Math.PI / 2, R = TAMBOR[this.o.tipo], tetra = this.o.tipo === 'tetra'; c.lineJoin = c.lineCap = 'round';
    c.save(); c.translate(CX + tr * 0.4, CY); c.rotate(g90 + tr * 0.006);
    oval(c, 0, 0, R, R, '#8d6a24', 3); oval(c, 0, 0, R - 4, R - 4, '#d9ab45'); c.save(); c.beginPath(); c.arc(0, 0, R - 5, 0, TAU); c.clip(); for (let i = 0; i < 9; i++) { c.globalAlpha = i % 2 ? 0.35 : 0.2; c.strokeStyle = i % 2 ? '#fff0b0' : '#7a5518'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 6 + i * 5, 0, TAU); c.stroke(); } c.globalAlpha = 0.5; forma(c, [[-R, -R], [-R * 0.2, -R], [-R, R * 0.35]], '#fff2bd'); c.globalAlpha = 1; c.restore();
    traco(c, '#6d4c14', 3, 0, -R + 5, 0, -R + 11); // risco que mostra o giro
    // Buraco da chave.
    if (tetra) { c.fillStyle = K; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.roundRect(-8, -30, 16, 32, 5); c.fill(); c.restore(); } oval(c, 0, 0, 13, 13, '#0b0709'); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); c.fillStyle = '#5d4212'; c.fillRect(-3, -18, 6, 6); c.restore(); } }
    else { caixa(c, -9, -30, 18, 62, 7, '#0b0709', 3); caixa(c, -9, -16, 7, 9, 1, '#6d4c14'); caixa(c, 3, 2, 7, 10, 1, '#6d4c14'); caixa(c, -9, 17, 6, 7, 1, '#6d4c14'); c.fillStyle = '#fff2bd80'; c.fillRect(-11, -28, 2, 56); }
    this.o.pradoca ? canivete(c) : colher(c); c.restore();
    // Grampo.
    if (this.espera > 0.3 || this.perdeu) { if (!this.perdeu) return; return; }
    const entra = this.espera > 0 ? this.espera / 0.3 : 0, torto = this.gasto * 0.13 * (this.girando ? 1 : 0.4); c.save(); c.translate(CX + tr, CY + tr * 0.5); c.rotate(this.angulo() + g90 * 0.35); c.translate(entra * 90, 0); c.globalAlpha = 1 - entra; this.o.pradoca ? gazua(c, torto, this.gasto) : clipe(c, torto, this.gasto); c.restore();
    if (this.gasto > 0.55 && Math.random() < 0.4 && this.girando) this.graos.push({ x: CX + (Math.random() - 0.5) * 24, y: CY - 12, vx: (Math.random() - 0.5) * 160, vy: -90, giro: 0, gv: 0, r: 2, vida: 0.3, cor: '#ffd34e' });
  }
  // Embaixo: a fechadura cortada ao meio, com os pinos, e os grampos que sobraram.
  painel(c, agora) {
    const x = 14, y = 404, w = 452, h = 90; c.fillStyle = '#0d1422ee'; arred(c, x, y, w, h, 9); c.fill(); c.strokeStyle = '#f6b84b88'; c.lineWidth = 2; c.stroke();
    baixa(c, x + 6, y + 6, 262, 80, g => this.pinos(g, x + 8, y + 8), 1.5);
    c.textAlign = 'left'; c.font = "800 12px 'DM Mono', monospace"; c.fillStyle = '#ffe6a8'; c.fillText(this.o.pradoca ? 'GRAMPOS DO PRADOCA' : 'CLIPES DO GORDÃO', x + 282, y + 20);
    for (let i = 0; i < this.total; i++) { const X = x + 286 + i * 22, tem = i < this.resta; c.save(); c.translate(X, y + 42); c.globalAlpha = tem ? 1 : 0.25; traco(c, K, 6, 0, -12, 0, 12); traco(c, tem ? '#d5dde8' : '#8a92a0', 3, 0, -12, 0, 12); caixa(c, -4, 2, 8, 12, 2, this.o.pradoca ? '#e2703a' : '#58b6f0', 1); c.restore(); }
    c.fillStyle = '#aebdd0'; c.font = '700 11px system-ui'; c.fillText('Desgaste', x + 282, y + 76); c.fillStyle = '#05080f'; arred(c, x + 340, y + 67, 98, 10, 4); c.fill(); if (this.gasto > 0.01) { c.fillStyle = this.gasto > 0.7 ? '#f0503c' : this.gasto > 0.4 ? '#ffb03a' : '#7ed07a'; arred(c, x + 341, y + 68, Math.max(5, 96 * Math.min(1, this.gasto)), 8, 3); c.fill(); }
  }
  pinos(c, x, y) {
    const w = 254, h = 74, corte = y + 36, plugue = corte + 24; caixa(c, x, y, w, h, 4, '#8d6a24', 2); caixa(c, x + 3, y + 3, w - 6, corte - y - 5, 2, '#b98a35'); c.fillStyle = '#e8c56a'; c.fillRect(x + 3, y + 3, w - 6, 2); caixa(c, x + 3, corte, w - 6, 34, 2, '#d9ab45'); c.fillStyle = '#ffe9a6'; c.fillRect(x + 3, corte, w - 6, 2); c.fillStyle = '#0b0709'; c.fillRect(x + 3, plugue, w - 14, 9);
    // O grampo e a chave de tensão dentro do buraco.
    const px = x + w - 14 - (this.pos + LIMITE) / (2 * LIMITE) * (w - 60); if (!this.perdeu && this.espera <= 0.3) { traco(c, '#d5dde8', 3, px, plugue + 1, px + 8, plugue + 5); traco(c, '#d5dde8', 3, px + 8, plugue + 5, x + w - 4, plugue + 5); }
    for (let i = 0; i < PINOS; i++) {
      const X = x + 20 + i * 44, posto = i < this.pino, sobe = posto ? 9 : this.pulo[i] * 6, comp = [13, 17, 11, 15, 12][i], base = plugue + 2 - sobe, meio = posto ? corte : base - comp;
      c.fillStyle = '#1a1010'; c.fillRect(X, y + 5, 15, plugue - y - 5);
      const topo = meio - 12; c.strokeStyle = '#e6ecf4'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(X + (k % 2 ? 12 : 3), y + 6 + (topo - y - 6) * k / 6); c.stroke(); // mola
      c.fillStyle = '#9aa6b8'; c.fillRect(X + 1, topo, 13, meio - topo); c.fillStyle = '#e6ecf4'; c.fillRect(X + 1, topo, 4, meio - topo);
      const p0 = posto ? corte + 1 : meio + 1; c.fillStyle = posto ? '#7ed07a' : '#ff9a4a'; c.beginPath(); c.moveTo(X + 1, p0); c.lineTo(X + 14, p0); c.lineTo(X + 14, base - 4); c.lineTo(X + 7.5, base + 1); c.lineTo(X + 1, base - 4); c.closePath(); c.fill(); c.fillStyle = '#ffffff70'; c.fillRect(X + 3, p0 + 1, 3, Math.max(1, base - p0 - 6));
    }
    c.fillStyle = this.pino === PINOS ? '#7ed07a' : '#f0503c'; for (let i = 0; i < 6; i++) c.fillRect(x + 4 + i * 44, corte - 1, 10, 2);
  }
  pessoas(c, agora) {
    const { mx, my } = this, s = this.jogo.sprites, viva = !!this.abriu, triste = this.perdeu || this.t - (this.partiu ?? -9) < 0.7, pose = i => viva ? 7 : triste ? 6 : i ? Math.floor(agora / 700 + i * 1.7) % 2 : 'parado';
    const boneco = (id, i, x, y, alt, vira) => s.desenhar(c, { id }, x, y - (viva ? Math.abs(Math.sin((this.t - this.abriu) * 10 + i)) * 14 : 0), pose(i), vira, 0, alt * (id === 'gato' ? 0.62 : 1));
    if (mx > 120) {
      const x = -mx * 0.52, alt = Math.min(190, 130 + mx * 0.2); boneco(this.quem, 0, x, 474, alt, 'direita'); this.balao(c, x, 474 - alt - 16, Math.min(mx * 0.94, 250));
      const l = this.gente.slice(1, 1 + Math.min(3, Math.floor((mx - 20) / 74))); l.forEach((id, i) => boneco(id, i + 1, 480 + 52 + i * 74, 474, alt * 0.76, 'esquerda'));
    } else { const y = -my + (my > 70 ? 118 : 96), alt = my > 70 ? 104 : 80; if (my > 40) boneco(this.quem, 0, 48, y, alt, 'direita'); if (this.t - this.falaEm < 3.4 || my > 40) this.balao(c, my > 40 ? 268 : 240, my > 40 ? y - 18 : 62, my > 40 ? 350 : 440, my > 40); }
  }
  balao(c, x, y, larg, lado = false) {
    if (!this.comecou) return; const f = this.mx < 60 ? 17 : 15; c.font = `700 ${f}px system-ui`; const l = ['']; for (const p of this.fala.split(' ')) { if (l.at(-1) && c.measureText(l.at(-1) + p).width > larg - 24) l.push(''); l[l.length - 1] += `${p} `; }
    const w = Math.max(...l.map(t => c.measureText(t.trim()).width)) + 24, h = l.length * (f + 5) + 14, X = limita(x - w / 2, -this.mx + 6, 480 + this.mx - w - 6), Y = Math.max(-this.my + 8, y - h), k = Math.min(1, (this.t - this.falaEm) * 9 + 0.3); c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    c.fillStyle = '#fffbe8'; c.strokeStyle = K; c.lineWidth = 3; arred(c, X, Y, w, h, 9); c.fill(); c.stroke(); c.beginPath(); if (lado) { c.moveTo(X + 1, Y + h * 0.4); c.lineTo(X - 11, Y + h * 0.55); c.lineTo(X + 1, Y + h * 0.7); } else { c.moveTo(x - 8, Y + h - 1); c.lineTo(x, Y + h + 11); c.lineTo(x + 8, Y + h - 1); } c.fill(); c.stroke(); c.fillRect(lado ? X : x - 7, lado ? Y + h * 0.42 : Y + h - 4, lado ? 4 : 14, lado ? h * 0.26 : 4);
    c.fillStyle = '#241a1c'; c.textAlign = 'left'; l.forEach((t, i) => c.fillText(t.trim(), X + 12, Y + f + 7 + i * (f + 5))); c.restore();
  }
}

// ================= peças =================
const LETRAS = {
  cadeado: [['FILIPO & FILHO', CX, 308, 14, '#6d4c14', '#fff0b0']],
  porta: [['EMPURRE', CX, 312, 14, '#5a421a', '#f0d490'], ['OU NÃO', CX, 328, 14, '#5a421a', '#f0d490']],
  tetra: [['TETRA 4000', CX, 318, 13, '#3c4660', '#f7fbff'], ['NÃO ENTRE.', CX + 128, 56, 14, '#26161a'], ['É SÉRIO.', CX + 128, 74, 14, '#26161a']]
};
const TAMBOR = { cadeado: 47, porta: 48, tetra: 52 };
// O canivete do Pradoca faz a tensão: a lâmina no buraco, o cabo vermelho para baixo.
function canivete(c) { c.save(); c.translate(0, 20); c.rotate(-0.16); forma(c, [[-5, 0], [5, 0], [8, 74], [-6, 74]], '#cfd8e4', 3); forma(c, [[-5, 0], [-1, 0], [0, 74], [-6, 74]], '#f7fbff'); traco(c, '#8f9bb0', 2, 5, 12, 6, 70); caixa(c, -13, 72, 27, 92, 11, '#b3262b', 3.5); caixa(c, -10, 75, 7, 84, 4, '#e2574e'); c.fillStyle = '#7c1420'; c.fillRect(8, 82, 4, 70); oval(c, 1, 82, 4, 4, '#ffe08a', 1.5); oval(c, 1, 154, 4, 4, '#ffe08a', 1.5); c.fillStyle = '#fff6e0'; c.fillRect(-2, 106, 6, 20); c.fillRect(-9, 113, 20, 6); c.restore(); }
function colher(c) { c.save(); c.translate(0, 20); c.rotate(-0.16); caixa(c, -4, 0, 8, 104, 3, '#b8c2d0', 3); c.fillStyle = '#eef3f9'; c.fillRect(-3, 2, 2, 100); oval(c, 0, 128, 19, 30, '#b8c2d0', 3.5); oval(c, 1, 130, 13, 23, '#8f9bb0'); oval(c, -4, 120, 5, 10, '#f7fbff'); c.restore(); }
// Desenhados deitados, apontando para +x. A ponta fica no centro do tambor. `torto` entorta o meio.
function gazua(c, torto, gasto) { const y = torto * 170; c.lineCap = 'round'; for (const [cor, l] of [[K, 11], [gasto > 0.7 ? '#e08a70' : '#c3ccda', 6], ['#f7fbff', 2]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(-9, -7); c.quadraticCurveTo(-4, 2, 6, 0); c.quadraticCurveTo(50, y, 104, 0); c.stroke(); } caixa(c, 96, -10, 76, 20, 8, '#e2703a', 3.5); caixa(c, 100, -7, 66, 6, 3, '#ffa869'); c.fillStyle = '#a04418'; for (let i = 0; i < 4; i++) c.fillRect(112 + i * 13, 2, 6, 5); oval(c, 160, 0, 3.5, 3.5, K); }
function clipe(c, torto, gasto) { const y = torto * 170; for (const [cor, l] of [[K, 10], [gasto > 0.7 ? '#e08a70' : '#58b6f0', 5], ['#d6f1ff', 1.5]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(-8, -6); c.quadraticCurveTo(-3, 1, 6, 0); c.quadraticCurveTo(50, y, 98, 0); c.lineTo(150, -9); c.arc(152, 0, 9, -Math.PI / 2, Math.PI / 2); c.lineTo(108, 9); c.arc(108, 3, 6, Math.PI / 2, Math.PI * 1.4); c.lineTo(138, -1); c.stroke(); } }

const veios = (c, x, y, w, h, cor, n, s) => { c.fillStyle = cor; for (let i = 0; i < n; i++) { const a = Math.sin(i * 91.7 + s) * 43758.5, b = Math.sin(i * 37.3 + s) * 24634.6, u = a - Math.floor(a), v = b - Math.floor(b); c.fillRect(x + u * w, y + v * h, 2 + (i % 3) * 2, 18 + v * 70); } };
const rebite = (c, x, y, r = 7, cor = '#9aa6b8') => { oval(c, x, y, r, r, cor, 3); oval(c, x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3, '#ffffffb0'); };
const FUNDO = {
  // Baú do Filipo: tábua verde, cinta dourada e folha crescendo onde não devia.
  cadeado(c, x, y, w, h) {
    for (let i = 0, a = 62; i * a < h; i++) { c.fillStyle = i % 2 ? '#3d7a34' : '#458a3a'; c.fillRect(x, y + i * a, w, a); c.fillStyle = '#5da850'; c.fillRect(x, y + i * a, w, 4); c.fillStyle = '#1d3f1c'; c.fillRect(x, y + i * a + a - 6, w, 6); } c.save(); c.globalAlpha = 0.3; for (let i = 0; i < 70; i++) { const a = Math.sin(i * 53.1) * 9999, u = a - Math.floor(a); c.fillStyle = i % 2 ? '#2a5a26' : '#6fbf5f'; c.fillRect(x + u * w, y + ((i * 97) % h), 26 + u * 50, 2); } c.restore();
    for (const X of [CX - 200, CX + 160]) { c.fillStyle = K; c.fillRect(X - 4, y, 48, h); c.fillStyle = '#c08a2e'; c.fillRect(X, y, 40, h); c.fillStyle = '#f0c860'; c.fillRect(X, y, 7, h); c.fillStyle = '#8a5f1c'; c.fillRect(X + 32, y, 8, h); for (let v = y + 24; v < y + h; v += 74) rebite(c, X + 20, v, 8, '#e0b04a'); }
    c.fillStyle = K; c.fillRect(x, 92, w, 48); c.fillStyle = '#c08a2e'; c.fillRect(x, 96, w, 40); c.fillStyle = '#f0c860'; c.fillRect(x, 96, w, 6); c.fillStyle = '#8a5f1c'; c.fillRect(x, 129, w, 7); caixa(c, CX - 66, 60, 132, 92, 10, '#a87423', 4); caixa(c, CX - 60, 66, 120, 12, 5, '#e6b850'); for (const X of [-50, 50]) rebite(c, CX + X, 138, 6, '#f0c860');
  },
  porta(c, x, y, w, h) {
    for (let i = Math.floor((x - CX) / 74), X; (X = CX + i * 74 - 37) < x + w; i++) { c.fillStyle = i % 2 ? '#6d4427' : '#77492a'; c.fillRect(X, y, 74, h); c.fillStyle = '#96643a'; c.fillRect(X, y, 4, h); c.fillStyle = '#2f1a10'; c.fillRect(X + 68, y, 6, h); veios(c, X + 8, y, 52, h, '#5a361e', 16, i * 3.1); veios(c, X + 8, y, 52, h, '#8a5a34', 9, i * 7.7); }
    for (const Y of [y + 26, y + h - 80]) { c.fillStyle = K; c.fillRect(x, Y - 4, w, 54); c.fillStyle = '#4d5568'; c.fillRect(x, Y, w, 46); c.fillStyle = '#7d879c'; c.fillRect(x, Y, w, 6); c.fillStyle = '#333a4a'; c.fillRect(x, Y + 39, w, 7); for (let X = CX - 555; X < x + w; X += 74) if (X > x) rebite(c, X, Y + 23, 8); }
    for (let i = 0; i < 7; i++) { const X = x + w - 26 - (i % 3) * 14, Y = y + 60 + i * 54; oval(c, X, Y, 15, 9, i % 2 ? '#3f8a34' : '#5aa63e', 2, i); }
  },
  tetra(c, x, y, w, h) {
    c.fillStyle = '#475066'; c.fillRect(x, y, w, h); for (let i = 0; i < w / 6; i++) { c.fillStyle = i % 3 ? '#4d576e' : '#424b60'; c.fillRect(x + i * 6, y, 3, h); } for (const [a, b, l, k] of [[CX - 225, y + 20, 450, h - 40], [x + 14, y + 20, CX - 225 - x - 30, h - 40], [CX + 240, y + 20, x + w - CX - 254, h - 40]]) { if (l < 24) continue; c.strokeStyle = K; c.lineWidth = 5; c.strokeRect(a, b, l, k); c.strokeStyle = '#76829b'; c.lineWidth = 3; c.strokeRect(a + 4, b + 4, l - 8, k - 8); for (const u of [16, l - 16]) for (const v of [16, k - 16]) rebite(c, a + u, b + v, 7); }
    c.save(); c.translate(CX + 128, 58); caixa(c, -52, -20, 104, 44, 4, '#ffd34e', 3); c.restore();
  }
};
const CORPO = {
  cadeado(c, ab) {
    const sobe = -34 * ab; for (const [cor, l, d] of [[K, 40, 0], ['#8d98ac', 32, 0], ['#c9d3e0', 20, -3], ['#f7fbff', 6, -8]]) { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'butt'; c.beginPath(); c.moveTo(178 + d * 0.5, 190 + sobe); c.lineTo(178 + d * 0.5, 96 + sobe); c.arc(240, 96 + sobe, 62 - d * 0.5, Math.PI, 0); c.lineTo(302 + d * 0.5, (ab ? 128 : 190) + sobe); c.stroke(); }
    if (ab) { c.fillStyle = K; c.fillRect(282, 122 + sobe, 40, 8); }
    oval(c, 240, 392, 130, 14, '#0006'); caixa(c, 122, 146, 236, 236, 30, '#8a621c', 5); caixa(c, 122, 146, 236, 224, 28, '#c8963a'); caixa(c, 130, 152, 220, 206, 22, '#dcae4c'); caixa(c, 138, 156, 204, 14, 7, '#fff0b0'); for (let i = 0; i < 5; i++) { c.fillStyle = '#b8852d'; c.fillRect(130, 318 + i * 9, 220, 4); c.fillStyle = '#f2cd72'; c.fillRect(130, 322 + i * 9, 220, 2); }
    for (const [x, y] of [[148, 176], [332, 176], [148, 306], [332, 306]]) rebite(c, x, y, 7, '#e8bf5a'); traco(c, '#a5762a', 2, 300, 190, 326, 214); traco(c, '#fff0b0', 2, 302, 188, 328, 212); traco(c, '#a5762a', 2, 156, 268, 172, 292);
    oval(c, CX, CY, 58, 58, '#8a621c', 3); oval(c, CX, CY - 2, 54, 54, '#b8852d');
  },
  porta(c, ab) {
    oval(c, 244, 372, 86, 14, '#0005'); caixa(c, 166, 36, 148, 342, 40, '#4a3a20', 5); caixa(c, 166, 36, 148, 334, 40, '#a8823c'); caixa(c, 175, 44, 130, 316, 34, '#c9a052'); caixa(c, 180, 48, 16, 300, 8, '#f0d490'); caixa(c, 290, 60, 8, 288, 4, '#8d6a2c'); for (const y of [60, 348]) { rebite(c, CX, y, 8, '#e0bd6c'); traco(c, K, 2, CX - 5, y + 3, CX + 5, y - 3); }
    // Maçaneta: abaixa quando abre.
    c.save(); c.translate(CX, 116); oval(c, 0, 0, 30, 30, '#8d6a2c', 4); oval(c, -2, -3, 25, 24, '#dcb768'); c.rotate(ab * 0.5); c.beginPath(); c.moveTo(-8, -10); c.bezierCurveTo(40, -20, 90, -14, 116, 2); c.bezierCurveTo(128, 12, 118, 24, 104, 18); c.bezierCurveTo(74, 8, 40, 14, -8, 14); c.closePath(); c.strokeStyle = K; c.lineWidth = 8; c.stroke(); c.fillStyle = '#c9a052'; c.fill(); traco(c, '#fff0c0', 5, 4, -5, 50, -9, 98, 2); oval(c, 0, 0, 14, 14, '#f0d490', 3); c.restore();
    for (const [x, y, g] of [[186, 330, -0.7], [198, 344, 0.2], [292, 70, 2.5]]) { c.save(); c.translate(x, y); c.rotate(g); oval(c, 0, 0, 14, 8, '#4c9a3c', 2); traco(c, '#a4d865', 2, -9, 0, 9, 0); c.restore(); }
    oval(c, CX, CY, 60, 60, '#6d5020', 3); oval(c, CX, CY - 2, 56, 56, '#a8823c');
  },
  tetra(c, ab) {
    oval(c, 244, 240, 150, 150, '#0005'); oval(c, CX, CY, 142, 142, '#6d778c', 5); oval(c, CX, CY - 4, 134, 134, '#a3aec2'); oval(c, CX, CY, 118, 118, '#7f8aa0', 2); oval(c, CX, CY - 3, 112, 112, '#c3ccda'); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + ab * 0.8; traco(c, i % 6 ? '#6d778c' : '#d8402f', i % 6 ? 3 : 5, CX + Math.cos(a) * 98, CY + Math.sin(a) * 98, CX + Math.cos(a) * 108, CY + Math.sin(a) * 108); }
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; rebite(c, CX + Math.cos(a) * 126, CY + Math.sin(a) * 126, 9, '#8f9bb0'); const x = CX + Math.cos(a) * 126, y = CY + Math.sin(a) * 126; traco(c, K, 2, x - 5, y - 3, x + 5, y + 3); }
    c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(CX, CY - 3, 88, Math.PI * 1.05, Math.PI * 1.45); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); c.restore(); oval(c, CX, CY, 68, 68, '#5d6981', 3); oval(c, CX, CY - 2, 64, 64, '#8f9bb0');
  }
};
