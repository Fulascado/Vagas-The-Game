// Sons e chiptune procedural: nenhum arquivo de áudio é necessário.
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
      batalha: { bpm: 138, notas: [523, 659, 784, 988, 784, 659, 587, 740, 880, 1175, 880, 740, 494, 622, 740, 988] }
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
      this.tocarLoop();
    }
    // Sem esperar: no iPhone essa promessa pode nunca terminar. O estado lá também pode ser 'interrupted'.
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  setCena(cena) {
    const proxima = this.padroes[cena] ? cena : 'casa';
    if (proxima === this.cena) return;
    this.cena = proxima;
    if (this.ctx && this.timer) { window.clearTimeout(this.timer); this.timer = null; this.tocarLoop(); }
  }
  setMutado(valor) { this.mutado = valor; if (this.master) this.master.gain.setTargetAtTime(valor ? 0 : this.volume, this.ctx.currentTime, 0.025); }
  alternarMute() { this.setMutado(!this.mutado); return this.mutado; }
  tocarLoop() {
    let indice = 0;
    const tocarNota = () => {
      if (!this.ctx) return;
      if (this.ctx.state !== 'running') { this.timer = window.setTimeout(tocarNota, 200); return; }
      const padrao = this.padroes[this.cena];
      const freq = padrao.notas[indice++ % padrao.notas.length];
      const agora = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), env = this.ctx.createGain();
      osc.type = 'square'; osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, agora); env.gain.exponentialRampToValueAtTime(0.12, agora + 0.012); env.gain.exponentialRampToValueAtTime(0.0001, agora + 0.16);
      osc.connect(env); env.connect(this.musicGain); osc.start(agora); osc.stop(agora + 0.17);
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
    const tons = { rodrigo: 390, esposa: 660, enfermeira: 660, medico: 820, cinegrafista: 590, narrador: 480, octaviano: 455, panfleteiro: 740, vendedor_oculos: 910, tio_amendoim: 620, bebado: 270, morador_rua: 350 };
    this.beep(tons[id] || 500, 0.055, 'square', 0.055);
  }
  passoSom() { this.passo++; if (this.passo % 2 === 0) this.beep(95, 0.045, 'triangle', 0.045); }
  goleCafe() { this.beep(440, 0.08, 'sine', 0.07); window.setTimeout(() => this.beep(330, 0.13, 'sine', 0.08), 95); }
  pistaIgnorada() { this.beep(880, 0.055, 'square', 0.07); window.setTimeout(() => this.beep(330, 0.11, 'square', 0.065), 75); }
  campainha() { this.beep(988, 0.12, 'square', 0.09); window.setTimeout(() => this.beep(1318, 0.16, 'square', 0.08), 130); }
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
  esquiva() { this.beep(980, 0.09, 'triangle', 0.09); window.setTimeout(() => this.beep(1320, 0.1, 'sine', 0.08), 75); }
  vitoriaBatalha() { this.beep(523, 0.1, 'square', 0.1); window.setTimeout(() => this.beep(659, 0.1, 'square', 0.1), 100); window.setTimeout(() => this.beep(784, 0.22, 'square', 0.11), 205); }
}
