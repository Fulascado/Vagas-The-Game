// Sons e chiptune gerados na hora. As músicas gravadas ficam em musicas.js.
import { MUSICAS } from './musicas.js?v=49';
import { VERSAO } from './imagens.js?v=49';

export class AudioJogo {
  constructor() {
    this.ctx = null; this.master = null; this.musicGain = null; this.timer = null;
    // Volume geral. O alto-falante do celular é fraco e precisa de bem mais que o computador.
    this.volume = window.matchMedia?.('(pointer: coarse)').matches ? 0.7 : 0.22;
    this.mutado = false; this.cena = 'casa'; this.passo = 0;
    this.padroes = {
      casa: { bpm: 112, notas: [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 988, 880, 784, 659, 587] },
      clinica: { bpm: 96, notas: [392, 466, 554, 466, 370, 440, 523, 440, 349, 415, 494, 415, 370, 466, 554, 466] },
      cidade: { bpm: 108, notas: [440, 554, 659, 554, 392, 494, 587, 494, 440, 523, 659, 784, 659, 587, 523, 494] },
      batalha: { bpm: 138, notas: [523, 659, 784, 988, 784, 659, 587, 740, 880, 1175, 880, 740, 494, 622, 740, 988] },
      boss: { bpm: 156, notas: [392, 523, 659, 784, 659, 523, 440, 587, 698, 880, 698, 587, 349, 466, 587, 784] },
      augusta: { bpm: 104, notas: [330,0,392,440,0,392,330,294,330,0,494,440,0,392,294,0], baixo: [82,0,82,123,0,82,98,0,82,0,82,123,0,98,73,0] },
      calcadao: { bpm: 120, notas: [659,0,784,880,0,784,659,587,523,0,659,784,0,659,587,494], baixo: [131,0,196,131,0,196,165,0,110,0,165,110,0,165,123,0] },
      arena: { bpm: 126, notas: [392,392,523,0,392,392,587,0,523,494,440,494,392,0,392,0], baixo: [98,0,98,0,131,0,131,0,110,0,110,0,98,98,147,0] },
      five_kings: { bpm: 132, notas: [523,0,659,523,784,0,659,0,587,0,698,587,880,784,698,587], baixo: [131,196,131,196,165,196,131,196,147,220,147,220,196,0,196,0] },
      shopping: { bpm: 92, notas: [784,0,988,880,784,0,659,0,698,0,880,784,698,0,587,0], baixo: [131,0,165,196,0,165,131,0,117,0,147,175,0,147,117,0] },
      country: { bpm: 144, notas: [392,494,587,494,659,587,494,392,440,523,659,523,587,494,440,392], baixo: [98,147,98,147,131,196,131,196,110,165,110,165,147,220,98,147] },
      casarao: { bpm: 112, notas: [330,0,415,494,0,415,523,494,0,440,0,392,370,0,330,0], baixo: [82,0,123,0,82,0,131,123,110,0,165,0,123,0,98,0] },
      centro: { bpm: 98, notas: [294,0,349,0,440,392,0,349,294,0,262,0,330,0,294,0], baixo: [73,0,73,110,0,73,87,0,65,0,65,98,0,110,73,0] },
      galeria: { bpm: 152, notas: [330,330,392,330,440,392,330,0,294,294,349,294,392,349,294,0], baixo: [82,82,82,82,98,98,82,82,73,73,73,73,87,87,73,73] },
      hotline: { bpm: 128, notas: [440,0,0,440,523,0,440,0,392,0,0,392,494,0,587,0], baixo: [55,110,55,110,55,110,65,131,49,98,49,98,62,123,73,147] },
      laje: { bpm: 118, notas: [523,0,659,784,0,659,587,0,494,0,587,698,0,587,523,0], baixo: [131,0,131,196,0,131,147,0,123,0,123,185,0,147,131,0] },
      // Temas da tela inicial e das fitas antigas: mais lentos e macios.
      titulo: { bpm: 84, onda: 'triangle', ganho: 1.5, notas: [392,0,494,587,0,784,0,740,659,0,587,494,0,440,494,0], baixo: [98,0,147,0,98,0,147,0,82,0,123,0,110,0,147,0] },
      memoria: { bpm: 66, onda: 'sine', ganho: 2, notas: [523,0,659,0,784,0,659,0,494,0,587,0,784,0,0,0,440,0,523,0,659,0,523,0,392,0,494,0,587,0,0,0], baixo: [131,0,0,0,196,0,0,0,123,0,0,0,196,0,0,0,110,0,0,0,165,0,0,0,98,0,0,0,147,0,0,0] },
      bar_oz: { bpm: 96, notas: [392,0,494,587,0,659,587,494,349,0,440,523,0,587,523,440], baixo: [98,0,147,196,0,147,165,147,87,0,131,175,0,131,147,131] }
    };
  }
  iniciar() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      // No iPhone, toca mesmo com a chave lateral no silencioso (iOS recente).
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* sem suporte */ }
      this.ctx = new AudioContext(); this.master = this.ctx.createGain(); this.master.gain.value = this.mutado ? 0 : this.volume; this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.7; this.musicGain.connect(this.master);
      this.gravada = this.ctx.createGain(); this.gravada.connect(this.musicGain); this.trocarMusica();
    }
    // Sem esperar: no iPhone essa promessa pode nunca terminar. O estado lá também pode ser 'interrupted'.
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  setCena(cena) {
    const proxima = this.padroes[cena] || MUSICAS[cena] ? cena : 'casa';
    if (proxima === this.cena) return;
    const agora = MUSICAS[this.cena]?.arquivo; this.cena = proxima;
    if (agora && this.fonte && MUSICAS[proxima]?.arquivo === agora) { this.abrir(MUSICAS[proxima]); return; } // mesma faixa com outro nome: segue tocando
    this.tensao(false);
    if (this.ctx) this.trocarMusica();
  }
  // Toca a gravação da cena, se houver. Sem arquivo ou sem internet, fica a versão de videogame.
  async trocarMusica() {
    const cena = this.cena, m = MUSICAS[cena]; window.clearTimeout(this.timer); this.timer = null; this.soltarGravacao();
    if (!m) { this.tocarLoop(); return; }
    try {
      const som = await this.carregarMusica(m.arquivo); if (this.cena !== cena || this.fonte) return;
      const t = this.ctx.currentTime, f = this.ctx.createBufferSource(), g = this.ctx.createGain(); f.buffer = som; f.loop = true; const de = m.entrada ?? 0.5; f.loopStart = de; f.loopEnd = de + m.volta; const volta = this.paradas?.get(m.arquivo) ?? (m.entrada ? 0 : 0.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(m.ganho ?? 0.75, t + 0.35); const p = this.ctx.createBiquadFilter(); p.type = 'lowpass'; p.Q.value = 0.4; p.frequency.value = m.abafada || 20000; f.connect(p); p.connect(g); g.connect(this.gravada); f.start(t, volta); this.fonte = { f, g, p, arquivo: m.arquivo, de, volta: m.volta, t0: t - volta }; if (this.tenso) f.playbackRate.value = 1.07;
    } catch (e) { console.warn('música', m.arquivo, e); if (this.cena === cena && !this.timer) this.tocarLoop(); }
  }
  // Abre (ou abafa) a faixa que já está tocando: é a porta do bar abrindo quando a briga começa.
  abrir(m) {
    const { g, p } = this.fonte, t = this.ctx.currentTime; this.tensao(false);
    p.frequency.cancelScheduledValues(t); p.frequency.setValueAtTime(p.frequency.value, t); p.frequency.exponentialRampToValueAtTime(m.abafada || 20000, t + (m.abafada ? 1.6 : 0.5));
    g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(m.ganho ?? 0.75, t, 0.25);
  }
  // Segunda fase do chefe: a música acelera um pouco.
  tensao(sim) { this.tenso = sim; const f = this.fonte?.f; if (f) f.playbackRate.setTargetAtTime(sim ? 1.07 : 1, this.ctx.currentTime, 0.4); }
  soltarGravacao() {
    const x = this.fonte; this.fonte = null; if (!x) return; const t = this.ctx.currentTime;
    // Guarda onde parou: depois da briga, a música do lugar continua dali. As de luta sempre começam do começo.
    if (!/luta|chefe/.test(x.arquivo)) { const s = t - x.t0; (this.paradas ||= new Map()).set(x.arquivo, s < x.de + x.volta ? s : x.de + (s - x.de) % x.volta); }
    x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, 0.18); x.f.stop(t + 1);
  }
  // Guarda as duas últimas músicas: cada uma ocupa uns 16 MB de memória depois de aberta.
  carregarMusica(arquivo) {
    const c = this.abertas ||= new Map(); let p = c.get(arquivo); c.delete(arquivo);
    p ||= fetch(`./assets/musicas/${arquivo}?v=${VERSAO}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, ruim) => this.ctx.decodeAudioData(b, ok, ruim)));
    c.set(arquivo, p); p.catch(() => c.delete(arquivo)); while (c.size > 2) c.delete(c.keys().next().value); return p;
  }
  // Abaixa a gravação enquanto alguém fala.
  abaixar() { if (!this.gravada || this.musicaPausada) return; const g = this.gravada.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.5, t, 0.08); g.setTargetAtTime(1, t + 2.4, 0.5); }
  setMutado(valor) { this.mutado = valor; if (this.master) this.master.gain.setTargetAtTime(valor ? 0 : this.volume, this.ctx.currentTime, 0.025); }
  // Aba escondida ou celular no bolso: para o som sem mexer no botão de mudo.
  dormir() { try { this.ctx?.suspend?.(); } catch { /* sem suporte */ } }
  clic() { this.beep(1750, 0.025, 'square', 0.05); window.setTimeout(() => this.beep(1150, 0.03, 'square', 0.05), 70); }
  corda() { this.deslize(330, 900, 0.09, 'sawtooth', 0.12); window.setTimeout(() => this.beep(196, 0.5, 'triangle', 0.09), 90); }
  claquete() { this.beep(1900, 0.03, 'square', 0.09); this.ruido(0.09, 2200, 0.16); }
  trinco() { this.beep(240, 0.05, 'square', 0.09); window.setTimeout(() => this.beep(160, 0.08, 'square', 0.09), 110); }
  portao() { this.deslize(120, 64, 0.5, 'sawtooth', 0.07); window.setTimeout(() => this.ruido(0.16, 420, 0.14), 470); }
  alternarMute() { this.setMutado(!this.mutado); return this.mutado; }
  tocarLoop() {
    let indice = 0;
    const tocarNota = () => {
      if (!this.ctx) return;
      if (this.ctx.state !== 'running') { this.timer = window.setTimeout(tocarNota, 200); return; }
      if (this.musicaPausada) { this.timer = window.setTimeout(tocarNota, 200); return; }
      const padrao = this.padroes[this.cena] || this.padroes[MUSICAS[this.cena]?.reserva] || this.padroes.casa;
      const freq = padrao.notas[indice++ % padrao.notas.length];
      const agora = this.ctx.currentTime;
      if (!freq) { this.timer = window.setTimeout(tocarNota, 60000 / padrao.bpm / 2); return; }
      const osc = this.ctx.createOscillator(), env = this.ctx.createGain();
      const longa = padrao.onda ? 3.4 : 1; // temas macios seguram a nota
      osc.type = padrao.onda || 'square'; osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, agora); env.gain.exponentialRampToValueAtTime(0.12 * (padrao.ganho || 1), agora + 0.012 * longa); env.gain.exponentialRampToValueAtTime(0.0001, agora + 0.16 * longa);
      osc.connect(env); env.connect(this.musicGain); osc.start(agora); osc.stop(agora + 0.17 * longa);
      if (padrao.baixo && freq) {
        const baixo=this.ctx.createOscillator(), bg=this.ctx.createGain();
        baixo.type='triangle'; baixo.frequency.value=padrao.baixo[(indice-1)%padrao.baixo.length];
        bg.gain.setValueAtTime(.0001,agora); bg.gain.exponentialRampToValueAtTime(.075,agora+.025); bg.gain.exponentialRampToValueAtTime(.0001,agora+.28);
        baixo.connect(bg);bg.connect(this.musicGain);baixo.start(agora);baixo.stop(agora+.29);
        if ((indice-1)%4===2) { const acorde=this.ctx.createOscillator(), ag=this.ctx.createGain();acorde.type='triangle';acorde.frequency.value=freq/2;ag.gain.setValueAtTime(.0001,agora+.035);ag.gain.exponentialRampToValueAtTime(.035,agora+.055);ag.gain.exponentialRampToValueAtTime(.0001,agora+.22);acorde.connect(ag);ag.connect(this.musicGain);acorde.start(agora+.035);acorde.stop(agora+.23); }
      }
      this.timer = window.setTimeout(tocarNota, 60000 / padrao.bpm / 2);
    };
    tocarNota();
  }
  beep(freq = 700, duracao = 0.07, onda = 'square', volume = 0.12) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const agora = this.ctx.currentTime, osc = this.ctx.createOscillator(), env = this.ctx.createGain();
    osc.type = onda; osc.frequency.setValueAtTime(freq, agora);
    env.gain.setValueAtTime(0.0001, agora); env.gain.exponentialRampToValueAtTime(volume, agora + 0.008); env.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);
    osc.connect(env); env.connect(this.master); osc.start(agora); osc.stop(agora + duracao + 0.01);
  }
  voz(id) {
    this.abaixar();
    const tons = { rodrigo: 390, esposa: 660, enfermeira: 660, medico: 820, cinegrafista: 590, narrador: 480, octaviano: 455, panfleteiro: 740, vendedor_oculos: 910, tio_amendoim: 620, bebado: 270, morador_rua: 350, danilo: 520, lusga: 430, tiao: 300, cobrador: 250, coach: 700, rifa: 560, dona_cida: 640, seu_nonato: 240, seguranca: 180, locutor: 800, berenice: 300, soraia: 760, shirley: 420, baleiro: 480, profeta: 690, filosofo_augusta: 230, raul: 260, caramelo: 330, pombo: 950, gato: 880, muriludo: 500, rei_five: 160, sudito: 670, wallacke: 280, mitsunga: 610, fanatico: 720, peao: 220, moca_bombom: 750, porteiro: 210, evandrildo: 130, mimosa: 140, pradola: 360, zelington: 400, leao_chacara: 120, garcom_comanda: 290, marido_fuga: 640, dona_neide: 620, madame_su: 540, suellen: 700, genival: 230, samara: 660, dj_tubo: 190, conde_loop: 150, vampiro: 340, alternativo: 580, cara_pelado: 450, morgana_lista: 520, seu_valvula: 240, estatua_viva: 600, morcego: 990, marreteiro: 730, bia_laje: 710, dona_rute: 560, filipo: 370, cleitovisque: 240, orc: 130, elfo: 690, mula: 210, capivara: 170, duende: 860, minotauro: 120, esqueleto: 780, dragao: 320, muda_brava: 900, vaso: 150, tia_raiz: 280, seu_rolo: 420, brisa: 560, dona_zica: 640, capacete: 720, pedala: 500, fiscal: 300, livro: 200, tomate: 830, cogumelo: 670, espantalho: 260, fantasma: 340, slime: 190, dono: 90, mimico: 230 };
    this.beep(tons[id] || 500, 0.055, 'square', 0.055);
  }
  pausarMusica(sim) { this.musicaPausada = sim; if (this.gravada) { const t = this.ctx.currentTime; this.gravada.gain.cancelScheduledValues(t); this.gravada.gain.setTargetAtTime(sim ? 0 : 1, t, 0.12); } }
  // Batida da dancinha: 16 passos por compasso, com bumbo, caixa e grave.
  batida(passo) {
    const p = passo % 16;
    if ([0, 3, 6, 8, 11].includes(p)) this.deslize(150, 45, 0.16, 'sine', 0.3);
    if (p === 4 || p === 12) this.ruido(0.12, 1800, 0.16);
    if (p % 2 === 0) this.ruido(0.03, 6000, 0.045);
    const grave = [110, 0, 0, 110, 0, 0, 131, 0, 98, 0, 0, 98, 0, 147, 0, 0][p]; if (grave) this.beep(grave, 0.13, 'triangle', 0.14);
    if (passo % 32 >= 16) { const n = [659, 0, 587, 0, 523, 0, 587, 659, 0, 784, 0, 659, 587, 0, 523, 0][p]; if (n) this.beep(n, 0.09, 'square', 0.035); }
  }
  deslize(de, para, dur, onda = 'sine', volume = 0.15) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = onda; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(para, t + dur);
    g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  ruido(dur, corte, volume) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = b; f.type = corte > 3000 ? 'highpass' : 'bandpass'; f.frequency.value = corte; g.gain.value = volume; s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  }
  pum(forca = 1) { const b = 95 + Math.random() * 60; this.deslize(b, b * 0.55, 0.12 + forca * 0.28, 'sawtooth', 0.07 + forca * 0.09); this.ruido(0.1 + forca * 0.15, 260, 0.1 * forca); }
  motor() { for (let i = 0; i < 4; i++) window.setTimeout(() => { this.deslize(70 + i * 22, 150 + i * 30, 0.13, 'sawtooth', 0.16); }, i * 110); }
  mugido() { this.deslize(170, 120, 0.5, 'sawtooth', 0.12); window.setTimeout(() => this.deslize(130, 95, 0.5, 'sawtooth', 0.1), 420); }
  corneta() { for (const d of [0, 170, 340]) window.setTimeout(() => this.deslize(466, 440, 0.13, 'sawtooth', 0.11), d); window.setTimeout(() => this.deslize(466, 452, 0.5, 'sawtooth', 0.11), 520); }
  moeda() { this.beep(988, 0.05, 'square', 0.06); window.setTimeout(() => this.beep(1319, 0.12, 'square', 0.06), 60); }
  latido() { this.deslize(420, 180, 0.12, 'sawtooth', 0.13); window.setTimeout(() => this.deslize(460, 190, 0.13, 'sawtooth', 0.13), 190); }
  telefone() { for (const d of [0, 120, 240, 360]) window.setTimeout(() => this.beep(d % 240 ? 900 : 1100, 0.1, 'square', 0.07), d); }
  // Três notas de violão triste
  violao() { [220, 262, 330, 440, 330, 262].forEach((n, i) => window.setTimeout(() => this.beep(n, 0.5, 'triangle', 0.1), i * 170)); }
  derrota() { [392, 349, 311, 233].forEach((n, i) => window.setTimeout(() => this.beep(n, 0.24, 'triangle', 0.12), i * 190)); }
  passoSom() { this.passo++; if (this.passo % 2 === 0) this.beep(95, 0.045, 'triangle', 0.045); }
  goleCafe() { this.beep(440, 0.08, 'sine', 0.07); window.setTimeout(() => this.beep(330, 0.13, 'sine', 0.08), 95); }
  pistaIgnorada() { this.beep(880, 0.055, 'square', 0.07); window.setTimeout(() => this.beep(330, 0.11, 'square', 0.065), 75); }
  campainha() { this.beep(988, 0.12, 'square', 0.09); window.setTimeout(() => this.beep(1318, 0.16, 'square', 0.08), 130); }
  miado() { if (!this.ctx || this.ctx.state !== 'running') return; const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(980,t+.12);o.frequency.exponentialRampToValueAtTime(440,t+.38);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+.41); }
  tocarSomEquipar() { this.beep(523,.12,'square',.08);window.setTimeout(()=>this.beep(659,.12,'square',.08),110);window.setTimeout(()=>this.beep(784,.14,'square',.085),220);window.setTimeout(()=>this.beep(1046,.28,'square',.09),345); }
  porta() { this.beep(170, 0.09, 'triangle', 0.09); window.setTimeout(() => this.beep(120, 0.12, 'triangle', 0.08), 80); }
  chaveBanheiro() { this.beep(1450, 0.045, 'square', 0.07); window.setTimeout(() => this.beep(840, 0.11, 'triangle', 0.075), 65); }
  nargas() { this.beep(180, 0.18, 'triangle', 0.07); window.setTimeout(() => this.beep(260, 0.2, 'sine', 0.05), 180); }
  puxadaNargas() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const agora = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator(), ganho = this.ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(115 + i * 24, agora + i * 0.11);
      osc.frequency.exponentialRampToValueAtTime(58 + i * 10, agora + i * 0.11 + 0.13);
      ganho.gain.setValueAtTime(0.0001, agora + i * 0.11); ganho.gain.exponentialRampToValueAtTime(0.12, agora + i * 0.11 + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, agora + i * 0.11 + 0.16);
      osc.connect(ganho); ganho.connect(this.master); osc.start(agora + i * 0.11); osc.stop(agora + i * 0.11 + 0.17);
    }
    const tamanho = Math.floor(this.ctx.sampleRate * 0.32), buffer = this.ctx.createBuffer(1, tamanho, this.ctx.sampleRate);
    const amostras = buffer.getChannelData(0);
    for (let i = 0; i < tamanho; i++) amostras[i] = (Math.random() * 2 - 1) * (1 - i / tamanho);
    const ruido = this.ctx.createBufferSource(), filtro = this.ctx.createBiquadFilter(), envelope = this.ctx.createGain();
    ruido.buffer = buffer; filtro.type = 'lowpass'; filtro.frequency.setValueAtTime(1400, agora); filtro.frequency.exponentialRampToValueAtTime(240, agora + 0.3);
    envelope.gain.setValueAtTime(0.0001, agora); envelope.gain.exponentialRampToValueAtTime(0.075, agora + 0.035); envelope.gain.exponentialRampToValueAtTime(0.0001, agora + 0.32);
    ruido.connect(filtro); filtro.connect(envelope); envelope.connect(this.master); ruido.start(agora); ruido.stop(agora + 0.33);
  }
  descarga() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const agora = this.ctx.currentTime, tamanho = Math.floor(this.ctx.sampleRate * 0.95);
    const buffer = this.ctx.createBuffer(1, tamanho, this.ctx.sampleRate), amostras = buffer.getChannelData(0);
    for (let i = 0; i < tamanho; i++) amostras[i] = Math.random() * 2 - 1;
    const ruido = this.ctx.createBufferSource(), filtro = this.ctx.createBiquadFilter(), envelope = this.ctx.createGain();
    ruido.buffer = buffer; filtro.type = 'lowpass'; filtro.frequency.setValueAtTime(1700, agora); filtro.frequency.exponentialRampToValueAtTime(170, agora + 0.82);
    envelope.gain.setValueAtTime(0.0001, agora); envelope.gain.exponentialRampToValueAtTime(0.18, agora + 0.05); envelope.gain.setValueAtTime(0.09, agora + 0.55); envelope.gain.exponentialRampToValueAtTime(0.0001, agora + 0.95);
    ruido.connect(filtro); filtro.connect(envelope); envelope.connect(this.master); ruido.start(agora); ruido.stop(agora + 0.96);
    window.setTimeout(() => this.beep(128, 0.24, 'sine', 0.11), 760);
  }
  ataqueHit() { this.beep(180, 0.09, 'square', 0.13); window.setTimeout(() => this.beep(110, 0.11, 'triangle', 0.1), 55); }
  critico() { this.beep(740, 0.08, 'square', 0.12); window.setTimeout(() => this.beep(1046, 0.16, 'square', 0.12), 75); }
  impacto() { this.beep(88, 0.07, 'square', 0.2); this.beep(52, 0.13, 'triangle', 0.3); }
  esquiva() { this.beep(980, 0.09, 'triangle', 0.09); window.setTimeout(() => this.beep(1320, 0.1, 'sine', 0.08), 75); }
  vitoriaBatalha() { this.beep(523, 0.1, 'square', 0.1); window.setTimeout(() => this.beep(659, 0.1, 'square', 0.1), 100); window.setTimeout(() => this.beep(784, 0.22, 'square', 0.11), 205); }
}
