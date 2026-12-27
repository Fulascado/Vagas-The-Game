// Depois da panela: o cartão da receita, a turma comendo junta, a rodada na taverna e o Caderno da Confraria.
// As contas ficam em comida.js e a arte em comida_arte.js.
import { MEMBROS } from './dados.js?v=51';
import { esc, ehToque } from './telas.js?v=51';
import { Base, limita, arred } from './minigames.js?v=51';
import { INGREDIENTES, PRATOS } from './masmorra_falas.js?v=51';
import { alimento, pedaco } from './ingredientes.js?v=51';
import { CAMINHOS } from './builds.js?v=51';
import { juntar, CERVEJAS, DEGRAUS, DEGRAUS_CONFRARIA, HARMONIA, PALADAR, MODOS, RAROS, ajudaDe, confraria, contraDe, dietaDe, efeitoDoGosto, ehRaro, falasDe, gostoDe, garrafasDe, linhasDe, modoDe, nivelDe, notaDe, pedeCerveja, progresso, receitasDe, temperoDe, xpDe } from './comida.js?v=51';
import { TAU, K, baixa, fixo, oval, acampamento, barraca, lampadas, taverna, barril, mesona, fogo, pratoServido, retratoPrato, caneca, garrafa } from './comida_arte.js?v=51';

const ROSTO = {
  rodrigo: { ama: 'cafe', ok: 'convencido' }, danilo: { ama: 'danilo_sommelier', ok: 'danilo_meme', odeia: 'danilo_medroso', engole: 'danilo_aliviado' }, octaviano: { ama: 'octaviano_manipulador', ok: 'octaviano_rindo', odeia: 'octaviano_nervoso', engole: 'octaviano_inocente' },
  lusga: { ama: 'lusga_rindo', ok: 'lusga_normal', odeia: 'lusga_nervoso', engole: 'lusga_esperto' }, muriludo: { ama: 'murilo_encantado', ok: 'murilo_rindo', odeia: 'murilo_nervoso', engole: 'murilo_rindo' }, pradola: { ama: 'pradoca_rindo', ok: 'pradoca_normal', odeia: 'pradoca_coracao', engole: 'pradoca_galante' },
  zelington: { ama: 'zel_rindo', ok: 'zel_normal', odeia: 'zel_nervoso', engole: 'zel_sonhando' }, cinegrafista: { ama: 'camera_rindo', ok: 'camera_focado', odeia: 'camera_tedio', engole: 'camera_rindo' }
};
const nome = id => MEMBROS[id]?.nome || id, um = l => l[Math.floor(Math.random() * l.length)], estrelas = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const CARA = { ama: ['😍', 'ama'], ok: ['🙂', 'gosta'], odeia: ['😖', 'não gosta'], engole: ['😌', 'engoliu o orgulho'] };
// Tela em HTML: desenha, liga os botões e devolve o que `fim` receber.
function tela(t, html, ligar) {
  const j = t.jogo, root = j.ui.root; document.querySelector('#avisos')?.replaceChildren();
  return new Promise(ok => { let feito = false; const fim = v => { if (feito) return; feito = true; ok(v); }; root.innerHTML = html; root.querySelectorAll('canvas[data-rosto]').forEach(x => j.sprites.retrato(x, { id: x.dataset.rosto, spriteId: x.dataset.rosto }, x.dataset.cara || 'neutro')); root.querySelectorAll('canvas[data-prato]').forEach(x => retratoPrato(x, x.dataset.prato, x.dataset.raro || null)); root.querySelectorAll('canvas[data-par]').forEach(x => x.dataset.par.split(',').forEach((f, i) => alimento(x.getContext('2d'), f, 110 + i * 88, 66 + i * 84, 0.62))); root.querySelectorAll('canvas[data-cerveja]').forEach(x => { const c = x.getContext('2d'); baixa(c, 0, 0, x.width, x.height, g => garrafa(g, x.width / 2, x.height - 8, CERVEJAS[x.dataset.cerveja], x.height / 108), 2); }); root.querySelectorAll('button:not(:disabled)').forEach((b, i) => { if (i < 9) b.dataset.op = i; }); ligar(fim, s => [...root.querySelectorAll(s)]); });
}

// ================= cartão da receita =================
// p = o que comida.servir devolveu. Devolve a cerveja escolhida, ou null para água.
export async function cartaoReceita(t, p) {
  const r = t.run, k = p.prato, quem = t.rpg.emCena, tem = r.garrafas || {}, pede = pedeCerveja(k), sobe = p.nivel > p.nivelAntes, maximo = p.nivel >= DEGRAUS.length;
  const pessoas = quem.map(id => { const g = gostoDe(id, k, p.est), d = dietaDe(t.rpg, id, k), c = t.rpg.caminho(id), ef = linhasDe(juntar(efeitoDoGosto(g) || {}, d || {})); return `<li class="g-${g}"><canvas data-rosto="${id}" data-cara="${ROSTO[id]?.[g] || 'neutro'}" width="72" height="72"></canvas><b>${esc(nome(id))} <i title="${CARA[g][1]}">${CARA[g][0]}</i></b><small>${ef.length ? esc(ef.join(', ')) : 'come sem reclamar'}</small>${d ? `<em>${CAMINHOS[id][c].icone} alimenta: ${esc(CAMINHOS[id][c].nome)}</em>` : ''}</li>`; }).join('');
  const contra = linhasDe(contraDe(k, p.est)), beb = Object.keys(CERVEJAS).filter(b => tem[b] > 0);
  const botoes = beb.map(b => `<button type="button" data-beber="${b}" class="${b === pede ? 'primary' : ''}"><canvas data-cerveja="${b}" width="34" height="68"></canvas><span>${esc(CERVEJAS[b].nome)}<small>${b === pede ? `Combina! O prato rende ${HARMONIA * 100}% a mais` : 'Não é a que o prato pede'}</small></span></button>`).join('');
  return tela(t, `<section class="panel torre receita"><div class="card receita-card"><header><canvas data-prato="${k}" data-raro="${ehRaro(p.tempero) ? p.tempero : ''}" width="660" height="464"></canvas><div><small>${p.novo ? '📖 Receita nova no caderno' : MODOS[modoDe(k)][0]}</small><h1>${esc(PRATOS[k][0])}</h1><p class="est">${estrelas(p.est)}</p><p class="desc">${esc(PRATOS[k][3])}</p>
    <div class="nivel ${sobe ? 'subiu' : ''}"><b>Nível ${p.nivel}${sobe ? ' ⬆' : ''}</b><i><em style="width:${(sobe ? 0 : progresso(p.xpAntes)) * 100}%" data-ate="${progresso(p.xp) * 100}"></em></i><small>${maximo ? 'nível máximo' : `faltam ${DEGRAUS[p.nivel] - p.xp} ★`}</small></div></div></header>
    <div class="lados"><div class="ajuda"><h2>Ajuda</h2><ul>${[...linhasDe(ajudaDe(k, p.est, p.nivel)), '+2 no dado do Cleitovisque'].map(x => `<li>${esc(x)}</li>`).join('')}${p.tempero ? `<li class="tempero">${esc((INGREDIENTES[p.tempero] || RAROS[p.tempero])[0])}: ${esc(linhasDe(temperoDe(p.tempero)).join(', '))}</li>` : ''}</ul></div><div class="contra"><h2>Atrapalha</h2><ul>${contra.length ? contra.map(x => `<li>${esc(x)}</li>`).join('') : '<li>nada</li>'}</ul>${p.est === 3 ? '<small>As 3 estrelas cortaram isto pela metade.</small>' : ''}</div></div>
    <ul class="mesa">${pessoas}</ul>${p.subiu ? `<p class="confraria">🏅 ${esc(p.subiu[1])}: ${esc(p.subiu[2])}.</p>` : ''}
    <div class="beber"><h2>Para acompanhar, o prato pede <b>${esc(CERVEJAS[pede].nome)}</b></h2><div class="opcoes">${botoes}<button type="button" data-beber="" class="${beb.includes(pede) ? '' : 'primary'}"><span>💧 Água da torre<small>${beb.length ? 'Guarda a garrafa para outro dia' : 'As garrafas são vendidas nas tavernas'}</small></span></button></div></div></div></section>`,
  (fim, $) => { setTimeout(() => $('[data-ate]').forEach(b => { b.style.width = `${b.dataset.ate}%`; }), 350); if (sobe) t.jogo.audio?.vitoriaBatalha?.(); $('[data-beber]').forEach(b => { b.onclick = () => fim(b.dataset.beber || null); }); });
}

// ================= a mesa: todo mundo junto =================
// tipo 'janta': cada um come, comenta e dá nota. tipo 'chope': brinde e conversa. No fim, a foto.
export class Mesa {
  constructor(t, o) {
    Object.assign(this, { t, jogo: t.jogo, o, janta: o.tipo === 'janta', B: CERVEJAS[o.bebida] || null, inicio: performance.now(), graos: [], cena: null, cenaEm: 0, foto: null, brinde: 0 });
    this.gente = o.gente; this.semente = this.gente.map((_, i) => i * 0.37 % 1);
  }
  async rodar() {
    const root = this.jogo.ui.root; document.querySelector('#avisos')?.replaceChildren(); this.jogo.controlesVisiveis?.(false);
    root.innerHTML = `<section class="mesa-cena"><canvas></canvas><div class="faixa cima"></div><div class="faixa baixo"></div><div class="mesa-fala" hidden><canvas width="180" height="180"></canvas><div><b></b><p></p></div><strong hidden></strong></div><button type="button" class="mesa-pular" data-op="0">${this.janta ? 'Pular a janta' : 'Pular'}</button></section>`;
    this.el = root.querySelector('.mesa-cena'); this.tela = this.el.querySelector('canvas'); this.c = this.tela.getContext('2d'); this.fala = this.el.querySelector('.mesa-fala');
    const medir = () => { const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return; const a = r.width / (r.height || 1), k = Math.min(2, devicePixelRatio || 1); if (a > 0.85) { this.H = 540; this.W = Math.round(540 * a); } else { this.W = 460; this.H = Math.round(460 / a); } this.e = r.width / this.W; this.tela.width = Math.round(r.width * k); this.tela.height = Math.round(r.height * k); this.k = this.tela.width / this.W; }; medir(); this.obs = new ResizeObserver(medir); this.obs.observe(this.el);
    this.el.onclick = e => { if (e.target.closest('.mesa-pular')) { this.pulou = true; } this.avancar?.(); };
    const tecla = e => { if (['e', ' ', 'enter'].includes(e.key.toLowerCase()) && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); this.avancar?.(); } }; addEventListener('keydown', tecla, true);
    let antes = performance.now(); const quadro = agora => { if (this.acabou) return; this.passo(Math.min(0.05, (agora - antes) / 1000), agora); antes = agora; this.pintar(agora); this.raf = requestAnimationFrame(quadro); }; this.raf = requestAnimationFrame(quadro);
    try { await this.roteiro(); } finally { this.acabou = true; cancelAnimationFrame(this.raf); this.obs.disconnect(); removeEventListener('keydown', tecla, true); this.jogo.ui.limpar(); }
    return this.saida;
  }
  // Espera um tempo ou um toque. Quem pulou não espera mais nada.
  esperar(ms, minimo = 250) { if (this.pulou || this.jogo.estado !== 'jogando') return Promise.resolve(); return new Promise(ok => { const de = performance.now(), fim = () => { clearTimeout(q); this.avancar = null; ok(); }, q = setTimeout(fim, ms); this.avancar = () => { if (this.pulou || performance.now() - de > minimo) fim(); }; }); }
  async dizer(id, texto, cara, nota) {
    if (this.pulou) return; const f = this.fala, lado = this.gente.indexOf(id) % 2 ? 'dir' : 'esq'; f.hidden = false; f.className = `mesa-fala ${lado}`; void f.offsetWidth; f.classList.add('entra'); this.jogo.sprites.retrato(f.querySelector('canvas'), { id, spriteId: id }, cara); f.querySelector('b').textContent = nome(id); f.querySelector('p').textContent = texto; const s = f.querySelector('strong'); s.hidden = nota === undefined; if (nota !== undefined) s.innerHTML = `${String(nota).replace('.', ',')}<small>nota</small>`;
    this.foco = id; this.focoEm = performance.now(); this.jogo.audio?.voz?.(id); await this.esperar(1500 + texto.length * 38); this.foco = null; f.hidden = true;
  }
  async roteiro() {
    const { o } = this; this.abre = performance.now(); await this.esperar(this.janta ? 2600 : 1700);
    if (this.janta) {
      const notas = this.gente.map(id => ({ id, g: gostoDe(id, o.prato, o.est), n: notaDe(id, o.prato, o.est, o.bebida && o.bebida === pedeCerveja(o.prato)) })); this.media = Math.round(notas.reduce((a, b) => a + b.n, 0) / notas.length * 10) / 10;
      // Falam até quatro: primeiro quem tem opinião forte.
      const falam = [...notas].sort((a, b) => (a.g === 'ok') - (b.g === 'ok') || Math.random() - 0.5).slice(0, 4); for (const { id, g, n } of falam) await this.dizer(id, um(falasDe(id, o.prato, g)), ROSTO[id]?.[g] || 'neutro', n);
    } else { await this.brindar(); for (const [id, texto, cara] of o.falas) if (this.gente.includes(id)) await this.dizer(id, texto, cara || ROSTO[id]?.ama || 'neutro'); }
    if (this.jogo.estado !== 'jogando') return; this.saida = { media: this.media, brinde: this.brindeNota }; await this.fotografar();
  }
  // Brinde: o anel fecha, e o toque na hora certa bate as canecas.
  async brindar() {
    if (this.pulou) { this.brindeNota = 0.6; return; } this.brinde = performance.now(); this.brindeDura = 1500; const erro = await new Promise(ok => { const q = setTimeout(() => ok(1), 1950); this.avancar = () => { clearTimeout(q); ok(this.pulou ? 0.4 : Math.abs((performance.now() - this.brinde) / this.brindeDura - 1)); }; }); this.avancar = null;
    this.brindeNota = erro < 0.09 ? 1 : erro < 0.22 ? 0.7 : 0.4; this.bateu = performance.now(); this.jogo.audio?.beep(1320, 0.3, 'triangle', 0.16); this.jogo.audio?.beep(1760, 0.4, 'sine', 0.1); this.jogo.audio?.ruido?.(0.2, 3000, 0.16); this.jogo.vibrar?.(60); this.espirrar(Math.max(this.W, this.gente.length * 138 + 70) / 2, this.H * 0.4, this.brindeNota === 1 ? 70 : 30, [this.B?.cor || '#f2c23c', this.B?.espuma || '#fff']); this.grito = this.brindeNota === 1 ? 'SAÚDE!' : this.brindeNota > 0.5 ? 'TIM-TIM!' : 'Quase derruba...'; await this.esperar(1500);
  }
  async fotografar() {
    // A foto é a cena de verdade, tirada na hora. As últimas ficam no caderno.
    const camera = this.gente.includes('cinegrafista') || this.t.rpg.emCena.includes('cinegrafista'); this.posando = performance.now(); if (!this.pulou) { this.grito = camera ? 'OLHA A CÂMERA!' : 'XIS!'; this.bateu = performance.now(); await this.esperar(1300); } this.grito = null;
    this.pintar(performance.now(), true); const f = document.createElement('canvas'), w = 320, h = 200, a = Math.min(this.tela.width, this.tela.height * 1.6), b = a / 1.6; f.width = w; f.height = h; const x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(this.tela, (this.tela.width - a) / 2, Math.max(0, Math.min(this.tela.height - b, this.mesaY * this.k - b * 0.62)), a, b, 0, 0, w, h);
    const legenda = this.o.legenda, d = this.t.d; try { (d.fotos ||= []).unshift({ img: f.toDataURL('image/jpeg', 0.62), legenda, nota: this.media || null }); d.fotos.length = Math.min(d.fotos.length, 6); } catch { /* sem foto, a janta vale igual */ }
    if (this.pulou) return; this.jogo.audio?.claquete?.(); const el = document.createElement('div'); el.className = 'mesa-foto'; el.innerHTML = `<i></i><figure><figcaption>${esc(legenda)}</figcaption>${this.media ? `<p>Nota da Confraria: <b>${String(this.media).replace('.', ',')}</b></p>` : ''}</figure><button type="button" class="primary" data-op="0">Continuar${ehToque() ? '' : ' <kbd>E</kbd>'}</button>`; el.querySelector('figure').prepend(f); this.el.querySelector('.mesa-pular').remove(); this.el.appendChild(el); await this.esperar(60000, 900);
  }
  espirrar(x, y, n, cores) { for (let i = 0; i < n; i++) this.graos.push({ x, y, vx: (Math.random() - 0.5) * 420, vy: -80 - Math.random() * 320, vida: 0.5 + Math.random() * 0.7, r: 3 + Math.random() * 5, cor: um(cores) }); }
  passo(dt) { for (const g of this.graos) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 700 * dt; g.vida -= dt; } this.graos = this.graos.filter(g => g.vida > 0); }
  // Garfada: 0 no prato, 1 na boca.
  garfada(i, agora) { const k = (agora / (1900 + i * 130) + this.semente[i]) % 1; return k < 0.3 ? k / 0.3 : k < 0.42 ? 1 : k < 0.6 ? 1 - (k - 0.42) / 0.18 : 0; }
  pintar(agora, limpo = false) {
    const { c, H } = this, V = this.W, pe = V < 600, janta = this.janta, my = Math.round(H * (pe ? 0.56 : 0.63)), alt = pe ? 186 : 178, n = this.gente.length, larg = pe ? n * 138 : Math.min(V - 120, n * 168), W = Math.max(V, larg + 70), passoX = larg / n, x0 = (W - larg) / 2 + passoX / 2, sentado = my + alt * 0.4, posa = this.posando, q = (agora - this.abre) / 1000;
    c.setTransform(this.k, 0, 0, this.k, 0, 0); c.clearRect(0, 0, V, H); c.save();
    // A câmera passeia pela mesa, chega perto de quem fala e abre para o brinde e para a foto. A mesa pode ser mais larga que a tela.
    const cabe = V / W, juntos = limpo || posa || (this.brinde && agora - (this.bateu || agora) < 1500), fi = this.gente.indexOf(this.foco), alvo = juntos ? [W / 2, cabe] : fi >= 0 ? [pe ? x0 + fi * passoX : W / 2 + (x0 + fi * passoX - W / 2) * 0.35, pe ? 1.12 : 1.16] : [pe ? W / 2 - Math.cos(Math.min(1, q / 2.6) * Math.PI) * (W - V) / 2 : W / 2, pe ? 1 : 1.04], cam = this.cam ||= [alvo[0] - (pe ? 0 : 30), pe ? 1.05 : 1.18], pega = limpo ? 1 : 1 - Math.pow(0.03, Math.min(0.05, (agora - (this.camEm || agora)) / 1000)); this.camEm = agora; cam[0] += (alvo[0] - cam[0]) * pega; cam[1] += (alvo[1] - cam[1]) * pega;
    const z = cam[1], meia = V / z / 2, vx = limita(cam[0], Math.min(W / 2, meia - 30), Math.max(W / 2, W + 30 - meia)); this.mesaY = H * 0.6 + (my - H * 0.6) * z; c.translate(V / 2, H * 0.6); c.scale(z, z); c.translate(-vx, -H * 0.6);
    const M = pe ? 260 : 40; fixo(c, `${janta ? 'mesa' : 'bar'} ${W} ${H}`, -40, -M, W + 80, H + M * 2, g => { if (janta) { acampamento(g, -40, -M, W + 80, H + M * 2, my - 6); barraca(g, 120, my + 12, 1.5); if (W > 700) { barraca(g, W - 90, my + 6, 1.1, '#4f7a86', '#7fb0b8'); barril(g, W - 210, my + 10, 0.7); } } else { taverna(g, -40, -M, W + 80, H + M * 2, my + 10); barril(g, 60, my + 40, 1.2); if (W > 700) { barril(g, W - 60, my + 40, 1.2); barril(g, W - 150, my + 30, 0.9); } } });
    baixa(c, -40, 0, W + 80, 130, g => lampadas(g, -40, W + 40, 34, agora, Math.round(W / 70)));
    const luz = c.createRadialGradient(W / 2, my, 20, W / 2, my, W * 0.6); luz.addColorStop(0, `rgba(255,170,80,${0.3 + Math.sin(agora / 140) * 0.03})`); luz.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = luz; c.fillRect(-40, -40, W + 80, H + 80);
    if (!janta) this.jogo.sprites.desenhar(c, { id: this.o.dono, spriteId: this.o.dono }, x0 + passoX * 0.5, my + 14, 'parado', 'baixo', Math.floor(agora / 900) % 2, alt * 0.86);
    const brinda = this.brinde && !this.brindeNota ? limita((agora - this.brinde) / this.brindeDura, 0, 1) : this.bateu && !janta && agora - this.bateu < 700 ? 1 : 0;
    const lugar = this.gente.map((id, i) => ({ id, i, x: x0 + i * passoX, gato: id === 'gato', g: janta ? this.garfada(i, agora) : (agora / (2600 + i * 210) + this.semente[i]) % 1 < 0.34 && !brinda && !posa ? Math.sin(((agora / (2600 + i * 210) + this.semente[i]) % 1) / 0.34 * Math.PI) : 0, amor: janta ? gostoDe(id, this.o.prato, this.o.est) : 'ama' }));
    for (const p of lugar) { const mastiga = p.g > 0.95 || (!p.g && janta) ? Math.sin(agora / 95 + p.i) * 1.6 : 0, feliz = posa || (this.bateu && agora - this.bateu < 900), pulo = feliz ? Math.abs(Math.sin(agora / 130 + p.i)) * 7 : 0, foco = this.foco === p.id ? -5 : 0, pose = feliz || (p.id === 'danilo' && this.B) ? 7 : Math.floor(agora / 800 + p.i) % 2; p.y = (p.gato ? my + 8 : sentado) + mastiga - pulo + foco; if (!p.gato) this.jogo.sprites.desenhar(c, { id: p.id }, p.x, p.y, pose, 'baixo', 0, alt); }
    baixa(c, -40, -40, W + 80, H + 80, g => {
      mesona(g, (W - larg) / 2 - 18, my, larg + 36, Math.min(130, H - my - 30), janta ? undefined : ['#3f7a4a', '#f0e6cc']); if (janta) { fogo(g, W / 2, Math.min(H + 6, my + 270), 1.7, agora); }
      for (const p of lugar) {
        const px = p.x, py = my + 20; if (janta) { if (this.B) caneca(g, px + passoX * 0.33, py + 6, this.B, 0.7 - (p.i % 3) * 0.12, 0.14, 0.4, agora); else { const a = px + passoX * 0.33; g.fillStyle = K; g.fillRect(a - 9, py - 20, 18, 26); g.fillStyle = '#bfe0f2'; g.fillRect(a - 6, py - 17, 12, 20); g.fillStyle = '#6fb4dc'; g.fillRect(a - 6, py - 9, 12, 12); } }
      }
    });
    if (janta) for (const p of lugar) pratoServido(c, this.o.prato, p.x - 8, my + 12, Math.min(0.5, passoX / 270));
    const gato = lugar.find(p => p.gato); if (gato) this.jogo.sprites.desenhar(c, { id: 'gato' }, gato.x + passoX * 0.12, gato.y, 'parado', 'baixo', 0, alt * 0.44);
    baixa(c, -40, -40, W + 80, H + 80, g => {
      for (const p of lugar) {
        if (p.gato && janta) continue; const boca = [p.x + 3, p.y - alt * (p.gato ? 0.3 : 0.6)], de = [p.x + passoX * 0.16, my + 8];
        if (janta) { if (posa) continue; const x = de[0] + (boca[0] - de[0]) * p.g, y = de[1] + (boca[1] - de[1]) * p.g, a = -0.75 + p.g * 1.45; g.save(); g.translate(x, y); g.rotate(a); g.scale(0.82, 0.82); oval(g, 32, 12, 9, 8, '#e0a884', 3); g.fillStyle = K; g.fillRect(-4, -4, 46, 10); g.fillStyle = '#d5dfea'; g.fillRect(-1, -1, 40, 4); g.fillStyle = K; g.fillRect(-14, -8, 14, 18); g.fillStyle = '#d5dfea'; for (const b of [-6, 0, 6]) g.fillRect(-12, b - 1, 12, 3); g.restore(); if (p.g > 0.02 && p.g < 0.98) pedaco(g, this.o.prato.split('+')[p.i % 2], x - 8, y - 2, 0.44, 0.3); if (p.g >= 1 && Math.random() < 0.2) this.graos.push({ x: boca[0], y: boca[1] + 6, vx: (Math.random() - 0.5) * 60, vy: -20, vida: 0.4, r: 3, cor: '#ffe2a8' }); }
        else { let x = p.x + passoX * 0.26, y = my + 30; if (posa) { y = my - 34; } else if (brinda) { const k = brinda * brinda, alvo = W / 2 + (p.i - (n - 1) / 2) * 40; x += (alvo - x) * k; y += (H * 0.5 - y) * k; } else if (p.g) { x += (boca[0] + 16 - x) * p.g; y += (boca[1] + 36 - y) * p.g; } g.save(); g.translate(x, y); g.rotate(brinda ? 0 : -p.g * 0.7); caneca(g, 0, 0, this.B, 0.78 - (p.i % 3) * 0.08, 0.2, 0.62, agora); g.restore(); }
      }
      if (this.brinde && !this.brindeNota) { const k = (agora - this.brinde) / this.brindeDura, r = 60 + Math.max(0, 1 - k) * 190; g.strokeStyle = Math.abs(k - 1) < 0.09 ? '#ffe05a' : '#ffffffb0'; g.lineWidth = 7; g.beginPath(); g.arc(W / 2, H * 0.44, r, 0, TAU); g.stroke(); g.strokeStyle = '#ffe05a'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, H * 0.44, 60, 0, TAU); g.stroke(); }
      for (const p of lugar) { const h = (agora / 1500 + this.semente[p.i]) % 1; if (janta && !posa && p.amor === 'ama') coracao(g, p.x + 34 + Math.sin(agora / 300 + p.i) * 6, p.y - alt * 0.86 - h * 40, 9 * (1 - h * 0.4), `rgba(255,96,120,${1 - h})`); if (janta && !posa && p.amor === 'odeia') { g.fillStyle = `rgba(159,216,240,${1 - h})`; g.fillRect(p.x + 26, p.y - alt * 0.86 + h * 24, 6, 10); } }
      if (janta) for (let i = 0; i < n; i++) for (let v = 0; v < 2; v++) { const k = (agora / 2100 + i * 0.31 + v * 0.5) % 1; oval(g, x0 + i * passoX - 8 + Math.sin(agora / 420 + i + v) * 8, my - 14 - k * 60, 7 + k * 10, 6 + k * 9, `rgba(255,255,255,${0.26 * (1 - k)})`); }
      for (const s of this.graos) { g.globalAlpha = Math.min(1, s.vida * 3); g.fillStyle = s.cor; g.fillRect(s.x, s.y, s.r, s.r); } g.globalAlpha = 1;
    });
    c.restore(); if (limpo) return; c.textAlign = 'center'; c.lineJoin = 'round';
    if (this.brinde && !this.brindeNota) letreiro(c, ehToque() ? 'Toque quando o anel fechar' : 'Aperte E quando o anel fechar', V / 2, H * 0.2, pe ? 22 : 26, '#fff', V - 30);
    if (this.grito && agora - this.bateu < 1300) { const k = (agora - this.bateu) / 1300, s = 1 + Math.max(0, 0.15 - k) * 4; c.save(); c.translate(V / 2, H * 0.24); c.scale(s, s); letreiro(c, this.grito, 0, 0, pe ? 42 : 56, '#ffe05a', V - 30); c.restore(); }
    if (q < 2.6 && janta) { const a = limita(Math.min(q * 2.4, (2.6 - q) * 3), 0, 1); c.globalAlpha = a; letreiro(c, 'A janta está na mesa', V / 2, H * 0.19, pe ? 32 : 34, '#ffe28a', V - 30); letreiro(c, PRATOS[this.o.prato][0], V / 2, H * 0.19 + 38, 22, '#fff', V - 30); c.globalAlpha = 1; }
  }
}
const letreiro = (c, s, x, y, t, cor, max) => { c.font = `900 ${t}px 'DM Mono', monospace`; c.lineWidth = t / 4; c.strokeStyle = K; c.strokeText(s, x, y, max); c.fillStyle = cor; c.fillText(s, x, y, max); };
const coracao = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.8, y - r * 0.4, x - r * 0.7, y - r * 1.4, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.8, y - r * 0.4, x, y + r); c.fill(); };

// ================= tirar o chope: três canecas, espuma no ponto =================
export class Chope extends Base {
  constructor(jogo, tipo, dono = 'tia_raiz') { super(jogo, 'Tirando o chope', '', 480, 500); Object.assign(this, { tipo, dono, B: CERVEJAS[tipo], n: 0, nivel: 0, espuma: 0, notas: [], t: 0, vaza: 0, graos: [], solto: 0, sinal: null, mx: 0, my: 0 }); }
  ajustar(r) { const a = r.width / (r.height || 1); if (a > 0.96) { this.H = 500; this.W = Math.round(limita(500 * a, 480, 1200)); } else { this.W = 480; this.H = Math.round(limita(480 / a, 500, 760)); } this.mx = (this.W - 480) / 2; this.my = (this.H - 500) / 2; }
  rodar() { const p = super.rodar(); this.comecar(); return p; }
  montar() { this.el.classList.add('cozinha'); const c = this.canvas; c.style.touchAction = 'none'; c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); this.baixo = true; }); for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { this.baixo = false; }); }
  entrada(t, baixou) { if (['e', ' ', 'enter'].includes(t)) this.baixo = baixou; }
  get total() { return this.nivel + this.espuma; }
  passo(dt) {
    this.t += dt; for (const g of this.graos) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 600 * dt; g.vida -= dt; } this.graos = this.graos.filter(g => g.vida > 0); this.info.textContent = `caneca ${Math.min(3, this.n + 1)}/3`; if (this.troca) { if (this.t - this.troca > 0.9) { this.troca = 0; this.n++; this.nivel = this.espuma = this.vaza = 0; this.baixo = false; if (this.n >= 3) { const nota = this.notas.reduce((a, b) => a + b, 0) / 3; this.resultado = { nota, est: nota >= 0.85 ? 3 : nota >= 0.55 ? 2 : 1 }; this.sair(); } } return; } if (this.t < 0.6) return;
    if (this.baixo) { this.vaza = Math.min(1, this.vaza + dt * 3); this.solto = 0; const v = (0.3 + this.n * 0.09) * this.vaza * dt; this.nivel += v * 0.78; this.espuma += v * (0.3 + this.vaza * 0.2); if (this.t - (this.som || 0) > 0.08) { this.som = this.t; this.jogo.audio?.beep(170 + this.total * 420, 0.07, 'sine', 0.08); this.jogo.audio?.ruido?.(0.07, 1500, 0.03); } if (this.total > 1.1) this.pronta(); }
    else { this.vaza = Math.max(0, this.vaza - dt * 7); const some = Math.min(this.espuma, dt * 0.012); this.espuma -= some; this.nivel += some * 0.5; if (this.total > 0.5) { this.solto += dt; if (this.solto > 0.75) this.pronta(); } }
  }
  pronta() { const e = Math.abs(this.total - 0.99), p = this.total > 1.1 ? 0.3 : e < 0.045 ? 1 : e < 0.11 ? 0.7 : 0.4; this.notas.push(p); this.troca = this.t; this.sinal = { em: this.t, s: this.total > 1.1 ? 'TRANSBORDOU!' : p === 1 ? 'COLARINHO PERFEITO!' : p > 0.5 ? 'Bem tirado!' : this.total < 0.9 ? 'Veio faltando.' : 'Espuma demais.', cor: p === 1 ? '#ffe05a' : '#fff' }; const au = this.jogo.audio; if (p === 1) { au?.campainha?.(); this.jogo.vibrar?.(50); } else au?.beep(p > 0.5 ? 520 : 170, 0.12, 'triangle', 0.1); for (let i = 0; i < (p === 1 ? 40 : 18); i++) this.graos.push({ x: 240 + (Math.random() - 0.5) * 90, y: 190, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 220, vida: 0.5 + Math.random() * 0.4, r: 4 + Math.random() * 5, cor: this.B.espuma }); }
  pintar(c, agora) {
    const { mx, my, W, H, B } = this; c.save(); c.translate(mx, my); fixo(c, `chope ${W} ${H}`, -mx, -my, W, H, g => { taverna(g, -mx, -my, W, H, 380); if (mx > 90) { barril(g, -mx + 70, 400, 1.5); barril(g, 480 + mx - 70, 400, 1.5); } });
    this.jogo.sprites.desenhar(c, { id: 'danilo' }, 78, 424, this.troca && this.notas.at(-1) === 1 ? 7 : Math.floor(agora / 700) % 2, 'direita', 0, 170); this.jogo.sprites.desenhar(c, { id: this.dono, spriteId: this.dono }, 404, 424, 'parado', 'baixo', Math.floor(agora / 900) % 2, 160);
    baixa(c, -mx, -my, W, H, g => {
      g.fillStyle = K; g.fillRect(-mx, 386, W, 6); g.fillStyle = '#8a5830'; g.fillRect(-mx, 392, W, H); g.fillStyle = '#b07a48'; g.fillRect(-mx, 392, W, 9); g.fillStyle = '#5b3620'; g.fillRect(-mx, 424, W, H); g.fillStyle = '#472916'; for (let x = -mx; x < W; x += 70) g.fillRect(x, 424, 4, H);
      const saida = this.troca ? limita((this.t - this.troca - 0.5) / 0.35, 0, 1) : 0, chega = limita(this.t < 0.6 ? this.t / 0.5 : 1, 0, 1); g.fillStyle = K; g.fillRect(214, 0 - my, 52, 96 + my); g.fillStyle = '#c9932e'; g.fillRect(220, -my, 40, 92 + my); g.fillStyle = '#ffe08a'; g.fillRect(226, -my, 9, 92 + my); g.fillStyle = K; g.fillRect(200, 84, 80, 30); g.fillStyle = '#e0ab42'; g.fillRect(206, 90, 68, 18); g.fillStyle = K; g.fillRect(228, 110, 24, 26); g.fillStyle = '#c9932e'; g.fillRect(233, 110, 14, 21); g.save(); g.translate(240, 60); g.rotate(-0.5 * this.vaza); g.fillStyle = K; g.fillRect(-13, -66, 26, 62); g.fillStyle = B.cor; g.fillRect(-8, -61, 16, 52); g.fillStyle = '#ffffff60'; g.fillRect(-5, -58, 4, 44); g.restore();
      if (this.vaza > 0.05 && !this.troca) { const fundo = 384 - 20 - this.nivel * 176; g.fillStyle = B.cor; g.fillRect(240 - 3 - this.vaza * 4, 134, 6 + this.vaza * 8, fundo - 134); g.fillStyle = '#ffffff70'; g.fillRect(237, 134, 3, fundo - 134); }
      g.save(); g.translate((1 - chega) * -300 + saida * 420, 0); caneca(g, 240, 388, B, Math.min(1.06 - this.espuma, this.nivel), this.espuma, 2.1, agora); if (!this.troca) { const y = 388 - (5 + 78 * 0.99) * 2.1; g.fillStyle = '#ffe05a'; for (let i = 0; i < 9; i++) g.fillRect(166 + i * 17, y - 2, 10, 5); } g.restore();
      this.notas.forEach((p, i) => { if (this.troca && i === this.notas.length - 1) return; caneca(g, 320 + i * 58, 478, B, p === 1 ? 0.8 : 0.72, p === 1 ? 0.22 : p > 0.5 ? 0.14 : 0.06, 0.62, agora); });
      for (const s of this.graos) { g.globalAlpha = Math.min(1, s.vida * 3); g.fillStyle = s.cor; g.fillRect(s.x, s.y, s.r, s.r); } g.globalAlpha = 1;
    });
    c.textAlign = 'center'; c.lineJoin = 'round'; if (this.sinal && this.t - this.sinal.em < 0.9) letreiro(c, this.sinal.s, 240, 168 - (this.t - this.sinal.em) * 26, 28, this.sinal.cor, 460); letreiro(c, B.nome, 128, 462, 20, '#ffe28a', 230); const tam = mx < 60 && ehToque() ? 15.5 : 13; c.font = `700 ${tam}px system-ui`; c.fillStyle = '#0d1422e0'; arred(c, 4, 473 + my * 0.5, 472, 26, 8); c.fill(); c.fillStyle = '#e8eef8'; c.fillText(ehToque() ? 'Segure para tirar o chope. Solte quando a espuma chegar na linha.' : 'Segure E (ou o mouse) para tirar o chope. Solte quando a espuma chegar na linha.', 240, 491 + my * 0.5, 460); c.restore();
  }
}

// ================= Caderno da Confraria =================
export function caderno(t) {
  const d = t.d, rec = d.receitas || {}, feitos = receitasDe(d), grau = confraria(d), prox = DEGRAUS_CONFRARIA[grau];
  const itens = Object.keys(PRATOS).sort((a, b) => !!rec[b] - !!rec[a]).map(k => { const [a, b] = k.split('+'), sabe = rec[k]; return `<li class="${sabe ? '' : 'nova'}"><canvas ${sabe ? `data-prato="${k}"` : `data-par="${a},${b}"`} width="308" height="216"></canvas><b>${sabe ? esc(PRATOS[k][0]) : '???'}</b><small>${sabe ? `${estrelas(sabe)} Nível ${nivelDe(xpDe(d, k))}${d.notas?.[k] ? ` • nota ${String(d.notas[k]).replace('.', ',')}` : ''}` : `${esc(INGREDIENTES[a][0])} + ${esc(INGREDIENTES[b][0])}`}</small>${sabe ? `<small>Pede ${esc(CERVEJAS[pedeCerveja(k)].nome)}</small>` : ''}</li>`; }).join('');
  const lista = (l, nada = '') => l?.length ? l.map(f => esc(INGREDIENTES[f][0])).join(' e ') : nada;
  const gosto = t.rpg.turma.map(id => `<li><canvas data-rosto="${id}" width="56" height="56"></canvas><b>${esc(nome(id))}</b><small>ama ${lista(PALADAR[id]?.[0], 'tudo')}${PALADAR[id]?.[1].length ? `, não gosta de ${lista(PALADAR[id][1])}` : ' e não recusa nada'}</small></li>`).join('');
  return tela(t, `<section class="panel torre receita"><div class="card receita-card caderno"><h1>📖 Caderno da Confraria</h1><p class="subtitle">${feitos} de ${Object.keys(PRATOS).length} receitas. ${prox ? `Com ${prox[0]}: ${esc(prox[1])}, ${esc(prox[2])}.` : 'Caderno completo. Falta só a sobremesa.'}</p>${d.fotos?.length ? `<div class="fotos">${d.fotos.map(f => `<figure><img src="${/^data:image\/jpeg;base64,[\w+/=]+$/.test(f.img) ? f.img : ''}" alt=""><figcaption>${esc(f.legenda)}</figcaption></figure>`).join('')}</div>` : ''}<ul class="pratos">${itens}</ul><h2>Quem gosta do quê</h2><ul class="gostos">${gosto}</ul><button class="primary" type="button" data-ok>Fechar o caderno</button></div></section>`, (fim, $) => { $('[data-ok]')[0].onclick = () => fim(true); });
}
export const temEspaco = (t, cabe) => garrafasDe(t.run) < cabe;
