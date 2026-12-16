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
    this.root.innerHTML = `<section class="dialogue${retro}" style="--dialog-border:${cor(paleta.borda, '#e7d9b9')};--dialog-name:${cor(paleta.nome, '#f6b84b')};--dialog-text:${cor(paleta.texto, '#fff')};--dialog-highlight:${cor(paleta.destaque, '#ffe28a')}"><canvas id="dialog-portrait" width="48" height="48" aria-label="Retrato do personagem"></canvas><div class="dialogue-copy"><div class="speaker">${escapar(nome)}</div><div class="line">${escapar(texto).replace(/\n/g, '<br>')}</div><div class="hint">Clique / A / E / ESPAÇO · continuar</div></div></section>`;
    this.root.querySelector('.dialogue').onclick = avancar;
    return this.root.querySelector('#dialog-portrait');
  }
  mostrarConclusao(voltarMenu, resumo = {}) {
    const ignoradas = Number(resumo.pistasIgnoradas) || 0, total = Number(resumo.totalPistas) || 0;
    this.root.innerHTML = `<section class="panel victory-panel"><div class="card victory-card"><div class="eyebrow">Diagnóstico oficial: inconclusivo</div><h1>CAPÍTULO 1 CONCLUÍDO<br><span>— O DIAGNÓSTICO —</span></h1>
      <div class="stats-grid"><div><small>Tempo de vida restante</small><b>1 churrasco na Braulios</b></div><div><small>Pistas óbvias ignoradas</small><b>${ignoradas}/${total}</b></div><div><small>Desconfiança de ser um filme</small><b>0%</b></div></div>
      <h2>Próximos capítulos <small>bloqueados</small></h2><ul class="locked-preview"><li>Cap. 2: Octaviano</li><li>Cap. 3: Zelington &amp; Muriludo</li><li>Cap. 4: Lusga, Pradola &amp; Grilo</li><li>Cap. Final: A Festa na Braulios</li></ul>
      <div class="victory-actions"><button class="primary" data-copy>Copiar convite para o WhatsApp</button><button data-menu>Voltar ao menu</button></div><div class="copy-feedback" data-copy-feedback role="status" aria-live="polite"></div></div></section>`;
    this.root.querySelector('[data-menu]').onclick = voltarMenu;
    this.root.querySelector('[data-copy]').onclick = async () => {
      const mensagem = `Terminei o Capítulo 1 de Braulios e ignorei ${ignoradas}/${total} pistas óbvias. Vem jogar e tentar perceber mais que eu! ${window.location.href}`;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(mensagem);
        else copiarComSelecao(mensagem);
        this.root.querySelector('[data-copy-feedback]').textContent = 'Copiado! Agora é só colar no WhatsApp.';
      } catch {
        try { copiarComSelecao(mensagem); this.root.querySelector('[data-copy-feedback]').textContent = 'Copiado! Agora é só colar no WhatsApp.'; }
        catch { this.root.querySelector('[data-copy-feedback]').textContent = 'Não deu para copiar automaticamente. Copie o link da barra do navegador.'; }
      }
    };
  }
  limpar() { this.root.innerHTML = ''; }
}
function cor(valor, fallback) { return /^#[0-9a-f]{3,8}$/i.test(valor || '') ? valor : fallback; }
function escapar(texto) { return String(texto).replace(/[&<>"']/g, letra => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[letra])); }
function copiarComSelecao(texto) {
  const campo = document.createElement('textarea'); campo.value = texto; campo.setAttribute('readonly', '');
  campo.style.position = 'fixed'; campo.style.opacity = '0'; document.body.appendChild(campo); campo.select();
  const copiou = document.execCommand('copy'); campo.remove(); if (!copiou) throw new Error('A cópia não foi autorizada pelo navegador.');
}
