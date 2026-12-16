// Sons e chiptune procedural: nenhum arquivo de áudio é necessário.
export class AudioJogo {
  constructor() {
    this.ctx = null; this.master = null; this.musicGain = null; this.timer = null;
    this.mutado = false; this.cena = 'casa'; this.passo = 0;
    this.padroes = {
      casa: { bpm: 112, notas: [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 988, 880, 784, 659, 587] },
      clinica: { bpm: 96, notas: [392, 466, 554, 466, 370, 440, 523, 440, 349, 415, 494, 415, 370, 466, 554, 466] }
    };
  }
  async iniciar() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext(); this.master = this.ctx.createGain(); this.master.gain.value = this.mutado ? 0 : 0.22; this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.3; this.musicGain.connect(this.master);
      this.tocarLoop();
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }
  setCena(cena) {
    const proxima = cena === 'clinica' ? 'clinica' : 'casa';
    if (proxima === this.cena) return;
    this.cena = proxima;
    if (this.ctx && this.timer) { window.clearTimeout(this.timer); this.timer = null; this.tocarLoop(); }
  }
  setMutado(valor) { this.mutado = valor; if (this.master) this.master.gain.setTargetAtTime(valor ? 0 : 0.22, this.ctx.currentTime, 0.025); }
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
    const tons = { rodrigo: 390, esposa: 660, enfermeira: 660, medico: 820, cinegrafista: 590, narrador: 480 };
    this.beep(tons[id] || 500, 0.055, 'square', 0.055);
  }
  passoSom() { this.passo++; if (this.passo % 2 === 0) this.beep(95, 0.045, 'triangle', 0.045); }
  goleCafe() { this.beep(440, 0.08, 'sine', 0.07); window.setTimeout(() => this.beep(330, 0.13, 'sine', 0.08), 95); }
  pistaIgnorada() { this.beep(880, 0.055, 'square', 0.07); window.setTimeout(() => this.beep(330, 0.11, 'square', 0.065), 75); }
}
