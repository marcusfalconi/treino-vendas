(() => {
  'use strict';

  const WS_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
  const DURACAO_MAX = 8 * 60; // segundos por ligação
  const CHAVE_LS = 'treinoVendas.v2';
  const $app = document.getElementById('app');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };
  const iniciais = (nome) => String(nome || '?').trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];

  // ---------------- ícones ----------------
  const ic = (d, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    inicio: (t) => ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>', t),
    curso: (t) => ic('<path d="M2 6.5 12 3l10 3.5L12 10 2 6.5Z"/><path d="M6 8.5v5.5c0 1.5 2.7 3 6 3s6-1.5 6-3V8.5"/>', t),
    tel: (t) => ic('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', t),
    hist: (t) => ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>', t),
    sair: (t) => ic('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>', t),
    voltar: (t) => ic('<path d="m15 18-6-6 6-6"/>', t),
    seta: (t) => ic('<path d="m9 18 6-6-6-6"/>', t),
    check: (t) => ic('<path d="M20 6 9 17l-5-5"/>', t),
    x: (t) => ic('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', t),
    cadeado: (t) => ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', t),
    mic: (t) => ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>', t),
    micOff: (t) => ic('<path d="m3 3 18 18"/><path d="M9 9v2a3 3 0 0 0 5 2.2"/><path d="M15 9.3V6a3 3 0 0 0-5.7-1.3"/><path d="M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 10.8 5.9"/><path d="M12 18v3"/>', t),
    desligar: (t) => ic('<path d="M3 15.5c5-4.7 13-4.7 18 0l-2.5 2.5-3.5-1.5v-2.5a12 12 0 0 0-6 0v2.5L5.5 18Z"/>', t),
    relogio: (t) => ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', t),
    estrela: (t) => ic('<path d="m12 3 2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17.2 6.5 20l1-6.1L3 9.5l6.3-.9Z"/>', t)
  };

  // ---------------- estado ----------------
  let conteudo = null;
  let est = carregar();
  const ui = { tela: 'login', modulo: 0, respostas: {}, nivel: 0, feedback: null, feedbackErro: '', erro: '', aviso: '', transcricao: [] };

  function carregar() { try { return JSON.parse(localStorage.getItem(CHAVE_LS)) || {}; } catch (e) { return {}; } }
  function salvar() { try { localStorage.setItem(CHAVE_LS, JSON.stringify(est)); } catch (e) { /* sem armazenamento */ } }
  function nichoAtual() { return conteudo && conteudo.nichos.find((n) => n.id === est.nicho && n.ativo); }
  function nichosAtivos() { return conteudo ? conteudo.nichos.filter((n) => n.ativo) : []; }
  function prog() {
    est.progresso = est.progresso || {};
    if (!est.progresso[est.nicho]) est.progresso[est.nicho] = { aulas: {}, liberado: 1, historico: [] };
    return est.progresso[est.nicho];
  }

  async function api(rota, corpo) {
    const r = await fetch(rota, {
      method: corpo ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'x-codigo-acesso': est.codigo || '' },
      body: corpo ? JSON.stringify(corpo) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) {
      est.codigo = ''; salvar();
      ui.tela = 'login'; ui.erro = d.erro || 'Código de acesso inválido.';
      render();
      throw new Error(ui.erro);
    }
    if (!r.ok) throw new Error(d.erro || 'Erro ' + r.status);
    return d;
  }

  function selo(r) {
    if (r === 'fechou') return { txt: 'Venda fechada', cls: 'selo-verde', cor: 'var(--sucesso)', titulo: 'Venda fechada' };
    if (r === 'vai_pensar') return { txt: 'Vai pensar', cls: 'selo-amarelo', cor: 'var(--alerta)', titulo: 'O cliente vai pensar' };
    return { txt: 'Não fechou', cls: 'selo-vermelho', cor: 'var(--erro)', titulo: 'Venda não fechada' };
  }
  function dificuldadeBarras(i) {
    return `<span class="dificuldade" aria-label="Dificuldade ${i + 1} de 5">${[0, 1, 2, 3, 4].map((k) => `<span class="${k <= i ? 'on' : ''}"></span>`).join('')}</span>`;
  }

  // ---------------- telas fora do app ----------------
  function telaLogin() {
    const pede = conteudo.pedeCodigo;
    return `<div class="login">
      <section class="login-marca">
        <div class="marca"><div class="marca-logo">F</div><div><div class="marca-nome">Falconi</div><div class="marca-sub">Academia de Vendas</div></div></div>
        <div class="pilha" style="gap:14px">
          <h1>Treine ligações de venda com clientes simulados por IA</h1>
          <p>Aprenda os fundamentos, pratique por voz com clientes cada vez mais exigentes e receba uma avaliação detalhada ao fim de cada ligação.</p>
        </div>
        <div class="beneficios">
          <div class="beneficio">${I.check(18)}<span>Curso com 5 aulas práticas sobre abertura, diagnóstico, valor, objeções e fechamento</span></div>
          <div class="beneficio">${I.check(18)}<span>5 níveis de cliente, do receptivo ao comprador de rede</span></div>
          <div class="beneficio">${I.check(18)}<span>Nota por fase da venda e sugestões do que dizer na próxima</span></div>
        </div>
      </section>
      <section class="login-form">
        <div class="login-caixa">
          <div><h2 style="font-size:22px">Entrar</h2><p class="mudo" style="margin-top:4px">Use o código que o seu gestor passou.</p></div>
          ${ui.erro ? `<div class="erro">${esc(ui.erro)}</div>` : ''}
          <div class="campo"><label for="nome">Seu nome</label><input id="nome" autocomplete="name" value="${esc(est.nome || '')}" placeholder="Como você quer ser chamado"></div>
          ${pede ? `<div class="campo"><label for="codigo">Código de acesso da equipe</label><input id="codigo" autocomplete="off" value="${esc(est.codigo || '')}"></div>` : ''}
          <button type="button" class="btn btn-primario btn-bloco" data-acao="entrar">Entrar</button>
        </div>
      </section>
    </div>`;
  }

  function telaNichos() {
    return `<div class="conteudo" style="max-width:760px;min-height:100dvh;justify-content:center">
      <div class="marca" style="padding:0"><div class="marca-logo" style="background:var(--marca);color:#fff">F</div><div><div class="marca-nome">Falconi</div><div class="marca-sub" style="color:var(--texto-3)">Academia de Vendas</div></div></div>
      <div><h1>Olá, ${esc(est.nome)}. Em qual mercado você vende?</h1><p class="mudo" style="margin-top:6px">Os clientes simulados, as objeções e os exemplos se adaptam ao seu mercado.</p></div>
      <div class="grade-2">
        ${conteudo.nichos.map((n) => `<button type="button" class="cartao modulo ${n.ativo ? '' : 'bloqueado'}" data-acao="nicho" data-v="${esc(n.id)}" ${n.ativo ? '' : 'disabled'}>
          <div class="linha entre"><h2>${esc(n.nome)}</h2>${n.ativo ? `<span class="selo selo-azul">Disponível</span>` : `<span class="selo selo-cinza">Em breve</span>`}</div>
          <p class="mudo pequeno">${esc(n.descricao)}</p>
        </button>`).join('')}
      </div>
    </div>`;
  }

  // ---------------- estrutura do app ----------------
  const NAV = [
    { id: 'painel', txt: 'Início', icone: I.inicio },
    { id: 'curso', txt: 'Curso', icone: I.curso },
    { id: 'simulacoes', txt: 'Simulações', icone: I.tel },
    { id: 'historico', txt: 'Histórico', icone: I.hist }
  ];
  function secaoAtual() {
    if (ui.tela === 'aula') return 'curso';
    if (ui.tela === 'feedback') return 'simulacoes';
    return ui.tela;
  }
  function shell(corpo) {
    const atual = secaoAtual();
    const n = nichoAtual();
    const trocar = nichosAtivos().length > 1 ? `<button type="button" class="btn-texto pequeno" data-acao="trocarNicho">Trocar mercado</button>` : '';
    return `<div class="shell">
      <aside class="lateral">
        <div class="marca"><div class="marca-logo">F</div><div><div class="marca-nome">Falconi</div><div class="marca-sub">Academia de Vendas</div></div></div>
        <nav class="nav" aria-label="Menu principal">
          ${NAV.map((x) => `<button type="button" class="nav-item" data-acao="ir" data-v="${x.id}" ${atual === x.id ? 'aria-current="page"' : ''}>${x.icone(19)}${x.txt}</button>`).join('')}
        </nav>
        <div class="lateral-rodape">
          <div class="nicho-chip">Mercado: ${esc(n.nome)}</div>
          ${trocar}
          <div class="usuario"><div class="avatar-mini">${esc(iniciais(est.nome))}</div><div class="pequeno" style="font-weight:600">${esc(est.nome)}</div></div>
          <button type="button" class="btn-texto pequeno" data-acao="sair">${I.sair(16)} Sair</button>
        </div>
      </aside>
      <div class="principal">
        <header class="topo-movel">
          <div class="marca"><div class="marca-logo">F</div><div><div class="marca-nome">Falconi</div><div class="marca-sub">Academia de Vendas</div></div></div>
          <button type="button" class="btn-texto" style="color:#C9D4E3" data-acao="sair" aria-label="Sair">${I.sair(18)}</button>
        </header>
        <main class="conteudo">${corpo}</main>
      </div>
      <nav class="nav-inferior" aria-label="Menu">
        ${NAV.map((x) => `<button type="button" data-acao="ir" data-v="${x.id}" ${atual === x.id ? 'aria-current="page"' : ''}>${x.icone(21)}${x.txt}</button>`).join('')}
      </nav>
    </div>`;
  }

  // ---------------- painel ----------------
  function telaPainel() {
    const n = nichoAtual();
    const p = prog();
    const feitas = n.modulos.filter((m, i) => p.aulas[i]).length;
    const hs = p.historico;
    const melhor = hs.reduce((a, h) => Math.max(a, num(h.nota, 0, 10)), 0);
    const fechadas = hs.filter((h) => h.resultado === 'fechou').length;
    const proxAula = n.modulos.findIndex((m, i) => !p.aulas[i]);
    const nivelAtual = Math.min(p.liberado, n.niveis.length) - 1;
    const v = n.niveis[nivelAtual];
    const proximo = proxAula >= 0
      ? `<div class="cartao proximo"><div class="icone-caixa">${I.curso(22)}</div><div style="flex:1;min-width:0"><div class="sobretitulo">Próxima aula</div><h2 style="margin-top:2px">${esc(n.modulos[proxAula].titulo)}</h2><p class="mudo pequeno">${esc(n.modulos[proxAula].duracao)} · Aula ${proxAula + 1} de ${n.modulos.length}</p></div><button type="button" class="btn btn-primario" data-acao="aula" data-v="${proxAula}">Começar</button></div>`
      : '';
    const sim = `<div class="cartao proximo"><div class="icone-caixa">${I.tel(22)}</div><div style="flex:1;min-width:0"><div class="sobretitulo">Seu nível atual</div><h2 style="margin-top:2px">Nível ${nivelAtual + 1}: ${esc(v.nome)}, ${esc(v.perfil.toLowerCase())}</h2><p class="mudo pequeno">Objeção principal: ${esc(v.objecaoPrincipal)}</p></div><button type="button" class="btn ${proxAula >= 0 ? 'btn-secundario' : 'btn-primario'}" data-acao="ligar" data-v="${nivelAtual}">Ligar</button></div>`;
    const recentes = hs.slice(-4).reverse();
    return shell(`
      <div class="cabecalho"><div><h1>Olá, ${esc(est.nome.split(' ')[0])}</h1><p class="mudo">Acompanhe sua evolução e continue de onde parou.</p></div></div>
      <div class="grade-4">
        <div class="cartao estat"><span class="estat-rotulo">Aulas concluídas</span><span class="estat-valor">${feitas}<span class="fraco" style="font-size:16px;font-weight:500"> / ${n.modulos.length}</span></span><div class="barra"><div style="width:${Math.round((feitas / n.modulos.length) * 100)}%"></div></div></div>
        <div class="cartao estat"><span class="estat-rotulo">Ligações feitas</span><span class="estat-valor">${hs.length}</span><span class="pequeno fraco">${fechadas} com venda fechada</span></div>
        <div class="cartao estat"><span class="estat-rotulo">Melhor nota</span><span class="estat-valor">${hs.length ? melhor.toFixed(1) : '—'}</span><span class="pequeno fraco">de 10</span></div>
        <div class="cartao estat"><span class="estat-rotulo">Nível liberado</span><span class="estat-valor">${Math.min(p.liberado, n.niveis.length)}<span class="fraco" style="font-size:16px;font-weight:500"> / ${n.niveis.length}</span></span>${dificuldadeBarras(nivelAtual)}</div>
      </div>
      <div class="pilha">
        <h2>Continue de onde parou</h2>
        ${proximo}${sim}
      </div>
      <div class="cartao pilha">
        <div class="linha entre"><h2>Últimas ligações</h2>${hs.length ? `<button type="button" class="btn-texto pequeno" data-acao="ir" data-v="historico">Ver todas ${I.seta(16)}</button>` : ''}</div>
        ${recentes.length ? `<div class="lista-simples">${recentes.map(linhaHistorico).join('')}</div>` : `<p class="mudo pequeno">Você ainda não fez nenhuma ligação. Comece pela aula 1 ou vá direto para o nível 1.</p>`}
      </div>`);
  }

  function linhaHistorico(h) {
    const n = nichoAtual();
    const v = n.niveis[h.nivel] || {};
    const s = selo(h.resultado);
    return `<div><div><div style="font-weight:600">Nível ${h.nivel + 1} · ${esc(v.nome || '')}</div><div class="pequeno fraco">${esc(new Date(h.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))}</div></div>
      <div class="linha"><span style="font-weight:600">${num(h.nota, 0, 10).toFixed(1)}</span><span class="selo ${s.cls}">${s.txt}</span></div></div>`;
  }

  // ---------------- curso ----------------
  function telaCurso() {
    const n = nichoAtual();
    const p = prog();
    const feitas = n.modulos.filter((m, i) => p.aulas[i]).length;
    return shell(`
      <div class="cabecalho"><div><h1>Curso de fundamentos</h1><p class="mudo">${n.modulos.length} aulas curtas, cada uma com exemplos de ligação e um teste de 3 perguntas.</p></div>
        <div style="min-width:220px"><div class="linha entre pequeno mudo" style="margin-bottom:6px"><span>Progresso</span><span>${feitas} de ${n.modulos.length}</span></div><div class="barra"><div style="width:${Math.round((feitas / n.modulos.length) * 100)}%"></div></div></div></div>
      <div class="grade-3">
        ${n.modulos.map((m, i) => {
          const r = p.aulas[i];
          const st = !r ? `<span class="selo selo-cinza">Não iniciada</span>` : r.acertos === r.total ? `<span class="selo selo-verde">${I.check(13)} Concluída</span>` : `<span class="selo selo-amarelo">${r.acertos}/${r.total} no teste</span>`;
          return `<button type="button" class="cartao modulo" data-acao="aula" data-v="${i}">
            <div class="linha entre"><span class="modulo-num ${r ? 'feito' : ''}">${i + 1}</span>${st}</div>
            <h2>${esc(m.titulo)}</h2>
            <p class="mudo pequeno">${esc(m.objetivo)}</p>
            <div class="linha pequeno fraco" style="margin-top:auto">${I.relogio(15)} ${esc(m.duracao)} · ${m.quiz.length} perguntas</div>
          </button>`;
        }).join('')}
      </div>`);
  }

  function telaAula() {
    const n = nichoAtual();
    const i = ui.modulo;
    const m = n.modulos[i];
    const resp = ui.respostas;
    const total = m.quiz.length;
    const respondidas = Object.keys(resp).length;
    const acertos = m.quiz.filter((q, k) => resp[k] === q.certa).length;
    const quiz = m.quiz.map((q, k) => {
      const r = resp[k];
      const feito = r !== undefined;
      return `<div class="questao">
        <h3>${k + 1}. ${esc(q.pergunta)}</h3>
        ${q.opcoes.map((o, j) => {
          let c = '';
          if (feito && j === q.certa) c = 'certa'; else if (feito && j === r) c = 'errada';
          return `<button type="button" class="opcao ${c}" data-acao="responder" data-v="${k}:${j}" ${feito ? 'disabled' : ''}><span class="letra">${LETRAS[j]}</span><span>${esc(o)}</span></button>`;
        }).join('')}
        ${feito ? `<div class="explicacao"><strong style="color:${r === q.certa ? 'var(--sucesso)' : 'var(--erro)'}">${r === q.certa ? 'Correto.' : 'Incorreto.'}</strong> ${esc(q.explicacao)}</div>` : ''}
      </div>`;
    }).join('');
    const fim = respondidas === total
      ? `<div class="${acertos === total ? 'aviso aviso-ok' : 'aviso'}">Você acertou ${acertos} de ${total}. ${acertos === total ? 'Aula concluída.' : 'Revise os pontos acima e refaça o teste quando quiser.'}</div>
         <div class="linha" style="flex-wrap:wrap">
           ${acertos < total ? `<button type="button" class="btn btn-secundario" data-acao="refazerQuiz">Refazer teste</button>` : ''}
           ${i + 1 < n.modulos.length ? `<button type="button" class="btn btn-primario" data-acao="aula" data-v="${i + 1}">Próxima aula ${I.seta(16)}</button>` : `<button type="button" class="btn btn-primario" data-acao="ir" data-v="simulacoes">Ir para as simulações ${I.seta(16)}</button>`}
         </div>` : '';
    return shell(`
      <div><button type="button" class="btn-texto" data-acao="ir" data-v="curso">${I.voltar(18)} Todas as aulas</button></div>
      <div class="cabecalho"><div><div class="sobretitulo">Aula ${i + 1} de ${n.modulos.length} · ${esc(m.duracao)}</div><h1 style="margin-top:6px">${esc(m.titulo)}</h1><p class="mudo">${esc(m.objetivo)}</p></div></div>
      <div class="grade-lado">
        <article class="aula">
          ${m.secoes.map((s) => `<section class="aula-secao"><h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p></section>`).join('')}
          <section class="pilha" style="gap:12px"><h2>Passo a passo</h2><div class="passos">${m.passos.map((s, k) => `<div class="passo"><span class="passo-num">${k + 1}</span><div><h3>${esc(s.nome)}</h3><p class="mudo pequeno" style="margin-top:2px">${esc(s.texto)}</p></div></div>`).join('')}</div></section>
          <section class="pilha" style="gap:12px"><h2>Erros comuns</h2><ul class="lista-erros">${m.erros.map((e) => `<li>${I.x(16)}<span>${esc(e)}</span></li>`).join('')}</ul></section>
          <section class="cartao pilha" style="gap:14px"><div><h2>Exemplo de ligação</h2><p class="mudo pequeno" style="margin-top:2px">Veja como os passos aparecem numa conversa real.</p></div>
            <div class="dialogo">${m.dialogo.map((d) => `<div class="fala"><span class="fala-quem ${d.quem === 'Vendedor' ? 'vendedor' : ''}">${esc(d.quem)}</span><p>${esc(d.fala)}</p></div>`).join('')}</div></section>
          <section class="pilha" id="teste" style="gap:20px"><div><h2>Teste da aula</h2><p class="mudo pequeno" style="margin-top:2px">${total} perguntas. Escolha uma alternativa em cada.</p></div>${quiz}${fim}</section>
        </article>
        <aside class="lateral-aula cartao pilha" style="gap:12px">
          <div class="sobretitulo">Nesta aula</div>
          <div class="pilha" style="gap:8px">${m.passos.map((s, k) => `<div class="linha pequeno"><span class="passo-num" style="width:22px;height:22px;font-size:12px">${k + 1}</span>${esc(s.nome)}</div>`).join('')}</div>
          <div class="barra" style="margin-top:4px"><div style="width:${Math.round((respondidas / total) * 100)}%"></div></div>
          <div class="pequeno fraco">${respondidas} de ${total} perguntas respondidas</div>
        </aside>
      </div>`);
  }

  // ---------------- simulações ----------------
  function telaSimulacoes() {
    const n = nichoAtual();
    const p = prog();
    return shell(`
      <div class="cabecalho"><div><h1>Simulações de ligação</h1><p class="mudo">Ligue para o cliente, quebre as objeções e feche a venda. Fechando um nível, o próximo é liberado.</p></div></div>
      ${ui.aviso ? `<div class="aviso">${esc(ui.aviso)}</div>` : ''}
      <div class="aviso aviso-ok" style="display:flex;gap:10px;align-items:flex-start">${I.mic(18)}<span>Use fone de ouvido e um lugar silencioso. A ligação é por voz, como uma chamada de verdade.</span></div>
      <div class="grade-3">
        ${n.niveis.map((v, i) => {
          const lib = i < p.liberado;
          const doNivel = p.historico.filter((h) => h.nivel === i);
          const melhor = doNivel.reduce((a, h) => Math.max(a, num(h.nota, 0, 10)), -1);
          const fechou = doNivel.some((h) => h.resultado === 'fechou');
          return `<div class="cartao persona ${lib ? '' : 'bloqueado'}">
            <div class="linha entre"><span class="sobretitulo">Nível ${i + 1}</span>${fechou ? `<span class="selo selo-verde">${I.check(13)} Fechado</span>` : `<span class="selo selo-cinza">${esc(v.dificuldade)}</span>`}</div>
            <div class="persona-topo"><div class="avatar">${esc(iniciais(v.nome))}</div><div><h2>${esc(v.nome)}</h2><div class="pequeno mudo">${esc(v.perfil)}</div></div></div>
            <div class="pilha" style="gap:8px">
              <div class="linha entre pequeno"><span class="mudo">Dificuldade</span>${dificuldadeBarras(i)}</div>
              <div class="linha entre pequeno"><span class="mudo">Objeção principal</span><span style="text-align:right">${esc(v.objecaoPrincipal)}</span></div>
              <div class="linha entre pequeno"><span class="mudo">Sua melhor nota</span><span style="font-weight:600">${melhor >= 0 ? melhor.toFixed(1) : '—'}</span></div>
            </div>
            ${lib ? `<button type="button" class="btn btn-primario btn-bloco" data-acao="ligar" data-v="${i}">${I.tel(17)} Ligar para ${esc(v.nome)}</button>`
                  : `<button type="button" class="btn btn-secundario btn-bloco" disabled>${I.cadeado(16)} Feche o nível ${i} para liberar</button>`}
          </div>`;
        }).join('')}
      </div>`);
  }

  function telaHistorico() {
    const hs = prog().historico.slice().reverse();
    return shell(`
      <div class="cabecalho"><div><h1>Histórico</h1><p class="mudo">Todas as suas ligações de treino neste aparelho.</p></div></div>
      <div class="cartao">${hs.length ? `<div class="lista-simples">${hs.map(linhaHistorico).join('')}</div>` : `<p class="mudo">Nenhuma ligação ainda. Vá em Simulações e comece pelo nível 1.</p>`}</div>`);
  }

  // ---------------- ligação ----------------
  function telaCall() {
    const v = nichoAtual().niveis[ui.nivel];
    return `<div class="ligacao">
      <section class="ligacao-painel">
        <div class="ligacao-cliente">
          <div class="avatar-grande" id="avatar" aria-hidden="true">${esc(iniciais(v.nome))}</div>
          <div class="pilha" style="gap:4px;align-items:inherit">
            <div class="ligacao-nome">${esc(v.nome)}</div>
            <div class="pequeno" style="color:#A9B8CC">${esc(v.perfil)} · Nível ${ui.nivel + 1}</div>
            <div class="ligacao-status"><span class="ponto" id="ponto"></span><span id="status">Preparando…</span></div>
          </div>
          <div class="tempo" id="tempo">00:00</div>
        </div>
        <div class="medidor"><div class="linha entre pequeno medidor-rotulo" style="color:#A9B8CC"><span>Seu microfone</span>${I.mic(15)}</div><div class="medidor-barra"><div id="mic"></div></div></div>
        <div class="ligacao-dica"><strong style="color:#fff">Objeção principal deste cliente:</strong> ${esc(v.objecaoPrincipal)}.<br>Apresente-se, faça perguntas antes de oferecer e termine com um próximo passo claro.</div>
        <div class="ligacao-controles">
          <button type="button" class="btn btn-secundario" id="btnMudo" data-acao="mudo" disabled>${I.micOff(17)} <span>Silenciar</span></button>
          <button type="button" class="btn btn-perigo" data-acao="encerrar">${I.desligar(17)} Encerrar</button>
        </div>
      </section>
      <section class="transcricao-area">
        <div class="transcricao-topo"><h2>Transcrição ao vivo</h2><span class="pequeno fraco">Máximo de 8 minutos</span></div>
        <div class="transcricao" id="transcricao">
          <div class="vazio" id="dica">${I.tel(28)}<p>Quando ${esc(v.nome)} atender, apresente-se e conduza a conversa. Tudo o que for dito aparece aqui.</p></div>
        </div>
      </section>
    </div>`;
  }

  // ---------------- feedback ----------------
  function telaFeedback() {
    const n = nichoAtual();
    const v = n.niveis[ui.nivel];
    if (ui.feedbackErro) {
      return shell(`<div class="centro-tela"><div class="erro">${esc(ui.feedbackErro)}</div>
        <div class="linha"><button type="button" class="btn btn-primario" data-acao="refazerFeedback">Tentar de novo</button><button type="button" class="btn btn-secundario" data-acao="ir" data-v="simulacoes">Voltar</button></div></div>`);
    }
    if (!ui.feedback) {
      return shell(`<div class="centro-tela"><div class="girando" aria-hidden="true"></div><h2>Analisando sua ligação com ${esc(v.nome)}</h2><p class="mudo">Isso leva cerca de 20 segundos.</p></div>`);
    }
    const f = ui.feedback;
    const s = selo(f.resultado);
    const nota = num(f.notaGeral, 0, 10);
    const conf = num(f.confiancaFinal, 0, 100);
    const fases = Array.isArray(f.fases) ? f.fases : [];
    const p = prog();
    const temProximo = f.resultado === 'fechou' && ui.nivel + 1 < n.niveis.length && ui.nivel + 1 < p.liberado;
    const sug = f.respostaSugerida || {};
    const corNota = nota >= 7 ? 'var(--sucesso)' : nota >= 4 ? 'var(--alerta)' : 'var(--erro)';
    return shell(`
      <div><button type="button" class="btn-texto" data-acao="ir" data-v="simulacoes">${I.voltar(18)} Simulações</button></div>
      <div class="cartao" style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">
        <div class="nota-anel" style="background:conic-gradient(${corNota} ${nota * 36}deg, #EDF0F3 0)"><div><strong>${nota.toFixed(1)}</strong><span class="pequeno fraco">de 10</span></div></div>
        <div style="flex:1;min-width:220px" class="pilha">
          <div class="linha" style="flex-wrap:wrap"><span class="sobretitulo">Nível ${ui.nivel + 1} · ${esc(v.nome)}</span><span class="selo ${s.cls}">${s.txt}</span></div>
          <h1 style="color:${s.cor}">${s.titulo}</h1>
          ${f.resumo ? `<p class="mudo">${esc(f.resumo)}</p>` : ''}
          <div><div class="linha entre pequeno mudo" style="margin-bottom:6px"><span>Confiança do cliente no fim da ligação</span><span>${conf}%</span></div><div class="barra"><div style="width:${conf}%;background:${conf >= 80 ? 'var(--sucesso)' : conf >= 50 ? 'var(--alerta)' : 'var(--erro)'}"></div></div></div>
        </div>
      </div>
      ${temProximo ? `<div class="aviso aviso-ok">Parabéns! O nível ${ui.nivel + 2} foi liberado.</div>` : ''}
      <div class="grade-lado">
        <div class="pilha">
          <h2>Avaliação por fase</h2>
          <div class="grade-2">${fases.map((x) => {
            const nt = num(x.nota, 0, 10);
            const cor = nt >= 7 ? 'var(--sucesso)' : nt >= 4 ? 'var(--alerta)' : 'var(--erro)';
            return `<div class="cartao fase"><div class="linha entre"><h3>${esc(x.fase)}</h3><span style="font-weight:700;color:${cor}">${nt.toFixed(0)}/10</span></div><div class="barra"><div style="width:${nt * 10}%;background:${cor}"></div></div><p class="mudo pequeno">${esc(x.comentario)}</p></div>`;
          }).join('')}</div>
          <details class="cartao"><summary>Ver transcrição completa</summary>
            <div class="dialogo" style="margin-top:14px">${(ui.transcricao || []).map((t) => `<div class="fala"><span class="fala-quem ${t.quem === 'vendedor' ? 'vendedor' : ''}">${t.quem === 'vendedor' ? 'Você' : esc(v.nome)}</span><p>${esc(t.texto)}</p></div>`).join('')}</div>
          </details>
        </div>
        <aside class="pilha">
          ${f.melhorMomento ? `<div class="cartao pilha" style="gap:8px"><div class="linha" style="gap:8px;color:var(--sucesso)">${I.estrela(18)}<h3>Seu melhor momento</h3></div><p class="mudo pequeno">${esc(f.melhorMomento)}</p></div>` : ''}
          ${f.principalMelhoria ? `<div class="cartao pilha" style="gap:8px"><h3 style="color:var(--alerta)">Foque nisto na próxima</h3><p class="mudo pequeno">${esc(f.principalMelhoria)}</p></div>` : ''}
          ${sug.resposta ? `<div class="cartao pilha" style="gap:8px"><h3>Como você poderia ter respondido</h3>${sug.momento ? `<p class="pequeno fraco">Quando o cliente disse: “${esc(sug.momento)}”</p>` : ''}<p class="pequeno" style="padding:10px 12px;background:var(--primaria-clara);border-radius:8px">${esc(sug.resposta)}</p></div>` : ''}
          <button type="button" class="btn btn-primario btn-bloco" data-acao="ligar" data-v="${ui.nivel}">${I.tel(17)} Treinar de novo</button>
          ${temProximo ? `<button type="button" class="btn btn-secundario btn-bloco" data-acao="ligar" data-v="${ui.nivel + 1}">Ligar para o nível ${ui.nivel + 2}</button>` : ''}
        </aside>
      </div>`);
  }

  function render() {
    if (!conteudo) return;
    let html;
    if (ui.tela === 'login') html = telaLogin();
    else if (ui.tela === 'nichos' || !nichoAtual()) html = telaNichos();
    else {
      const telas = { painel: telaPainel, curso: telaCurso, aula: telaAula, simulacoes: telaSimulacoes, historico: telaHistorico, call: telaCall, feedback: telaFeedback };
      html = (telas[ui.tela] || telaPainel)();
    }
    $app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------------- ações ----------------
  function entrarNoApp() {
    const ativos = nichosAtivos();
    if (!nichoAtual() && ativos.length === 1) { est.nicho = ativos[0].id; salvar(); }
    ui.tela = nichoAtual() ? 'painel' : 'nichos';
  }
  const acoes = {
    entrar() {
      const nome = (document.getElementById('nome').value || '').trim();
      const cod = document.getElementById('codigo');
      if (!nome) { ui.erro = 'Digite seu nome.'; return render(); }
      est.nome = nome;
      if (cod) est.codigo = cod.value.trim();
      ui.erro = ''; salvar();
      entrarNoApp();
      render();
    },
    sair() { limparLigacao(); est.nome = ''; est.codigo = ''; salvar(); ui.tela = 'login'; render(); },
    nicho(id) { est.nicho = id; salvar(); ui.tela = 'painel'; render(); },
    trocarNicho() { ui.tela = 'nichos'; render(); },
    ir(id) { ui.tela = id; ui.aviso = ''; render(); },
    aula(i) { ui.tela = 'aula'; ui.modulo = Number(i); ui.respostas = {}; render(); },
    responder(v) {
      const [k, j] = String(v).split(':').map(Number);
      if (ui.respostas[k] !== undefined) return;
      ui.respostas[k] = j;
      const m = nichoAtual().modulos[ui.modulo];
      if (Object.keys(ui.respostas).length === m.quiz.length) {
        const acertos = m.quiz.filter((q, x) => ui.respostas[x] === q.certa).length;
        const p = prog();
        const ant = p.aulas[ui.modulo];
        if (!ant || acertos >= ant.acertos) p.aulas[ui.modulo] = { acertos, total: m.quiz.length };
        salvar();
      }
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    },
    refazerQuiz() { ui.respostas = {}; render(); const t = document.getElementById('teste'); if (t) t.scrollIntoView(); },
    ligar(i) { iniciarLigacao(Number(i)); },
    mudo() {
      lig.mudo = !lig.mudo;
      const b = document.getElementById('btnMudo');
      if (b) b.innerHTML = lig.mudo ? `${I.mic(17)} <span>Reativar</span>` : `${I.micOff(17)} <span>Silenciar</span>`;
    },
    encerrar() { encerrarLigacao(); },
    refazerFeedback() { gerarFeedback(); }
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b || b.disabled) return;
    const f = acoes[b.dataset.acao];
    if (f) f(b.dataset.v);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && ui.tela === 'login' && e.target.tagName === 'INPUT') acoes.entrar();
  });

  // ---------------- ligação por voz ----------------
  // Captura o microfone, converte para PCM 16 bits a 16 kHz e envia em blocos de 100 ms.
  const WORKLET = `
class Captura extends AudioWorkletProcessor {
  constructor() { super(); this.razao = sampleRate / 16000; this.t = 0; this.idx = 0; this.ant = 0; this.buf = new Int16Array(1600); this.n = 0; }
  emitir(v) {
    v = v < -1 ? -1 : v > 1 ? 1 : v;
    this.buf[this.n++] = v < 0 ? v * 0x8000 : v * 0x7fff;
    if (this.n === this.buf.length) { const b = this.buf.buffer; this.port.postMessage(b, [b]); this.buf = new Int16Array(1600); this.n = 0; }
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let k = 0; k < ch.length; k++) {
      const cur = ch[k];
      while (this.t <= this.idx) { const f = this.t - (this.idx - 1); this.emitir(this.ant + (cur - this.ant) * f); this.t += this.razao; }
      this.ant = cur; this.idx++;
    }
    return true;
  }
}
registerProcessor('captura', Captura);`;

  const lig = { ws: null, mic: null, ctxIn: null, ctxOut: null, prox: 0, fontes: new Set(), falas: [], mudo: false, ativa: false, pronta: false, t0: 0, timers: [] };

  function $(id) { return document.getElementById(id); }
  function status(t, ativo) {
    const el = $('status'); if (el) el.textContent = t;
    const p = $('ponto'); if (p) p.classList.toggle('ativo', Boolean(ativo));
  }

  function paraBase64(buf) {
    const u = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function deBase64(b64) {
    const s = atob(b64);
    const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }

  async function iniciarLigacao(i) {
    limparLigacao();
    ui.nivel = i; ui.tela = 'call'; ui.aviso = '';
    render();
    Object.assign(lig, { falas: [], mudo: false, ativa: true, pronta: false, prox: 0 });
    if (!navigator.mediaDevices || !window.AudioWorkletNode || !window.WebSocket) {
      return falhar('Este navegador não permite usar o microfone aqui. Abra o app pelo link com https:// no Chrome, Edge ou Safari atualizados.');
    }
    // Os áudios precisam nascer do clique do usuário (regra dos navegadores).
    const AC = window.AudioContext || window.webkitAudioContext;
    lig.ctxIn = new AC();
    lig.ctxOut = new AC();
    try {
      status('Pedindo acesso ao microfone…');
      lig.mic = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (!lig.ativa) return limparLigacao();
      status('Chamando…');
      const { token, setup } = await api('/api/token', { nicho: est.nicho, nivel: i });
      if (!lig.ativa) return limparLigacao();
      await lig.ctxIn.resume();
      await lig.ctxOut.resume();
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
      await lig.ctxIn.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const fonte = lig.ctxIn.createMediaStreamSource(lig.mic);
      const no = new AudioWorkletNode(lig.ctxIn, 'captura');
      const silencio = lig.ctxIn.createGain();
      silencio.gain.value = 0;
      fonte.connect(no); no.connect(silencio); silencio.connect(lig.ctxIn.destination);
      no.port.onmessage = (e) => enviarAudio(e.data);
      abrirConexao(token, setup);
    } catch (e) {
      if (!lig.ativa) return;
      if (e && e.name === 'NotAllowedError') falhar('Sem permissão para o microfone. Libere o microfone para este site nas configurações do navegador e tente de novo.');
      else if (e && e.name === 'NotFoundError') falhar('Nenhum microfone encontrado neste aparelho.');
      else falhar((e && e.message) || 'Não foi possível iniciar a ligação.');
    }
  }

  function abrirConexao(token, setup) {
    const ws = new WebSocket(WS_URL + '?access_token=' + encodeURIComponent(token));
    lig.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ setup }));
    ws.onmessage = async (ev) => {
      let txt = ev.data;
      if (typeof txt !== 'string') txt = await txt.text();
      let m;
      try { m = JSON.parse(txt); } catch (e) { return; }
      tratarMensagem(m);
    };
    ws.onclose = (ev) => {
      if (!lig.ativa) return;
      const motivo = ev.reason ? ' (' + ev.reason + ')' : '';
      if (lig.falas.some((f) => f.quem === 'vendedor')) {
        ui.aviso = '';
        encerrarLigacao();
      } else {
        falhar('A conexão de voz foi encerrada pelo Google' + motivo + '. Se aparecer algo sobre cota ou limite, a cota grátis do dia pode ter acabado.');
      }
    };
  }

  function tratarMensagem(m) {
    if (m.setupComplete) {
      lig.pronta = true;
      lig.t0 = Date.now();
      status('Em ligação', true);
      const b = $('btnMudo'); if (b) b.disabled = false;
      lig.timers.push(setInterval(relogio, 1000));
      lig.timers.push(setInterval(animar, 120));
      lig.ws.send(JSON.stringify({ realtimeInput: { text: '[A ligação foi atendida. Atenda o telefone agora.]' } }));
      return;
    }
    const sc = m.serverContent;
    if (sc) {
      if (sc.interrupted) pararSom();
      if (sc.inputTranscription && sc.inputTranscription.text) adicionarFala('vendedor', sc.inputTranscription.text);
      if (sc.outputTranscription && sc.outputTranscription.text) adicionarFala('cliente', sc.outputTranscription.text);
      const partes = (sc.modelTurn && sc.modelTurn.parts) || [];
      for (const p of partes) {
        if (p.inlineData && p.inlineData.data && String(p.inlineData.mimeType || 'audio').startsWith('audio')) tocar(p.inlineData.data);
      }
    }
    if (m.goAway) status('A ligação vai terminar em instantes…', true);
  }

  let nivelMic = 0;
  function enviarAudio(buf) {
    const pcm = new Int16Array(buf);
    let soma = 0;
    for (let i = 0; i < pcm.length; i += 4) soma += pcm[i] * pcm[i];
    nivelMic = Math.sqrt(soma / (pcm.length / 4)) / 32768;
    if (!lig.pronta || lig.mudo || !lig.ws || lig.ws.readyState !== 1) return;
    lig.ws.send(JSON.stringify({ realtimeInput: { audio: { data: paraBase64(buf), mimeType: 'audio/pcm;rate=16000' } } }));
  }

  function tocar(b64) {
    const bytes = deBase64(b64);
    const pcm = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
    const f = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) f[i] = pcm[i] / 32768;
    const ctx = lig.ctxOut;
    if (!ctx) return;
    const buf = ctx.createBuffer(1, f.length, 24000);
    buf.copyToChannel(f, 0);
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.connect(ctx.destination);
    const agora = ctx.currentTime;
    if (lig.prox < agora + 0.04) lig.prox = agora + 0.04;
    s.start(lig.prox);
    lig.prox += buf.duration;
    lig.fontes.add(s);
    s.onended = () => lig.fontes.delete(s);
  }

  function pararSom() {
    lig.fontes.forEach((s) => { try { s.stop(); } catch (e) { /* já parou */ } });
    lig.fontes.clear();
    lig.prox = 0;
  }

  function adicionarFala(quem, texto) {
    const box = $('transcricao');
    const dica = $('dica'); if (dica) dica.remove();
    const v = nichoAtual().niveis[ui.nivel];
    const ultima = lig.falas[lig.falas.length - 1];
    if (ultima && ultima.quem === quem) {
      ultima.texto += texto;
      const el = box && box.lastElementChild && box.lastElementChild.querySelector('.txt');
      if (el) el.textContent = ultima.texto.trim();
    } else {
      const nova = { quem, texto: texto.replace(/^\s+/, '') };
      lig.falas.push(nova);
      if (box) {
        const el = document.createElement('div');
        el.className = 'bolha ' + quem;
        const q = document.createElement('span');
        q.className = 'quem';
        q.textContent = quem === 'vendedor' ? 'Você' : v.nome;
        const t = document.createElement('div');
        t.className = 'txt';
        t.textContent = nova.texto;
        el.appendChild(q); el.appendChild(t);
        box.appendChild(el);
      }
    }
    if (box) box.scrollTop = box.scrollHeight;
  }

  function relogio() {
    const s = Math.floor((Date.now() - lig.t0) / 1000);
    const el = $('tempo');
    if (el) el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    if (s >= DURACAO_MAX) { ui.aviso = 'A ligação atingiu o tempo máximo de 8 minutos.'; encerrarLigacao(); }
  }

  function animar() {
    const av = $('avatar');
    if (av && lig.ctxOut) av.classList.toggle('falando', lig.ctxOut.currentTime < lig.prox);
    const mic = $('mic');
    if (mic) mic.style.width = (lig.mudo ? 0 : Math.min(100, nivelMic * 400)) + '%';
  }

  function limparLigacao() {
    lig.ativa = false;
    lig.pronta = false;
    lig.timers.forEach(clearInterval); lig.timers = [];
    if (lig.ws) { try { lig.ws.onclose = null; lig.ws.close(); } catch (e) { /* ok */ } lig.ws = null; }
    pararSom();
    if (lig.mic) { lig.mic.getTracks().forEach((t) => t.stop()); lig.mic = null; }
    [lig.ctxIn, lig.ctxOut].forEach((c) => { if (c && c.state !== 'closed') c.close().catch(() => {}); });
    lig.ctxIn = lig.ctxOut = null;
  }

  function falhar(msg) {
    limparLigacao();
    ui.tela = 'simulacoes'; ui.aviso = msg;
    render();
  }

  function encerrarLigacao() {
    const tinhaFala = lig.falas.some((f) => f.quem === 'vendedor');
    ui.transcricao = lig.falas.map((f) => ({ quem: f.quem, texto: f.texto.trim() })).filter((f) => f.texto);
    limparLigacao();
    if (!tinhaFala) {
      ui.tela = 'simulacoes';
      ui.aviso = ui.aviso || 'A ligação terminou antes de você falar, então não há o que avaliar.';
      return render();
    }
    gerarFeedback();
  }

  async function gerarFeedback() {
    ui.tela = 'feedback'; ui.feedback = null; ui.feedbackErro = '';
    render();
    try {
      const f = await api('/api/feedback', { nicho: est.nicho, nivel: ui.nivel, transcricao: ui.transcricao });
      const p = prog();
      p.historico.push({ nivel: ui.nivel, data: new Date().toISOString(), resultado: f.resultado, nota: num(f.notaGeral, 0, 10) });
      if (p.historico.length > 200) p.historico = p.historico.slice(-200);
      if (f.resultado === 'fechou') p.liberado = Math.max(p.liberado, Math.min(nichoAtual().niveis.length, ui.nivel + 2));
      salvar();
      ui.feedback = f;
    } catch (e) {
      ui.feedbackErro = e.message || 'Não foi possível gerar o feedback.';
    }
    if (ui.tela === 'feedback') render();
  }

  window.addEventListener('beforeunload', limparLigacao);

  // ---------------- início ----------------
  (async () => {
    try {
      conteudo = await (await fetch('/api/conteudo')).json();
    } catch (e) {
      $app.innerHTML = '<div class="centro-tela"><div class="erro">Não foi possível carregar o app. Verifique a conexão e recarregue a página.</div></div>';
      return;
    }
    if (est.nome && (!conteudo.pedeCodigo || est.codigo)) entrarNoApp();
    render();
  })();
})();
