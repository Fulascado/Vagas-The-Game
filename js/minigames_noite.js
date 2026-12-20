// Minigames dos capítulos 5 e 6: Máquina de Cantadas, Canivete no Cofre, Duelo de DJ e Antena.
import { ehToque } from './telas.js?v=27';
import { Base, DIR, CONFIRMA, limita, arred } from './minigames.js?v=27';

const sortear = l => l[Math.floor(Math.random() * l.length)];
const MONO = "'DM Mono', monospace";
// Quebra o texto em linhas que cabem na largura.
function linhas(c, texto, larg) { const r = []; let l = ''; for (const p of texto.split(' ')) { if (l && c.measureText(`${l} ${p}`).width > larg) { r.push(l); l = p; } else l = l ? `${l} ${p}` : p; } if (l) r.push(l); return r; }
function balao(c, texto, x, y, larg, cor = '#fffbe8') {
  c.font = 'bold 13px system-ui'; const t = linhas(c, texto, larg - 18), w = Math.max(...t.map(l => c.measureText(l).width)) + 18, h = t.length * 16 + 12;
  c.fillStyle = cor; c.strokeStyle = '#18202d'; c.lineWidth = 2; arred(c, x - w / 2, y, w, h, 8); c.fill(); c.stroke(); c.fillStyle = '#18202d'; c.textAlign = 'center'; t.forEach((l, i) => c.fillText(l, x, y + 18 + i * 16));
}

// ================= MÁQUINA DE CANTADAS =================
// Cada cantada tem começo, meio e fim. Combinar as três partes da mesma cor é cantada perfeita; misturar vira poesia moderna.
const CANTADAS = [
  { ic: '🥖', cor: '#f0b04e', p: ['Você não é pão,', 'mas se demorar', 'eu te espero quentinho.'] },
  { ic: '🚌', cor: '#58b6f0', p: ['Seu pai é motorista?', 'Porque você passa', 'e eu fico no ponto.'] },
  { ic: '📶', cor: '#63d28f', p: ['Você é Wi-Fi?', 'Porque eu sinto', 'uma conexão com senha.'] },
  { ic: '🧾', cor: '#f07a8c', p: ['Me chama de boleto,', 'porque todo mês', 'eu volto pra você.'] },
  { ic: '🍗', cor: '#c493f2', p: ['Você é coxinha?', 'Porque de longe', 'já me deu esperança.'] }
];
const REACAO = {
  3: ['Nossa. Essa EU anotei.', 'Teve gente suspirando. Era asma, mas contou.', 'O Seu Genival chorou na sopa.'],
  2: ['Começou bem. Depois capotou.', 'Dá para usar. Em festa junina.', 'Ela riu. Não sei se COM você.'],
  1: ['Isso é uma cantada ou um pedido de ajuda?', 'A máquina pediu para você repetir. Por curiosidade médica.', 'Poético. Incompreensível. Igual a ex dele.']
};
export class Cantada extends Base {
  constructor(jogo) {
    super(jogo, 'Máquina de Cantadas', ehToque() ? 'Toque para parar cada faixa. Junte <b>começo, meio e fim da mesma cor</b>. São 5 cantadas: faça <b>6 pontos</b>!' : 'Aperte <b>E</b> para parar cada faixa. Junte <b>começo, meio e fim da mesma cor</b>. São 5 cantadas: faça <b>6 pontos</b>!', 420, 470);
    this.tentou = Math.min(4, jogo.flags?.cantadasRuins || 0); Object.assign(this, { rodada: 0, pts: 0, t: 0, meta: 6, frase: 'Começo, meio e fim. Igual relacionamento. Só que dá certo.', perfeitas: 0 }); this.nova();
  }
  nova() {
    const v = (2.05 + this.rodada * 0.17) * (1 - 0.08 * this.tentou);
    this.faixas = [0, 1, 2].map(i => ({ pos: Math.random() * 5, v: v * (1 + i * 0.16) * (i % 2 ? -1 : 1), ordem: [...CANTADAS.keys()].sort(() => Math.random() - 0.5), parada: null })); this.espera = 0;
  }
  montar() { this.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.parar(); }); this.controles.innerHTML = '<button type="button" class="mini-forca primary">PARAR!</button>'; this.controles.firstChild.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.parar(); }); }
  entrada(t, baixou) { if (baixou && CONFIRMA.includes(t)) this.parar(); }
  // Qual cartão está no meio da faixa agora.
  noMeio(f) { return f.ordem[((Math.round(f.pos) % 5) + 5) % 5]; }
  get ativa() { return this.faixas.findIndex(f => f.parada === null); }
  parar() {
    if (this.espera > 0) return; const f = this.faixas[this.ativa]; if (!f) return;
    f.pos = Math.round(f.pos); f.parada = this.noMeio(f); this.jogo.audio?.beep(420 + this.faixas.filter(x => x.parada !== null).length * 120, 0.08, 'square', 0.1); this.jogo.vibrar?.(15);
    if (this.ativa >= 0) return;
    const c = this.faixas.map(x => x.parada), iguais = Math.max(...c.map(x => c.filter(y => y === x).length)), p = iguais === 3 ? 3 : iguais === 2 ? 1 : 0;
    this.pts += p; this.ganhou = p; if (p === 3) { this.perfeitas++; this.jogo.audio?.vitoriaBatalha?.(); } else this.jogo.audio?.beep(p ? 520 : 150, 0.2, p ? 'triangle' : 'sawtooth', 0.1);
    this.frase = sortear(REACAO[iguais]); this.espera = 2.1; this.rodada++;
  }
  passo(dt) {
    this.t += dt;
    for (const [i, f] of this.faixas.entries()) if (f.parada === null) f.pos += f.v * dt * (i === this.ativa ? 1 : 1.5);
    this.info.textContent = `cantada ${Math.min(5, this.rodada + (this.espera > 0 ? 0 : 1))}/5 • ${this.pts} de ${this.meta} pontos`;
    if (this.espera > 0 && (this.espera -= dt) <= 0) {
      if (this.rodada >= 5) {
        const ok = this.pts >= this.meta; if (!ok && this.jogo.flags) this.jogo.flags.cantadasRuins = this.tentou + 1;
        this.terminar({ venceu: ok, nota: limita(this.pts / 12, 0, 1) }, ok ? (this.perfeitas > 3 ? 'POETA DA MADRUGADA!' : 'A MÁQUINA COROU!') : 'LEVOU UM FORA DA MÁQUINA', ok ? 'Ela soltou um papelzinho escrito “me liga”. E um pedaço de coração.' : 'Ela disse que gosta de você como amigo. De novo? Agora ela gira mais devagar.', [`Pontos: ${this.pts}`, `Cantadas perfeitas: ${this.perfeitas}`]);
      } else this.nova();
    }
  }
  pintar(c, agora) {
    const g = c.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, '#5c1730'); g.addColorStop(1, '#240d1c'); c.fillStyle = g; c.fillRect(0, 0, 420, 470);
    c.fillStyle = '#c43250'; arred(c, 10, 84, 400, 262, 18); c.fill(); c.strokeStyle = '#2a0f1a'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 18; i++) { c.fillStyle = (Math.floor(agora / 260) + i) % 2 ? '#ffe9a8' : '#e0a04a'; c.beginPath(); c.arc(26 + i * 21.6, 97, 4.5, 0, 7); c.fill(); c.beginPath(); c.arc(26 + i * 21.6, 334, 4.5, 0, 7); c.fill(); }
    for (const [i, f] of this.faixas.entries()) {
      const y = 112 + i * 72, at = i === this.ativa && this.espera <= 0; c.save(); arred(c, 24, y, 372, 62, 8); c.fillStyle = '#1b1020'; c.fill(); c.clip();
      const larg = 196, base = Math.round(f.pos);
      for (let k = -2; k <= 2; k++) { const n = base + k, q = CANTADAS[f.ordem[((n % 5) + 5) % 5]], x = 210 + (n - f.pos) * larg; c.fillStyle = q.cor; arred(c, x - 94, y + 5, 188, 52, 8); c.fill(); c.fillStyle = '#1b1020'; c.textAlign = 'center'; c.font = '17px system-ui'; c.fillText(q.ic, x - 76, y + 37); c.font = 'bold 14px system-ui'; const l = linhas(c, q.p[i], 146); l.forEach((s, j) => c.fillText(s, x + 10, y + 36 + (j - (l.length - 1) / 2) * 17)); }
      c.restore(); c.strokeStyle = f.parada !== null ? '#fff' : at ? '#ffe05a' : '#7d3a4c'; c.lineWidth = at ? 4 + Math.sin(agora / 110) : 3; arred(c, 112, y, 196, 62, 9); c.stroke();
    }
    // Pradoca avalia de um lado, Suellen levanta a nota do outro
    this.jogo.sprites.desenhar(c, { id: 'pradola' }, 60, 452, 'parado', 'direita', 0, 92); this.jogo.sprites.desenhar(c, { id: 'suellen' }, 362, 452, 'parado', 'esquerda', 0, 84);
    balao(c, this.frase, 211, 366, 226);
    if (this.espera > 0) { c.fillStyle = '#fffbe8'; arred(c, 334, 336 - 4, 56, 30, 6); c.fill(); c.strokeStyle = '#18202d'; c.stroke(); c.fillStyle = this.ganhou === 3 ? '#1f8a4c' : this.ganhou ? '#b06c10' : '#b3262b'; c.font = `900 20px ${MONO}`; c.textAlign = 'center'; c.fillText(`+${this.ganhou}`, 362, 354); }
    c.textAlign = 'center'; c.fillStyle = '#ffe9a8'; c.font = `900 25px ${MONO}`; c.fillText('CANTADAS', 210, 40); for (let i = 0; i < this.meta; i++) { c.font = '19px system-ui'; c.globalAlpha = i < this.pts ? 1 : 0.25; c.fillText('❤️', 210 + (i - (this.meta - 1) / 2) * 27, 70); } c.globalAlpha = 1;
  }
}

// ================= CANIVETE NO COFRE =================
export class Cofre extends Base {
  constructor(jogo) {
    super(jogo, 'Canivete no Cofre', ehToque() ? 'Toque quando o canivete passar pela <b>fenda dourada</b>. São 5 travas. A fenda <b>vermelha</b> é alarme!' : 'Aperte <b>E</b> quando o canivete passar pela <b>fenda dourada</b>. São 5 travas. A fenda <b>vermelha</b> é alarme!', 420, 420);
    this.facil = Math.min(4, jogo.flags?.cofreErrado || 0); Object.assign(this, { total: 5, pino: 0, vidas: 3, t: 0, ang: -Math.PI / 2, sentido: 1, clique: -9, erro: -9, voltas: 0, frase: '“Meu canivete. Volta inteiro, hein.”', precisao: 0 }); this.armar();
  }
  armar() {
    const n = this.pino; this.vel = (1.75 + n * 0.32) * (1 - 0.1 * this.facil); this.larg = 0.46 - n * 0.045 + this.facil * 0.05; this.alvo = this.ang + this.sentido * (1.9 + Math.random() * 2.2);
    this.falsa = n === 2 || n === 4 ? this.alvo + (Math.random() < 0.5 ? -1 : 1) * (0.95 + Math.random() * 0.5) : null;
  }
  montar() { this.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.travar(); }); this.controles.innerHTML = '<button type="button" class="mini-forca primary">CLIC!</button>'; this.controles.firstChild.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.travar(); }); }
  entrada(t, baixou) { if (baixou && CONFIRMA.includes(t)) this.travar(); }
  dist(a) { return Math.abs(Math.atan2(Math.sin(this.ang - a), Math.cos(this.ang - a))); }
  travar() {
    if (this.t - this.erro < 0.35) return;
    const d = this.dist(this.alvo);
    if (d <= this.larg / 2 + 0.03) {
      this.pino++; this.clique = this.t; this.precisao += 1 - d / (this.larg / 2 + 0.03); this.jogo.audio?.beep(300 + this.pino * 110, 0.06, 'square', 0.14); setTimeout(() => this.jogo.audio?.beep(160, 0.05, 'square', 0.16), 60); this.jogo.vibrar?.(25);
      this.frase = ['', 'Clic. Uma.', 'Clic. Duas. Não respira.', 'Clic. Três. Ouviu? Nem eu.', 'Clic. Quatro. Falta a chata.', 'CLIC!'][this.pino]; this.sentido *= -1;
      if (this.pino >= this.total) { const nota = limita(0.45 + this.precisao / this.total * 0.4 + this.vidas * 0.06, 0, 1); this.terminar({ venceu: true, nota }, 'ABRIU!', nota > 0.85 ? 'O canivete nem suou. O cofre pediu para sair com ele.' : 'A porta range. Lá dentro, uma luz cor de coração.', [`Travas: ${this.total}`, `Canivetes tortos: ${3 - this.vidas}`]); return; }
      this.armar(); return;
    }
    const alarme = this.falsa !== null && this.dist(this.falsa) <= this.larg / 2 + 0.03;
    this.vidas--; this.erro = this.t; this.frase = alarme ? 'Essa era o ALARME! ...Está quebrado. Ufa.' : sortear(['Passou. Calma no dedo.', 'Quase. Igual meu último namoro.', 'O cofre riu. Eu ouvi.']); this.jogo.audio?.beep(120, 0.2, 'sawtooth', 0.14); this.jogo.vibrar?.(90);
    if (this.vidas <= 0) { if (this.jogo.flags) this.jogo.flags.cofreErrado = this.facil + 1; this.terminar({ venceu: false, nota: 0.2 }, 'O COFRE GANHOU', 'Ele fechou de novo e fez um barulhinho de deboche. Na próxima, a fenda parece maior.', [`Travas abertas: ${this.pino} de ${this.total}`]); }
  }
  passo(dt) { this.t += dt; this.ang += this.sentido * this.vel * dt; this.info.textContent = `${'🔪'.repeat(this.vidas)} • trava ${Math.min(this.total, this.pino + 1)}/${this.total}`; }
  pintar(c, agora) {
    c.fillStyle = '#2a1830'; c.fillRect(0, 0, 420, 420); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#331d3a' : '#2c1933'; c.fillRect(i * 36, 0, 36, 420); }
    const sx = this.t - this.erro < 0.3 ? (Math.random() - 0.5) * 9 : 0; c.save(); c.translate(sx, 0);
    c.fillStyle = '#5c6274'; arred(c, 38, 52, 344, 332, 16); c.fill(); c.strokeStyle = '#1b1722'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#767d90'; arred(c, 54, 68, 312, 300, 10); c.fill(); c.lineWidth = 3; c.stroke();
    for (const [x, y] of [[70, 84], [350, 84], [70, 352], [350, 352]]) { c.fillStyle = '#4b5062'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke(); }
    const X = 210, Y = 214, R = 112; c.fillStyle = '#343848'; c.beginPath(); c.arc(X, Y, R + 14, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#c3c8d4'; c.beginPath(); c.arc(X, Y, R - 16, 0, 7); c.fill(); c.stroke();
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; c.strokeStyle = '#8c93a6'; c.lineWidth = i % 5 ? 1.5 : 3; c.beginPath(); c.moveTo(X + Math.cos(a) * (R + 10), Y + Math.sin(a) * (R + 10)); c.lineTo(X + Math.cos(a) * (R + (i % 5 ? 4 : 0)), Y + Math.sin(a) * (R + (i % 5 ? 4 : 0))); c.stroke(); }
    const arco = (a, cor) => { c.strokeStyle = cor; c.lineWidth = 22; c.beginPath(); c.arc(X, Y, R - 1, a - this.larg / 2, a + this.larg / 2); c.stroke(); };
    if (!this.fim) { if (this.falsa !== null) arco(this.falsa, '#e04a4a'); arco(this.alvo, '#ffd34e'); }
    for (let i = 0; i < this.total; i++) { c.fillStyle = i < this.pino ? '#5fd68a' : '#4b5062'; c.strokeStyle = '#1b1722'; c.lineWidth = 2; c.beginPath(); c.arc(X + (i - 2) * 26, Y + 52, 8, 0, 7); c.fill(); c.stroke(); }
    const f = Math.max(0, 1 - (this.t - this.clique) * 3); c.fillStyle = `rgba(95,214,138,${f * 0.5})`; c.beginPath(); c.arc(X, Y, R - 16, 0, 7); c.fill();
    // canivete
    c.save(); c.translate(X, Y); c.rotate(this.ang); c.lineWidth = 2.5; c.strokeStyle = '#1b1722'; c.fillStyle = '#eef1f6'; c.beginPath(); c.moveTo(14, -7); c.lineTo(R - 22, -6); c.lineTo(R - 2, 2); c.lineTo(R - 24, 6); c.lineTo(14, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b3262b'; arred(c, -44, -9, 60, 18, 8); c.fill(); c.stroke(); c.fillStyle = '#f4dca0'; c.fillRect(-36, -2, 10, 4); c.fillRect(-22, -2, 10, 4); c.restore();
    c.restore(); balao(c, this.frase, 210, 8, 330);
  }
}

// ================= DUELO DE DJ =================
const PISTAS = [{ n: 'BUMBO', s: '←', cor: '#ff5d8f' }, { n: 'CAIXA', s: '↓', cor: '#ffd34e' }, { n: 'PRATO', s: '↑', cor: '#5de0c8' }, { n: 'SCRATCH', s: '→', cor: '#a88bff' }];
const RIVAIS = {
  tubo: { nome: 'DJ TUBO', sprite: 'dj_tubo', passo: 0.31, rodadas: 5, notas: [3, 3, 4, 4, 5], some: [0, 0, 0, 0.35, 0.5], puxa: 7, inicio: 50, frase: 'Bzzt... a MESMA faixa... para sempre... bzzt.' },
  conde: { nome: 'CONDE LOOP', sprite: 'conde_loop', passo: 0.275, rodadas: 6, notas: [3, 4, 4, 5, 5, 6], some: [0, 0, 0.35, 0.5, 0.5, 0.5], puxa: 8, inicio: 48, morcego: true, frase: 'Eu toco esta música desde 1893. Ninguém pediu para parar. Ninguém CONSEGUE.' }
};
export class Duelo extends Base {
  constructor(jogo, quem = 'tubo') {
    const r = RIVAIS[quem] || RIVAIS.tubo;
    super(jogo, `Duelo: ${r.nome}`, (ehToque() ? '<b>Escute</b> a batida dele e <b>repita</b> nos quatro botões, no mesmo tempo, quando a agulha passar.' : '<b>Escute</b> a batida dele e <b>repita</b> com <b>← ↓ ↑ →</b> no mesmo tempo, quando a agulha passar.') + (r.morcego ? ` O morcego esconde notas: o <b>CHIADO</b> do Zelington ${ehToque() ? '(botão 📺)' : '(tecla E)'} mostra tudo, uma vez.` : ''), 480, 420);
    this.r = r; this.quem = quem; this.facil = Math.min(4, jogo.flags?.[`duelo_${quem}`] || 0); Object.assign(this, { rod: 0, pista: r.inicio + this.facil * 3, t: 0, acertos: 0, total: 0, efeitos: [], apertou: [-9, -9, -9, -9], frase: r.frase, chiado: r.morcego ? 1 : 0, perfeitas: 0 }); this.passoT = r.passo * (1 + this.facil * 0.07); this.nova();
  }
  nova() {
    const n = this.r.notas[this.rod] ?? 4, casas = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5); let usa = [0, ...casas.filter(x => x)].slice(0, n).sort((a, b) => a - b), ant = -1;
    this.notas = usa.map(p => { let l; do { l = Math.floor(Math.random() * 4); } while (l === ant && Math.random() < 0.6); ant = l; return { p, l, feita: 0 }; });
    this.oculta = this.r.morcego && this.rod > 0 ? this.notas[Math.floor(Math.random() * this.notas.length)] : null; this.ver = false;
    this.fase = 'dele'; this.ini = this.t + 0.5; this.som = -1; this.rodPts = 0; this.sobra = 0;
  }
  montar() {
    this.controles.innerHTML = `<div class="mini-danca">${PISTAS.map(p => `<button type="button" style="--cor:${p.cor}" aria-label="${p.n}">${p.s}</button>`).join('')}</div>${this.chiado ? '<button type="button" class="mini-chiado" data-chiado>📺 CHIADO</button>' : ''}`;
    [...this.controles.querySelectorAll('.mini-danca button')].forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.comecou && !this.fim) this.bater(i); }));
    this.controles.querySelector('[data-chiado]')?.addEventListener('pointerdown', e => { e.preventDefault(); this.usarChiado(); });
  }
  iniciar() { this.jogo.audio?.pausarMusica?.(true); }
  aoTerminar() { this.jogo.audio?.pausarMusica?.(false); }
  entrada(t, baixou) { if (!baixou) return; if (DIR[t] !== undefined) this.bater(DIR[t]); else if (CONFIRMA.includes(t)) this.usarChiado(); }
  usarChiado() { if (!this.comecou || this.fim || !this.chiado || !['dele', 'minha'].includes(this.fase)) return; this.chiado = 0; this.ver = true; this.frase = 'Zelington: “CHIADO NELE! Agora dá para ver tudo!”'; this.jogo.audio?.ruido?.(0.4, 2500, 0.16); this.controles.querySelector('[data-chiado]')?.setAttribute('disabled', ''); }
  toca(l, vol = 1) { const a = this.jogo.audio; if (!a) return; if (l === 0) a.deslize?.(150, 45, 0.16, 'sine', 0.32 * vol); else if (l === 1) a.ruido?.(0.12, 1800, 0.2 * vol); else if (l === 2) a.ruido?.(0.05, 7000, 0.12 * vol); else a.deslize?.(900, 260, 0.12, 'sawtooth', 0.1 * vol); }
  get cursor() { return (this.t - this.ini) / this.passoT; }
  bater(l) {
    this.apertou[l] = this.t; this.toca(l); if (this.fase !== 'minha') return;
    const n = this.notas.filter(n => !n.feita && n.l === l && Math.abs(n.p - this.cursor) * this.passoT < 0.17).sort((a, b) => Math.abs(a.p - this.cursor) - Math.abs(b.p - this.cursor))[0];
    if (!n) { this.sobra += 0.25; this.efeitos.push({ l, texto: 'FORA', cor: '#ff8a80', em: this.t }); return; }
    const erro = Math.abs(n.p - this.cursor) * this.passoT, perf = erro < 0.085; n.feita = perf ? 1 : 0.7; this.rodPts += n.feita; if (perf) this.perfeitas++; this.efeitos.push({ l, p: n.p, texto: perf ? 'NA MOSCA' : 'BOM', cor: perf ? '#ffe05a' : '#bfe3ff', em: this.t });
  }
  passo(dt) {
    this.t += dt; const c = this.cursor;
    if (this.fase === 'dele' || this.fase === 'minha') {
      const q = Math.floor(c + 0.02);
      while (this.som < q && this.som < 8) { this.som++; if (this.som > 7) break; if (this.fase === 'dele') for (const n of this.notas) if (n.p === this.som) { this.toca(n.l); n.tocou = this.t; } if (this.som % 2 === 0) this.jogo.audio?.beep(this.som ? 1400 : 1900, 0.02, 'square', 0.025); }
      if (c > 8.4 && this.fase === 'dele') { this.fase = 'vira'; this.ate = this.t + 0.5; this.frase = 'SUA VEZ!'; }
      else if (c > 8.6 && this.fase === 'minha') this.fechar();
    } else if (this.t > this.ate) {
      if (this.fase === 'vira') { this.fase = 'minha'; this.ini = this.t + 0.25; this.som = -1; } else if (this.fase === 'placar') { if (this.acabaria) this.encerrar(); else this.nova(); }
    }
    this.info.textContent = `rodada ${Math.min(this.r.rodadas, this.rod + (this.fase === 'placar' ? 0 : 1))}/${this.r.rodadas} • pista ${Math.round(this.pista)}%`;
  }
  fechar() {
    const n = this.notas.length, taxa = limita((this.rodPts - this.sobra) / n, 0, 1), antes = this.pista; this.acertos += taxa; this.total++;
    this.pista = limita(this.pista + taxa * 24 - this.r.puxa - 3, 0, 100); this.mudou = this.pista - antes; this.rod++; this.fase = 'placar'; this.ate = this.t + 1.25;
    this.frase = taxa > 0.9 ? sortear(['A pista GRITOU! Alguém derrubou o suco de tomate!', 'Isso foi música? ISSO FOI MÚSICA!']) : taxa > 0.6 ? sortear(['A galera balançou a cabeça. No ritmo, até.', 'Boa! O Cara Pelado aprovou com a placa.']) : taxa > 0.3 ? 'Meio torto, mas dançante. Tipo tio em casamento.' : sortear(['Silêncio. Uma tosse ao fundo.', 'Poh, mermão... isso foi o alarme do carro?']);
    this.jogo.audio?.beep(taxa > 0.6 ? 880 : 180, 0.16, taxa > 0.6 ? 'square' : 'sawtooth', 0.08); this.acabaria = this.rod >= this.r.rodadas || this.pista >= 100 || this.pista <= 0;
  }
  encerrar() {
    const ok = this.pista >= 55, nota = limita(this.acertos / this.total, 0, 1); if (!ok && this.jogo.flags) this.jogo.flags[`duelo_${this.quem}`] = this.facil + 1;
    if (ok) this.jogo.audio?.vitoriaBatalha?.();
    this.terminar({ venceu: ok, nota }, ok ? (nota > 0.85 ? 'DONO DA PISTA!' : 'A PISTA É SUA!') : 'A PISTA ESFRIOU', ok ? (nota > 0.85 ? 'Três pessoas pediram o seu contato. Uma era o garçom.' : 'No aperto, no suor e no bumbo. Valeu.') : 'Faltou volume, faltou ritmo e sobrou barriga. Na próxima a batida vem mais devagar.', [`Pista: ${Math.round(this.pista)}% (precisa de 55%)`, `Na mosca: ${this.perfeitas}`]);
  }
  pintar(c, agora) {
    const pulso = Math.pow(1 - ((this.t / (this.passoT * 2)) % 1), 2), g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#2b1440'); g.addColorStop(1, '#0d0a18'); c.fillStyle = g; c.fillRect(0, 0, 480, 420);
    for (let i = 0; i < 7; i++) { c.fillStyle = `hsla(${(i * 52 + this.t * 40) % 360},85%,60%,${0.06 + pulso * 0.08})`; c.beginPath(); c.moveTo(240, -30); c.lineTo(i * 80 - 40, 210); c.lineTo(i * 80 + 30, 210); c.fill(); }
    // mesas e DJs
    const vez = this.fase === 'minha', S = this.jogo.sprites;
    for (const [x, id, dir, ligado] of [[104, 'rodrigo', 'direita', vez], [376, this.r.sprite, 'esquerda', this.fase === 'dele']]) {
      if (ligado) { c.fillStyle = '#ffe05a22'; c.beginPath(); c.ellipse(x, 150, 92, 70, 0, 0, 7); c.fill(); }
      S.desenhar(c, { id }, x, 158 + (ligado ? -pulso * 7 : 0), 'parado', dir === 'direita' ? 'baixo' : 'baixo', 0, 104);
      c.fillStyle = '#463562'; c.fillRect(x - 78, 134, 156, 13); c.fillStyle = '#1e162c'; c.fillRect(x - 78, 147, 156, 28); for (const s of [-1, 1]) { c.save(); c.translate(x + s * 44, 137); c.scale(1, 0.42); c.rotate(this.t * 3 * (ligado ? 2 : 1)); c.fillStyle = '#0c0a12'; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill(); c.strokeStyle = '#3a3348'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#ff5d8f'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1, -24, 3, 9); c.restore(); }
      c.fillStyle = '#ffd9e6'; c.font = `900 12px ${MONO}`; c.textAlign = 'center'; c.fillText(id === 'rodrigo' ? 'DJ GORDÃO' : this.r.nome, x, 166);
    }
    if (this.quem === 'conde') S.desenhar(c, { id: 'zelington' }, 190, 168, 'parado', 'baixo', 0, 82);
    // público
    for (let i = 0; i < 17; i++) { const f = i / 17 * 100 < this.pista, b = Math.abs(Math.sin(this.t * 6 + i * 1.9)) * (f ? 9 : 2); c.fillStyle = f ? '#5b2a6e' : '#33334a'; c.beginPath(); c.arc(16 + i * 28, 196 - b, 10, 0, 7); c.fill(); c.fillRect(4 + i * 28, 204 - b, 24, 20); if (f && i % 2 === 0) { c.fillRect(2 + i * 28, 180 - b * 1.4, 4, 22); c.fillRect(26 + i * 28, 182 - b * 1.2, 4, 20); } }
    // barra da pista
    c.fillStyle = '#0b0912'; arred(c, 20, 10, 440, 22, 8); c.fill(); c.fillStyle = '#8d2340'; c.fillRect(24, 14, 432, 14); c.fillStyle = this.pista >= 55 ? '#5fd68a' : '#ffb04a'; c.fillRect(24, 14, 432 * this.pista / 100, 14); c.fillStyle = '#fff'; c.fillRect(24 + 432 * 0.55 - 1, 10, 3, 22); c.font = 'bold 11px system-ui'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('SUA PISTA', 30, 25); c.textAlign = 'right'; c.fillText(this.r.nome, 450, 25);
    // grade de 8 tempos
    const X = 84, Y = 226, P = 47, L = 36, cur = limita(this.cursor, -0.5, 7.9), some = (this.r.some[Math.min(this.rod, this.r.some.length - 1)] || 0) * (1 - this.facil * 0.2);
    c.fillStyle = '#08060e'; c.fillRect(X - 4, Y - 4, P * 8 + 8, L * 4 + 8);
    for (let l = 0; l < 4; l++) {
      const ap = Math.max(0, 1 - (this.t - this.apertou[l]) * 6); c.fillStyle = PISTAS[l].cor + (ap > 0 ? '55' : '18'); c.fillRect(X, Y + l * L + 1, P * 8, L - 2);
      c.textAlign = 'right'; c.fillStyle = PISTAS[l].cor; c.font = 'bold 10px system-ui'; c.fillText(PISTAS[l].n, X - 8, Y + l * L + 14); c.font = 'bold 17px system-ui'; c.fillText(PISTAS[l].s, X - 10, Y + l * L + 31);
      for (let p = 0; p < 8; p++) { c.strokeStyle = p % 2 ? '#ffffff12' : '#ffffff2e'; c.lineWidth = 1; c.strokeRect(X + p * P + 0.5, Y + l * L + 0.5, P, L); }
    }
    for (const n of this.notas) {
      const x = X + n.p * P + P / 2, y = Y + n.l * L + L / 2, soou = this.fase !== 'dele' || n.p <= this.cursor + 0.05; if (!soou) continue;
      const esconde = !this.ver && n === this.oculta, f = this.fase === 'dele' ? 1 : this.ver || n.feita ? 1 : 1 - some;
      if (esconde && !n.feita && this.fase !== 'placar') { S.desenhar(c, { id: 'morcego' }, x, y + 15 + Math.sin(this.t * 9) * 2, 'parado', 'baixo', Math.floor(this.t * 6) % 2, 30); continue; }
      c.globalAlpha = Math.max(0.16, f); c.fillStyle = n.feita ? '#fff' : PISTAS[n.l].cor; arred(c, x - 18, y - 13, 36, 26, 7); c.fill(); if (f < 0.9) { c.globalAlpha = 0.5; c.strokeStyle = PISTAS[n.l].cor; c.lineWidth = 2; c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#10131f'; c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.fillText(PISTAS[n.l].s, x, y + 5);
    }
    if (['dele', 'minha'].includes(this.fase)) { c.fillStyle = vez ? '#5fd68a' : '#ff6a5c'; c.fillRect(X + (cur + 0.5) * P - 2, Y - 8, 4, L * 4 + 16); }
    this.efeitos = this.efeitos.filter(e => this.t - e.em < 0.6); for (const e of this.efeitos) { const q = (this.t - e.em) / 0.6; c.globalAlpha = 1 - q; c.fillStyle = e.cor; c.font = `900 13px ${MONO}`; c.textAlign = 'center'; c.fillText(e.texto, X + ((e.p ?? limita(this.cursor, 0, 7)) + 0.5) * P, Y + e.l * L - 2 - q * 14); } c.globalAlpha = 1;
    const aviso = this.fase === 'dele' ? 'ESCUTA...' : this.fase === 'minha' ? 'REPETE!' : this.fase === 'vira' ? 'SUA VEZ!' : `${this.mudou >= 0 ? '+' : ''}${Math.round(this.mudou || 0)} NA PISTA`; c.font = `900 20px ${MONO}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0d0a18'; c.strokeText(aviso, 240, 62); c.fillStyle = vez || this.fase === 'vira' ? '#5fd68a' : this.fase === 'placar' ? '#ffe05a' : '#ff9d8f'; c.fillText(aviso, 240, 62);
    balao(c, this.frase, 240, 380, 440);
  }
}

// ================= ANTENA =================
const GRITOS = { esq: ['Mais pra ESQUERDA!', 'Esquerda! A OUTRA esquerda!', 'Volta, volta, volta!'], dir: ['Mais pra DIREITA!', 'Direita! Com carinho!', 'Vai, vai, vai!'], ok: ['AÍ! NÃO RESPIRA!', 'PARADO! Vira estátua!', 'Aí! Fica assim até março!'] };
export class Antena extends Base {
  constructor(jogo, qual = 1) {
    super(jogo, qual === 2 ? 'A Segunda TV' : 'Sintonizar a TV', ehToque() ? 'Use <b>◀ ▶</b> para girar a antena. Fique no ponto do sinal até a <b>imagem</b> chegar a 100%. O sinal passeia!' : 'Use <b>← →</b> para girar a antena. Fique no ponto do sinal até a <b>imagem</b> chegar a 100%. O sinal passeia!', 480, 340);
    this.qual = qual; this.facil = Math.min(4, jogo.flags?.antenaTorta || 0); Object.assign(this, { t: 0, ang: -0.5, vel: 0, lado: 0, alvo: 0.6, quer: 0.6, imagem: 0, prox: 2.5, limite: 42 + this.facil * 8, frase: 'Segura a antena. Eu falo, você gira.', gritoEm: 0, evento: '', soma: 0 });
  }
  montar() {
    this.controles.innerHTML = '<div class="mini-lados"><button type="button" aria-label="girar para a esquerda">◀</button><button type="button" aria-label="girar para a direita">▶</button></div>';
    const [e, d] = this.controles.querySelectorAll('button'), solta = l => () => { if (this.lado === l) this.lado = 0; }; this.segurar(e, () => { this.lado = -1; }, solta(-1)); this.segurar(d, () => { this.lado = 1; }, solta(1));
    const c = this.canvas; c.style.touchAction = 'none'; c.addEventListener('pointerdown', ev => { ev.preventDefault(); c.setPointerCapture?.(ev.pointerId); this.lado = this.ponto(ev).x < 240 ? -1 : 1; }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { this.lado = 0; });
  }
  entrada(t, baixou) { const l = DIR[t] === 0 ? -1 : DIR[t] === 3 ? 1 : 0; if (!l) return; if (baixou) this.lado = l; else if (this.lado === l) this.lado = 0; }
  get sinal() { return limita(1 - Math.abs(this.ang - this.alvo) / 0.62, 0, 1); }
  passo(dt) {
    this.t += dt; this.vel += (this.lado * 1.15 - this.vel) * Math.min(1, dt * 9); this.ang = limita(this.ang + this.vel * dt, -1.15, 1.15);
    if ((this.prox -= dt) <= 0) { this.quer = limita(this.alvo + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.5), -1, 1); this.prox = 3.2 + Math.random() * 2.4; this.evento = sortear(['Um avião passou.', 'O vizinho ligou o liquidificador.', 'Um pombo pousou na antena.', 'Alguém abriu o micro-ondas.']); this.eventoEm = this.t; }
    this.alvo += (this.quer - this.alvo) * Math.min(1, dt * 1.1); const s = this.sinal; this.soma += s * dt;
    this.imagem = limita(this.imagem + (s > 0.68 ? 0.115 * s * (1 + this.facil * 0.12) : s < 0.35 ? -0.05 : 0) * dt, 0, 1);
    if (this.t > this.gritoEm) { const d = this.alvo - this.ang, k = s > 0.68 ? 'ok' : d < 0 ? 'esq' : 'dir'; this.frase = sortear(GRITOS[k]); this.gritoEm = this.t + 1.35; this.jogo.audio?.beep(k === 'ok' ? 660 : 330, 0.05, 'square', 0.05); }
    if (s < 0.5 && Math.random() < dt * 5) this.jogo.audio?.ruido?.(0.08, 3000, 0.04 * (1 - s));
    this.info.textContent = `imagem ${Math.round(this.imagem * 100)}% • ${Math.max(0, this.limite - this.t).toFixed(0)} s`;
    if (this.imagem >= 1) { this.jogo.audio?.vitoriaBatalha?.(); const nota = limita(1.15 - this.t / this.limite * 0.8, 0.4, 1); this.terminar({ venceu: true, nota }, this.qual === 2 ? 'DUAS TVS!' : 'PEGOU!', this.qual === 2 ? 'Duas. Contadas. Uma do lado da outra.' : 'Imagem limpa, som limpo e só um fantasma. O fantasma é do canal 13.', [`Tempo: ${this.t.toFixed(0)} s`]); }
    else if (this.t >= this.limite) { if (this.jogo.flags) this.jogo.flags.antenaTorta = this.facil + 1; this.terminar({ venceu: false, nota: 0.2 }, 'SÓ CHUVISCO', 'O Zelington disse que também gosta assim. Mas a festa não é dele.', [`Imagem: ${Math.round(this.imagem * 100)}%`]); }
  }
  pintar(c, agora) {
    c.fillStyle = '#2c1c24'; c.fillRect(0, 0, 480, 340); for (let y = 0; y < 13; y++) for (let x = -1; x < 12; x++) { c.fillStyle = (x + y) % 3 ? '#7a4636' : '#85503e'; c.fillRect(x * 44 + (y % 2 ? 22 : 0) + 1, y * 20 + 1, 42, 18); } c.fillStyle = '#4b3a3a'; c.fillRect(0, 262, 480, 78); c.fillStyle = '#5d4948'; c.fillRect(0, 262, 480, 5);
    const s = this.comecou ? this.sinal : 0;
    // antena
    c.save(); c.translate(206, 88); c.strokeStyle = '#1b1722'; c.lineWidth = 9; c.lineCap = 'round'; for (const k of [-0.34, 0.34]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(this.ang + k) * 70, -Math.cos(this.ang + k) * 70); c.stroke(); } c.strokeStyle = '#d4dae6'; c.lineWidth = 5; for (const k of [-0.34, 0.34]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(this.ang + k) * 70, -Math.cos(this.ang + k) * 70); c.stroke(); c.fillStyle = '#b9c0cd'; c.beginPath(); c.arc(Math.sin(this.ang + k) * 70, -Math.cos(this.ang + k) * 70, 8, 0, 7); c.fill(); } c.restore(); // bolinhas de palha de aço
    if (this.evento && this.t - this.eventoEm < 2) { c.font = '22px system-ui'; c.textAlign = 'center'; c.fillText(this.evento.includes('pombo') ? '🐦' : this.evento.includes('avião') ? '✈️' : '⚡', 206 + Math.sin(this.ang) * 76, 14 + 8); }
    // TV
    c.fillStyle = '#7a4c30'; arred(c, 84, 86, 244, 182, 12); c.fill(); c.strokeStyle = '#1b1722'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#935d3b'; c.fillRect(94, 92, 224, 5); c.save(); arred(c, 98, 104, 168, 146, 14); c.fillStyle = '#10221f'; c.fill(); c.clip();
    if (s > 0.2 || this.fim) { // o que passa na TV: um jogo que nunca acaba
      c.fillStyle = '#4fae5a'; c.fillRect(98, 104, 168, 146); c.fillStyle = '#5dbd68'; for (let i = 0; i < 4; i++) c.fillRect(98 + i * 42, 104, 21, 146); c.strokeStyle = '#e9f5e6'; c.lineWidth = 2; c.strokeRect(106, 122, 152, 120); c.beginPath(); c.moveTo(182, 122); c.lineTo(182, 242); c.stroke(); c.beginPath(); c.arc(182, 182, 20, 0, 7); c.stroke();
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#1f6b3a' : '#f4f4f4'; const x = 120 + (i * 53 + Math.sin(agora / 600 + i) * 14) % 130, y = 136 + (i * 37) % 92 + Math.cos(agora / 500 + i * 2) * 7; c.fillRect(x, y, 7, 12); } c.fillStyle = '#fff'; c.beginPath(); c.arc(182 + Math.sin(agora / 420) * 46, 182 + Math.cos(agora / 310) * 34, 3.5, 0, 7); c.fill(); c.fillStyle = '#101722cc'; c.fillRect(104, 108, 112, 15); c.fillStyle = '#fff'; c.font = 'bold 10px system-ui'; c.textAlign = 'left'; c.fillText('PARMEIRA 0 x 0 TEMPO', 108, 119);
    }
    const ruim = this.fim && this.resultado?.venceu ? 0 : 1 - s * (0.45 + this.imagem * 0.55); for (let i = 0; i < 460 * ruim; i++) { const v = Math.random() * 255; c.fillStyle = `rgba(${v},${v},${v},${0.35 + ruim * 0.5})`; c.fillRect(98 + Math.random() * 168, 104 + Math.random() * 146, 7, 4); }
    c.restore(); c.strokeStyle = '#1b1722'; c.lineWidth = 4; arred(c, 98, 104, 168, 146, 14); c.stroke(); for (const y of [126, 164]) { c.fillStyle = '#c9ced8'; c.beginPath(); c.arc(297, y, 13, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); } for (let i = 0; i < 5; i++) { c.fillStyle = '#3a241a'; c.fillRect(284, 194 + i * 9, 26, 4); }
    // força do sinal e imagem
    c.fillStyle = '#101722e8'; arred(c, 84, 286, 244, 40, 8); c.fill(); c.font = 'bold 11px system-ui'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('SINAL', 94, 301); c.fillText('IMAGEM', 94, 319); for (const [y, v, cor] of [[293, s, s > 0.68 ? '#5fd68a' : '#ffb04a'], [311, this.imagem, '#58b6f0']]) { c.fillStyle = '#2b3442'; c.fillRect(146, y, 172, 10); c.fillStyle = cor; c.fillRect(146, y, 172 * v, 10); }
    this.jogo.sprites.desenhar(c, { id: 'zelington' }, 412, 320, 'parado', 'esquerda', 0, 122); balao(c, this.frase, 398, 152, 150); if (this.evento && this.t - this.eventoEm < 2.4) { c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillStyle = '#ffe28a'; c.strokeStyle = '#1b1722'; c.lineWidth = 4; c.strokeText(this.evento, 366, 34, 214); c.fillText(this.evento, 366, 34, 214); }
  }
}

export const MINIGAMES_NOITE = { cantada: Cantada, cofre: Cofre, duelo: Duelo, antena: Antena };
