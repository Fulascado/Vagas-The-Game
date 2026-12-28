// Cinema: cenas de tela cheia com câmera, atores, filtros e legenda. Roteiros em data/cinema.json.
// Funciona dentro do jogo (ação `cinema`) e fora dele (menu > Cenas), por isso não depende do Jogo.
import { artePronta } from './papeis_roupas.js?v=54';
import { carregarFundo, carregarArte, LEVE } from './imagens.js?v=54';

const NARRADOR = '#f6b84b';
const suave = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const mistura = (a, b, t) => a + (b - a) * t;
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const escapar = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Cinema {
  constructor(app, sprites, audio, fundos = {}) {
    Object.assign(this, { app, sprites, audio, fundos, proprios: {}, ativo: false, menosMovimento: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches });
  }

  // `roteiro`: { titulo, filtro, musica, planos: [...] }. `pessoas` e `paletas` dão nome e cor às falas.
  // Devolve 'fim' ou 'pulou'.
  async tocar(roteiro, { pessoas = {}, paletas = {}, depois = null } = {}) {
    if (this.ativo || !roteiro?.planos?.length) return 'fim';
    Object.assign(this, { ativo: true, roteiro, pessoas, paletas, saiu: false, plano: null, inicio: performance.now(), escuro: 1, alvoEscuro: 1 });
    this.montar();
    if (roteiro.musica) this.audio?.setCena(roteiro.musica);
    try {
      await this.preparar(roteiro);
      for (const p of roteiro.planos) { if (this.saiu) break; await this.rodarPlano(p); }
      if (!this.saiu) await this.cortina(1, 320);
    } catch (e) { console.error('cinema', e); } finally {
      cancelAnimationFrame(this.raf); this.remover(); this.ativo = false;
      for (const k of Object.keys(this.proprios)) { const f = this.proprios[k]; delete this.proprios[k]; if (f?.getContext) f.width = f.height = 0; }
      if (depois) this.audio?.setCena(depois);
    }
    return this.saiu ? 'pulou' : 'fim';
  }

  montar() {
    const el = this.el = document.createElement('section'); el.className = 'cinema'; el.setAttribute('aria-label', 'Cena');
    el.innerHTML = '<canvas></canvas><div class="cine-legenda" aria-live="polite" hidden><canvas class="cine-rosto" width="144" height="144"></canvas><div><b></b><p></p></div><i aria-hidden="true">▼</i></div><button type="button" class="cine-pular">Pular cena ⏭</button>';
    this.app.appendChild(el); document.body.classList.add('em-cinema');
    this.canvas = el.querySelector('canvas'); this.ctx = this.canvas.getContext('2d'); this.legenda = el.querySelector('.cine-legenda');
    el.querySelector('.cine-pular').onclick = e => { e.stopPropagation(); this.pular(); };
    el.addEventListener('pointerup', e => { if (!e.target.closest('.cine-pular')) this.avancar(); });
    for (const t of ['pointerdown', 'click', 'touchstart']) el.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.teclas = e => {
      const k = e.key.toLowerCase(); if (k === 'm') return;
      e.stopImmediatePropagation();
      if (['e', ' ', 'enter', 'arrowright'].includes(k)) { e.preventDefault(); if (!e.repeat) this.avancar(); } else if (k === 'escape') { e.preventDefault(); this.pular(); }
    };
    window.addEventListener('keydown', this.teclas, true);
    this.medir = () => this.redimensionar(); window.addEventListener('resize', this.medir); this.redimensionar();
    const quadro = () => { if (!this.ativo) return; this.pintar(performance.now()); this.raf = requestAnimationFrame(quadro); }; this.raf = requestAnimationFrame(quadro);
  }
  remover() {
    window.removeEventListener('keydown', this.teclas, true); window.removeEventListener('resize', this.medir);
    this.el?.remove(); document.body.classList.remove('em-cinema'); this.canvas.width = this.canvas.height = 0; this.temp = null;
  }
  redimensionar() {
    const k = this.k = Math.min(2, window.devicePixelRatio || 1), L = this.L = Math.round(window.innerWidth * k), A = this.A = Math.round(window.innerHeight * k);
    this.canvas.width = L; this.canvas.height = A;
  }
  // Janela do filme: 4:3 nas fitas e no celular em pé, para o enquadramento ser sempre o mesmo.
  janela(p) {
    const { L, A } = this, emPe = A > L * 1.05, fita = (p?.filtro || this.roteiro.filtro) === 'vhs', razao = emPe ? 1.08 : fita ? 4 / 3 : 2.1;
    let w = L, h = w / razao; const teto = emPe ? A * 0.62 : fita ? A : A * 0.86; if (h > teto) { h = teto; w = h * razao; }
    return { x: (L - w) / 2, y: emPe ? Math.max(A * 0.13, (A - h) * 0.3) : (A - h) / 2, w, h, emPe, fita };
  }

  async preparar(roteiro) {
    const artes = [...new Set(roteiro.planos.map(p => p.fundo).filter(Boolean))], atores = new Set();
    for (const p of roteiro.planos) { for (const a of p.atores || []) atores.add(a.id); for (const f of p.falas || []) if (f.q) atores.add(this.pessoas[f.q]?.spriteId || f.q); }
    await this.sprites.carregar(); if (atores.has('octaviano')) await this.sprites.carregarOctaviano();
    await this.sprites.carregarFolhas(this.sprites.folhasDe([...atores]));
    for (const o of new Set(roteiro.planos.flatMap(p => p.objetos || []).map(o => o.arte))) (this.objetos ||= {})[o] ||= await carregarArte(`./assets/${o}.png`).catch(() => null);
    for (const a of artes) if (!this.arte(a)) this.proprios[a] = await carregarFundo(`./assets/${a}.png`);
  }
  // Rua grande não é uma pintura (o fundo dela é só `true`): a cena usa a arte clássica do lugar.
  arte(nome) { const f = this.fundos[nome]; return f && f !== true ? f : this.proprios[nome]; }

  async rodarPlano(p) {
    await this.cortina(1, this.plano && p.corte !== 'seco' ? 260 : 0);
    if (this.saiu) return;
    this.plano = p; this.planoDesde = performance.now(); this.falando = null; this.legenda.hidden = true;
    for (const s of [].concat(p.som || [])) this.audio?.[s]?.();
    if (p.corte === 'chiado') { this.chiadoAte = performance.now() + 420; this.audio?.ruido?.(0.35, 3200, 0.1); this.escuro = this.alvoEscuro = 0; } else await this.cortina(0, p.corte === 'seco' ? 0 : 380);
    if (p.falas?.length) { await this.esperar(p.respiro ?? 450); for (const f of p.falas) { if (this.saiu) return; await this.falar(f); } }
    else await this.esperar(p.dur || 2600, true);
  }
  esperar(ms, pulavel = false) { if (this.saiu) return Promise.resolve(); return new Promise(ok => { const t = setTimeout(fim, ms), eu = this; function fim() { clearTimeout(t); eu.solta = null; eu.aoAvancar = null; ok(); } this.solta = fim; if (pulavel) this.aoAvancar = fim; }); }
  cortina(v, ms) { this.alvoEscuro = v; this.passoEscuro = ms ? 1 / ms : Infinity; if (!ms) this.escuro = v; return this.esperar(ms); }

  async falar(f) {
    const p = this.pessoas[f.q] || {}, nome = f.nome ?? p.name ?? '', pal = this.paletas[p.palette || f.q] || {}, el = this.legenda, [b, txt] = [el.querySelector('b'), el.querySelector('p')], rosto = el.querySelector('.cine-rosto');
    if (f.som) this.audio?.[f.som]?.();
    if (f.espera) { el.hidden = true; await this.esperar(f.espera, true); if (this.saiu) return; }
    if (!f.t) return;
    this.falando = f.q || null; el.hidden = false; el.classList.toggle('narra', !f.q); el.classList.toggle('sem-rosto', !f.q || !!f.semRosto); el.classList.remove('pronta');
    el.style.setProperty('--cor', pal.borda || NARRADOR); b.textContent = f.q ? nome : ''; b.hidden = !f.q;
    if (f.q && !f.semRosto) { const ator = { ...p, id: f.q, spriteId: p.spriteId || f.q, faceId: p.faceId || p.spriteId || f.q }; this.sprites.retrato(rosto, ator, f.e || this.sprites.expressao(ator, f.t)); this.audio?.voz(p.palette || f.q); }
    // Escreve letra por letra; o primeiro toque completa, o segundo avança. O texto inteiro já ocupa o espaço, então nada pula.
    const texto = f.t; let n = 0; const pinta = () => { txt.innerHTML = `${escapar(texto.slice(0, n))}<span class="falta">${escapar(texto.slice(n))}</span>`; }; pinta();
    if (!this.menosMovimento) await new Promise(ok => { const t = setInterval(() => { n += 1; pinta(); if (n >= texto.length) fim(); }, f.q ? 17 : 24), eu = this; function fim() { clearInterval(t); eu.aoAvancar = null; eu.solta = null; ok(); } this.aoAvancar = fim; this.solta = fim; });
    n = texto.length; pinta(); if (this.saiu) return; el.classList.add('pronta');
    await new Promise(ok => { const eu = this, t = f.auto ? setTimeout(fim, f.auto) : 0; function fim() { clearTimeout(t); eu.aoAvancar = null; eu.solta = null; ok(); } this.aoAvancar = fim; this.solta = fim; });
  }
  avancar() { this.aoAvancar?.(); }
  pular() { if (this.saiu) return; this.saiu = true; this.solta?.(); this.aoAvancar?.(); }

  // ------------------------------------------------------------ desenho
  pintar(agora) {
    const { ctx: c, L, A, plano: p } = this; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#05060a'; c.fillRect(0, 0, L, A);
    const dt = Math.min(60, agora - (this.antes || agora)); this.antes = agora;
    if (this.escuro !== this.alvoEscuro) { const s = Math.sign(this.alvoEscuro - this.escuro); this.escuro += s * dt * this.passoEscuro; if ((this.alvoEscuro - this.escuro) * s <= 0) this.escuro = this.alvoEscuro; }
    if (!p) return;
    const j = this.janela(p), t = agora - this.planoDesde, filtro = p.filtro || this.roteiro.filtro;
    this.el.style.setProperty('--jx', `${j.x / this.k}px`); this.el.style.setProperty('--jw', `${j.w / this.k}px`); this.el.style.setProperty('--jb', `${(j.y + j.h) / this.k}px`); this.el.classList.toggle('em-pe', j.emPe);
    c.save(); c.beginPath(); c.rect(j.x, j.y, j.w, j.h); c.clip();
    if (p.tipo === 'chat') this.pintarChat(c, p, j, t); else if (p.tipo === 'mesa') this.pintarMesa(c, p, j, t); else if (p.tipo === 'cartaz') this.pintarCartaz(c, p, j, t); else if (p.tipo === 'retrato') this.pintarRetrato(c, p, j, t); else if (p.fundo) this.pintarCena(c, p, j, t, agora); else { c.fillStyle = p.cor || '#05060a'; c.fillRect(j.x, j.y, j.w, j.h); }
    if (p.flashes) this.flashes(c, j, agora);
    this.filtrar(c, j, filtro, agora); if (p.letreiro) this.pintarLetreiro(c, p, j, t); this.moldura(c, j, filtro, p, agora);
    if (agora < (this.chiadoAte || 0)) this.chiado(c, j, 1);
    if (this.escuro > 0) { c.fillStyle = `rgba(3,4,8,${limita(this.escuro, 0, 1)})`; c.fillRect(j.x, j.y, j.w, j.h); }
    c.restore();
  }

  pintarCena(c, p, j, t, agora) {
    const img = this.arte(p.fundo); if (!img) return;
    const de = p.de || [0.5, 0.5, 1.15], ate = p.ate || [de[0], de[1], de[2] * 1.06], f = this.menosMovimento ? 0 : suave(limita(t / (p.camera || Math.max(7000, (p.falas?.length || 1) * 2600)), 0, 1));
    const z = mistura(de[2], ate[2], f), prop = img.width / img.height, vh = j.emPe ? Math.min(1, 4 / 3 / 1.08 / z) : 1 / z, // em pé: quadro mais alto, com a mesma largura de cena
      vw = vh * (j.w / j.h) / prop, k = vw > 1 ? 1 / vw : 1, h = vh * k, w = vw * k;
    const cx = limita(mistura(de[0], ate[0], f), w / 2, 1 - w / 2), cy = limita(mistura(de[1], ate[1], f), h / 2, 1 - h / 2), E = j.w / w / 960, H = 960 / prop;
    let tx = 0, ty = 0; if (p.treme && t < p.treme && !this.menosMovimento) { tx = (Math.random() - 0.5) * 9 * this.k; ty = (Math.random() - 0.5) * 9 * this.k; }
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.setTransform(E, 0, 0, E, j.x - (cx - w / 2) * 960 * E + tx, j.y - (cy - h / 2) * H * E + ty);
    c.drawImage(img, 0, 0, 960, H);
    if (p.sombra) { c.fillStyle = p.sombra; c.fillRect(0, 0, 960, H); }
    for (const l of p.luzes || []) this.luz(c, l, agora, H);
    for (const a of [...(p.atores || [])].map(a => ({ a, ...this.ondeEsta(a, t) })).sort((x, y) => x.y - y.y)) this.pintarAtor(c, a, H, t, agora, E);
    for (const o of p.objetos || []) { const i = this.objetos?.[o.arte]; if (!i || t < (o.surge || 0)) continue; const h = o.alt, w = h * i.width / i.height; c.imageSmoothingEnabled = false; c.drawImage(i, o.x * 960 - w / 2, o.y * H - h, w, h); c.imageSmoothingEnabled = true; }
    for (const l of (p.luzes || []).filter(l => l.frente)) this.luz(c, l, agora, H);
    c.restore();
  }
  ondeEsta(a, t) {
    const ini = a.desde || 0, dur = a.leva || 2600, f = a.ate ? limita((t - ini) / dur, 0, 1) : 0;
    return { x: mistura(a.x, a.ate ? a.ate[0] : a.x, f), y: mistura(a.y, a.ate ? a.ate[1] : a.y, f), andando: a.ate && f > 0 && f < 1, chegou: f >= 1 };
  }
  pintarAtor(c, { a, x, y, andando, chegou }, H, t, agora, E) {
    if ((a.surge && t < a.surge) || (a.some && t > a.some) || (a.somePronto && chegou)) return;
    const pose = andando ? 'andar' : a.pose || 'parado', dir = andando ? (Math.abs(a.ate[0] - a.x) * 1.7 < Math.abs(a.ate[1] - a.y) ? (a.ate[1] > a.y ? 'baixo' : 'cima') : a.ate[0] > a.x ? 'direita' : 'esquerda') : a.dir || 'baixo';
    const alt = a.alt || 58, px = x * 960, bal = !andando && pose === 'parado' && !a.silhueta ? Math.sin(agora / 620 + a.x * 20) * 0.5 : 0, py = y * H + bal, q = andando ? Math.floor(agora / 150) : pose === 'atacar' ? 1 : 0, quem = { id: a.id, spriteId: a.id, look: a.look };
    const falaEle = this.falando && (this.pessoas[this.falando]?.spriteId || this.falando) === a.id, pulinho = falaEle && !this.legenda.classList.contains('pronta') ? -Math.abs(Math.sin(agora / 110)) * 1.6 : 0;
    if (!a.semSombra) { c.fillStyle = 'rgba(8,8,16,.34)'; c.beginPath(); c.ellipse(px, y * H - 1, alt * 0.24, alt * 0.07, 0, 0, 7); c.fill(); }
    if (!a.silhueta) { if (a.alfa) c.globalAlpha = a.alfa; this.sprites.desenhar(c, quem, px, py + pulinho, pose, dir, q, alt); c.globalAlpha = 1; return; }
    // Silhueta: pinta o boneco à parte e cobre com a cor, com um fio de luz da fogueira na borda.
    const w = Math.ceil(alt * 2 * E), h = Math.ceil(alt * 1.5 * E), tmp = this.temp ||= document.createElement('canvas'); tmp.width = w; tmp.height = h; const x2 = tmp.getContext('2d');
    x2.setTransform(E, 0, 0, E, 0, 0); this.sprites.desenhar(x2, quem, alt, alt * 1.45, pose, dir, q, alt); x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalCompositeOperation = 'source-atop'; x2.fillStyle = a.silhueta === true ? 'rgba(12,9,18,.94)' : a.silhueta; x2.fillRect(0, 0, w, h);
    if (a.borda) { const g = x2.createLinearGradient(0, 0, w, 0), [i, o] = a.borda === 'esquerda' ? [0.22, 0.52] : [0.78, 0.48]; g.addColorStop(Math.min(i, o), a.borda === 'esquerda' ? 'rgba(255,150,60,.55)' : 'rgba(255,150,60,0)'); g.addColorStop(Math.max(i, o), a.borda === 'esquerda' ? 'rgba(255,150,60,0)' : 'rgba(255,150,60,.55)'); x2.fillStyle = g; x2.fillRect(0, 0, w, h); }
    x2.globalCompositeOperation = 'source-over'; c.drawImage(tmp, px - alt, py + pulinho - alt * 1.45, alt * 2, alt * 1.5);
  }
  luz(c, l, agora, H) {
    const p = l.pisca && !this.menosMovimento ? 0.82 + Math.sin(agora / 90 + l.x * 40) * 0.09 + Math.sin(agora / 37) * 0.07 : 1, r = l.r * 960 * p, x = l.x * 960, y = l.y * H, g = c.createRadialGradient(x, y, 0, x, y, r), cor = l.cor || '255,150,60';
    g.addColorStop(0, `rgba(${cor},${(l.f || 0.5) * p})`); g.addColorStop(1, `rgba(${cor},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }

  // Conversa de grupo no celular: as mensagens vão chegando.
  pintarChat(c, p, j, t) {
    const u = j.h / 300, w = Math.min(j.w * 0.94, 250 * u), x = j.x + (j.w - w) / 2; c.fillStyle = '#0a0d14'; c.fillRect(j.x, j.y, j.w, j.h);
    c.fillStyle = '#10151f'; c.fillRect(x, j.y, w, j.h); c.fillStyle = '#1b2534'; c.fillRect(x, j.y, w, 34 * u); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x + 20 * u, j.y + 17 * u, 10 * u, 0, 7); c.fill();
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `${11 * u}px system-ui`; c.fillText('🔥', x + 20 * u, j.y + 18 * u); c.textAlign = 'left'; c.fillStyle = '#eef3fb'; c.font = `700 ${12 * u}px Nunito, system-ui`; c.fillText(p.grupo || 'BRAULIOS', x + 36 * u, j.y + 13 * u); c.fillStyle = '#8b9bb3'; c.font = `${8.5 * u}px Nunito, system-ui`; c.fillText(p.gente || '7 participantes', x + 36 * u, j.y + 25 * u);
    // Mede antes de desenhar: quando a conversa passa do espaço livre, ela sobe como no celular.
    const ritmo = p.ritmo || 750, max = w * 0.7, texto = `600 ${10.5 * u}px Nunito, system-ui`; c.font = texto;
    const itens = (p.msgs || []).map((m, i) => { const v = limita((t - 300 - i * ritmo) / 220, 0, 1); if (m.dia) return { m, i, v, alt: 17 * u }; const linhas = this.quebrar(c, m.t, max - 16 * u), selo = m.hora ? (m.eu ? 44 : 26) * u : 0, ult = c.measureText(linhas.at(-1)).width + selo, bw = Math.min(max + 10 * u, Math.max(...linhas.map(l => c.measureText(l).width), ult, m.de && !m.eu ? 40 * u : 0) + 16 * u), solto = selo && ult + 16 * u > bw + 1 ? 10 * u : 0; return { m, i, v, linhas, bw, bh: linhas.length * 13 * u + (m.de && !m.eu ? 20 : 9) * u + solto, alt: linhas.length * 13 * u + (m.de && !m.eu ? 26 : 15) * u + solto }; });
    const livre = j.h * (j.emPe ? 0.97 : 0.8) - 46 * u, usado = itens.reduce((s, x) => s + x.alt * x.v, 0); let y = j.y + 46 * u - Math.max(0, usado - livre);
    c.save(); c.beginPath(); c.rect(x, j.y + 34 * u, w, j.h - 34 * u); c.clip();
    for (const { m, i, v, linhas, bw, bh, alt } of itens) {
      if (!v) break; if (this.tocou !== `${this.planoDesde}:${i}` && v < 1) { this.tocou = `${this.planoDesde}:${i}`; if (!m.dia) this.audio?.beep?.(m.eu ? 620 : 880, 0.05, 'sine', 0.05); }
      c.globalAlpha = v;
      if (m.dia) { c.font = `700 ${8.5 * u}px Nunito, system-ui`; c.textAlign = 'center'; c.fillStyle = '#8fa0ba'; c.fillText(m.dia, x + w / 2, y + 7 * u); c.textAlign = 'left'; y += alt; continue; }
      const bx = m.eu ? x + w - bw - 9 * u : x + 9 * u; c.fillStyle = m.eu ? '#1f5a4a' : '#232e40'; c.beginPath(); c.roundRect?.(bx, y, bw, bh, 7 * u); c.fill(); let ty = y + (m.de && !m.eu ? 9 : 11) * u;
      if (m.de && !m.eu) { c.fillStyle = m.cor || '#f6b84b'; c.font = `800 ${8.5 * u}px Nunito, system-ui`; c.fillText(m.de, bx + 8 * u, ty); ty += 12 * u; }
      c.font = texto; c.fillStyle = '#f1f5fb'; for (const l of linhas) { c.fillText(l, bx + 8 * u, ty); ty += 13 * u; }
      if (m.hora) { c.font = `${7.5 * u}px Nunito, system-ui`; c.fillStyle = m.lido ? '#6fc8ff' : '#93a4bd'; c.textAlign = 'right'; c.fillText(`${m.hora}${m.eu ? ' ✓✓' : ''}`, bx + bw - 6 * u, y + bh - 6.5 * u); c.textAlign = 'left'; }
      y += alt;
    }
    c.restore(); c.globalAlpha = 1;
    c.textBaseline = 'alphabetic';
  }
  quebrar(c, texto, max) { const saida = []; let l = ''; for (const p of texto.split(' ')) { const n = l ? `${l} ${p}` : p; if (c.measureText(n).width > max && l) { saida.push(l); l = p; } else l = n; } saida.push(l); return saida; }

  // Tampo da mesa de plástico, com os nomes riscados a canivete.
  pintarMesa(c, p, j, t) {
    const g = c.createLinearGradient(j.x, j.y, j.x + j.w, j.y + j.h); g.addColorStop(0, '#d9d3c4'); g.addColorStop(1, '#a9a294'); c.fillStyle = g; c.fillRect(j.x, j.y, j.w, j.h); const u = j.h / 300;
    c.strokeStyle = 'rgba(90,82,70,.16)'; c.lineWidth = 2 * u; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(j.x, j.y + i * 23 * u); c.lineTo(j.x + j.w, j.y + i * 23 * u + 7 * u); c.stroke(); }
    c.fillStyle = 'rgba(120,70,30,.16)'; c.beginPath(); c.arc(j.x + j.w * 0.82, j.y + j.h * 0.26, 34 * u, 0, 7); c.arc(j.x + j.w * 0.82, j.y + j.h * 0.26, 28 * u, 0, 7, true); c.fill();
    const nomes = p.nomes || [], ritmo = p.ritmo || 520; c.textAlign = 'center'; c.textBaseline = 'middle';
    nomes.forEach((n, i) => {
      const v = limita((t - 350 - i * ritmo) / 420, 0, 1); if (!v) return; if (this.riscou !== `${this.planoDesde}:${i}`) { this.riscou = `${this.planoDesde}:${i}`; if (v < 1) this.audio?.ruido?.(0.09, 2600, 0.06); }
      const col = i % 2, lin = Math.floor(i / 2), x = j.x + j.w * (nomes.length % 2 && i === nomes.length - 1 ? 0.5 : col ? 0.72 : 0.28), y = j.y + (62 + lin * 52) * u, texto = n.slice(0, Math.max(1, Math.ceil(n.length * v)));
      c.save(); c.translate(x, y); c.rotate((i % 3 - 1) * 0.035); c.font = `900 ${Math.min(28 * u, j.w * 0.062)}px Nunito, system-ui`; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillText(texto, 1.6 * u, 1.8 * u); c.fillStyle = '#4c3f33'; c.fillText(texto, 0, 0); c.restore();
    });
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  }

  // Cartão de apresentação do chefe: faixa na diagonal, retrato grande e nome.
  pintarCartaz(c, p, j, t) {
    const cor = p.cor || '#b3263f', e = suave(limita(t / 420, 0, 1)), s = suave(limita((t - 180) / 420, 0, 1)), u = j.h / 300; c.fillStyle = '#0b0d16'; c.fillRect(j.x, j.y, j.w, j.h);
    c.save(); c.beginPath(); c.moveTo(j.x, j.y + j.h * 0.16); c.lineTo(j.x + j.w * e, j.y); c.lineTo(j.x + j.w * e, j.y + j.h * 0.84); c.lineTo(j.x, j.y + j.h); c.clip(); c.fillStyle = cor; c.fillRect(j.x, j.y, j.w, j.h); c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 10 * u; for (let i = -6; i < 24; i++) { const x = j.x + ((i * 34 + t * 0.03) % 900) * u; c.beginPath(); c.moveTo(x, j.y + j.h); c.lineTo(x + 130 * u, j.y); c.stroke(); } c.restore();
    const tam = Math.min(j.h * 0.82, j.w * 0.42), quem = [].concat(p.quem), larg = tam * [1, 1, 0.78, 0.5][quem.length];
    quem.forEach((id, i) => {
      const r = this.rostos ||= {}, v = this.sprites.roupas?.[id] || '', k = id + v + artePronta(v); if (!r[k]) { const q = document.createElement('canvas'); q.width = q.height = 384; this.sprites.retrato(q, { id, spriteId: id, faceId: id }, 'neutro'); r[k] = q; }
      const x = j.x + j.w * 0.05 + i * larg * 0.78 - (1 - s) * j.w * 0.5, y = j.y + (j.h - larg) / 2 + i * 10 * u; c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 16 * u; c.shadowOffsetX = 7 * u; c.shadowOffsetY = 8 * u; c.imageSmoothingQuality = 'high'; c.drawImage(r[k], x, y, larg, larg); c.restore(); c.strokeStyle = '#f7efe0'; c.lineWidth = 4 * u; c.strokeRect(x, y, larg, larg);
    });
    const x0 = j.x + j.w * 0.05 + larg * (1 + (quem.length - 1) * 0.78) + 18 * u + (1 - s) * j.w * 0.5, max = j.x + j.w - x0 - 12 * u; let f = 40 * u; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    let linhas; do { c.font = `900 ${f}px Nunito, system-ui`; linhas = this.quebrar(c, p.nome, max); f -= 2 * u; } while (f > 13 * u && (linhas.length > 2 || linhas.some(l => c.measureText(l).width > max)));
    const meio = j.y + j.h * 0.45; linhas.forEach((l, i) => { const y = meio + (i - (linhas.length - 1) / 2) * f * 1.04; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(l, x0 + 3 * u, y + 3 * u); c.fillStyle = '#fff'; c.fillText(l, x0, y); });
    c.font = `700 ${13 * u}px Nunito, system-ui`; c.fillStyle = '#ffe6a8'; this.quebrar(c, p.sub || '', max).forEach((l, i) => c.fillText(l, x0, meio + (linhas.length / 2) * f * 1.08 + (14 + i * 17) * u)); c.textBaseline = 'alphabetic';
  }

  // Close no rosto, chegando cada vez mais perto.
  pintarRetrato(c, p, j, t) {
    const r = this.rostos ||= {}, v = this.sprites.roupas?.[p.quem] || '', k = `${p.quem}:${p.expressao || 'neutro'}${v}${artePronta(v)}`; if (!r[k]) { const q = document.createElement('canvas'); q.width = q.height = 512; this.sprites.retrato(q, { id: p.quem, spriteId: p.quem, faceId: p.quem }, p.expressao || 'neutro'); r[k] = q; }
    const f = this.menosMovimento ? 0 : suave(limita(t / (p.camera || 9000), 0, 1)), [a, b] = p.zoom || [1.05, 1.75], lado = Math.min(j.w, j.h * 1.25) * mistura(a, b, f), img = this.arte(p.fundo);
    c.fillStyle = p.cor || '#1b1420'; c.fillRect(j.x, j.y, j.w, j.h); if (img) { const e = Math.max(j.w / img.width, j.h / img.height) * 1.3; c.save(); c.filter = `blur(${5 * this.k}px)`; c.drawImage(img, j.x + (j.w - img.width * e) / 2, j.y + (j.h - img.height * e) / 2, img.width * e, img.height * e); c.restore(); }
    c.save(); c.imageSmoothingQuality = 'high'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24 * this.k; c.drawImage(r[k], j.x + (j.w - lado) / 2, j.y + j.h * 0.5 - lado * (p.centro || 0.46), lado, lado); c.restore();
  }
  // Fotógrafos: pontos de luz que estouram nas laterais. Quem pede menos movimento não vê piscar.
  flashes(c, j, agora) {
    if (this.menosMovimento) return; const u = j.h / 300;
    for (let i = 0; i < 5; i++) { const ciclo = 1500 + i * 430, v = (agora + i * 977) % ciclo, n = Math.floor((agora + i * 977) / ciclo); if (v > 190) continue; const s = Math.sin(n * 91.7 + i * 37.3) * 0.5 + 0.5, x = j.x + j.w * (i % 2 ? 0.04 + s * 0.24 : 0.72 + s * 0.24), y = j.y + j.h * (0.5 + ((s * 7) % 1) * 0.34), r = 34 * u * (1 - v / 260), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(0.3, 'rgba(230,240,255,.3)'); g.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  }

  pintarLetreiro(c, p, j, t) {
    const l = p.letreiro, v = limita((t - (l.em || 250)) / 600, 0, 1); if (!v) return; const u = Math.min(j.h / 300, j.w / 420), y = j.y + j.h * (l.y ?? 0.5); c.save(); c.globalAlpha = v; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tam = (l.tam || 46) * u; let f = tam; c.font = `900 ${f}px Nunito, system-ui`; while (c.measureText(l.t).width > j.w * 0.9 && f > 10) { f *= 0.94; c.font = `900 ${f}px Nunito, system-ui`; }
    if (l.faixa !== false) { const g = c.createLinearGradient(0, y - f * 1.6, 0, y + f * 1.9); g.addColorStop(0, 'rgba(5,6,12,0)'); g.addColorStop(0.5, 'rgba(5,6,12,.66)'); g.addColorStop(1, 'rgba(5,6,12,0)'); c.fillStyle = g; c.fillRect(j.x, y - f * 1.6, j.w, f * 3.5); }
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText(l.t, j.x + j.w / 2 + 2.5 * u, y + 3 * u); c.fillStyle = l.cor || '#fff6df'; c.fillText(l.t, j.x + j.w / 2, y);
    if (l.acima) { c.font = `500 ${12 * u}px "DM Mono", monospace`; c.fillStyle = '#f6b84b'; c.fillText(l.acima, j.x + j.w / 2, y - f * 0.86); }
    if (l.abaixo) { c.font = `700 ${14 * u}px Nunito, system-ui`; c.fillStyle = '#e8e2d2'; this.quebrar(c, l.abaixo, j.w * 0.86).forEach((s, i) => c.fillText(s, j.x + j.w / 2, y + f * 0.86 + i * 18 * u)); }
    c.restore();
  }

  filtrar(c, j, filtro, agora) {
    if (filtro === 'vhs') {
      c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(176,120,70,.34)'; c.fillRect(j.x, j.y, j.w, j.h); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,176,96,.3)'; c.fillRect(j.x, j.y, j.w, j.h); c.restore();
      c.save(); c.globalAlpha = 0.16; c.globalCompositeOperation = 'lighten'; c.drawImage(this.canvas, j.x, j.y, j.w, j.h, j.x + 3 * this.k, j.y, j.w, j.h); c.restore();
      const passo = 3 * this.k; c.fillStyle = 'rgba(0,0,0,.13)'; for (let y = j.y; y < j.y + j.h; y += passo) c.fillRect(j.x, y, j.w, this.k);
      if (!this.menosMovimento) { this.chiado(c, j, 0.07); const y = j.y + ((agora / 26) % (j.h * 1.4)) - j.h * 0.2; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(j.x, y, j.w, 16 * this.k); }
    } else if (filtro === 'noite') { c.fillStyle = 'rgba(14,20,52,.52)'; c.fillRect(j.x, j.y, j.w, j.h); }
    const g = c.createRadialGradient(j.x + j.w / 2, j.y + j.h / 2, j.h * 0.42, j.x + j.w / 2, j.y + j.h / 2, j.w * 0.68); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(j.x, j.y, j.w, j.h);
  }
  chiado(c, j, alfa) {
    if (!this.grao) { const q = this.grao = document.createElement('canvas'); q.width = q.height = 160; const x = q.getContext('2d'), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
    const s = 160 * this.k * 1.5, ox = -Math.random() * s, oy = -Math.random() * s; c.save(); c.globalAlpha = alfa; c.imageSmoothingEnabled = false; for (let y = j.y + oy; y < j.y + j.h; y += s) for (let x = j.x + ox; x < j.x + j.w; x += s) c.drawImage(this.grao, x, y, s, s); c.restore();
  }
  moldura(c, j, filtro, p, agora) {
    const u = j.h / 300, rec = p.rec ?? this.roteiro.rec; if (filtro !== 'vhs' && !rec) return; c.save(); c.font = `500 ${12 * u}px "DM Mono", monospace`; c.fillStyle = '#f4f1e6'; c.shadowColor = '#000'; c.shadowBlur = 3 * u;
    if (rec) { if (Math.floor(agora / 550) % 2) { c.fillStyle = '#ff5148'; c.fillText('● REC', j.x + 14 * u, j.y + 24 * u); } c.strokeStyle = 'rgba(244,241,230,.7)'; c.lineWidth = 1.5 * u; const m = 9 * u, q = 18 * u; for (const [x, y, a, b] of [[j.x + m, j.y + m, 1, 1], [j.x + j.w - m, j.y + m, -1, 1], [j.x + m, j.y + j.h - m, 1, -1], [j.x + j.w - m, j.y + j.h - m, -1, -1]]) { c.beginPath(); c.moveTo(x + q * a, y); c.lineTo(x, y); c.lineTo(x, y + q * b); c.stroke(); } } else c.fillText('▶ PLAY', j.x + 14 * u, j.y + 24 * u);
    const hora = p.hora || this.roteiro.hora; if (hora) { const [h, m] = hora.split(':').map(Number), s = Math.floor((agora - this.planoDesde) / 1000) % 60; c.textAlign = 'right'; c.fillStyle = '#f4f1e6'; c.fillText(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, j.x + j.w - 14 * u, j.y + 24 * u); if (this.roteiro.etiqueta) c.fillText(this.roteiro.etiqueta, j.x + j.w - 14 * u, j.y + 40 * u); }
    c.restore();
  }
}
export const cinemaLeve = LEVE;
