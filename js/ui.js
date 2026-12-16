// Telas e diálogos; cores de personagens vêm do JSON do capítulo.
export class InterfaceJogo {
  constructor(root) { this.root = root; }
  mostrarMenu(onContinuar, onCapitulos) {
    this.root.innerHTML = `<section class="panel"><div class="card menu-card">
      <div class="poster"><img src="./assets/capa.png" alt="Capa do grupo" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="poster-fallback" hidden><span>★</span><b>BRAULIOS</b><small>UM FILME MÉDICO<br>DE OCTAVIANO</small></div></div>
      <div class="menu-copy"><div class="eyebrow">RPG de comédia • Capítulo 1</div><h1>Braulios</h1>
      <p class="subtitle">Uma última festa. Um diagnóstico questionável. Percepção: <b>-10</b>.</p>
      <div class="menu"><button class="primary" data-go="continue">Continuar</button><button data-go="chapters">Capítulos</button></div></div>
    </div></section>`;
    this.root.querySelector('[data-go="continue"]').onclick = onContinuar;
    this.root.querySelector('[data-go="chapters"]').onclick = onCapitulos;
  }
  mostrarCapitulos(concluidos, voltar, jogarCap1) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Seleção de capítulos</div><h1>Capítulos</h1>
      <div class="chapters"><div class="chapter"><b>Capítulo 1 — O Diagnóstico ${concluidos.includes(1) ? '✓' : ''}</b><small>Disponível para jogar</small></div>
      <div class="chapter"><b>Capítulo 2 — O Reencontro com Octaviano</b><small>Em breve / Bloqueado</small></div></div>
      <button class="primary" data-start>Jogar Capítulo 1</button> <button data-back>Voltar</button></div></section>`;
    this.root.querySelector('[data-start]').onclick = jogarCap1;
    this.root.querySelector('[data-back]').onclick = voltar;
  }
  mostrarDialogo(nome, texto, avancar, paleta = {}) {
    const retro = nome === 'Narrador' ? ' retro-dialogue' : '';
    this.root.innerHTML = `<section class="dialogue${retro}" style="--dialog-border:${cor(paleta.borda, '#e7d9b9')};--dialog-name:${cor(paleta.nome, '#f6b84b')};--dialog-text:${cor(paleta.texto, '#fff')};--dialog-highlight:${cor(paleta.destaque, '#ffe28a')}"><canvas id="dialog-portrait" width="48" height="48" aria-label="Retrato do personagem"></canvas><div class="dialogue-copy"><div class="speaker">${escapar(nome)}</div><div class="line">${escapar(texto).replace(/\n/g, '<br>')}</div><div class="hint">E / ESPAÇO · continuar</div></div></section>`;
    this.root.querySelector('.dialogue').onclick = avancar;
    return this.root.querySelector('#dialog-portrait');
  }
  mostrarConclusao(voltarMenu) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Capítulo salvo</div><h1>Capítulo 1 Concluído!</h1>
      <p class="subtitle">Rodrigo saiu da clínica com um diagnóstico dramático e nenhuma pergunta respondida.<br><b>Próximo passo: Recrutar o Octaviano (Capítulo 2).</b></p>
      <button class="primary" data-menu>Voltar ao menu</button></div></section>`;
    this.root.querySelector('[data-menu]').onclick = voltarMenu;
  }
  limpar() { this.root.innerHTML = ''; }
}
function cor(valor, fallback) { return /^#[0-9a-f]{3,8}$/i.test(valor || '') ? valor : fallback; }
function escapar(texto) { return String(texto).replace(/[&<>"']/g, letra => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[letra])); }
