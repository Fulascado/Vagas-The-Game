// Telas e diálogos; cores de personagens vêm do JSON do capítulo.
export class InterfaceJogo {
  constructor(root) { this.root = root; }
  mostrarMenu(onContinuar, onCapitulos) {
    this.root.innerHTML = `<section class="panel"><div class="card menu-card">
      <div class="poster"><img src="./assets/capa.png" alt="Capa do grupo" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="poster-fallback" hidden><span>★</span><b>BRAULIOS</b><small>UM FILME MÉDICO<br>DE OCTAVIANO</small></div></div>
      <div class="menu-copy"><div class="eyebrow">RPG de comédia • Capítulos 1 e 2</div><h1>Braulios</h1>
      <p class="subtitle">Uma última festa. Um diagnóstico questionável. Percepção: <b>-10</b>.</p>
      <div class="menu"><button class="primary" data-go="continue">Continuar</button><button data-go="chapters">Capítulos</button></div></div>
    </div></section>`;
    this.root.querySelector('[data-go="continue"]').onclick = onContinuar;
    this.root.querySelector('[data-go="chapters"]').onclick = onCapitulos;
  }
  mostrarCapitulos(concluidos, voltar, jogarCap1, jogarCap2 = jogarCap1) {
    const cap2Liberado = concluidos.includes(1);
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Seleção de capítulos</div><h1>Capítulos</h1>
      <div class="chapters"><div class="chapter"><b>Capítulo 1 — O Diagnóstico ${concluidos.includes(1) ? '✓' : ''}</b><small>Disponível para jogar</small></div>
      <div class="chapter"><b>Capítulo 2 — Em Busca dos Velhos Amigos</b><small>${cap2Liberado ? 'Disponível para jogar' : 'Bloqueado — conclua o Capítulo 1'}</small></div></div>
      <div class="chapter-actions"><button class="primary" data-start>Jogar Capítulo 1</button><button data-start-cap2 ${cap2Liberado ? '' : 'disabled'}>Jogar Capítulo 2</button></div><button data-back>Voltar</button></div></section>`;
    this.root.querySelector('[data-start]').onclick = jogarCap1;
    this.root.querySelector('[data-start-cap2]').onclick = jogarCap2;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarCarregando(titulo) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Carregando…</div><h1>${escapar(titulo)}</h1></div></section>`;
  }
  mostrarErro(texto, voltar) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Deu ruim, mermão</div><h1>Não deu para abrir o capítulo</h1><p class="subtitle">${escapar(texto)}</p><button class="primary" data-back>Voltar ao menu</button></div></section>`;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarPainelAmigos(fechar) {
    const amigos = ['Zelington', 'Muriludo', 'Lusga', 'Pradola', 'Grilo'];
    this.root.innerHTML = `<section class="panel friends-panel"><div class="card friends-card"><div class="eyebrow">Arquivo de investigação do Octaviano</div><h1>VELHOS AMIGOS</h1><p class="subtitle">PARADEIRO DESCONHECIDO</p><div class="friends-grid">${amigos.map(nome => `<div class="friend-card"><span>?</span><b>${nome}</b><small>sem notícias</small></div>`).join('')}</div><button class="primary" data-ok>Vamos procurar</button></div></section>`;
    this.root.querySelector('[data-ok]').onclick = fechar;
  }

  mostrarMinigameNargas(estado, puxar, fechar) {
    this.root.innerHTML = `<section class="nargas-screen"><div class="nargas-panel"><div class="eyebrow">MINIGAME • CARVÃO NO PONTO</div><h2>Puxada Perfeita</h2><p class="nargas-round" data-round></p><div class="nargas-meter"><i class="good-zone good-left"></i><i class="good-zone good-right"></i><i class="coal-zone"></i><b class="nargas-marker" data-marker></b></div><p class="nargas-result" data-result>Trave o marcador dentro da zona dourada: Carvão no Ponto.</p><div class="nargas-actions"><button class="primary" data-puff>Puxar! <kbd>E</kbd></button><button data-finish hidden>Continuar</button></div><small>Também vale Espaço ou toque. Três puxadas e a etapa fica concluída.</small></div></section>`;
    this.root.querySelector('[data-puff]').onclick = puxar;
    this.root.querySelector('[data-finish]').onclick = fechar;
    this.atualizarMinigameNargas(estado);
  }

  atualizarMinigameNargas(estado) {
    const marcador = this.root.querySelector('[data-marker]');
    if (!marcador) return;
    marcador.style.left = `${Math.max(0, Math.min(100, estado.posicao * 100))}%`;
    const rodada = this.root.querySelector('[data-round]');
    if (rodada) rodada.textContent = estado.concluido ? `Placar das puxadas: ${estado.pontos} pts` : `PUXADA ${estado.rodada} / 3  •  PONTOS ${estado.pontos}`;
    const resultado = this.root.querySelector('[data-result]');
    if (resultado && estado.mensagem) resultado.textContent = estado.mensagem;
    const puxar = this.root.querySelector('[data-puff]');
    const fechar = this.root.querySelector('[data-finish]');
    if (puxar) puxar.hidden = estado.concluido;
    if (fechar) fechar.hidden = !estado.concluido;
  }

  mostrarPreviewOz(voltar, resumo = {}) {
    const titulo = resumo.titulo || 'Em breve: Oz Cervejaria Nota Mil';
    const texto = resumo.texto || 'A investigação continua na Cena 2C.';
    this.root.innerHTML = `<section class="panel"><div class="card preview-card"><div class="eyebrow">Capítulo 2 • próximo destino</div><h1>${escapar(titulo)}</h1><p class="subtitle">${escapar(texto)}<br>Rodrigo, Octaviano e o Cinegrafista já estão na porta.</p><button class="primary" data-back>Voltar ao menu</button></div></section>`;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarEscolhaAbordagem(nome, fala, opcoes, escolher) {
    this.root.innerHTML = `<section class="battle-choice-screen"><div class="battle-choice-card"><div class="eyebrow">Abordagem inesperada</div><h2>${escapar(nome)}</h2><div class="battle-opening"><canvas class="battle-face" data-face width="48" height="48"></canvas><p>${escapar(fala)}</p></div><div class="battle-options">${opcoes.map((op, i) => `<button data-choice="${i}">${i + 1}. ${escapar(op.texto)}</button>`).join('')}</div><small>O Cinegrafista está gravando tudo.</small></div></section>`;
    opcoes.forEach((op, i) => { this.root.querySelector(`[data-choice="${i}"]`).onclick = () => escolher(op.acao); });
    return this.root.querySelector('[data-face]');
  }

  mostrarBatalha(estado, controles) {
    const rolagem = this.root.querySelector('.battle-screen')?.scrollTop || 0;
    const esquivando = ['aviso', 'dodge'].includes(estado.fase), zona = estado.zona * 100, boa = estado.faixas.boa * 100, ouro = estado.faixas.ouro * 100;
    this.root.innerHTML = `<section class="battle-screen"><div class="battle-panel"><header><div class="eyebrow">COMBATE OPCIONAL • DESPISTAR ABORDAGEM</div><h1>${escapar(estado.titulo)}</h1></header><div class="battle-stage"><canvas class="battle-scene" data-stage width="960" height="360"></canvas><div class="battle-rec">REC ●</div></div><div class="battle-status"><div class="battle-party"><div class="battle-member"><canvas data-face="rodrigo" width="48" height="48"></canvas><b>Rodrigo</b></div><div class="battle-member"><canvas data-face="octaviano" width="48" height="48"></canvas><b>Octaviano</b></div></div><div class="battle-member battle-enemy"><canvas data-face="inimigo" width="48" height="48"></canvas><b>${escapar(estado.nomeInimigo)}${estado.furia ? ' 🔥' : ''}</b></div><div class="battle-zoom"><b>🎬 ZOOM DRAMÁTICO</b><i><em style="width:${estado.zoom || 0}%"></em></i><small>${estado.zoom || 0}%</small></div></div><div class="battle-bars"><label>Paciência do Rodrigo <span>${estado.paciencia}/${estado.maxPaciencia}</span><i><em style="width:${estado.paciencia / estado.maxPaciencia * 100}%"></em></i></label><label>${escapar(estado.rotuloInimigo)} <span>${estado.insistencia}/${estado.maxInsistencia}</span><i class="enemy-bar"><em style="width:${estado.insistencia / estado.maxInsistencia * 100}%"></em></i></label></div><p class="battle-log" aria-live="polite">${escapar(estado.mensagem)}</p><div class="action-command" data-action-command ${estado.fase !== 'timing' ? 'hidden' : ''}><b>COMANDO DE AÇÃO • ACERTE A FAIXA DOURADA</b><div class="action-meter"><i class="zona-boa" style="left:${zona - boa}%;width:${boa * 2}%"></i><i style="left:${zona - ouro}%;width:${ouro * 2}%"></i><b data-action-marker style="left:${(estado.timingPos || 0) * 100}%"></b></div><button class="primary" data-timing>Confirmar golpe · E / toque</button></div><button class="dodge-prompt ${estado.fase === 'aviso' ? 'espera' : ''}" data-dodge ${esquivando ? '' : 'hidden'}>${estado.fase === 'aviso' ? 'Espere o sinal...' : '[E / TOQUE] DESVIE AGORA!'}</button><div class="battle-moves">${estado.golpes.map((golpe, i) => `<button data-move="${i + 1}" ${estado.fase !== 'jogador' || golpe.indisponivel ? 'disabled' : ''}><kbd>${i + 1}</kbd>${escapar(golpe.nome)}<small>${escapar(golpe.dica)}</small></button>`).join('')}${estado.modoHumilde ? '<button class="humble-move" data-listen ' + (estado.fase !== 'jogador' ? 'disabled' : '') + '>Ouvir com Humildade <small>' + (estado.ouvirTurnos || 0) + '/2 turnos</small></button>' : ''}</div></div></section>`;
    this.root.querySelectorAll('[data-move]').forEach(botao => { botao.onclick = () => controles.jogada(Number(botao.dataset.move)); });
    // pointerdown responde no toque, e não ao soltar: aqui cada décimo de segundo conta.
    this.root.querySelector('[data-timing]').onpointerdown = e => { e.preventDefault(); controles.timing(); };
    this.root.querySelector('[data-dodge]').onpointerdown = e => { e.preventDefault(); controles.esquiva(); };
    this.root.querySelector('.battle-screen').scrollTop = rolagem;
    this.root.querySelector('[data-listen]')?.addEventListener('click', controles.ouvir);
    return {
      rodrigo: this.root.querySelector('[data-face="rodrigo"]'),
      octaviano: this.root.querySelector('[data-face="octaviano"]'),
      inimigo: this.root.querySelector('[data-face="inimigo"]'),
      cine: this.root.querySelector('[data-face="cine"]'),
      palco: this.root.querySelector('[data-stage]')
    };
  }

  atualizarTiming(estado) {
    const marcador = this.root.querySelector('[data-action-marker]');
    if (marcador) marcador.style.left = `${Math.max(0, Math.min(100, estado.timingPos * 100))}%`;
    const zoom = this.root.querySelector('.battle-zoom i em');
    if (zoom) zoom.style.width = `${estado.zoom || 0}%`;
    const zoomTexto = this.root.querySelector('.battle-zoom small');
    if (zoomTexto) zoomTexto.textContent = `${estado.zoom || 0}%`;
  }

  mostrarFimBatalha(titulo, texto, continuar) {
    this.root.innerHTML = `<section class="battle-screen"><div class="battle-panel battle-result"><div class="eyebrow">ABORDAGEM ENCERRADA</div><h1>${escapar(titulo)}</h1><p class="battle-log">${escapar(texto)}</p><button class="primary" data-continue>Continuar</button></div></section>`;
    this.root.querySelector('[data-continue]').onclick = continuar;
  }
  mostrarDialogo(nome, texto, avancar, paleta = {}) {
    const retro = nome === 'Narrador' ? ' retro-dialogue' : '';
    this.root.innerHTML = `<section class="dialogue${retro}" style="--dialog-border:${cor(paleta.borda, '#e7d9b9')};--dialog-name:${cor(paleta.nome, '#f6b84b')};--dialog-text:${cor(paleta.texto, '#fff')};--dialog-highlight:${cor(paleta.destaque, '#ffe28a')}"><canvas id="dialog-portrait" width="48" height="48" aria-label="Retrato do personagem"></canvas><div class="dialogue-copy"><div class="speaker">${escapar(nome)}</div><div class="line">${escapar(texto).replace(/\n/g, '<br>')}</div><div class="hint">Clique / A / E / ESPAÇO · continuar</div></div></section>`;
    this.root.querySelector('.dialogue').onclick = avancar;
    return this.root.querySelector('#dialog-portrait');
  }
  mostrarConclusao(voltarMenu, resumo = {}, proximo = null) {
    const ignoradas = Number(resumo.pistasIgnoradas) || 0, total = Number(resumo.totalPistas) || 0, capitulo = resumo.capitulo || 1;
    const futuros = ['Cap. 3: Zelington & Muriludo', 'Cap. 4: Lusga, Pradola & Grilo', 'Cap. Final: A Festa na Braulios'].filter(nome => !nome.startsWith(`Cap. ${proximo?.numero}:`));
    this.root.innerHTML = `<section class="panel victory-panel"><div class="card victory-card"><div class="eyebrow">Diagnóstico oficial: inconclusivo</div><h1>CAPÍTULO ${capitulo} CONCLUÍDO<br><span>— ${escapar(String(resumo.titulo || '').toUpperCase())} —</span></h1>
      <div class="stats-grid"><div><small>Tempo de vida restante</small><b>1 churrasco na Braulios</b></div><div><small>Pistas óbvias ignoradas</small><b>${ignoradas}/${total}</b></div><div><small>Desconfiança de ser um filme</small><b>0%</b></div></div>
      ${proximo ? `<button class="primary next-chapter" data-next>Ir para o Capítulo ${proximo.numero} — ${escapar(proximo.titulo)} →</button>` : ''}
      <h2>Mais para frente <small>em breve</small></h2><ul class="locked-preview">${futuros.map(nome => `<li>${escapar(nome)}</li>`).join('')}</ul>
      <div class="victory-actions"><button ${proximo ? '' : 'class="primary"'} data-copy>Copiar convite para o WhatsApp</button><button data-menu>Voltar ao menu</button></div><div class="copy-feedback" data-copy-feedback role="status" aria-live="polite"></div></div></section>`;
    this.root.querySelector('[data-menu]').onclick = voltarMenu;
    if (proximo) this.root.querySelector('[data-next]').onclick = proximo.jogar;
    this.root.querySelector('[data-copy]').onclick = async () => {
      const mensagem = `Terminei o Capítulo ${capitulo} de Braulios e ignorei ${ignoradas}/${total} pistas óbvias. Vem jogar e tentar perceber mais que eu! ${window.location.href}`;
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
