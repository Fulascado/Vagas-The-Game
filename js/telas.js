// Telas do RPG: batalha, menu do grupo, loja, casa (hub), resultado de luta e escolhas.
import { vitrine } from './papeis_roupas.js?v=54';
import { etiquetas } from './clima.js?v=54';
import { HABILIDADES, RAMOS, PARA_PAPEL } from './habilidades.js?v=54';
import { CAMINHOS } from './builds.js?v=54';
import { PAGINAS } from './papeis.js?v=54';
import { MEMBROS, GOLPES, ITENS, ESPACOS, MISSOES, TIPOS, LOJAS, INIMIGOS, MAX_GRUPO, ARTES_OPCIONAIS, FORCAS, DIFICULDADE, ESTADOS } from './dados.js?v=54';
import { SKINS } from './skins.js?v=54';
import { GUIA, NA_LUTA, avisoForca } from './guia.js?v=54';
import { FREQUENCIAS } from './eventos.js?v=54';
import { FAMILIAS, RARIDADES, LACRES } from './gerador.js?v=54';
import { desenharFaca, desenharMarreta } from './golpes_tela.js?v=54';
import { JOGOS, desenharJogo, desenharCadarco } from './jogos.js?v=54';
import { contada } from './mentira.js?v=54';
import { iconeTorre } from './itens_torre.js?v=54';

export const ehToque = () => matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && innerWidth < 1100);
export function esc(t) { return String(t).replace(/[&<>"']/g, l => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[l])); }
const tecla = t => ehToque() ? '' : `<kbd>${t}</kbd>`;
const SETA = { cima: '▲', baixo: '▼', esquerda: '◀', direita: '▶' };
const pct = v => `${Math.round(v * 100)}%`;
const NOME_ESTADO = k => ESTADOS[k]?.nome.toLowerCase() || k;
const NOMES_EF = {
  contra: v => Object.entries(v).map(([f, x]) => `+${pct(x)} contra ${FAMILIAS[f]?.[1] || f}`).join(' • '), antiSuga: () => 'Vampiro não suga', resisteSom: v => `Barulho -${pct(v)} e sem tontura`,
  imune: v => `Imune a ${v.map(NOME_ESTADO).join(', ')}`, roubaVida: v => `Recupera ${pct(v)} do que bate`, queima: v => `${pct(v)} de chance de queimar`, zoomCrit: v => `Crítico dá +${v} de Zoom`,
  reduzArea: v => `Golpe em todos -${pct(v)}`, coragemInicial: v => `Começa com coragem (${v} rodadas)`, sorte: v => `${pct(v)} de desviar sozinho`, encantaCrit: v => `Crítico pode encantar (${pct(v)})`,
  espinhos: v => `Devolve ${pct(v)} do dano`, interrompe: v => `Corta especial +${pct(v)}`, quebraEscudo: () => 'Rasga escudo em dobro',
  // Torre
  doTipo: v => Object.entries(v).map(([t, x]) => `Golpe de ${TIPOS[t].nome} +${pct(x)}`).join(' • '), erva: v => `${pct(v)} de chance de plantar erva-daninha`, execucao: v => `+${pct(v)} em quem está no fim`, primeiro: v => `+${pct(v)} na primeira rodada`,
  raiva: v => `+${pct(v)} de dano com pouca vida`, regen: v => `Recupera ${pct(v)} por rodada`, atkPct: v => `Ataque +${pct(v)}`, hpPct: v => `Paciência +${pct(v)}`,
  eco: v => `ECO: ${pct(v)} de repetir o golpe`, fenix: () => 'FÊNIX: levanta sozinho 1 vez por luta', corrente: v => `DOMINÓ: crítico acerta o vizinho (${pct(v)})`, brota: () => 'CASCA: começa a luta com escudo', folego: v => `FÔLEGO: crítico tem ${pct(v)} de dar outra ação`,
  atk: v => `Ataque +${v}`, hp: v => `Paciência +${v}`, def: v => `Defesa +${pct(v)}`, crit: v => `Crítico +${pct(v)}`, janela: v => `Reflexo +${pct(v)}`, moedas: v => `Contos +${pct(v)}`, xp: v => `XP +${pct(v)}`, zoom: v => `Zoom +${pct(v)}`, cura: v => `Cura +${pct(v)}` };
export const efeitosTexto = it => [...Object.entries(it.ef || {}).map(([k, v]) => NOMES_EF[k]?.(v)), it.libera && `Golpe: ${GOLPES[it.libera].nome}`, it.quem && `Só ${it.quem.map(q => MEMBROS[q].nome).join(', ')}`].filter(Boolean).join(' • ');

const corItem = id => ITENS[id]?.raro ? `style="color:${RARIDADES[ITENS[id].raro].cor}"` : '';

// ================= batalha =================
export class TelaBatalha {
  constructor(root, s, controles, jogo) {
    this.root = root; this.c = controles; this.jogo = jogo; this.modo = 'golpes'; this.chave = '';
    root.innerHTML = `<section class="luta ${s.boss ? 'luta-boss' : ''}">
      <div class="luta-palco"><canvas data-palco></canvas><div class="luta-topo"><b>${esc(s.titulo)}</b><span data-rodada></span>${s.cfg.treino ? '' : avisoForca([...s.inimigos].map(e => e.def).sort((a, b) => (b.forca || 1) - (a.forca || 1) || (a.ajudante ? 1 : 0) - (b.ajudante ? 1 : 0))[0], jogo)}${s.cfg.eventos ? etiquetas(s.cfg.eventos.filter(e => e !== 'jardim')) : ''}${s.cfg.mesa || ''}</div><div class="luta-rec">REC ●</div><div class="luta-ordem" data-ordem aria-label="Ordem da rodada"></div></div>
      <div class="luta-lado">
        <div class="luta-zoom"><b>🎬 ZOOM</b><i><em data-zoom></em></i><small data-zoomtxt></small>${s.aliados.some(a => a.apoio) ? '<button type="button" class="luta-cam" data-cam><canvas width="64" height="64"></canvas><span></span></button>' : ''}</div>
        <div class="luta-grupo">${s.aliados.filter(a => !a.apoio).map((a, i) => `<button type="button" class="luta-card" data-vez="${i}"><canvas width="96" height="96"></canvas><span><b>${esc(a.nome)}</b><i><em></em></i><small></small></span></button>`).join('')}</div>
        <p class="luta-log" aria-live="polite"></p>
        <div class="luta-acoes"></div>
      </div></section>`;
    this.el = root.querySelector('.luta'); this.palco = root.querySelector('[data-palco]'); this.acoes = root.querySelector('.luta-acoes'); this.log = root.querySelector('.luta-log');
    this.cards = [...root.querySelectorAll('.luta-card')];
    this.cards.forEach((b, i) => { jogo.sprites.retrato(b.querySelector('canvas'), { id: s.aliados[i].id }, EXPR[s.aliados[i].id] || 'neutro'); b.onclick = () => controles.vez(i); });
    this.cam = root.querySelector('[data-cam]'); const iCam = s.aliados.findIndex(a => a.apoio);
    if (this.cam) { jogo.sprites.retrato(this.cam.querySelector('canvas'), { id: 'cinegrafista' }, 'camera_gravando'); this.cam.onclick = () => { if (s.vez === iCam) this.sairDaCamera(); else { this.antes = s.vez; controles.vez(iCam); } }; }
    const medir = () => { const r = this.palco.parentElement.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); this.palco.width = Math.max(2, Math.round(r.width * k)); this.palco.height = Math.max(2, Math.round(r.height * k)); };
    medir(); this.obs = new ResizeObserver(medir); this.obs.observe(this.palco.parentElement);
    // A tela inteira serve de botão na hora de desviar ou travar o golpe. Responde ao encostar, não ao soltar.
    this.el.addEventListener('pointerdown', e => {
      const f = s.fase; if (s.fim) return;
      if (['aviso', 'finta', 'dodge'].includes(f) || (f === 'comando' && !JOGOS[s.comando.tipo]?.setas && !['setas', 'memoria', 'sintonia', 'pergunta'].includes(s.comando.tipo))) { e.preventDefault(); if (JOGOS[s.comando?.tipo]?.segura) try { this.el.setPointerCapture(e.pointerId); } catch { /* sem captura, segue igual */ } controles.apertar(); return; }
      if (f === 'escolha' && e.target === this.palco) { const r = this.palco.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; const alvo = s.inimigos.filter(i => i.hp > 0).map(i => ({ i, d: Math.hypot(i.x - x, i.y - (i.def.parte || i.def.colosso ? 0 : 0.15) - y) })).sort((a, b) => a.d - b.d)[0]; if (alvo?.d < 0.28) controles.alvo(alvo.i.uid); }
    });
    // Minijogos de segurar: vale o momento em que o dedo sai.
    for (const t of ['pointerup', 'pointercancel']) this.el.addEventListener(t, () => controles.largar());
  }

  atualizar(s, motor) {
    this.s = s; this.motor = motor;
    this.el.dataset.fase = s.fase;
    this.root.querySelector('[data-rodada]').textContent = `rodada ${s.rodada}${s.regra?.limite ? ` de ${s.regra.limite}` : ''}`; this.root.querySelector('.luta-topo b').textContent = s.titulo;
    this.root.querySelector('[data-zoom]').style.width = `${s.zoom}%`; this.root.querySelector('[data-zoomtxt]').textContent = s.zoom >= 100 ? 'PRONTO!' : `${s.zoom}%`;
    this.root.querySelector('.luta-zoom').classList.toggle('cheio', s.zoom >= 100);
    const grupo = s.aliados.filter(a => !a.apoio), cam = s.aliados.find(a => a.apoio);
    if (this.cam) { const livre = !cam.agiu, forte = livre && s.zoom >= 100; this.cam.disabled = s.fase !== 'escolha' || !livre; this.cam.className = `luta-cam${forte ? ' pronta' : ''}${s.aliados[s.vez] === cam && s.fase === 'escolha' ? ' vez' : ''}`; this.cam.querySelector('span').textContent = forte ? 'SOLTAR ZOOM!' : livre ? 'Câmera livre' : 'Filmando'; }
    grupo.forEach((a, i) => {
      const card = this.cards[i], f = a.hp / a.max; card.classList.toggle('vez', s.fase !== 'fim' && ['escolha', 'comando'].includes(s.fase) && s.vez === i); card.classList.toggle('agiu', a.agiu && a.hp > 0); card.classList.toggle('caido', a.hp <= 0);
      const barra = card.querySelector('em'); barra.style.width = `${f * 100}%`; barra.className = f > 0.5 ? '' : f > 0.25 ? 'medio' : 'baixo'; card.querySelector('small').textContent = a.hp > 0 ? `${a.hp}/${a.max}` : 'caiu';
    });
    grupo.forEach((a, i) => {
      const n = ['escolha', 'comando', 'resolvendo', 'moral'].includes(s.fase) && !s.vezDeles ? s.planos.filter(p => p.e.hp > 0 && !p.e.status.atordoado && (p.area ? a.hp > 0 : motor.alvoDoPlano(p) === a)).length : 0, card = this.cards[i];
      if (n) card.dataset.mira = n > 1 ? `👊${n}` : '👊'; else delete card.dataset.mira; card.classList.toggle('extra', a.hp > 0 && a.extra > 0);
    });
    const ordem = s.fase === 'fim' ? [] : motor.ordem(), chaveO = ordem.map(o => o.id).join();
    if (chaveO !== this.chaveO) { this.chaveO = chaveO; const el = this.root.querySelector('[data-ordem]'); el.replaceChildren(...ordem.slice(0, 9).map((o, i) => { const c = document.createElement('canvas'); c.width = c.height = 48; c.className = (o.inimigo ? 'deles' : '') + (i ? '' : ' agora'); const r = motor.rosto(o.id, o.pessoa); if (!Object.values(motor.rostos).includes(r)) this.chaveO = null; c.getContext('2d').drawImage(r, 0, 0, 48, 48); return c; })); }
    this.log.textContent = s.mensagem;
    if (s.fase !== 'escolha') this.modo = 'golpes';
    this.desenharAcoes();
  }

  desenharAcoes() {
    const s = this.s, c = this.acoes, f = s.fase;
    if (['aviso', 'finta', 'dodge'].includes(f)) {
      c.innerHTML = `<div class="luta-desvio ${f}"><b>${f === 'dodge' ? 'DESVIA!' : f === 'finta' ? 'AGO...' : 'Espera...'}</b><small>${f === 'dodge' ? (ehToque() ? 'toque em qualquer lugar' : 'E / ESPAÇO') : 'só no VERDE'}</small></div>`; return;
    }
    if (f === 'moral') {
      c.innerHTML = `<div class="luta-golpes moral">${s.aliados.map((a, i) => a.hp > 0 && !a.apoio ? `<button type="button" data-moral="${i}">${tecla(s.aliados.slice(0, i + 1).filter(x => x.hp > 0).length)}<span class="ic">📣</span><span><b>Vai lá, ${esc(a.nome)}!</b><small>${a.agiu ? 'age de novo agora' : 'age duas vezes nesta rodada'} • ${a.hp}/${a.max}</small></span></button>` : '').join('')}</div>`;
      c.querySelectorAll('[data-moral]').forEach(b => { b.onclick = () => this.c.moral(+b.dataset.moral); }); return;
    }
    if (f === 'comando' || s.comando?.fim) { this.desenharComando(s.comando); return; }
    if (f !== 'escolha') { c.innerHTML = '<div class="luta-espera">. . .</div>'; return; }
    const a = s.aliados[s.vez];
    if (this.modo === 'mochila') return this.desenharMochila(a);
    if (this.modo === 'quem') return this.desenharQuem(a);
    const golpes = this.motor.golpesDaVez(), rpg = this.jogo.rpg, e = this.motor.alvoAtual();
    const itens = Object.keys(rpg.d.itens).filter(i => ITENS[i]?.tipo === 'uso');
    const conhecido = t => e?.enjoo?.tipo === t ? '<i class="ruim">🥱 enjoou</i>' : e && rpg.d.feitos[`tipo_${e.id}_${t}`] ? ([].concat(e.def.fraco).includes(t) ? '<i class="bom">▲ fraco</i>' : [].concat(e.def.resiste).includes(t) ? '<i class="ruim">▼ resiste</i>' : '') : '';
    c.innerHTML = `<div class="luta-golpes">${golpes.map((g, i) => `<button type="button" data-golpe="${g.id}" ${g.pode ? '' : 'disabled'} class="${g.id === 'zoom' && g.pode ? 'especial' : ''}">${tecla(i + 1)}<span class="ic">${g.icone}</span><span><b>${esc(g.nome)}</b><small>${g.espera ? `espera ${g.espera} rodada${g.espera > 1 ? 's' : ''}` : g.custoZoom && !g.pode ? `zoom ${s.zoom}/100` : esc(g.desc)}</small></span>${g.tipo ? `<em title="${TIPOS[g.tipo].nome}">${TIPOS[g.tipo].icone}${conhecido(g.tipo)}</em>` : ''}</button>`).join('')}</div>
      <div class="luta-extras">${a.apoio ? `<button type="button" data-grupo>${tecla(golpes.length + 1)}↩ Voltar ao grupo</button>` : ''}${s.cfg.treino || a.apoio || s.regra?.semItens ? '' : `<button type="button" data-mochila ${itens.length ? '' : 'disabled'} class="${s.itemGratis && itens.length ? 'gratis' : ''}">${tecla(golpes.length + 1)}🎒 Mochila${s.itemGratis && itens.length ? ' <i>não gasta a vez</i>' : ''}</button>`}${s.cfg.fugir && !a.apoio ? `<button type="button" data-fugir>${tecla(golpes.length + 2)}🏃 Fugir</button>` : ''}</div>`;
    c.querySelectorAll('[data-golpe]').forEach(b => { b.onclick = () => this.c.golpe(b.dataset.golpe); });
    const vg = c.querySelector('[data-grupo]'); if (vg) vg.onclick = () => this.sairDaCamera();
    const m = c.querySelector('[data-mochila]'); if (m) m.onclick = () => { this.modo = 'mochila'; this.desenharAcoes(); };
    const fu = c.querySelector('[data-fugir]'); if (fu) fu.onclick = () => this.c.fugir();
  }
  sairDaCamera() { const s = this.s, i = s.aliados[this.antes]?.hp > 0 && !s.aliados[this.antes].agiu ? this.antes : s.aliados.findIndex(a => a.hp > 0 && !a.agiu && !a.apoio); if (i >= 0) this.c.vez(i); }
  desenharMochila() {
    const rpg = this.jogo.rpg, itens = Object.keys(rpg.d.itens).filter(i => ITENS[i]?.tipo === 'uso');
    const alvo = this.motor.alvoAtual();
    this.acoes.innerHTML = `<p class="luta-mochila">${this.s.itemGratis ? '🎒 O primeiro item da rodada <b>não gasta a vez</b>.' : '🎒 Já usou o item grátis desta rodada: este gasta a vez.'}${itens.some(i => ITENS[i].arremesso) && alvo ? ` Arremesso vai em <b>${esc(alvo.nome)}</b>.` : ''}</p><div class="luta-golpes">${itens.map((id, i) => `<button type="button" data-item="${id}">${tecla(i + 1)}<span class="ic">${ITENS[id].icone}</span><span><b>${esc(ITENS[id].nome)} x${rpg.qtd(id)}</b><small>${esc(ITENS[id].desc)}</small></span></button>`).join('')}</div><div class="luta-extras"><button type="button" data-voltar>${tecla('Esc')}Voltar</button></div>`;
    this.acoes.querySelectorAll('[data-item]').forEach(b => { b.onclick = () => { const it = ITENS[b.dataset.item]; if (it.curaGrupo || it.zoomMais || it.arremesso) this.c.item(b.dataset.item); else { this.item = b.dataset.item; this.modo = 'quem'; this.desenharAcoes(); } }; });
    this.acoes.querySelector('[data-voltar]').onclick = () => this.voltar();
  }
  desenharQuem() {
    const it = ITENS[this.item];
    this.acoes.innerHTML = `<div class="luta-golpes">${this.s.aliados.filter(a => !a.apoio).map((a, i) => `<button type="button" data-quem="${a.id}" ${(it.levanta ? a.hp > 0 : a.hp <= 0) ? 'disabled' : ''}>${tecla(i + 1)}<span class="ic">${it.icone}</span><span><b>${esc(a.nome)}</b><small>${a.hp}/${a.max}</small></span></button>`).join('')}</div><div class="luta-extras"><button type="button" data-voltar>${tecla('Esc')}Voltar</button></div>`;
    this.acoes.querySelectorAll('[data-quem]').forEach(b => { b.onclick = () => this.c.item(this.item, b.dataset.quem); });
    this.acoes.querySelector('[data-voltar]').onclick = () => this.voltar();
  }
  desenharComando(c) {
    const z = c.zona * 100, boa = c.faixas.boa * 100, ouro = c.faixas.ouro * 100, toque = ehToque() ? 'TOQUE' : 'E / ESPAÇO', A = this.acoes;
    const setas = (quais = ['esquerda', 'cima', 'baixo', 'direita']) => `<div class="luta-setas ${['', '', 'dois', 'tres'][quais.length] || ''}">${quais.map(d => `<button type="button" data-seta="${d}" aria-label="${d}">${SETA[d]}</button>`).join('')}</div>`;
    const ligarSetas = (segurar = false) => A.querySelectorAll('[data-seta]').forEach(b => {
      b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.c.seta(b.dataset.seta); };
      if (segurar) b.onpointerup = b.onpointerleave = b.onpointercancel = () => this.c.soltar(b.dataset.seta);
    });
    const tempo = '<div class="luta-tempo"><em data-tempo></em></div>';
    if (JOGOS[c.tipo]) { this.desenharJogo(c, { A, setas, ligarSetas, tempo, toque }); return; }
    switch (c.tipo) {
      case 'pergunta': {
        const pensa = !c.fim && performance.now() - c.inicio < c.espera, cor = o => !c.fim ? '' : o.lado === c.certa ? 'certa' : o.lado === c.resposta ? 'errada' : 'fora';
        A.innerHTML = `<div class="luta-comando mentira"><div class="luta-fala" data-fala="${pensa ? 'pensa' : 'pergunta'}">${pensa ? `<span>🗣️</span><q>${esc(contada(c.mentira, c.seq.length))}</q>` : `<span>${c.fim ? c.resposta === c.certa ? '🤯' : '🙄' : '🤨'}</span><q class="dele">${esc(c.fim ? c.reacao : c.pergunta)}</q>`}</div>${tempo}
          <div class="luta-respostas">${c.opcoes.map(o => `<button type="button" data-seta="${o.lado}" class="${cor(o)}" ${pensa || c.fim ? 'disabled' : ''}>${pensa ? '<b>...</b>' : `<i>${SETA[o.lado]}</i><span>${o.icone}</span><b>${esc(o.texto)}</b>`}</button>`).join('')}</div></div>`; ligarSetas(); break;
      }
      case 'setas': case 'memoria':
        A.innerHTML = `<div class="luta-comando ${c.mentira ? 'mentira' : ''}">${c.mentira ? `<div class="luta-fala"><span>🗣️</span><q data-mentira></q></div>` : ''}<div class="luta-seq" data-seq>${this.seq(c, performance.now())}</div>${tempo}${setas()}</div>`; ligarSetas(); break;
      case 'foco':
        A.innerHTML = `<div class="luta-comando foco"><div class="luta-foco"><i class="alvo" style="--r:${(1 - c.zona) * 100}%"></i><i class="anel" data-anel></i></div><b class="luta-dica">${toque} quando o anel encaixar!</b></div>`; break;
      case 'colarinho':
        A.innerHTML = `<div class="luta-comando colarinho ${this.arte(c)?.[0] === 'fumaca' ? 'fumaca' : ''}"><div class="luta-copo"><i class="boa" style="bottom:${c.zona * 100}%;height:${c.larg * 100}%"></i><i class="ouro" style="bottom:${(c.zona + c.larg * 0.3) * 100}%;height:${c.larg * 40}%"></i><em data-liquido></em></div><b class="luta-dica" data-dica>${toque} para ${this.arte(c)?.[1] || 'servir'}!</b></div>`; break;
      case 'ritmo':
        A.innerHTML = `<div class="luta-comando"><div class="luta-pista"><i class="linha"></i>${c.notas.map((n, k) => `<i class="nota" data-nota="${k}">♪</i>`).join('')}</div><b class="luta-dica">${toque} quando a nota passar na linha!</b></div>`; break;
      case 'mastigar':
        A.innerHTML = `<div class="luta-comando mastigar"><span class="burger" data-burger>${this.arte(c)?.[0] || '🍔'}</span><div class="luta-fome"><em data-fome></em><i style="left:${60}%"></i></div><b class="luta-dica"><span data-conta>0</span>/${c.meta} ${this.arte(c)?.[1] || 'mordidas'} • ${toque} sem parar!</b>${tempo}</div>`; break;
      case 'corte':
        A.innerHTML = `<div class="luta-comando arte"><canvas data-arte></canvas><b class="luta-dica">${toque} em cima de cada ${c.pele === 'cadarco' ? 'laço' : 'linha'}!</b></div>`; break;
      case 'sintonia':
        A.innerHTML = `<div class="luta-comando"><div class="luta-dial"><i class="sinal" data-sinal style="width:${c.larg * 200}%"></i><b data-agulha></b></div>${tempo}${setas(['esquerda', 'direita'])}<b class="luta-dica">Segure as setas ou arraste no visor</b></div>`; ligarSetas(true);
        { const v = A.querySelector('.luta-dial'), leva = e => { e.preventDefault(); e.stopPropagation(); const r = v.getBoundingClientRect(); this.c.arrastar(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); }; v.onpointerdown = e => { try { v.setPointerCapture(e.pointerId); } catch { /* sem captura, segue igual */ } leva(e); }; v.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') leva(e); }; } break;
      case 'bote':
        A.innerHTML = `<div class="luta-comando bote"><div class="luta-toca"><span data-rato>${this.arte(c)?.[0] || '🐭'}</span><b data-sinal>...</b></div><b class="luta-dica">Só depois do “!”. ${toque}!</b></div>`; break;
      default:
        if (c.tipo === 'barra' && !this.s.cfg.treino) { A.innerHTML = `<div class="luta-comando arte"><canvas data-arte></canvas><b class="luta-dica">${toque} no dourado para tocar o sino!</b></div>`; break; }
        A.innerHTML = `<div class="luta-comando"><div class="luta-barra"><i class="boa" style="left:${z - boa}%;width:${boa * 2}%"></i><i class="ouro" style="left:${z - ouro}%;width:${ouro * 2}%"></i><b data-marca></b></div><b class="luta-dica">${toque} na faixa dourada!</b></div>`;
    }
  }
  arte(c) { return c.arte || GOLPES[c.golpe]?.arte; } // golpe de caminho pode ter desenho próprio no minijogo
  // Minijogos de jogos.js: os de conversa são botões, os outros são desenho. Nos de direção, o próprio desenho também serve de botão.
  desenharJogo(c, { A, setas, ligarSetas, tempo, toque }) {
    const J = JOGOS[c.tipo];
    if (J.html) {
      const abre = performance.now() - c.inicio >= c.espera, cor = o => !c.fim ? '' : o.lado === c.certa ? 'certa' : o.lado === c.resposta ? o.vale ? 'meia' : 'errada' : 'fora'; c.html = abre ? 2 : 1;
      const cara = c.quem && c.x.rosto(c.quem); A.innerHTML = `<div class="luta-comando mentira conversa"><div class="luta-fala">${cara ? `<canvas width="64" height="64" data-cara></canvas>` : `<span>${c.icone}</span>`}<q class="${c.fim ? 'dele' : ''}">${esc(c.fim ? c.reacao : c.situacao)}</q></div>${c.fim ? '' : tempo}
        <div class="luta-respostas">${c.opcoes.map(o => `<button type="button" data-seta="${o.lado}" class="${cor(o)}" ${!abre || c.fim ? 'disabled' : ''}><i>${SETA[o.lado]}</i><b>${esc(o.texto)}</b></button>`).join('')}</div></div>`;
      if (cara) A.querySelector('[data-cara]').getContext('2d').drawImage(cara, 0, 0, 64, 64); ligarSetas(); return;
    }
    const rot = J.rotulos?.(c), dica = c.tipo === 'segurar' ? (ehToque() ? 'SEGURE o dedo e SOLTE no dourado' : 'SEGURE E / ESPAÇO e SOLTE no dourado') : J.setas ? (ehToque() ? { cadencia: 'TOQUE ◀ ▶ alternando', pedido: 'TOQUE na ordem do pedido', fios: 'TOQUE na saída da mesma cor' }[c.tipo] || 'TOQUE no lugar certo' : { alvos: '◀ ▲ ▶ ou clique no lugar', cadencia: '◀ ▶ alternando', fios: '◀ ▲ ▶ ou clique na saída', pedido: '◀ ▲ ▼ ▶ ou clique no botão' }[c.tipo]) : `${toque} na hora certa!`;
    A.innerHTML = `<div class="luta-comando arte jogo-${c.tipo}"><canvas data-arte></canvas>${J.setas && (rot || c.tipo === 'cadencia' || c.tipo === 'fios') ? rot ? `<div class="luta-setas pedido">${J.setas.map((d, i) => `<button type="button" data-seta="${d}" aria-label="${d}"><i>${SETA[d]}</i>${rot[i]}</button>`).join('')}</div>` : setas(J.setas) : ''}<b class="luta-dica">${dica}</b></div>`;
    ligarSetas(); const cv = A.querySelector('canvas'); if (J.setas && !rot) cv.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); const r = cv.getBoundingClientRect(), u = Math.min(r.width / 360, r.height / 112), k = Math.max(0, Math.min(0.999, 0.5 + (e.clientX - r.left - r.width / 2) / (330 * u))); this.c.seta(J.setas[Math.floor(k * J.setas.length)]); };
  }
  // Setas da vez. Na decoreba, depois do tempo de decorar, viram interrogação.
  seq(c, agora) { const some = c.tipo === 'memoria' && agora - c.inicio >= c.mostra; return c.seq.map((d, i) => { const oculto = some && i >= c.feitas; return `<i class="${i < c.feitas ? 'ok' : i === c.feitas ? 'agora' : ''}">${oculto ? '?' : SETA[d]}${c.mentira ? `<u>${oculto ? '' : c.mentira.icones[i]}</u>` : ''}</i>`; }).join(''); }
  animarComando(s, agora = performance.now()) {
    const c = s.comando, q = k => this.acoes.querySelector(k), t = agora - c.inicio, tempo = q('[data-tempo]');
    const arte = q('[data-arte]'); if (arte) { (JOGOS[c.tipo] ? desenharJogo : c.pele === 'cadarco' ? desenharCadarco : c.tipo === 'corte' ? desenharFaca : desenharMarreta)(arte, c, agora); return; }
    if (JOGOS[c.tipo]) { const barra = q('[data-tempo]'); if (barra && !c.fim) barra.style.width = `${Math.max(0, 1 - c.pos) * 100}%`; if (c.html && c.html !== (t >= c.espera ? 2 : 1) && !c.fim) this.desenharComando(c); return; }
    switch (c.tipo) {
      case 'barra': { const m = q('[data-marca]'); if (m) m.style.left = `${c.pos * 100}%`; break; }
      case 'foco': { const a = q('[data-anel]'); if (a) a.style.setProperty('--r', `${(1 - c.pos) * 100}%`); break; }
      case 'setas': if (tempo) tempo.style.width = `${(1 - c.pos) * 100}%`; break;
      case 'pergunta': { const f = q('[data-fala]'); if (f?.dataset.fala === 'pensa' && t >= c.espera) { s.mensagem = `${c.quem}: “${c.pergunta}”`; this.log.textContent = s.mensagem; this.jogo.audio?.beep(330, 0.09, 'triangle', 0.08); this.desenharComando(c); } const barra = q('[data-tempo]'); if (barra) barra.style.width = `${Math.min(1, Math.max(0, 1 - (t - c.espera) / (c.ritmo - c.espera))) * 100}%`; break; }
      case 'memoria': {
        const conta = c.mentira && q('[data-mentira]'); if (conta) { const x = contada(c.mentira, t < c.mostra ? c.seq.length : c.feitas) || 'Então, foi assim...'; if (conta.textContent !== x) conta.textContent = x; }
        const some = t >= c.mostra, seq = q('[data-seq]'); if (seq && seq.dataset.k !== `${some}${c.feitas}`) { seq.dataset.k = `${some}${c.feitas}`; seq.innerHTML = this.seq(c, agora); }
        if (tempo) tempo.style.width = some ? `${Math.max(0, 1 - (t - c.mostra) / (c.ritmo - c.mostra)) * 100}%` : '100%'; if (tempo) tempo.classList.toggle('decorando', !some); break;
      }
      case 'colarinho': { const l = q('[data-liquido]'); if (l) l.style.height = `${Math.min(100, c.nivel * 100)}%`; const d = q('[data-dica]'); if (d && c.servindo && !d.dataset.ok) { d.dataset.ok = 1; d.textContent = `${ehToque() ? 'TOQUE' : 'E / ESPAÇO'} para ${this.arte(c)?.[2] || 'parar no colarinho'}!`; } break; }
      case 'ritmo': c.notas.forEach((n, k) => { const el = q(`[data-nota="${k}"]`); if (!el) return; el.style.left = `${14 + (n.t - t) / 1000 * 62}%`; el.className = `nota ${n.nota === 2 ? 'ouro' : n.nota === 1 ? 'ok' : n.nota === 0 ? 'erro' : ''}`; }); break;
      case 'mastigar': { const f = q('[data-fome]'); if (f) f.style.width = `${Math.min(100, c.toques / c.meta * 100)}%`; const n = q('[data-conta]'); if (n) n.textContent = c.toques; const b = q('[data-burger]'); if (b) b.style.transform = `scale(${1 + (c.toques % 2) * 0.12})`; if (tempo) tempo.style.width = `${(1 - c.pos) * 100}%`; break; }
      case 'sintonia': { const g = q('[data-agulha]'), z = q('[data-sinal]'); if (g) g.style.left = `${1 + c.agulha * 98}%`; if (z) { z.style.left = `${(c.zona - c.larg) * 100}%`; z.classList.toggle('dentro', Math.abs(c.agulha - c.zona) <= c.larg); } if (tempo) tempo.style.width = `${(1 - c.pos) * 100}%`; break; }
      case 'bote': { const sinal = q('[data-sinal]'), r = q('[data-rato]'), ja = t >= c.sinal; if (sinal && sinal.dataset.ja !== String(ja)) { sinal.dataset.ja = ja; sinal.textContent = ja ? '!' : '...'; sinal.classList.toggle('ja', ja); } if (r) r.style.transform = `translateX(${ja ? Math.min(100, (t - c.sinal) / c.janela * 100) : Math.sin(t / 300) * 8}%)`; break; }
    }
  }
  atalho(n) { const b = [...this.acoes.querySelectorAll('button')].filter(x => !x.dataset.voltar)[n - 1]; if (b && !b.disabled) b.click(); }
  confirmar() { const b = this.acoes.querySelector('button:not(:disabled)'); b?.click(); }
  voltar() { this.modo = this.modo === 'quem' ? 'mochila' : 'golpes'; this.desenharAcoes(); }
}
const EXPR = { rodrigo: 'bravo', octaviano: 'octaviano_manipulador', cinegrafista: 'camera_focado', danilo: 'danilo_sommelier', lusga: 'lusga_esperto', muriludo: 'murilo_normal', pradola: 'pradoca_galante', zelington: 'zel_normal', gato: 'neutro' };

export function telaVitoria(root, s, p, continuar) {
  root.innerHTML = `<section class="panel resultado vitoria"><div class="card"><div class="eyebrow">Fim da luta</div><h1>${s.boss ? 'VOCÊS VENCERAM!' : 'VITÓRIA!'}</h1>
    <p class="subtitle">${s.cfg.treino ? 'Exame de reflexo: aprovado. O martelinho pediu para descansar.' : s.boss ? `${esc(s.titulo)} já era. Pode comemorar, isso está salvo.` : esc(`${s.inimigos.map(e => e.nome).join(', ')}: fora do caminho.`)}</p>
    ${p.nota ? `<div class="nota-luta nota-${p.nota.letra}"><b>${p.nota.letra}</b><span><small>Nota da luta${p.nota.mult !== 1 ? ` • prêmio x${p.nota.mult}` : ''}</small>${p.nota.motivos.map(esc).join(' • ')}</span></div>` : ''}
    <div class="premios"><div><small>XP de Rolê</small><b>+${p.xp}</b></div><div><small>Contos</small><b>+${p.contos}</b></div><div><small>Esquivas perfeitas</small><b>${p.perfeitas}</b></div></div>
    ${(p.trofeus || []).map(id => `<div class="trofeu"><span>${ITENS[id].icone}</span><div><small>Troféu de chefe</small><b>${esc(ITENS[id].nome)}</b><p>${esc(ITENS[id].desc)}</p></div></div>`).join('')}
    ${p.ponto ? '<p class="subiu">🏆 Primeira vez vencendo este chefe: +1 ponto de malandragem!</p>' : ''}
    ${p.torre ? `<p class="achados">🍃 +${p.torre.folhas} folhas${p.torre.lanches.length ? ` • ${p.torre.lanches.map(i => `${ITENS[i].icone} ${esc(ITENS[i].nome)}`).join(', ')}` : ''}</p>${p.torre.extra ? `<p class="subiu">${esc(p.torre.extra)}</p>` : ''}${p.torre.itens.map(i => { const it = ITENS[i], c = RARIDADES[it.raro] || LACRES[it.lacre]; return `<p class="achados" style="color:${c.cor}">${iconeTorre(it)} ${esc(it.nome)}${it.raro ? ` (${c.nome})` : ''}</p>`; }).join('')}` : ''}
    ${p.itens.length ? `<p class="achados">Ganhou: ${p.itens.map(esc).join(', ')}</p>` : ''}
    ${p.subiu ? `<p class="subiu">⬆ NÍVEL ${p.nivel}! +${p.subiu} ponto${p.subiu > 1 ? 's' : ''} de malandragem no menu Habilidades.</p>` : ''}
    <button class="primary" data-ok>Continuar</button></div></section>`;
  umaVez(root.querySelector('[data-ok]'), continuar);
}

export function telaDerrota(root, d, escolher) {
  if (d.treino) {
    root.innerHTML = '<section class="panel resultado derrota"><div class="card"><div class="eyebrow">Era só um exame</div><h1>Reflexo: ausente</h1><p class="subtitle">“Vamos repetir o teste. Espere o sinal VERDE antes de desviar.”</p><button class="primary" data-ok>Repetir o exame</button></div></section>';
    umaVez(root.querySelector('[data-ok]'), () => escolher('revanche')); return;
  }
  root.innerHTML = `<section class="panel resultado derrota"><div class="card"><div class="eyebrow">Corta! Corta!</div><h1>VOCÊS PERDERAM</h1>
    <p class="subtitle">${d.boss ? 'Desta vez não deu. O chefe também saiu cansado: na próxima ele volta com menos fôlego.' : 'O Cinegrafista pediu uma pausa e o resto do grupo pediu água.'}</p>
    <div class="opcoes"><button class="primary" data-casa>🏠 Acordar em casa<small>Todo mundo descansado, mas somem ${d.perda} dos ${d.contos} contos</small></button>
    <button data-revanche ${d.pode ? '' : 'disabled'}>🥤 Levantar e tentar de novo<small>${d.pode ? `Um guaraná para cada um: ${d.custo} contos. Volta com 75% da paciência.` : `Custa ${d.custo} contos. Vocês têm ${d.contos}.`}</small></button></div></div></section>`;
  umaVez(root.querySelector('[data-casa]'), () => escolher('casa')); umaVez(root.querySelector('[data-revanche]'), () => escolher('revanche'));
}
// Toque duplo ou tecla junto com toque não aciona o botão duas vezes.
function umaVez(botao, fn) { let feito = false; botao.onclick = () => { if (feito) return; feito = true; fn(); }; }

// ================= menu do grupo =================
export class MenuGrupo {
  constructor(root, jogo, aba = 'grupo', fechar) { this.root = root; this.jogo = jogo; this.aba = aba; this.fecharFn = fechar; this.membro = 'rodrigo'; this.espaco = 'mao'; this.desenhar(); }
  get rpg() { return this.jogo.rpg; }
  desenhar() {
    const d = this.rpg.d, abas = [['grupo', '👥', 'Grupo'], ['equip', '🧤', 'Equipar'], ['habs', '🧠', 'Habilidades'], ['mochila', '🎒', 'Mochila'], ...(this.jogo.save?.visual?.tem?.length || Object.keys(this.jogo.torre?.papeis?.d.tem || {}).length ? [['visual', '👕', 'Visual']] : []), ['missoes', '📌', 'Missões'], ['guia', '❔', 'Guia'], ['opcoes', '⚙️', 'Opções']];
    const rolagem = this.root.querySelector('.menu-corpo')?.scrollTop || 0, mesma = this.abaAntes === this.aba; this.abaAntes = this.aba;
    const lados = [...this.root.querySelectorAll('.caminhos')].map(c => c.scrollLeft); if (this.certeza && (!mesma || this.membroAntes !== this.membro)) this.certeza = null; const mesmo = mesma && this.membroAntes === this.membro; this.membroAntes = this.membro;
    this.root.innerHTML = `<section class="panel menu-rpg"><div class="menu-caixa"><header><div><b>Nível ${d.nivel}</b><i class="xp"><em style="width:${d.xp / this.rpg.xpParaSubir * 100}%"></em></i><small>${d.xp}/${this.rpg.xpParaSubir} XP</small></div><span class="contos">🪙 ${d.contos} contos</span><button type="button" data-fechar aria-label="Fechar menu">✕</button></header>
      <nav>${abas.map(([id, ic, nome]) => `<button type="button" data-aba="${id}" class="${id === this.aba ? 'ativa' : ''}">${ic}<span>${nome}</span>${id === 'habs' && d.pontos ? `<i>${d.pontos}</i>` : ''}</button>`).join('')}</nav>
      <div class="menu-corpo">${this[this.aba]()}</div></div></section>`;
    this.root.querySelector('[data-fechar]').onclick = () => this.fecharFn();
    this.root.querySelectorAll('[data-aba]').forEach(b => { b.onclick = () => { this.aba = b.dataset.aba; this.desenhar(); }; });
    this.root.querySelectorAll('canvas[data-rosto]').forEach(c => this.jogo.sprites.retrato(c, { id: c.dataset.rosto }, EXPR[c.dataset.rosto] || 'neutro'));
    this.root.querySelectorAll('[data-membro]').forEach(b => { b.onclick = () => { this.membro = b.dataset.membro; this.desenhar(); }; });
    this.ligar(); if (mesma) this.root.querySelector('.menu-corpo').scrollTop = rolagem; if (mesmo) this.root.querySelectorAll('.caminhos').forEach((c, i) => { c.scrollLeft = lados[i] || 0; });
  }
  fichas() { return `<div class="fichas">${this.rpg.turma.map(id => `<button type="button" data-membro="${id}" class="${id === this.membro ? 'ativa' : ''} ${this.rpg.emCena.includes(id) ? '' : 'reserva'}"><canvas data-rosto="${id}" width="96" height="96"></canvas><b>${esc(MEMBROS[id].nome)}</b></button>`).join('')}</div>`; }
  grupo() {
    const r = this.rpg;
    return `<p class="menu-nota">Grupo ativo: <b>${r.d.ativos.length}/${MAX_GRUPO}</b>. A troca e o descanso são na <b>casa do Gordão</b>.</p>${r.noApoio.length ? '<p class="menu-nota camera">🎥 O <b>Cinegrafista</b> filma de fora: não ocupa vaga, não apanha e age de graça uma vez por rodada. Dele, só contam Ataque, Crítico e Zoom.</p>' : ''}<div class="lista-grupo">${[...r.d.ativos, ...r.reservas.filter(id => id !== 'cinegrafista')].map(id => { const m = MEMBROS[id], st = r.stats(id), v = r.vida(id), fora = !r.d.ativos.includes(id); return `<article class="${fora ? 'reserva' : ''}"><canvas data-rosto="${id}" width="96" height="96"></canvas><div><b>${esc(m.nome)}</b> <small>${m.fixo ? '🔒 ' : ''}${esc(m.papel)}${fora ? ' • em casa' : ''}</small>${m.jeito ? `<small class="jeito">🎮 ${esc(m.jeito)}</small>` : ''}<i class="vida"><em style="width:${v * 100}%" class="${v > 0.5 ? '' : v > 0.25 ? 'medio' : 'baixo'}"></em></i><p>${TIPOS[m.tipo].icone} ${TIPOS[m.tipo].nome} • ❤ ${r.hpAtual(id)}/${st.hp} • ⚔ ${st.atk.toFixed(1)} • 🛡 ${pct(st.def)} • 🎯 ${pct(st.crit)}</p><p class="bio">${esc(m.bio)}</p></div></article>`; }).join('')}</div>`;
  }
  equip() {
    const r = this.rpg, e = r.equipDe(this.membro), st = r.stats(this.membro);
    const cabem = Object.keys(r.d.itens).filter(i => ITENS[i]?.espaco === this.espaco);
    return `${this.fichas()}<p class="menu-nota">${esc(MEMBROS[this.membro].nome)}: ❤ ${st.hp} • ⚔ ${st.atk.toFixed(1)} • 🛡 ${pct(st.def)} • 🎯 ${pct(st.crit)} • ⚡ ${pct(st.janela - 1)} de reflexo</p>
      <div class="espacos">${Object.entries(ESPACOS).map(([k, nome]) => `<button type="button" data-espaco="${k}" class="${k === this.espaco ? 'ativa' : ''}"><small>${nome}</small>${e[k] ? `<b ${corItem(e[k])}>${iconeItem(e[k])} ${esc(ITENS[e[k]].nome)}</b><em>${esc(efeitosTexto(ITENS[e[k]]))}</em>` : '<b>— vazio —</b>'}</button>`).join('')}</div>
      <div class="lista-itens">${e[this.espaco] ? '<button type="button" data-tirar><span class="ic">✋</span><span><b>Tirar</b><small>Guardar na mochila</small></span></button>' : ''}${cabem.map(i => `<button type="button" data-por="${i}" ${r.podeUsarEquip(this.membro, i) ? '' : 'disabled'}><span class="ic">${iconeItem(i)}</span><span><b ${corItem(i)}>${esc(ITENS[i].nome)}${r.qtd(i) > 1 ? ` x${r.qtd(i)}` : ''}</b><small>${esc(efeitosTexto(ITENS[i]))}</small><small class="bio">${esc(ITENS[i].desc)}</small></span></button>`).join('') || (e[this.espaco] ? '' : '<p class="vazio">Nada para pôr aqui ainda. Lojas, brigas e o canal resolvem isso.</p>')}</div>`;
  }
  // Árvore: um cartão por ramo, com três habilidades que custam 1, 2 e 3 pontos. Embaixo, os papéis da torre.
  habs() {
    const r = this.rpg, m = this.membro, pts = r.d.pontos, gastos = r.pontosEm(m), preco = r.custoRefazer(m), lista = HABILIDADES[m], ramos = Object.entries(RAMOS[m]);
    const hab = h => {
      const tem = r.temHab(h.id), pode = r.podeAprender(m, h), custo = `${h.custo} ponto${h.custo > 1 ? 's' : ''}`;
      return `<button type="button" data-hab="${h.id}" class="hab ${tem ? 'tem' : pode ? 'pode' : 'presa'}" ${pode ? '' : 'disabled'}><span class="ic">${h.icone}</span><b>${esc(h.nome)}</b><small>${esc(h.desc)}</small><em>${tem ? '✓ aprendida' : pode ? `Aprender (${custo})` : r.liberada(m, h) ? `custa ${custo}` : `aprenda a de cima • ${custo}`}</em></button>`;
    };
    const cartao = ([k, x]) => `<section class="caminho ramo"><header><b>${x.icone} ${esc(x.nome)}</b></header>${lista.filter(h => h.ramo === k).map(hab).join('<i></i>')}</section>`;
    const golpes = r.golpes(m).map(id => GOLPES[id]).filter(Boolean).map(g => `<span>${g.icone} ${esc(g.nome)}</span>`).join('');
    return `${this.fichas()}${r.d.devolvidos ? `<p class="menu-nota aviso-arvore">A árvore mudou: as habilidades antigas voltaram e há novas. Os <b>${r.d.devolvidos}</b> pontos que vocês já tinham gasto estão aqui de novo. As builds agora são papéis da torre. <button type="button" data-entendi>Entendi</button></p>` : ''}
      <p class="menu-nota"><b>${pts}</b> ponto${pts === 1 ? '' : 's'} de malandragem. Dá para misturar os ramos à vontade; dentro de um ramo, uma habilidade abre a seguinte.</p>
      <div class="golpes-agora"><b>Golpes agora:</b>${golpes}</div>
      <div class="caminhos n${ramos.length}">${ramos.map(cartao).join('')}</div>
      ${gastos ? `<div class="refazer"><button type="button" data-refazer ${r.d.contos < preco ? 'disabled' : ''}>${this.certeza === 'refazer' ? `Confirmar: devolver ${gastos} ponto${gastos === 1 ? '' : 's'} por ${preco} contos` : `↩ Refazer ${esc(MEMBROS[m].nome)} (${preco} contos)`}</button><small>${r.d.contos < preco ? `Faltam ${preco - r.d.contos} contos.` : 'Todos os pontos desta pessoa voltam para gastar de novo.'}</small></div>` : ''}${this.papeis()}`;
  }
  // Papéis (builds) da pessoa: o que falta para conquistar cada um e qual está vestido. Só aparece para quem já conhece a torre.
  papeis() {
    const t = this.jogo.torre, p = t?.papeis, m = this.membro; if (!p || !(t.d.subidas || this.jogo.flags.vista_biblioteca)) return '';
    const cartao = ([k, x]) => {
      const id = `${m}_${k}`, grau = p.grau(id), usa = p.d.usa[m] === k, sabe = p.sabe(m, k), busca = p.d.busca === id, n = p.paginas(id), g = GOLPES[x.golpe], F = x.final.golpe ? GOLPES[x.final.golpe] : x.final, completo = p.completo(id);
      const paginas = `<i class="folhinhas" aria-label="${n} de ${PAGINAS} páginas">${Array.from({ length: PAGINAS }, (_, i) => `<u class="${i < (p.d.paginas[id] || 0) ? 'tem' : i < n ? 'solta' : ''}"></u>`).join('')}</i>`;
      const estado = grau ? '' : completo && busca ? `<p class="passo"><b>Ensaio ${Math.min(p.d.ensaio, x.ensaio[1])}/${x.ensaio[1]}.</b> ${esc(x.ensaio[2])}, na mesma subida.</p>` : sabe < PARA_PAPEL ? `<p class="passo">🔒 Aprenda ${PARA_PAPEL} habilidades do ramo ${esc(RAMOS[m][k].nome)} (${sabe}/${PARA_PAPEL}).</p>` : `<p class="passo">Roteiro: ${n}/${PAGINAS} páginas. ${busca ? 'Estão com guardiões, fortes, chefes, salas trancadas e segredos.' : `Depois vem o ensaio: ${esc(x.ensaio[2].toLowerCase())}.`}</p>`;
      const botao = grau ? `<button type="button" data-papel="${k}" class="${usa ? 'ativa' : ''}" ${p.podeTrocar ? '' : 'disabled'}>${usa ? '✓ Vestido. Tocar para tirar' : 'Vestir este papel'}</button>` : busca ? '<button type="button" disabled>🔎 Procurando este</button>' : p.podeProcurar(id) ? `<button type="button" data-busca="${id}">${this.certeza === id ? 'Troca o roteiro atual e perde páginas soltas. Confirmar?' : completo ? 'Fazer o ensaio deste' : 'Procurar este roteiro'}</button>` : '';
      return `<section class="caminho papel ${usa ? 'dono' : ''} ${grau ? '' : 'fora'}"><header><canvas data-caminho="${id}" width="150" height="150"></canvas><div><b>${x.icone} ${esc(x.nome)}</b><p>${esc(x.resumo)}</p></div></header><p>${esc(x.efeito)}</p><p>${g.icone} <b>${esc(g.nome)}</b>, no lugar de ${esc(GOLPES[x.troca].nome)}. ${esc(g.desc)}</p><p class="${grau > 1 ? '' : 'apagado'}">${grau > 1 ? '' : '🔒 Vença um chefe vestindo: '}${F.icone} <b>${esc(F.nome)}</b>. ${esc(F.desc)}</p><p class="perde">Preço: ${esc(x.perde)}.</p>${grau ? '' : paginas}${estado}${botao}</section>`;
    };
    return `<h3 class="titulo-papeis">🎬 Papéis da torre</h3><p class="menu-nota">Valem só dentro da Torre do Filipo, e a turma procura um de cada vez. Página solta se perde na queda; terminar o andar encaderna.${p.podeTrocar ? '' : ' Para trocar de papel, passem na biblioteca ou num refúgio.'}</p><div class="caminhos n${Object.keys(CAMINHOS[m]).length}">${Object.entries(CAMINHOS[m]).map(cartao).join('')}</div>`;
  }
  // Roupas ganhas nas provas e na torre. Só mudam a aparência.
  visual() {
    const v = this.jogo.save.visual, linha = id => { const s = SKINS[id], usa = v.usa[s.quem] === id; return `<button type="button" data-skin="${id}" class="${usa ? 'ativa' : ''}"><canvas data-prova="${id}" width="110" height="130"></canvas><span><b>${s.icone} ${esc(s.nome)}</b><small>${esc(MEMBROS[s.quem].nome)}</small><small class="bio">${esc(s.desc)}</small></span><em>${usa ? '✓ usando' : 'vestir'}</em></button>`; };
    return `<p class="menu-nota">Visual não muda a luta. Toque de novo para voltar à roupa de sempre. <b>${v.tem.length}/${Object.values(SKINS).filter(s => s.quem).length}</b> encontrados.</p><div class="lista-itens"><button type="button" data-caminho-roupa><span class="ic">🧠</span><span><b>Roupa do papel: ${v.semCaminho ? 'desligada' : 'ligada'}</b><small>Na torre, quem veste um papel usa a roupa dele. Uma roupa escolhida aqui embaixo vale mais.</small></span></button></div><div class="lista-itens visuais">${v.tem.filter(id => SKINS[id]).map(linha).join('')}</div>`;
  }
  mochila() {
    const r = this.rpg, ids = Object.keys(r.d.itens).filter(i => ITENS[i]), ordem = { uso: 0, lacrado: 1, equip: 2, chave: 3 };
    ids.sort((a, b) => ordem[ITENS[a].tipo] - ordem[ITENS[b].tipo]);
    if (this.usando && r.qtd(this.usando)) return `<p class="menu-nota">${ITENS[this.usando].icone} ${esc(ITENS[this.usando].nome)}: quem recebe?</p><div class="lista-itens">${r.d.ativos.map(id => `<button type="button" data-dar="${id}"><canvas data-rosto="${id}" width="96" height="96"></canvas><span><b>${esc(MEMBROS[id].nome)}</b><small>${r.hpAtual(id)}/${r.stats(id).hp}</small></span></button>`).join('')}<button type="button" data-cancelar><span class="ic">↩</span><b>Voltar</b></button></div>`;
    return `<div class="lista-itens">${ids.map(i => { const it = ITENS[i], usa = it.tipo === 'uso' && (it.cura || it.curaGrupo || it.levanta); return `<button type="button" data-usar="${i}" ${usa ? '' : 'disabled'} class="${it.tipo}"><span class="ic">${iconeItem(i)}</span><span><b>${esc(it.nome)}${r.qtd(i) > 1 ? ` x${r.qtd(i)}` : ''}</b><small>${esc(it.desc)}</small></span><em>${usa ? 'usar' : it.tipo === 'lacrado' ? 'o Cleitovisque abre' : it.tipo === 'chave' ? 'missão' : it.tipo === 'equip' ? 'equipar na aba 🧤' : 'só na luta'}</em></button>`; }).join('') || '<p class="vazio">Mochila vazia. Nem recibo tem.</p>'}</div>`;
  }
  missoes() {
    const f = this.jogo.flags, cap = this.jogo.dados.capitulo;
    const vistas = Object.values(MISSOES).filter(m => (!m.cap || m.cap <= cap) && (m.cap || f[m.inicio] || f[m.feita]) && !(m.cap && cap < 2));
    const linha = m => { const feita = f[m.feita]; const etapa = m.etapas.filter(([fl]) => !fl || f[fl]).pop(); return `<article class="${feita ? 'feita' : ''}"><b>${feita ? '✓ ' : ''}${esc(m.nome)}</b> <small>${m.tipo}</small><p>${feita ? 'Concluída.' : esc(etapa[1])}</p>${m.premio && !feita ? `<p class="bio">Prêmio: ${esc(m.premio)}</p>` : ''}</article>`; };
    return `<div class="lista-missoes">${vistas.filter(m => !f[m.feita]).map(linha).join('') || ''}${vistas.filter(m => f[m.feita]).map(linha).join('')}</div>${vistas.length ? '' : '<p class="vazio">Nenhuma missão ainda. Fale com as pessoas, elas sempre querem alguma coisa.</p>'}<p class="menu-nota">Pistas ignoradas com sucesso: ${this.jogo.pistasIgnoradas.size}/${this.jogo.totalPistasIgnoradas} • Percepção: -10</p>`;
  }
  guia() {
    const linha = (ic, cor, nome, texto, cheio) => `<article><i style="border-color:${cor};${cheio ? `background:${cor};color:#2a1c05` : ''}">${ic}</i><div><b>${nome}</b><p>${texto}</p></div></article>`;
    return `<p class="menu-nota">Na rua, a <b>cor da bolinha</b> diz o que cada coisa faz. Chegando perto, aparece a explicação.</p>
      <div class="guia">${Object.entries(GUIA).filter(([k]) => !['curiosidade', 'lugar'].includes(k)).map(([k, g]) => linha(g.icone, g.cor, g.nome, g.texto, k === 'missao')).join('')}${linha(GUIA.curiosidade.icone, GUIA.curiosidade.cor, GUIA.curiosidade.nome, GUIA.curiosidade.texto)}</div>
      <h3>Na luta</h3>
      <div class="guia">${NA_LUTA.map(x => linha(...x)).join('')}</div>
      <div class="ajuda"><b>Como ficar forte</b><p><b>XP</b> sobe o nível do grupo inteiro: mais vida, mais ataque e 1 ponto de habilidade. Lutar é o que mais rende.</p><p><b>Contos</b> viram equipamento nas lojas. Cada pessoa usa 3 peças: na mão, no corpo e um trambique. Equipe na aba 🧤.</p><p><b>Cansou?</b> Durma na cama, em casa, ou coma alguma coisa. Perder uma luta custa 25% dos contos.</p></div>
      <div class="ajuda"><b>Força de quem te aborda</b><p>${Object.entries(FORCAS).map(([, [ic, n]], i) => `${ic} <b>${n}</b>: ${['rápido, só cansa um pouco.', 'bate pesado. Vá com a vida cheia.', 'leve lanches e equipamento.', 'precisa de nível, equipamento e golpe certo.'][i]}`).join('<br>')}</p><p>Compare o nível dele com o seu. Dois níveis abaixo já pesa.</p></div>`;
  }
  opcoes() {
    const ev = this.jogo.save?.opcoes?.eventos || 'normal', dif = DIFICULDADE[this.jogo.save?.opcoes?.dificuldade] || DIFICULDADE.normal;
    return `<div class="lista-itens"><button type="button" data-dif><span class="ic">⚔️</span><span><b>Dificuldade: ${dif.nome}</b><small>${esc(dif.desc)}. Toque para mudar: Tranquila, Normal ou Pesada</small></span></button><button type="button" data-eventos><span class="ic">🎲</span><span><b>Eventos aleatórios: ${FREQUENCIAS[ev].nome}</b><small>Toque para mudar: De vez em quando, Raros ou Toda hora</small></span></button>${this.jogo.torre?.d?.subidas || this.jogo.flags.vista_biblioteca ? `<button type="button" data-torre-modo><span class="ic">🗼</span><span><b>Torre do Filipo: ${this.jogo.save?.opcoes?.torreRapida ? 'subida rápida' : 'explorar os andares'}</b><small>${this.jogo.save?.opcoes?.torreRapida ? 'Só portas, três salas por andar. Toque para voltar a explorar' : 'Toque para trocar pela subida rápida, só de portas'}. Vale na próxima subida</small></span></button>` : ''}<button type="button" data-audio><span class="ic">♪</span><span><b>Áudio: ${this.jogo.audio?.mutado ? 'mudo' : 'ligado'}</b><small>Toque para alternar${ehToque() ? '' : ' (tecla M)'}</small></span></button>
      <button type="button" data-sair><span class="ic">🚪</span><span><b>Voltar ao menu inicial</b><small>O progresso já está salvo.</small></span></button></div>
      <div class="ajuda"><b>Como jogar</b><p>${ehToque() ? 'Arraste o direcional para andar. O botão dourado interage e muda de nome conforme o que estiver perto.' : 'WASD ou setas: andar • E ou Espaço: interagir • I: este menu • Esc: pular cena'}</p><p>Na luta, cada um do grupo age uma vez por rodada e cada golpe tem o próprio minijogo. Teste tipos diferentes: cada adversário tem um ponto fraco e um ponto forte. O primeiro item da mochila em cada rodada não gasta a vez. Chefe avisa o golpe especial com ⚠️: bata forte nele, atordoe ou use Água Benta para cortar.</p></div>`;
  }
  ligar() {
    const r = this.rpg, j = this.jogo, todos = (s, fn) => this.root.querySelectorAll(s).forEach(b => { b.onclick = () => fn(b); }), salvar = () => { j.salvarProgresso(); j.atualizarHUD(); this.desenhar(); };
    todos('[data-espaco]', b => { this.espaco = b.dataset.espaco; this.desenhar(); });
    todos('[data-por]', b => { if (r.equipar(this.membro, b.dataset.por)) { j.audio?.tocarSomEquipar(); salvar(); } });
    this.root.querySelectorAll('canvas[data-prova]').forEach(c => { const id = c.dataset.prova, x = c.getContext('2d'); j.sprites.desenhar(x, { id: SKINS[id].quem, skin: id }, 55, 122, 'parado', 'baixo', 0, SKINS[id].quem === 'gato' ? 62 : 92); });
    todos('[data-skin]', b => { const id = b.dataset.skin, u = j.save.visual.usa, q = SKINS[id].quem; if (u[q] === id) delete u[q]; else u[q] = id; j.audio?.tocarSomEquipar(); salvar(); });
    todos('[data-tirar]', () => { r.desequipar(this.membro, this.espaco); salvar(); });
    todos('[data-hab]', b => { this.certeza = null; if (r.aprender(this.membro, b.dataset.hab)) { j.audio?.tocarSomEquipar(); salvar(); } });
    // Papéis da torre. Trocar de roteiro com página solta na mão e refazer a árvore pedem um segundo toque.
    todos('[data-busca]', b => { const p = j.torre.papeis, id = b.dataset.busca; if ((p.d.soltas || p.d.ensaio) && this.certeza !== id) { this.certeza = id; this.desenhar(); return; } this.certeza = null; if (p.procurar(id)) { j.audio?.campainha?.(); salvar(); } });
    todos('[data-papel]', b => { const p = j.torre.papeis, k = b.dataset.papel; if (p.podeTrocar && p.vestir(this.membro, p.d.usa[this.membro] === k ? null : k)) { j.audio?.tocarSomEquipar(); salvar(); } });
    todos('[data-refazer]', () => { if (this.certeza !== 'refazer') { this.certeza = 'refazer'; this.desenhar(); return; } this.certeza = null; if (r.refazer(this.membro)) { j.audio?.moeda?.(); j.vestirCaminhos(); salvar(); } });
    todos('[data-entendi]', () => { delete r.d.devolvidos; salvar(); });
    todos('[data-caminho-roupa]', () => { const v = j.save.visual; v.semCaminho = !v.semCaminho; j.vestirCaminhos(); j.audio?.tocarSomEquipar(); salvar(); });
    this.root.querySelectorAll('canvas[data-caminho]').forEach(c => { const id = this.membro; vitrine(c, j.sprites, { id, skin: `b_${c.dataset.caminho}` }, 75, 146, id === 'gato' ? 90 : 112); });
    todos('[data-usar]', b => { const it = ITENS[b.dataset.usar]; if (it.curaGrupo) { r.dar(b.dataset.usar, -1); r.curarGrupo(it.curaGrupo); j.audio?.goleCafe(); salvar(); } else { this.usando = b.dataset.usar; this.desenhar(); } });
    todos('[data-dar]', b => { const it = ITENS[this.usando]; if (it.cura) r.curar(b.dataset.dar, it.cura); if (it.levanta) r.curar(b.dataset.dar, it.levanta * r.stats(b.dataset.dar).hp); r.dar(this.usando, -1); this.usando = null; j.audio?.goleCafe(); salvar(); });
    todos('[data-cancelar]', () => { this.usando = null; this.desenhar(); });
    todos('[data-dif]', () => { const l = ['facil', 'normal', 'dificil'], o = (j.save.opcoes ||= {}); o.dificuldade = l[(l.indexOf(o.dificuldade || 'normal') + 1) % 3]; j.salvarProgresso(); this.desenhar(); });
    todos('[data-eventos]', () => { const l = ['normal', 'raros', 'muitos'], o = (j.save.opcoes ||= {}); o.eventos = l[(l.indexOf(o.eventos || 'normal') + 1) % 3]; j.eventos.limite = j.eventos.andado + j.eventos.sorteio(); j.salvarProgresso(); this.desenhar(); });
    todos('[data-torre-modo]', () => { const o = (j.save.opcoes ||= {}); o.torreRapida = !o.torreRapida; j.salvarProgresso(); this.desenhar(); });
    todos('[data-audio]', () => { document.querySelector('#audio-toggle')?.click(); this.desenhar(); });
    todos('[data-sair]', () => j.sairParaMenu());
  }
}
// Com ARTES_OPCIONAIS.itens preenchido (grade 6x6, na ordem de ITENS), a folha substitui os emojis.
let folhaItens = null;
if (ARTES_OPCIONAIS.itens && typeof Image !== 'undefined') import('./imagens.js?v=54').then(m => m.carregarArte(ARTES_OPCIONAIS.itens)).then(img => { folhaItens = img.src; }).catch(() => {});
export function iconeItem(id) {
  if (!ITENS[id]) return '❔'; if (ITENS[id].torre) return iconeTorre(ITENS[id]);
  const i = Object.keys(ITENS).indexOf(id); if (!folhaItens || i > 32) return ITENS[id].icone; // a folha tem 33 desenhos; os itens novos usam emoji
  const col = i % 6, lin = Math.floor(i / 6);
  return `<i class="sprite-item" style="background-image:url('${folhaItens}');background-position:${col * 20}% ${lin * 20}%"></i>`;
}

// ================= loja =================
// Quantas peças iguais o grupo tem, somando mochila e o que está vestido.
const contaEquip = (r, id) => r.qtd(id) + Object.values(r.d.equip).flatMap(e => Object.values(e)).filter(x => x === id).length;
export function telaLoja(root, jogo, idLoja, estoque, fechar) {
  const l = LOJAS[idLoja], r = jogo.rpg; let aviso = l.falas[Math.floor(Math.random() * l.falas.length)], modo = 'comprar';
  const render = () => {
    const venda = Object.keys(r.d.itens).filter(i => ['equip', 'uso'].includes(ITENS[i]?.tipo) && !ITENS[i].torre), lista = modo === 'comprar' ? estoque : venda, rol = root.querySelector('.menu-corpo')?.scrollTop || 0;
    root.innerHTML = `<section class="panel menu-rpg loja"><div class="menu-caixa"><header><div><b>${l.icone} ${esc(l.nome)}</b><small>${esc(l.dono)}</small></div><span class="contos">🪙 ${r.d.contos} contos</span><button type="button" data-fechar aria-label="Sair da loja">✕</button></header>
      <p class="fala-loja">“${esc(aviso)}”</p><nav><button type="button" data-modo="comprar" class="${modo === 'comprar' ? 'ativa' : ''}">🛒<span>Comprar</span></button><button type="button" data-modo="vender" class="${modo === 'vender' ? 'ativa' : ''}">💰<span>Vender</span></button></nav>
      <div class="menu-corpo"><div class="lista-itens">${lista.map(i => { const it = ITENS[i], p = modo === 'comprar' ? r.preco(i) : r.precoVenda(i), tem = modo === 'comprar' && it.tipo === 'equip' && contaEquip(r, i) >= (it.quem ? 1 : 2), serve = modo === 'comprar' && it.tipo === 'equip' && !tem ? r.d.ativos.filter(m => r.podeUsarEquip(m, i) && !r.equipDe(m)[it.espaco]).map(m => MEMBROS[m].nome) : []; return `<button type="button" data-item="${i}" ${modo === 'comprar' && (p > r.d.contos || tem) ? 'disabled' : ''}><span class="ic">${iconeItem(i)}</span><span><b>${esc(it.nome)}${r.qtd(i) ? ` <small>(tem ${r.qtd(i)})</small>` : ''}</b><small>${esc(efeitosTexto(it) || it.desc)}</small>${serve.length ? `<small class="serve">▲ Vaga livre (${ESPACOS[it.espaco].toLowerCase()}): ${esc(serve.join(', '))}</small>` : ''}${it.ef ? `<small class="bio">${esc(it.desc)}</small>` : ''}</span><em>${tem ? 'já tem' : `🪙 ${p}`}</em></button>`; }).join('') || '<p class="vazio">Nada para vender. Nem a dignidade, essa já foi.</p>'}</div></div><footer><button type="button" class="primary" data-fechar>Sair da loja</button></footer></div></section>`;
    root.querySelector('.menu-corpo').scrollTop = rol;
    root.querySelectorAll('[data-fechar]').forEach(b => { b.onclick = fechar; });
    root.querySelectorAll('[data-modo]').forEach(b => { b.onclick = () => { modo = b.dataset.modo; render(); }; });
    root.querySelectorAll('[data-item]').forEach(b => { b.onclick = () => {
      const id = b.dataset.item;
      if (modo === 'comprar') { const p = r.preco(id); if (r.d.contos < p) return; r.ganharContos(-p); r.dar(id); if (id === 'sardinha') jogo.flags.sardinhaNaMao = true; aviso = ['Fechou! Sem troca, sem choro.', 'Boa escolha. Não fui eu que fiz.', 'Leva, leva, antes que eu me arrependa.'][Math.floor(Math.random() * 3)]; }
      else { r.ganharContos(r.precoVenda(id)); r.dar(id, -1); aviso = 'Isso eu revendo pelo triplo. Digo... obrigado!'; }
      jogo.audio?.moeda?.(); jogo.salvarProgresso(); render();
    }; });
  };
  render();
}

// ================= casa do Gordão (hub) =================
export function telaHub(root, jogo, fechar) {
  const r = jogo.rpg, emCasa = jogo.cenaId === 'casa'; let recado = r.reservas.length ? 'Toque em alguém do grupo para mandar para o sofá e chamar outro.' : 'Por enquanto a turma cabe toda no grupo. Encontre mais gente por aí!';
  const render = () => {
    const card = (id, dentro) => { const m = MEMBROS[id]; return `<button type="button" data-${dentro ? 'sai' : 'entra'}="${id}" class="${dentro ? '' : 'reserva'}"><canvas data-rosto="${id}" width="96" height="96"></canvas><b>${m.fixo ? '🔒 ' : ''}${esc(m.nome)}</b><small>${id === 'cinegrafista' && !dentro ? 'filmando de fora' : esc(m.papel)}</small><i class="vida"><em style="width:${r.vida(id) * 100}%"></em></i></button>`; };
    root.innerHTML = `<section class="panel menu-rpg hub"><div class="menu-caixa"><header><div><b>${emCasa ? '🏠 Casa do Gordão' : '📣 Reunião na calçada'}</b><small>${emCasa ? 'sofá, geladeira e reunião de equipe' : 'troque quem vai no rolê. Para descansar, só em casa'}</small></div><button type="button" data-fechar aria-label="Fechar">✕</button></header><p class="fala-loja">${esc(recado)}</p>
      <div class="menu-corpo"><h3>No rolê <small>${r.d.ativos.length}/${MAX_GRUPO}</small></h3><div class="hub-grupo">${r.d.ativos.map(id => card(id, true)).join('')}${Array.from({ length: MAX_GRUPO - r.d.ativos.length }, () => '<div class="vaga">vaga livre</div>').join('')}</div>${r.d.camera ? '' : '<p class="menu-nota camera">🎥 O <b>Cinegrafista</b> vai junto, filmando. Ele não ocupa vaga.</p>'}<h3>${r.reservas.includes('cinegrafista') ? 'No sofá e atrás da câmera' : 'No sofá'}</h3><div class="hub-grupo">${r.reservas.map(id => card(id, false)).join('') || '<p class="vazio">Ninguém. O sofá agradece.</p>'}</div></div>
      <footer>${emCasa ? '<button type="button" data-descansar>🛌 Descansar<small>recupera todo mundo</small></button>' : ''}<button type="button" class="primary" data-fechar>Pronto</button></footer></div></section>`;
    root.querySelectorAll('canvas[data-rosto]').forEach(c => jogo.sprites.retrato(c, { id: c.dataset.rosto }, EXPR[c.dataset.rosto] || 'neutro'));
    root.querySelectorAll('[data-fechar]').forEach(b => { b.onclick = fechar; });
    root.querySelectorAll('[data-sai]').forEach(b => { b.onclick = () => { const id = b.dataset.sai, m = MEMBROS[id]; if (m.fixo) { recado = m.recusa[Math.floor(Math.random() * m.recusa.length)]; jogo.audio?.voz(id); } else if (!r.reservas.length) recado = 'Se ele sair, a vaga fica vazia. Traga mais alguém antes.'; else { r.trocar(id, null); recado = `${m.nome}: “${m.sai}”`; } jogo.salvarProgresso(); render(); }; });
    root.querySelectorAll('[data-entra]').forEach(b => { b.onclick = () => { const id = b.dataset.entra, m = MEMBROS[id]; if (r.d.ativos.length >= MAX_GRUPO) recado = `Grupo cheio! Só cabem ${MAX_GRUPO}. Mande alguém para o sofá primeiro.`; else { r.trocar(null, id); recado = `${m.nome}: “${m.entra}”`; jogo.flags.trocouGrupo = true; } jogo.salvarProgresso(); render(); }; });
    const cama = root.querySelector('[data-descansar]'); if (cama) cama.onclick = () => { r.descansar(); jogo.flags.dias = (jogo.flags.dias || 0) + 1; recado = ['Dormiram todos. O Cinegrafista dormiu de olho aberto.', 'Oito horas de sono em três segundos. Renovados!', 'Gordão sonhou que era médico. Acordou assustado.'][Math.floor(Math.random() * 3)]; jogo.audio?.campainha(); jogo.salvarProgresso(); render(); };
  };
  render();
}

export { MEMBROS, INIMIGOS };
