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
  mostrarCapitulos(concluidos, voltar, acoes) {
    const cap2Liberado = concluidos.includes(1);
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Seleção de capítulos</div><h1>Capítulos</h1>
      <div class="chapters"><div class="chapter"><b>Capítulo 1 — O Diagnóstico ${concluidos.includes(1) ? '✓' : ''}</b><small>Disponível para jogar</small></div>
      <div class="chapter"><b>Capítulo 2 — Em Busca dos Velhos Amigos ${concluidos.includes(2) ? '✓' : ''}</b><small>${concluidos.includes(2) ? 'Concluído • disponível para explorar novamente' : cap2Liberado ? 'Disponível para jogar' : 'Bloqueado — conclua o Capítulo 1'}</small></div></div>
      <div class="chapter-actions"><button ${acoes.continuarCap2 ? '' : 'class="primary"'} data-start>Jogar Capítulo 1</button>${acoes.continuarCap2 ? '<button class="primary" data-continue-cap2>Continuar Capítulo 2</button>' : ''}<button data-start-cap2 ${cap2Liberado ? '' : 'disabled'}>${acoes.continuarCap2 ? 'Recomeçar' : 'Jogar'} Capítulo 2</button></div><button data-back>Voltar</button></div></section>`;
    this.root.querySelector('[data-start]').onclick = acoes.cap1;
    this.root.querySelector('[data-start-cap2]').onclick = acoes.cap2;
    if (acoes.continuarCap2) this.root.querySelector('[data-continue-cap2]').onclick = acoes.continuarCap2;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarCarregando(titulo) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Carregando…</div><h1>${escapar(titulo)}</h1></div></section>`;
  }
  mostrarErro(texto, voltar) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Deu ruim, mermão</div><h1>Não deu para abrir o capítulo</h1><p class="subtitle">${escapar(texto)}</p><button class="primary" data-back>Voltar ao menu</button></div></section>`;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarPainelAmigos(fechar, estado = {}) {
    const amigos = estado.danilo ? ['Danilo', 'Zelington', 'Muriludo', 'Lusga', 'Pradola'] : ['Zelington', 'Muriludo', 'Lusga', 'Pradola', 'Grilo'];
    this.root.innerHTML = `<section class="panel friends-panel"><div class="card friends-card"><div class="eyebrow">Arquivo de investigação do Octaviano</div><h1>VELHOS AMIGOS</h1><p class="subtitle">${estado.danilo ? 'DANILO ENCONTRADO • ZELINGTON É O PRÓXIMO' : 'PARADEIRO DESCONHECIDO'}</p><div class="friends-grid">${amigos.map((nome, i) => `<div class="friend-card ${estado.danilo && i === 0 ? 'friend-found' : ''}"><span>${estado.danilo && i === 0 ? '✓' : '?'}</span><b>${nome}</b><small>${estado.danilo && i === 0 ? 'recrutado' : 'sem notícias'}</small></div>`).join('')}</div><button class="primary" data-ok>Vamos procurar</button></div></section>`;
    this.root.querySelector('[data-ok]').onclick = fechar;
  }

  mostrarReels(texto, fechar) {
    const reels=['Um cachorro narrando uma luta de mobiletes','O tio da mesa dançando em câmera lenta','Um gato fiscalizando o estoque da cervejaria','Receita de cerveja artesanal em quinze segundos'];
    const aleatorio=reels[Math.floor(Math.random()*reels.length)];
    this.root.innerHTML = `<section class="panel phone-panel"><div class="phone-card"><div class="phone-notch"></div><div class="eyebrow">REELS • 00:17</div><div class="phone-video"><span>📱</span><b>${escapar(aleatorio)}</b><small>${escapar(texto)}</small></div><p>Danilo conseguiu ver isso enquanto estava trancado no banheiro.</p><button class="primary" data-close>Fechar o celular</button></div></section>`;
    this.root.querySelector('[data-close]').onclick = fechar;
  }

  mostrarItemEquipavel(nome, descricao, equipar, imagem = './assets/escapamento_cromado.png?v=14') {
    this.root.innerHTML = `<section class="panel item-panel"><div class="card item-card"><div class="eyebrow">ITEM EQUIPÁVEL OBTIDO!</div><h1>${escapar(nome)}</h1><p class="subtitle">${escapar(descricao)}</p><img class="item-art" src="${escapar(imagem)}" alt="Escapamento cromado 2T" onerror="this.hidden=true"><button class="primary" data-equip>Equipar Agora</button></div></section>`;
    this.root.querySelector('[data-equip]').onclick = equipar;
  }

  mostrarQuizBiz(responder) {
    const perguntas = [
      { texto:'Pergunta 1: Qual é a parada clássica da Honda Biz que todo mundo conhece?', opcoes:['Tem câmbio rotativo de 4 marchas sem manete de embreagem','Tem marcha ré e tração 4x4','Funciona a carvão de narguilé'], correta:0 },
      { texto:'Pergunta 2: Onde cabe o capacete na Biz que deixou o seu amigo todo metido?', opcoes:['No baú embaixo do banco','Amarrado no escapamento','No guidão com fita isolante'], correta:0 }
    ];
    let i=0, acertos=0;
    const render = () => {
      const q=perguntas[i];
      this.root.innerHTML=`<section class="panel quiz-panel"><div class="card quiz-card"><div class="eyebrow">CLUBE DA MOBILETE • TESTE DE MOTO</div><h1>ZÉ DO CANO ESTRALADO</h1><p class="subtitle">${escapar(i===0?'Danilo tentou trocar uma Honda Biz por uma mobilete porque morria de medo dos cachorros de Osasco.':'O chefe cruza os braços e aponta para a Biz.')}</p><h2>${escapar(q.texto)}</h2><div class="quiz-options">${q.opcoes.map((o,n)=>`<button data-answer="${n}"><kbd>${'ABC'[n]}</kbd>${escapar(o)}</button>`).join('')}</div><small>Questão ${i+1} / 2</small></div></section>`;
      this.root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(Number(b.dataset.answer)===q.correta)acertos++;i++;if(i<perguntas.length)render();else resultado();});
    };
    const resultado=()=>{
      this.root.innerHTML=`<section class="panel quiz-panel"><div class="card quiz-card"><div class="eyebrow">RESPOSTAS ANOTADAS</div><h1>${acertos===2?'Acertou na cagada!':'Sabia que era tudo nutella!'}</h1><p class="subtitle">${acertos===2?'Mesmo assim, ninguém mexe com o Clube da Mobilete!':'Pega eles, rapaziada!'}</p><button class="primary" data-fight>Enfrentar o Clube da Mobilete</button></div></section>`;
      this.root.querySelector('[data-fight]').onclick=()=>responder(acertos);
    };
    render();
  }

  mostrarConclusaoCap2(resumo, escolher) {
    const equipado=['escapamento_cromado','Escapamento Cromado 2T'].includes(resumo.equipado)?'🔧 Escapamento Cromado 2T':(resumo.equipado||'Escapamento Cromado 2T');
    this.root.innerHTML=`<section class="panel chapter2-end"><div class="card chapter2-end-card"><div class="eyebrow">UM AMIGO A MENOS PERDIDO POR OSASCO</div><h1>CAPÍTULO 2 CONCLUÍDO<br><span>— O RESGATE NA OZ CERVEJARIA! —</span></h1><div class="stats-grid"><div><small>Amigos encontrados</small><b>Danilo • 1/5</b></div><div><small>Item equipado</small><b>${escapar(equipado)}</b></div><div><small>Pontuação acumulada</small><b>${Number(resumo.pontos)||0} pts</b></div><div><small>Próxima pista</small><b>Calçaralho Urbanoide</b></div></div><div class="chapter2-actions"><button class="primary" data-explore>Continuar Explorando</button><button data-map>Ir para o Mapa da Cidade (Próximo Capítulo)</button></div></div></section>`;
    this.root.querySelector('[data-explore]').onclick=()=>escolher('explorar');
    this.root.querySelector('[data-map]').onclick=()=>escolher('mapa');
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
    this.root.innerHTML = `<section class="battle-screen"><div class="battle-panel ${estado.bossMode ? 'battle-boss' : ''}"><header><div class="eyebrow">${estado.bossMode ? 'BATALHA DE BOSS • PÁTIO DOS FUNDOS' : 'COMBATE OPCIONAL • DESPISTAR ABORDAGEM'}</div><h1>${escapar(estado.titulo)}</h1></header><div class="battle-stage"><canvas class="battle-scene" data-stage width="960" height="360"></canvas><div class="battle-rec">REC ●</div></div><div class="battle-status"><div class="battle-party"><div class="battle-member"><canvas data-face="rodrigo" width="48" height="48"></canvas><b>Rodrigo</b></div><div class="battle-member"><canvas data-face="octaviano" width="48" height="48"></canvas><b>Octaviano</b></div></div><div class="battle-member battle-enemy"><canvas data-face="inimigo" width="48" height="48"></canvas><b>${escapar(estado.nomeInimigo)}${estado.furia ? ' 🔥' : ''}</b></div><div class="battle-zoom"><b>🎬 ZOOM DRAMÁTICO</b><i><em style="width:${estado.zoom || 0}%"></em></i><small>${estado.zoom || 0}%</small></div></div><div class="battle-bars"><label>Paciência do Rodrigo <span>${estado.paciencia}/${estado.maxPaciencia}</span><i><em style="width:${estado.paciencia / estado.maxPaciencia * 100}%"></em></i></label><label ${estado.bossMode ? 'hidden' : ''}>${escapar(estado.rotuloInimigo)} <span>${estado.insistencia}/${estado.maxInsistencia}</span><i class="enemy-bar"><em style="width:${estado.insistencia / estado.maxInsistencia * 100}%"></em></i></label></div><p class="battle-log" aria-live="polite">${escapar(estado.mensagem)}</p><div class="battle-acoes"><div class="action-command" data-action-command ${estado.fase !== 'timing' ? 'hidden' : ''}><b>COMANDO DE AÇÃO • ACERTE A FAIXA DOURADA</b><div class="action-meter"><i class="zona-boa" style="left:${zona - boa}%;width:${boa * 2}%"></i><i style="left:${zona - ouro}%;width:${ouro * 2}%"></i><b data-action-marker style="left:${(estado.timingPos || 0) * 100}%"></b></div><button class="primary" data-timing>Confirmar golpe · E / toque</button></div><button class="dodge-prompt ${estado.fase === 'aviso' ? 'espera' : ''}" data-dodge ${esquivando ? '' : 'hidden'}>${estado.fase === 'aviso' ? 'Espere o sinal...' : '[E / TOQUE] DESVIE AGORA!'}</button><div class="battle-moves ${estado.golpes.length > 4 ? 'cinco' : ''}" ${estado.fase === 'timing' || esquivando ? 'hidden' : ''}>${estado.golpes.map((golpe, i) => `<button data-move="${i + 1}" ${estado.fase !== 'jogador' || golpe.indisponivel ? 'disabled' : ''}><kbd>${i + 1}</kbd>${escapar(golpe.nome)}<small>${escapar(golpe.dica)}</small></button>`).join('')}${estado.modoHumilde ? '<button class="humble-move" data-listen ' + (estado.fase !== 'jogador' ? 'disabled' : '') + '>Ouvir com Humildade <small>' + (estado.ouvirTurnos || 0) + '/2 turnos</small></button>' : ''}</div></div></div></section>`;
    if (estado.bossMode) {
      const barra = this.root.querySelector('.battle-bars');
      const chefe = estado.bossTargets.find(t => t.id === 'chefe_mobilete');
      barra.insertAdjacentHTML('afterbegin', `<label class="boss-health">BOSS • ZÉ DO CANO ESTRALADO — ${chefe.hp} / ${chefe.max} HP<i><em style="width:${chefe.hp / chefe.max * 100}%"></em></i></label>`);
      barra.insertAdjacentHTML('beforebegin', `<div class="boss-targets"><b>Escolha o alvo:</b>${estado.bossTargets.map(t => `<button data-boss-target="${t.id}" class="${t.id === estado.alvoBoss ? 'selected' : ''}" ${!t.ativo || estado.fase !== 'jogador' ? 'disabled' : ''}>${escapar(t.nome)} <small>${t.ativo ? `${t.hp}/${t.max} HP` : 'FORA DE COMBATE'}</small></button>`).join('')}</div>`);
      this.root.querySelectorAll('[data-boss-target]').forEach(b => b.onclick = () => controles.selecionarAlvo(b.dataset.bossTarget));
    }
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
    this.root.innerHTML = `<section class="battle-screen"><div class="battle-panel battle-result"><div class="eyebrow">FIM DA BATALHA</div><h1>${escapar(titulo)}</h1><p class="battle-log">${escapar(texto)}</p><button class="primary" data-continue>Continuar</button></div></section>`;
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
  // E, Espaço e Enter também acionam o botão principal das telas (item, quiz, conclusão).
  acionarPrincipal() {
    const botao = this.root.querySelector('.panel .primary:not([hidden])');
    botao?.click();
    return !!botao;
  }
  responderQuiz(tecla) {
    const i = ['1', '2', '3'].includes(tecla) ? Number(tecla) - 1 : 'abc'.indexOf(tecla);
    const botao = i >= 0 && this.root.querySelector(`[data-answer="${i}"]`);
    if (botao) botao.click();
    return !!botao;
  }
}
function cor(valor, fallback) { return /^#[0-9a-f]{3,8}$/i.test(valor || '') ? valor : fallback; }
function escapar(texto) { return String(texto).replace(/[&<>"']/g, letra => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[letra])); }
function copiarComSelecao(texto) {
  const campo = document.createElement('textarea'); campo.value = texto; campo.setAttribute('readonly', '');
  campo.style.position = 'fixed'; campo.style.opacity = '0'; document.body.appendChild(campo); campo.select();
  const copiou = document.execCommand('copy'); campo.remove(); if (!copiou) throw new Error('A cópia não foi autorizada pelo navegador.');
}
