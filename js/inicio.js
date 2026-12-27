// Entrar e sair do jogo: tela de título viva, carregamento com resumo, claquete e pausa.
import { carregarFundo, VERSAO, LEVE } from './imagens.js?v=49';
import { ehToque, MEMBROS } from './telas.js?v=49';

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semCena = t => String(t || '').replace(/^Cena \S+ — /, '');
const FILA = ['danilo', 'lusga', 'muriludo', 'pradola', 'zelington'];
// Lugares que passam no fundo do título. Só aparecem os dos capítulos que o jogador já abriu.
const VISTAS = [[1, 'braulios_antes', [0.3, 0.42, 1.35], [0.52, 0.4, 1.25]], [2, 'avenida_oz', [0.35, 0.4, 1.3], [0.6, 0.45, 1.3]], [3, 'augusta', [0.6, 0.42, 1.3], [0.35, 0.42, 1.3]], [4, 'avenida_arena', [0.3, 0.4, 1.3], [0.66, 0.4, 1.3]], [5, 'casarao_fachada', [0.5, 0.62, 1.5], [0.5, 0.38, 1.25]], [6, 'centro', [0.3, 0.42, 1.3], [0.72, 0.42, 1.3]], [6, 'laje', [0.28, 0.34, 1.35], [0.6, 0.38, 1.3]]];
const DICAS = ['A cor da bolinha em cima das pessoas diz o que elas querem. A amarela é missão.', 'Dormir na cama da casa do Gordão recupera o grupo inteiro, de graça.', 'Cada adversário tem um ponto fraco. Olhe o balão em cima dele antes de atacar.', 'Perdeu para um chefe? Ele também volta mais cansado.', 'Contos parados não brigam. Passe nas lojas e equipe o grupo.', 'Deu crítico? O Cinegrafista ganha zoom. Zoom cheio vira golpe especial.', 'O Cara Pelado aparece em todos os lugares. Ninguém pergunta.', 'Lixeira também é loja, só que sem vendedor.'];
const SAIDAS = ['“Corta! Essa valeu.” — Cinegrafista', '“Poh, mermão, já? Cinco minutinhos.” — Gordão', '“Ninguém mexe em nada. Continuidade!” — Cinegrafista', '“Guardei o seu lugar no sofá.” — Esposa', '“Vamos marcar de novo, hein?” — todo mundo'];
const tempo = quando => {
  if (!quando) return ''; const d = new Date(quando), hoje = new Date(), dias = Math.round((new Date(hoje.toDateString()) - new Date(d.toDateString())) / 864e5), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return dias <= 0 ? `hoje, ${h}` : dias === 1 ? `ontem, ${h}` : dias < 7 ? `há ${dias} dias` : d.toLocaleDateString('pt-BR');
};
export const podeTelaCheia = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && !window.matchMedia?.('(display-mode: standalone)').matches;
export async function telaCheia() {
  const d = document, el = d.documentElement;
  try { if (d.fullscreenElement || d.webkitFullscreenElement) await (d.exitFullscreen || d.webkitExitFullscreen).call(d); else await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); } catch { /* o navegador não deixou */ }
}

// Setas e Enter andam pelos botões visíveis de uma tela. Devolve a função que desliga.
function navegar(el, voltar) {
  const fn = e => {
    if (document.body.classList.contains('em-cinema')) return;
    const bs = [...el.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent), i = bs.indexOf(document.activeElement), k = e.key;
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(k)) { e.preventDefault(); bs[(i + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]?.focus(); bs[0] && el.classList.add('teclado'); } else if (k === 'Escape' && voltar) { e.preventDefault(); e.stopImmediatePropagation(); voltar(); } else if (k.toLowerCase() === 'e' && i >= 0) { e.preventDefault(); bs[i].click(); }
  };
  window.addEventListener('keydown', fn, true); return () => window.removeEventListener('keydown', fn, true);
}

// ------------------------------------------------------------------ título
export class TelaInicial {
  constructor(app, sprites, audio) { Object.assign(this, { app, sprites, audio, artes: {}, aberta: false }); }

  // `info`: { save, capitulos, continuar: {rotulo, titulo, acao, ultimo}, cenas, verCena(id), opcoes: {...}, chamada }
  abrir(info, { capa = false, folha = null } = {}) {
    this.fechar(); this.info = info; this.aberta = true; const el = this.el = document.createElement('section'); el.className = 'inicio'; el.dataset.modo = capa ? 'capa' : 'menu';
    const c = info.continuar, u = c.ultimo, toque = ehToque();
    el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="ini-marca"><small>Um filme de Octaviano</small><h1>Braulios</h1><p>Um último rolê. Um diagnóstico questionável.</p></div>
      <button type="button" class="ini-toque"><b>${toque ? 'Toque para começar' : 'Aperte qualquer tecla'}</b><small>🔊 melhor com som</small></button>
      <nav class="ini-menu" aria-label="Menu principal">
        <button type="button" class="primary ini-continuar" data-continuar><span class="ini-capa" style="background-image:url('./assets/capas/cap${c.numero}.webp?v=${VERSAO}')"></span><span class="ini-texto"><small>${esc(c.rotulo)}</small><b>${esc(c.titulo)}</b>${u ? `<em>📍 ${esc(semCena(u.lugar))}</em><em>Nv ${u.nivel} • ${u.contos} contos${u.quando ? ` • ${esc(tempo(u.quando))}` : ''}</em>` : `<em>${esc(c.nota || '')}</em>`}</span></button>
        ${c.outro ? `<button type="button" class="ini-outro" data-outro>${esc(c.outro.rotulo)}</button>` : ''}
        <div class="ini-linha"><button type="button" data-folha="capitulos">🎬 Capítulos</button><button type="button" data-folha="cenas">📼 Cenas${info.cenas.some(x => x.vista) ? ` <i>${info.cenas.filter(x => x.vista).length}/${info.cenas.length}</i>` : ''}</button><button type="button" data-folha="opcoes">⚙️ Opções</button></div>
        <p class="ini-chamada">${esc(info.chamada || '')}</p></nav>
      <div class="ini-folha" hidden></div>`;
    this.app.appendChild(el); document.body.classList.add('no-inicio');
    el.querySelector('[data-continuar]').onclick = () => { this.audio?.clic?.(); c.acao(); }; const o = el.querySelector('[data-outro]'); if (o) o.onclick = () => { this.audio?.clic?.(); c.outro.acao(); };
    el.querySelectorAll('[data-folha]').forEach(b => { b.onclick = () => { this.audio?.clic?.(); this.folha(b.dataset.folha); }; });
    this.solta = navegar(el, () => { if (this.el.dataset.modo === 'folha') this.folha(null); });
    this.canvas = el.querySelector('canvas'); this.ctx = this.canvas.getContext('2d'); this.medir = () => { const k = this.k = Math.min(2, devicePixelRatio || 1); this.canvas.width = Math.round(innerWidth * k); this.canvas.height = Math.round(innerHeight * k); }; this.medir(); window.addEventListener('resize', this.medir);
    if (capa) this.esperarCapa(); else { this.audio?.setCena('titulo'); el.querySelector('[data-continuar]').focus({ preventScroll: true }); }
    if (folha) this.folha(folha);
    this.vivo(); return this;
  }
  esperarCapa() {
    const entrar = e => {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'F5', 'F11', 'F12'].includes(e.key)) return; if (e.type === 'keydown') e.preventDefault();
      window.removeEventListener('keydown', entrar, true); this.el.removeEventListener('click', entrar); this.audio?.iniciar(); this.audio?.setCena('titulo'); this.audio?.claquete?.();
      this.el.dataset.modo = 'menu'; setTimeout(() => this.el?.querySelector('[data-continuar]')?.focus({ preventScroll: true }), 60);
    };
    window.addEventListener('keydown', entrar, true); this.el.addEventListener('click', entrar); this.soltaCapa = () => window.removeEventListener('keydown', entrar, true);
  }
  fechar() {
    if (!this.aberta) return; this.aberta = false; this.solta?.(); this.soltaCapa?.(); window.removeEventListener('resize', this.medir); cancelAnimationFrame(this.raf); this.el.remove(); this.canvas.width = this.canvas.height = 0;
    for (const k of Object.keys(this.artes)) { const a = this.artes[k]; if (a?.getContext) a.width = a.height = 0; delete this.artes[k]; } document.body.classList.remove('no-inicio');
  }

  folha(qual) {
    const el = this.el, f = el.querySelector('.ini-folha'), i = this.info; el.dataset.modo = qual ? 'folha' : 'menu'; f.hidden = !qual; if (!qual) { el.querySelector('[data-continuar]').focus({ preventScroll: true }); return; }
    const topo = t => `<header><button type="button" data-volta aria-label="Voltar">←</button><h2>${t}</h2></header>`;
    if (qual === 'capitulos') {
      f.innerHTML = `${topo('Capítulos')}<div class="ini-caps">${i.capitulos.map(c => `<article class="${c.liberado ? '' : 'trancado'}"><div class="ini-foto" style="background-image:url('./assets/capas/cap${c.numero}.webp?v=${VERSAO}')"><span>${c.numero}</span>${c.concluido ? '<i>✓ Concluído</i>' : c.continuar ? '<i class="anda">Em andamento</i>' : c.liberado ? '<i class="anda">Disponível</i>' : '<i>🔒</i>'}</div><b>${esc(c.titulo)}</b><p>${c.liberado ? esc(c.sinopse) : `Termine o capítulo ${c.numero - 1} para abrir.`}</p><div>${c.continuar ? `<button type="button" class="primary" data-vai="${c.numero}">Continuar</button>` : ''}${c.liberado ? `<button type="button" ${c.continuar ? '' : 'class="primary"'} data-zera="${c.numero}">${c.continuar ? 'Recomeçar' : c.concluido ? 'Jogar de novo' : 'Jogar'}</button>` : ''}</div></article>`).join('')}</div>`;
      for (const c of i.capitulos) {
        const a = f.querySelector(`[data-vai="${c.numero}"]`), b = f.querySelector(`[data-zera="${c.numero}"]`); if (a) a.onclick = c.continuar;
        if (b) b.onclick = () => { if (c.continuar && !b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Apagar este capítulo?'; setTimeout(() => { delete b.dataset.certeza; b.textContent = 'Recomeçar'; }, 3500); return; } c.jogar(); };
      }
    } else if (qual === 'cenas') {
      f.innerHTML = `${topo('Cenas')}<p class="ini-nota">O que a câmera guardou. As cenas entram aqui depois que você vê no jogo.</p><div class="ini-cenas">${i.cenas.map(c => `<button type="button" data-cena="${c.id}" ${c.vista ? '' : 'disabled'}><span>${c.vista ? c.icone || '📼' : '🔒'}</span><b>${c.vista ? esc(c.titulo) : '???'}</b><small>Capítulo ${c.capitulo}</small></button>`).join('')}</div>`;
      f.querySelectorAll('[data-cena]').forEach(b => { b.onclick = () => i.verCena(b.dataset.cena); });
    } else {
      const o = i.opcoes; const linha = (d, ic, n, t) => `<button type="button" data-op="${d}"><span>${ic}</span><span><b>${n}</b><small>${t}</small></span></button>`;
      f.innerHTML = `${topo('Opções')}<div class="ini-opcoes">${linha('som', o.mudo() ? '🔇' : '🔊', `Som: ${o.mudo() ? 'desligado' : 'ligado'}`, 'Música e efeitos')}${podeTelaCheia() ? linha('cheia', '⛶', document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia', ehToque() ? 'Melhor com o celular deitado' : 'F11 também funciona') : ''}${linha('dif', '⚔️', `Dificuldade das lutas: ${o.dificuldade().nome}`, o.dificuldade().desc)}${linha('eventos', '🎲', `Eventos na rua: ${o.eventos()}`, 'Com que frequência alguém aborda vocês')}${i.alcance >= 3 ? linha('augusta', '🌃', `Rua Augusta: ${o.augustaGrande() ? 'grande' : 'clássica'}`, 'A grande tem mais rua, moradores e uma missão. A clássica é a de antes') : ''}${i.alcance >= 4 ? linha('arena', '🏟️', `Avenida da Arena: ${o.arenaGrande() ? 'grande' : 'clássica'}`, 'A grande tem mais rua, moradores e uma missão depois do capítulo 4') : ''}${i.alcance >= 8 ? linha('torre', '🗼', `Torre do Filipo: ${o.torreRapida() ? 'subida rápida' : 'explorar os andares'}`, 'Explorar abre andares grandes. A rápida é só de portas. Vale na próxima subida') : ''}${linha('levar', '📤', 'Levar o progresso para outro aparelho', 'Baixa um arquivo. Mande para você mesmo e abra no outro aparelho')}${linha('trazer', '📥', 'Carregar progresso de outro aparelho', 'Escolha o arquivo que você baixou no outro aparelho')}${linha('apagar', '🗑️', 'Apagar todo o progresso', 'Volta para o primeiro dia. Não tem como desfazer')}</div>
        <div class="ini-ajuda"><b>Como jogar</b><p>${ehToque() ? 'Arraste o direcional para andar. O botão dourado interage. O botão ☰ abre o grupo, a mochila e as missões. O botão com duas barras pausa e sai.' : 'WASD ou setas: andar • E ou Espaço: interagir • I: grupo e mochila • Esc: pausar ou pular • M: som'}</p><p>O jogo salva sozinho neste aparelho. Ao sair, você volta exatamente de onde parou.</p></div>`;
      const b = d => f.querySelector(`[data-op="${d}"]`); b('som').onclick = () => { o.alternarSom(); this.folha('opcoes'); }; if (b('cheia')) b('cheia').onclick = async () => { await telaCheia(); setTimeout(() => this.aberta && this.folha('opcoes'), 120); }; if (b('augusta')) b('augusta').onclick = () => { o.trocarAugusta(); this.folha('opcoes'); }; if (b('arena')) b('arena').onclick = () => { o.trocarArena(); this.folha('opcoes'); }; if (b('torre')) b('torre').onclick = () => { o.trocarTorre(); this.folha('opcoes'); }; b('eventos').onclick = () => { o.trocarEventos(); this.folha('opcoes'); }; b('dif').onclick = () => { o.trocarDificuldade(); this.folha('opcoes'); };
      const aviso = (d, txt) => { const x = b(d)?.querySelector('small'); if (x) x.textContent = txt; };
      b('levar').onclick = async () => { if (!i.temProgresso) { aviso('levar', 'Ainda não há progresso para levar.'); return; } try { await o.levar(); aviso('levar', 'Pronto! Procure o arquivo em Downloads e mande para você mesmo (WhatsApp, e-mail, Drive).'); } catch (e) { aviso('levar', `Não deu: ${e.message}`); } };
      b('trazer').onclick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,text/plain'; inp.onchange = async () => { const arq = inp.files?.[0]; if (!arq) return; try { if (await o.trazer(await arq.text())) aviso('trazer', 'Progresso carregado!'); } catch (e) { aviso('trazer', e.message); } }; inp.click(); };
      let n = 0; b('apagar').onclick = () => { const x = b('apagar').querySelector('b'); if (!i.temProgresso) { x.textContent = 'Não há nada para apagar'; return; } n++; if (n === 1) { x.textContent = 'Tem certeza? Toque de novo'; setTimeout(() => { n = 0; if (this.aberta && f.contains(x)) x.textContent = 'Apagar todo o progresso'; }, 4000); } else o.apagar(); };
    }
    f.scrollTop = 0; f.querySelector('[data-volta]').onclick = () => this.folha(null); f.querySelector('[data-volta]').focus({ preventScroll: true });
  }

  // ---- a turma na calçada: quem já foi encontrado aparece, quem falta é um ponto de interrogação
  async vivo() {
    const el = this.el, i = this.info, chegou = Math.max(1, i.alcance || 1), equipe = i.equipe, lista = VISTAS.filter(v => v[0] <= chegou), n = chegou > 1 ? Math.floor(Date.now() / 6e4) % lista.length : 0; this.ordem = lista.slice(n).concat(lista.slice(0, n)); this.brasas = Array.from({ length: LEVE ? 14 : 30 }, () => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05, f: Math.random() * 7, r: 0.6 + Math.random() * 1.5 }));
    const inicio = performance.now(); this.desde = inicio; this.qual = 0;
    const quadro = agora => { if (!this.aberta || this.el !== el) return; if (!document.body.classList.contains('em-cinema')) this.pintar(agora); this.raf = requestAnimationFrame(quadro); }; this.raf = requestAnimationFrame(quadro);
    const pega = async v => { if (v && !this.artes[v[1]]) { const a = await carregarFundo(`./assets/${v[1]}.png`).catch(() => null); if (this.aberta && this.el === el) this.artes[v[1]] = a; else if (a?.getContext) a.width = a.height = 0; } };
    await pega(this.ordem[0]); await this.sprites.carregar().catch(() => {}); if (chegou > 1) await this.sprites.carregarOctaviano().catch(() => {});
    if (!this.aberta || this.el !== el) return; this.prontos = new Set(chegou > 1 ? ['rodrigo', 'cinegrafista', 'octaviano'] : ['rodrigo']);
    for (const id of FILA.filter(x => equipe.includes(x))) { await this.sprites.carregarFolhas(this.sprites.folhasDe([id])).catch(() => {}); if (!this.aberta || this.el !== el) return; this.prontos.add(id); }
    this.pega = pega; pega(this.ordem[1 % this.ordem.length]);
  }
  pintar(agora) {
    const c = this.ctx, W = this.canvas.width, H = this.canvas.height, emPe = H > W * 1.05, DUR = 11000, t = agora - this.desde, v = this.ordem?.[this.qual]; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a0e18'; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
    const fundo = (vi, f, alfa) => { const a = vi && this.artes[vi[1]]; if (!a) return; const m = (k) => vi[2][k] + (vi[3][k] - vi[2][k]) * f, e = Math.max(W / a.width, H / a.height) * m(2), w = W / e, h = H / e, x = Math.max(0, Math.min(a.width - w, m(0) * a.width - w / 2)), y = Math.max(0, Math.min(a.height - h, m(1) * a.height - h / 2)); c.globalAlpha = alfa; c.drawImage(a, x, y, w, h, 0, 0, W, H); c.globalAlpha = 1; };
    const prox = (this.qual + 1) % (this.ordem?.length || 1), vp = this.ordem?.[prox], temProx = vp && prox !== this.qual && this.artes[vp[1]];
    fundo(v, Math.min(1, t / (DUR + 1600)), Math.min(1, t / 700 + (this.trocou ? 1 : 0)));
    if (t > DUR && temProx) { const a = (t - DUR) / 1600; fundo(vp, a * 1600 / (DUR + 1600), Math.min(1, a)); if (a >= 1) { this.trocou = true; this.qual = prox; this.desde = agora - 1600; if (LEVE && this.ordem.length > 2) { const velho = this.artes[v[1]]; delete this.artes[v[1]]; if (velho?.getContext) velho.width = velho.height = 0; } this.pega?.(this.ordem[(prox + 1) % this.ordem.length]); } }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,10,20,.62)'); g.addColorStop(0.34, 'rgba(8,10,20,.22)'); g.addColorStop(0.7, 'rgba(8,10,20,.5)'); g.addColorStop(1, 'rgba(6,8,16,.94)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!emPe) { const l = c.createLinearGradient(0, 0, W * 0.62, 0); l.addColorStop(0, 'rgba(6,8,16,.82)'); l.addColorStop(1, 'rgba(6,8,16,0)'); c.fillStyle = l; c.fillRect(0, 0, W, H); }
    for (const b of this.brasas || []) { const y = ((b.y - agora / 1000 * b.v) % 1 + 1) % 1, x = b.x + Math.sin(agora / 1400 + b.f) * 0.012; c.fillStyle = `rgba(255,${150 + b.r * 30 | 0},80,${0.5 * Math.min(1, y * 3) * (0.6 + 0.4 * Math.sin(agora / 180 + b.f))})`; c.beginPath(); c.arc(x * W, y * H, b.r * this.k * 1.3, 0, 7); c.fill(); }
    if (!this.prontos || this.el.dataset.modo === 'folha') return;
    const i = this.info, chegou = i.alcance > 1, gente = chegou ? ['cinegrafista', 'octaviano', 'rodrigo', ...FILA] : ['rodrigo'], capa = this.el.dataset.modo === 'capa', menu = !emPe && !capa ? this.el.querySelector('.ini-menu').getBoundingClientRect().right * this.k + W * 0.045 : 0, x0 = emPe ? W * 0.09 : capa ? W * 0.2 : Math.max(W * 0.5, menu), x1 = emPe ? W * 0.91 : capa ? W * 0.8 : W * 0.95, passo = (x1 - x0) / Math.max(1, gente.length - 1), alt = emPe ? Math.min(H * 0.125, passo * 1.55) : Math.min(H * 0.27, passo * 1.72), base = emPe ? H * 0.505 : H * 0.9;
    gente.forEach((id, n) => {
      const tem = !FILA.includes(id) || i.equipe.includes(id), x = gente.length === 1 ? (x0 + x1) / 2 : x0 + n * passo, fundoFila = n % 2, y = base - fundoFila * alt * 0.13, a = alt * (id === 'pradola' ? 1.06 : 1) * (fundoFila ? 0.97 : 1) * (gente.length === 1 ? 1.25 : 1);
      c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x, y, a * 0.27, a * 0.07, 0, 0, 7); c.fill();
      if (!tem || !this.prontos.has(id)) { if (tem) return; c.strokeStyle = 'rgba(246,184,75,.4)'; c.lineWidth = 1.5 * this.k; c.setLineDash([5 * this.k, 5 * this.k]); c.beginPath(); c.ellipse(x, y, a * 0.27, a * 0.07, 0, 0, 7); c.stroke(); c.setLineDash([]); c.font = `900 ${a * 0.34}px Nunito, system-ui`; c.textAlign = 'center'; c.fillStyle = `rgba(246,184,75,${0.34 + 0.16 * Math.sin(agora / 700 + n)})`; c.fillText('?', x, y - a * 0.3); c.textAlign = 'left'; return; }
      this.sprites.desenhar(c, { id, spriteId: id }, x, y + Math.sin(agora / 640 + n * 1.3) * 1.1 * this.k, 'parado', 'baixo', 0, a);
    });
  }
}

// ------------------------------------------------------------------ carregamento, claquete e pausa
// Tela de carregar com a capa do capítulo. Em quem está voltando, mostra o resumo e espera um toque.
export function mostrarCarregamento(ui, { numero, titulo, resumo, objetivo, lugar }) {
  ui.root.innerHTML = `<section class="panel carregando"><div class="carr-foto" style="background-image:url('./assets/capas/cap${numero}.webp?v=${VERSAO}')"></div><div class="carr-corpo"><div class="eyebrow">Capítulo ${numero}</div><h1>${esc(titulo)}</h1>${resumo ? `<div class="carr-resumo"><b>Anteriormente em Braulios</b><p>${esc(resumo)}</p>${objetivo ? `<p class="carr-agora"><b>Agora${lugar ? ` • ${esc(semCena(lugar))}` : ''}</b> ${esc(objetivo)}</p>` : ''}</div>` : `<p class="carr-dica">💡 ${esc(DICAS[Math.floor(Math.random() * DICAS.length)])}</p>`}<i class="carga"><em></em></i><button type="button" class="primary" data-entrar hidden>Continuar ▶</button></div></section>`;
}
export function esperarEntrada(ui) {
  const b = ui.root.querySelector('[data-entrar]'), barra = ui.root.querySelector('.carga'); if (!b) return Promise.resolve(); barra.hidden = true; b.hidden = false; b.focus({ preventScroll: true });
  return new Promise(ok => { const fim = () => { window.removeEventListener('keydown', tecla, true); ok(); }, tecla = e => { if (['e', 'E', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); fim(); } }; b.onclick = fim; window.addEventListener('keydown', tecla, true); });
}
// Claquete: fecha ao entrar ("AÇÃO!") e ao sair ("CORTA!"). `durante` roda com a tela coberta.
export async function claquete(app, { acima, texto, abaixo = '', tomada, audio, durante }) {
  const el = document.createElement('div'); el.className = 'claquete'; el.innerHTML = `<div class="claq"><div class="claq-braco"></div><div class="claq-corpo"><small>${esc(acima)}</small><b>${esc(texto)}</b><dl><div><dt>Filme</dt><dd>Braulios</dd></div><div><dt>Tomada</dt><dd>${esc(tomada)}</dd></div><div><dt>Direção</dt><dd>Octaviano</dd></div></dl></div></div><p>${esc(abaixo)}</p>`;
  app.appendChild(el); const espera = ms => new Promise(r => setTimeout(r, ms)), calmo = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  await espera(30); el.classList.add('entra'); await espera(calmo ? 120 : 330); el.classList.add('bate'); audio?.claquete?.(); await Promise.all([espera(abaixo ? 1050 : 560), Promise.resolve(durante?.())]); el.classList.add('some'); await espera(calmo ? 60 : 340); el.remove();
}
export const fraseDeSaida = () => SAIDAS[Math.floor(Math.random() * SAIDAS.length)];

// Pausa por cima de tudo, inclusive de luta e conversa. `acoes`: { continuar, grupo, sair, mudo, alternarSom }
export function abrirPausa(app, jogo, acoes) {
  if (app.querySelector('.pausa')) return; const aviso = jogo.avisoDeSaida(), livre = jogo.livre, el = document.createElement('section'); el.className = 'pausa'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pausa');
  const g = jogo.rpg.d, desenha = () => { el.innerHTML = `<div class="pausa-caixa"><div class="eyebrow">Pausa • ${esc(semCena(jogo.cena?.titulo))}</div><h2>Corta! Intervalo.</h2>${jogo.objetivoAtual ? `<p class="pausa-obj">${esc(jogo.objetivoAtual)}</p>` : ''}${jogo.temCidade ? `<p class="pausa-info">${g.ativos.map(id => esc(MEMBROS[id]?.nome.split(' ')[0] || id)).join(', ')} • <span>Nv ${g.nivel} • 🪙 ${g.contos}</span></p>` : ''}
    <button type="button" class="primary" data-p="continuar">Continuar</button>${livre && jogo.temCidade ? '<button type="button" data-p="grupo">☰ Grupo, mochila e missões</button>' : ''}<div class="pausa-linha"><button type="button" data-p="som">${acoes.mudo() ? '🔇 Som desligado' : '🔊 Som ligado'}</button>${podeTelaCheia() ? `<button type="button" data-p="cheia">⛶ ${document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'}</button>` : ''}</div><button type="button" class="pausa-sair" data-p="sair">Salvar e sair</button><small>${esc(aviso || 'Você volta exatamente daqui.')}</small></div>`;
    el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => faz(b.dataset.p); }); };
  const solta = navegar(el, () => faz('continuar')), tranca = e => { if (!['m', 'M'].includes(e.key)) e.stopPropagation(); }; window.addEventListener('keydown', tranca, true);
  const fecha = () => { solta(); window.removeEventListener('keydown', tranca, true); el.remove(); jogo.pausado = false; jogo.teclas.clear(); jogo.ultimoTempo = 0; };
  const faz = async a => { if (a === 'som') { acoes.alternarSom(); desenha(); el.querySelector('[data-p="som"]').focus(); return; } if (a === 'cheia') { await telaCheia(); setTimeout(() => el.isConnected && desenha(), 120); return; } jogo.audio?.clic?.(); fecha(); acoes[a]?.(); };
  jogo.pausado = true; jogo.teclas.clear(); jogo.analogico = null; desenha(); app.appendChild(el); el.querySelector('[data-p="continuar"]').focus({ preventScroll: true });
}
