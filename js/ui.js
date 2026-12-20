// Telas e diálogos; cores de personagens vêm do JSON do capítulo. As telas do RPG ficam em telas.js.
import { TelaBatalha, telaVitoria, telaDerrota, MenuGrupo, telaLoja, telaHub, ehToque, MEMBROS } from './telas.js?v=27';
import { TIPOS, GOLPES } from './dados.js?v=27';
const AMIGOS = ['danilo', 'lusga', 'muriludo', 'pradola', 'zelington'];
const NOMES_AMIGOS = { danilo: 'Danilo', lusga: 'Lusga', zelington: 'Zelington', muriludo: 'Murilo', pradola: 'Pradoca' };
export class InterfaceJogo {
  constructor(root) { this.root = root; }
  // A tela de título, os capítulos e o carregamento ficam em inicio.js.
  progresso(f) { const e = this.root.querySelector('.carga em'); if (e) e.style.width = `${Math.round(f * 100)}%`; }
  mostrarErro(texto, voltar) {
    this.root.innerHTML = `<section class="panel"><div class="card"><div class="eyebrow">Deu ruim, mermão</div><h1>Não deu para abrir o capítulo</h1><p class="subtitle">${escapar(texto)}</p><button class="primary" data-back>Voltar ao menu</button></div></section>`;
    this.root.querySelector('[data-back]').onclick = voltar;
  }

  mostrarPainelAmigos(fechar, equipe = []) {
    const achados = AMIGOS.filter(id => equipe.includes(id)), proximo = AMIGOS.find(id => !equipe.includes(id));
    this.root.innerHTML = `<section class="panel friends-panel"><div class="card friends-card"><div class="eyebrow">Arquivo de investigação do Octaviano</div><h1>VELHOS AMIGOS</h1><p class="subtitle">${achados.length ? `${achados.map(id => NOMES_AMIGOS[id].toUpperCase()).join(' E ')} ENCONTRADO${achados.length > 1 ? 'S' : ''}${proximo ? ` • ${NOMES_AMIGOS[proximo].toUpperCase()} É O PRÓXIMO` : ' • TURMA COMPLETA!'}` : 'PARADEIRO DESCONHECIDO'}</p><div class="friends-grid">${AMIGOS.map(id => `<div class="friend-card ${achados.includes(id) ? 'friend-found' : ''}"><span>${achados.includes(id) ? '✓' : '?'}</span><b>${NOMES_AMIGOS[id]}</b><small>${achados.includes(id) ? 'recrutado' : 'sem notícias'}</small></div>`).join('')}</div><button class="primary" data-ok>${proximo ? 'Vamos procurar' : 'Bora pro churrasco!'}</button></div></section>`;
    this.root.querySelector('[data-ok]').onclick = fechar;
  }

  // A FICHA: medidor de desconfiança. As provas entram uma a uma; a conclusão do Gordão zera tudo.
  mostrarFicha(acao, pronto, audio) {
    const topo = acao.maximo || 99;
    this.root.innerHTML = `<section class="ficha-tela" aria-label="A ficha está quase caindo"><div class="ficha-caixa"><div class="ficha-orelhao" aria-hidden="true"><i class="ficha-fio"></i><b class="ficha-moeda">G</b><span class="ficha-fenda"></span></div><div class="ficha-corpo"><div class="eyebrow">${escapar(acao.titulo || 'Será que ele descobre?')}</div><div class="ficha-medidor"><span>Desconfiança de ser um filme</span><b data-pct>0%</b><div><i data-barra></i></div></div><div class="ficha-linha"><canvas data-face width="96" height="96"></canvas><ul data-provas aria-live="polite"></ul></div><div class="ficha-acoes" data-acoes></div></div></div></section>`;
    const $ = s => this.root.querySelector(s), tela = $('.ficha-tela'), provas = acao.provas; let n = 0;
    const nivel = v => { tela.style.setProperty('--nivel', v / 100); $('[data-pct]').textContent = `${String(v).replace('.', ',')}%`; tela.classList.toggle('quase', v >= 90); };
    const botao = (texto, fn, classe = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = texto; b.onclick = fn; $('[data-acoes]').appendChild(b); return b; };
    const prova = () => {
      const li = document.createElement('li'); li.textContent = provas[n]; $('[data-provas]').appendChild(li); n++; nivel(n === provas.length ? topo : Math.round(topo * n / provas.length * 0.9)); audio?.beep?.(300 + n * 140, 0.12, 'square', 0.08);
      $('[data-acoes]').innerHTML = '';
      if (n < provas.length) botao(acao.mais || 'Peraí... e tem mais', prova, 'primary').dataset.op = '0'; else { const p = document.createElement('p'); p.textContent = 'A ficha está caindo. O Gordão respira fundo e conclui:'; $('[data-acoes]').appendChild(p); acao.opcoes.forEach((o, i) => { botao(o.texto, () => concluir(o)).dataset.op = i; }); }
    };
    let feito = false;
    const concluir = o => {
      if (feito) return; feito = true; nivel(0); tela.classList.add('nao-caiu'); this.aoMudarFicha?.('convencido'); audio?.deslize?.(900, 120, 0.5, 'square', 0.1);
      $('[data-provas]').innerHTML = `<li class="ficha-fala">“${escapar(o.fala || o.texto)}”</li>`; $('[data-acoes]').innerHTML = '<strong>A FICHA NÃO CAIU</strong>'; botao('Continuar', () => pronto(o), 'primary').dataset.op = '0';
    };
    nivel(0); prova(); return $('[data-face]');
  }

  // Escolhas de conversa: cada opção pode ter `se` (condição) e `nota` (custo, risco).
  mostrarEscolhas(nome, texto, opcoes, escolher) {
    this.root.innerHTML = `<section class="battle-choice-screen escolha"><div class="battle-choice-card"><h2>${escapar(nome)}</h2><div class="battle-opening"><canvas class="battle-face" data-face width="96" height="96"></canvas><p>${escapar(texto)}</p></div><div class="battle-options">${opcoes.map((op, i) => `<button type="button" data-op="${i}">${ehToque() ? '' : `<kbd>${i + 1}</kbd>`}<span>${escapar(op.texto)}${op.nota ? `<small>${escapar(op.nota)}</small>` : ''}</span></button>`).join('')}</div></div></section>`;
    let feito = false;
    this.root.querySelectorAll('[data-op]').forEach(b => { b.onclick = () => { if (feito) return; feito = true; escolher(Number(b.dataset.op)); }; });
    return this.root.querySelector('[data-face]');
  }

  mostrarNovoMembro(id, onde, max, ok) {
    const m = MEMBROS[id];
    this.root.innerHTML = `<section class="panel item-panel novo-membro"><div class="card item-card"><div class="eyebrow">${onde === 'ativo' ? 'ENTROU NO GRUPO!' : 'É DA TURMA!'}</div><h1>${escapar(m.nome)}</h1><canvas width="192" height="192" data-face></canvas><p class="subtitle">${escapar(m.papel)}<br>${escapar(m.bio)}</p><p class="golpes-novos">${m.golpes.map(g => `${GOLPES[g].icone} ${escapar(GOLPES[g].nome)}`).join(' • ')}<br>Tipo: ${TIPOS[m.tipo].icone} ${TIPOS[m.tipo].nome}</p>${onde === 'reserva' ? `<p class="grupo-cheio">🔒 Grupo cheio: ${max} de ${max}. ${escapar(m.nome)} vai esperar no sofá. Para trocar, passe na <b>casa do Gordão</b>.</p>` : ''}<button class="primary" data-ok>Fechou!</button></div></section>`;
    this.root.querySelector('[data-ok]').onclick = ok;
    return this.root.querySelector('[data-face]');
  }

  abrirBatalha(estado, controles, jogo) { return new TelaBatalha(this.root, estado, controles, jogo); }
  mostrarVitoria(estado, premio, continuar) { telaVitoria(this.root, estado, premio, continuar); }
  mostrarDerrota(dados, escolher) { telaDerrota(this.root, dados, escolher); }
  abrirMenuGrupo(jogo, aba, fechar) { return new MenuGrupo(this.root, jogo, aba, fechar); }
  abrirLoja(jogo, id, estoque, fechar) { telaLoja(this.root, jogo, id, estoque, fechar); }
  abrirHub(jogo, fechar) { telaHub(this.root, jogo, fechar); }

  mostrarReels(texto, fechar) {
    const reels=['Um cachorro narrando uma luta de mobiletes','O tio da mesa dançando em câmera lenta','Um gato fiscalizando o estoque da cervejaria','Receita de cerveja artesanal em quinze segundos'];
    const aleatorio=reels[Math.floor(Math.random()*reels.length)];
    this.root.innerHTML = `<section class="panel phone-panel"><div class="phone-card"><div class="phone-notch"></div><div class="eyebrow">REELS • 00:17</div><div class="phone-video"><span>📱</span><b>${escapar(aleatorio)}</b><small>${escapar(texto)}</small></div><p>Danilo conseguiu ver isso enquanto estava trancado no banheiro.</p><button class="primary" data-close>Fechar o celular</button></div></section>`;
    this.root.querySelector('[data-close]').onclick = fechar;
  }

  mostrarItemEquipavel(nome, descricao, equipar, imagem = './assets/leve/escapamento_cromado.webp?v=27') {
    this.root.innerHTML = `<section class="panel item-panel"><div class="card item-card"><div class="eyebrow">ITEM EQUIPÁVEL OBTIDO!</div><h1>${escapar(nome)}</h1><p class="subtitle">${escapar(descricao)}</p><img class="item-art" src="${escapar(imagem)}" alt="Escapamento cromado 2T" onerror="this.hidden=true"><button class="primary" data-equip>Equipar Agora</button></div></section>`;
    let feito = false; this.root.querySelector('[data-equip]').onclick = () => { if (feito) return; feito = true; equipar(); };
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

  mostrarConclusaoCapitulo(jogo, escolher) {
    const r = jogo.rpg, d = jogo.dados.conclusao, proximo = jogo.dados.proximoCapitulo;
    this.root.innerHTML = `<section class="panel chapter2-end"><div class="card chapter2-end-card"><div class="eyebrow">${escapar(d.chamada)}</div><h1>${d.final ? 'FIM' : `CAPÍTULO ${jogo.capitulo} CONCLUÍDO`}<br><span>— ${escapar(d.titulo)} —</span></h1><div class="stats-grid"><div><small>Amigos encontrados</small><b>${escapar(d.amigos)}</b></div><div><small>Nível do grupo</small><b>${r.d.nivel} • ${r.d.contos} contos</b></div><div><small>Derrotas que ninguém viu</small><b>${jogo.flags.derrotas || 0}</b></div><div><small>Desconfiança do Gordão</small><b>${Object.keys(jogo.flags).some(f => f.startsWith('ficha_')) ? 'quase 100%, e de volta a 0%' : '0%'}</b></div><div><small>${escapar(d.rotuloPista || 'Próxima pista')}</small><b>${escapar(d.pista)}</b></div></div><div class="chapter2-actions">${proximo ? `<button class="primary" data-proximo>Ir para o Capítulo ${jogo.capitulo + 1} →</button>` : ''}<button ${proximo ? '' : 'class="primary"'} data-explore>Continuar explorando</button></div></div></section>`;
    let feito = false; const vai = x => () => { if (!feito) { feito = true; escolher(x); } };
    this.root.querySelector('[data-explore]').onclick = vai('explorar'); const p = this.root.querySelector('[data-proximo]'); if (p) p.onclick = vai('proximo');
  }

  mostrarMinigameNargas(estado, puxar, fechar) {
    this.root.innerHTML = `<section class="nargas-screen"><div class="nargas-panel"><div class="eyebrow">MINIGAME • CARVÃO NO PONTO</div><h2>Puxada Perfeita</h2><p class="nargas-round" data-round></p><div class="nargas-meter"><i class="good-zone good-left"></i><i class="good-zone good-right"></i><i class="coal-zone"></i><b class="nargas-marker" data-marker></b></div><p class="nargas-result" data-result>Trave o marcador dentro da zona dourada: Carvão no Ponto.</p><div class="nargas-actions"><button class="primary" data-puff>Puxar!${ehToque() ? '' : ' <kbd>E</kbd>'}</button><button data-finish hidden>Continuar</button></div><small>Três puxadas e a etapa fica concluída. Puxada boa acalma o Gordão.</small></div></section>`;
    this.root.querySelector('[data-puff]').onclick = puxar;
    this.root.querySelector('[data-finish]').onclick = fechar;
    this.atualizarMinigameNargas(estado);
  }

  atualizarMinigameNargas(estado) {
    const marcador = this.root.querySelector('[data-marker]');
    if (!marcador) return;
    marcador.style.left = `${Math.max(0, Math.min(100, estado.posicao * 100))}%`;
    const rodada = this.root.querySelector('[data-round]');
    if (rodada) rodada.textContent = estado.concluido ? `Placar das puxadas: ${estado.total} de 300` : `PUXADA ${estado.rodada} / 3  •  PLACAR ${estado.total}`;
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

  mostrarEscolhaAbordagem(nome, fala, opcoes, escolher, def, forca = '') {
    this.root.innerHTML = `<section class="battle-choice-screen"><div class="battle-choice-card"><div class="eyebrow">Abordagem inesperada</div><h2>${escapar(nome)}</h2>${forca}<div class="battle-opening"><canvas class="battle-face" data-face width="96" height="96"></canvas><p>${escapar(fala)}</p></div><div class="battle-options">${opcoes.map((op, i) => `<button data-choice="${i}">${ehToque() ? '' : `<kbd>${i + 1}</kbd>`}<span>${escapar(op.texto)}</span></button>`).join('')}</div>${def?.dica ? `<small>🎥 Cinegrafista: “${escapar(def.dica)}”</small>` : ''}</div></section>`;
    opcoes.forEach((op, i) => { this.root.querySelector(`[data-choice="${i}"]`).onclick = () => escolher(op.acao); });
    return this.root.querySelector('[data-face]');
  }

  mostrarDialogo(nome, texto, avancar, paleta = {}) {
    const retro = nome === 'Narrador' ? ' retro-dialogue' : '';
    this.root.innerHTML = `<section class="dialogue${retro}" style="--dialog-border:${cor(paleta.borda, '#e7d9b9')};--dialog-name:${cor(paleta.nome, '#f6b84b')};--dialog-text:${cor(paleta.texto, '#fff')};--dialog-highlight:${cor(paleta.destaque, '#ffe28a')}"><canvas id="dialog-portrait" width="144" height="144" aria-label="Retrato do personagem"></canvas><div class="dialogue-copy"><div class="speaker">${escapar(nome)}</div><div class="line">${escapar(texto).replace(/\n/g, '<br>')}</div><div class="hint">${ehToque() ? 'Toque para continuar' : 'Clique / E / ESPAÇO · continuar'}</div></div></section>`;
    let feito = false; this.root.querySelector('.dialogue').onclick = () => { if (feito) return; feito = true; avancar(); };
    return this.root.querySelector('#dialog-portrait');
  }
  mostrarConclusao(voltarMenu, resumo = {}, proximo = null) {
    const ignoradas = Number(resumo.pistasIgnoradas) || 0, total = Number(resumo.totalPistas) || 0, capitulo = resumo.capitulo || 1;
    const futuros = ['Cap. 3: O Encontro Duplo do Lusga', 'Cap. 4: O Feitiço do Five Kings', 'Cap. 5: O Coração do Pradoca', 'Cap. 6: Alô, Hotline?', 'Cap. 7: O Churrasco na Braulios'].slice(Math.max(0, capitulo - 2));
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
    const botao = this.root.querySelector('.panel .primary:not([hidden]), .ficha-tela .primary');
    botao?.click();
    return !!botao;
  }
  responderQuiz(tecla) {
    const i = /^[1-9]$/.test(tecla) ? Number(tecla) - 1 : 'abc'.indexOf(tecla);
    const botao = i >= 0 && (this.root.querySelector(`[data-answer="${i}"]`) || (/^[1-9]$/.test(tecla) && this.root.querySelector(`[data-op="${i}"]`)));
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
