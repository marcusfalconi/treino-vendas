(() => {
  'use strict';

  const WS_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
  const DURACAO_MAX = 8 * 60; // segundos por ligação
  const CHAVE_LS = 'treinoVendas.v1';
  const $app = document.getElementById('app');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };

  // ---------------- estado ----------------
  let conteudo = null;
  let est = carregar();
  const ui = { tela: 'inicio', aba: 'teoria', modulo: 0, quiz: null, nivel: 0, feedback: null, feedbackErro: '', erro: '', aviso: '' };

  function carregar() { try { return JSON.parse(localStorage.getItem(CHAVE_LS)) || {}; } catch (e) { return {}; } }
  function salvar() { try { localStorage.setItem(CHAVE_LS, JSON.stringify(est)); } catch (e) { /* sem armazenamento */ } }
  function nichoAtual() { return conteudo && conteudo.nichos.find((n) => n.id === est.nicho && n.ativo); }
  function prog() {
    est.progresso = est.progresso || {};
    if (!est.progresso[est.nicho]) est.progresso[est.nicho] = { quiz: {}, liberado: 1, historico: [] };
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
      ui.tela = 'inicio'; ui.erro = d.erro || 'Código de acesso inválido.';
      render();
      throw new Error(ui.erro);
    }
    if (!r.ok) throw new Error(d.erro || 'Erro ' + r.status);
    return d;
  }

  // ---------------- telas ----------------
  function telaInicio() {
    const pede = conteudo.pedeCodigo;
    return `<section class="tela" style="justify-content:center">
      <div class="rotulo">Treino de vendas</div>
      <h1>Pratique ligações com clientes simulados por IA</h1>
      <p class="mudo">Estude os fundamentos, ligue para clientes cada vez mais difíceis e receba feedback na hora.</p>
      ${ui.erro ? `<div class="erro">${esc(ui.erro)}</div>` : ''}
      <div class="campo"><label for="nome">Seu nome</label><input id="nome" autocomplete="name" value="${esc(est.nome || '')}"></div>
      ${pede ? `<div class="campo"><label for="codigo">Código de acesso da equipe</label><input id="codigo" autocomplete="off" value="${esc(est.codigo || '')}"></div>` : ''}
      <button type="button" class="btn btn-primario" data-acao="entrar">Entrar</button>
    </section>`;
  }

  function telaNichos() {
    return `<section class="tela">
      <div class="rotulo">Olá, ${esc(est.nome)}</div>
      <h1>Em qual nicho você vende?</h1>
      <p class="mudo">Os clientes simulados, as objeções e os produtos se adaptam ao seu mercado.</p>
      <div class="lista">
        ${conteudo.nichos.map((n) => `
          <button type="button" class="item ${n.ativo ? 'item-destaque' : ''}" data-acao="nicho" data-v="${esc(n.id)}" ${n.ativo ? '' : 'disabled'}>
            <span class="corpo"><span class="nome">${esc(n.nome)}</span><span class="mudo pequeno">${esc(n.descricao)}</span></span>
            <span class="pequeno" style="font-weight:600;color:${n.ativo ? 'var(--verde)' : 'var(--mudo)'}">${n.ativo ? 'Entrar' : 'Em breve'}</span>
          </button>`).join('')}
      </div>
    </section>`;
  }

  function telaHome() {
    const n = nichoAtual();
    const p = prog();
    const aba = (id, txt) => `<button type="button" class="aba" role="tab" aria-selected="${ui.aba === id}" data-acao="aba" data-v="${id}">${txt}</button>`;
    let corpo = '';
    if (ui.aba === 'teoria') {
      const feitos = Object.keys(p.quiz).length;
      corpo = `<p class="mudo pequeno">Fundamentos em ${n.modulos.length} módulos curtos. ${feitos} de ${n.modulos.length} concluídos.</p>
        <div class="lista">${n.modulos.map((m, i) => {
          const r = p.quiz[i];
          const st = r === undefined ? ['Não iniciado', 'var(--mudo)'] : r ? ['Concluído', 'var(--verde-claro)'] : ['Refazer quiz', 'var(--amarelo)'];
          return `<button type="button" class="item" data-acao="modulo" data-v="${i}">
            <span class="num">${i + 1}</span>
            <span class="corpo"><span class="nome">${esc(m.titulo)}</span><span class="pequeno" style="color:${st[1]}">${st[0]}</span></span>
            <span class="mudo" aria-hidden="true">›</span></button>`;
        }).join('')}</div>`;
    } else if (ui.aba === 'treino') {
      corpo = `<p class="mudo pequeno">Ligue, quebre as objeções e feche. Fechando um nível, o próximo é liberado. Use fone de ouvido para evitar eco.</p>
        ${ui.aviso ? `<div class="aviso">${esc(ui.aviso)}</div>` : ''}
        <div class="lista">${n.niveis.map((v, i) => {
          const lib = i < p.liberado;
          const melhor = p.historico.filter((h) => h.nivel === i).reduce((a, h) => Math.max(a, h.nota || 0), -1);
          return `<div class="cartao" style="display:flex;flex-direction:column;gap:6px;${lib ? '' : 'opacity:.6'}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="rotulo">Nível ${i + 1}</span><span class="mudo pequeno">${esc(v.dificuldade)}</span></div>
            <div style="font-size:16px;font-weight:600">${esc(v.nome)} · ${esc(v.perfil)}</div>
            <div class="mudo pequeno">Objeção principal: ${esc(v.objecaoPrincipal)}</div>
            ${melhor >= 0 ? `<div class="pequeno" style="color:var(--verde-claro)">Sua melhor nota: ${melhor.toFixed(1)}</div>` : ''}
            ${lib ? `<button type="button" class="btn btn-primario" style="margin-top:6px" data-acao="ligar" data-v="${i}">Ligar para ${esc(v.nome)}</button>`
                  : `<div class="pequeno" style="color:#7D8BA3;margin-top:4px">Feche o nível anterior para liberar</div>`}
          </div>`;
        }).join('')}</div>`;
    } else {
      const hs = p.historico.slice().reverse();
      corpo = hs.length ? `<div class="lista">${hs.map((h) => {
        const v = n.niveis[h.nivel] || {};
        const s = selo(h.resultado);
        return `<div class="cartao" style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <div style="display:flex;flex-direction:column;gap:3px"><span style="font-weight:600">Nível ${h.nivel + 1} · ${esc(v.nome || '')}</span>
          <span class="mudo pequeno">${esc(new Date(h.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))} · nota ${num(h.nota, 0, 10).toFixed(1)}</span></div>
          <span class="selo ${s[1]}">${s[0]}</span></div>`;
      }).join('')}</div>` : `<p class="mudo">Você ainda não fez nenhuma ligação. Comece pelo nível 1 na aba Treino.</p>`;
    }
    return `<section class="tela">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <button type="button" class="btn-voltar" data-acao="trocarNicho">← Trocar nicho</button>
        <button type="button" class="btn-voltar" data-acao="sair">Sair</button>
      </div>
      <h1>${esc(n.nome)}</h1>
      <div class="abas" role="tablist">${aba('teoria', 'Teoria')}${aba('treino', 'Treino')}${aba('historico', 'Histórico')}</div>
      ${corpo}
    </section>`;
  }

  function telaModulo() {
    const n = nichoAtual();
    const m = n.modulos[ui.modulo];
    const feito = ui.quiz !== null;
    return `<section class="tela">
      <button type="button" class="btn-voltar" data-acao="aba" data-v="teoria">← Módulos</button>
      <div class="rotulo">Módulo ${ui.modulo + 1} de ${n.modulos.length}</div>
      <h1>${esc(m.titulo)}</h1>
      <div class="lista">${m.pontos.map((t, i) => `<div class="cartao" style="display:flex;gap:12px;font-size:14px;line-height:1.5"><strong style="color:var(--verde)">${i + 1}</strong><span>${esc(t)}</span></div>`).join('')}</div>
      <div class="cartao" style="font-size:14px;line-height:1.5"><div class="rotulo" style="margin-bottom:6px">Na prática</div>${esc(m.exemplo)}</div>
      <h2 style="margin-top:6px">Quiz: ${esc(m.pergunta)}</h2>
      <div class="lista">${m.opcoes.map((t, i) => {
        let c = '';
        if (feito && i === m.certa) c = 'certa'; else if (feito && i === ui.quiz) c = 'errada';
        return `<button type="button" class="opcao ${c}" data-acao="quiz" data-v="${i}">${esc(t)}</button>`;
      }).join('')}</div>
      ${feito ? `<p style="color:${ui.quiz === m.certa ? 'var(--verde-claro)' : 'var(--amarelo)'}">${ui.quiz === m.certa ? 'Isso! ' : 'Quase. A resposta certa está em verde. '}${esc(m.porque)}</p>
        ${ui.modulo + 1 < n.modulos.length ? `<button type="button" class="btn btn-primario" data-acao="modulo" data-v="${ui.modulo + 1}">Próximo módulo</button>` : ''}
        <button type="button" class="btn btn-secundario" data-acao="aba" data-v="treino">Praticar em ligação</button>` : ''}
    </section>`;
  }

  function telaCall() {
    const v = nichoAtual().niveis[ui.nivel];
    return `<section class="call">
      <div class="call-topo">
        <div class="avatar" id="avatar" aria-hidden="true">${esc(v.nome.charAt(0))}</div>
        <div style="font-size:18px;font-weight:600">${esc(v.nome)} · ${esc(v.perfil)}</div>
        <div class="mudo pequeno">Nível ${ui.nivel + 1} · <span id="status">Preparando…</span> · <span id="tempo">00:00</span></div>
        <div class="nivel-mic" title="Volume do seu microfone"><div id="mic"></div></div>
      </div>
      <div class="transcricao" id="transcricao">
        <p class="mudo pequeno" id="dica" style="text-align:center">Quando ${esc(v.nome)} atender, apresente-se e conduza a conversa. Fale normalmente; a transcrição aparece aqui.</p>
      </div>
      <div class="call-base">
        <button type="button" class="btn btn-secundario" id="btnMudo" data-acao="mudo" disabled>Silenciar</button>
        <button type="button" class="btn btn-perigo" data-acao="encerrar">Encerrar</button>
      </div>
    </section>`;
  }

  function selo(r) {
    if (r === 'fechou') return ['Fechou', 'selo-verde', 'var(--verde-claro)', 'Venda fechada!'];
    if (r === 'vai_pensar') return ['Vai pensar', 'selo-amarelo', 'var(--amarelo)', 'O cliente vai pensar'];
    return ['Perdeu', 'selo-vermelho', 'var(--vermelho)', 'Cliente perdido'];
  }

  function telaFeedback() {
    const n = nichoAtual();
    const v = n.niveis[ui.nivel];
    if (ui.feedbackErro) {
      return `<section class="tela centro"><div class="erro">${esc(ui.feedbackErro)}</div>
        <button type="button" class="btn btn-primario" data-acao="refazerFeedback">Tentar de novo</button>
        <button type="button" class="btn btn-secundario" data-acao="aba" data-v="treino">Voltar aos níveis</button></section>`;
    }
    if (!ui.feedback) {
      return `<section class="tela centro"><div class="girando" aria-hidden="true"></div><p class="mudo">Analisando sua ligação com ${esc(v.nome)}…</p></section>`;
    }
    const f = ui.feedback;
    const s = selo(f.resultado);
    const conf = num(f.confiancaFinal, 0, 100);
    const corConf = conf >= 80 ? 'var(--verde)' : conf >= 50 ? '#F59E0B' : '#F87171';
    const fases = Array.isArray(f.fases) ? f.fases : [];
    const p = prog();
    const temProximo = f.resultado === 'fechou' && ui.nivel + 1 < n.niveis.length && ui.nivel + 1 < p.liberado;
    const sug = f.respostaSugerida || {};
    return `<section class="tela">
      <div class="rotulo" style="color:var(--mudo)">Feedback · Nível ${ui.nivel + 1} · ${esc(v.nome)}</div>
      <h1 style="color:${s[2]}">${s[3]}</h1>
      <div style="display:flex;align-items:baseline;gap:8px"><span class="titulo" style="font-size:44px">${num(f.notaGeral, 0, 10).toFixed(1)}</span><span class="mudo">de 10</span></div>
      ${f.resumo ? `<p class="mudo">${esc(f.resumo)}</p>` : ''}
      ${temProximo ? `<div class="aviso" style="background:var(--verde-fundo);color:var(--verde-claro)">Nível ${ui.nivel + 2} liberado!</div>` : ''}
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="pequeno mudo" style="display:flex;justify-content:space-between"><span>Confiança do cliente no fim</span><span>${conf}%</span></div>
        <div class="barra"><div style="width:${conf}%;background:${corConf}"></div></div>
      </div>
      <div class="lista">${fases.map((x) => {
        const nota = num(x.nota, 0, 10);
        const cor = nota >= 7 ? 'selo-verde' : nota >= 4 ? 'selo-amarelo' : 'selo-vermelho';
        return `<div class="cartao" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600">${esc(x.fase)}</span><span class="selo ${cor}">${nota.toFixed(0)}/10</span></div>
          <p class="mudo pequeno">${esc(x.comentario)}</p></div>`;
      }).join('')}</div>
      ${f.melhorMomento ? `<div class="cartao"><div class="rotulo" style="margin-bottom:6px">Seu melhor momento</div><p class="pequeno">${esc(f.melhorMomento)}</p></div>` : ''}
      ${f.principalMelhoria ? `<div class="cartao"><div class="rotulo" style="margin-bottom:6px;color:var(--amarelo)">Foque nisto na próxima</div><p class="pequeno">${esc(f.principalMelhoria)}</p></div>` : ''}
      ${sug.resposta ? `<div class="cartao"><div class="rotulo" style="margin-bottom:6px">Como você poderia ter respondido</div>
        ${sug.momento ? `<p class="pequeno mudo" style="margin-bottom:6px">Cliente: ${esc(sug.momento)}</p>` : ''}<p class="pequeno">${esc(sug.resposta)}</p></div>` : ''}
      <details class="cartao"><summary style="cursor:pointer;font-weight:600">Ver transcrição</summary>
        <div class="lista" style="margin-top:10px">${(ui.transcricao || []).map((t) => `<p class="pequeno"><strong style="color:${t.quem === 'vendedor' ? 'var(--verde-claro)' : 'var(--texto)'}">${t.quem === 'vendedor' ? 'Você' : esc(v.nome)}:</strong> ${esc(t.texto)}</p>`).join('')}</div>
      </details>
      <button type="button" class="btn btn-primario" data-acao="ligar" data-v="${ui.nivel}">Treinar de novo</button>
      ${temProximo ? `<button type="button" class="btn btn-primario" data-acao="ligar" data-v="${ui.nivel + 1}">Ligar para o nível ${ui.nivel + 2}</button>` : ''}
      <button type="button" class="btn btn-secundario" data-acao="aba" data-v="treino">Voltar aos níveis</button>
    </section>`;
  }

  function render() {
    if (!conteudo) return;
    const telas = { inicio: telaInicio, nichos: telaNichos, home: telaHome, modulo: telaModulo, call: telaCall, feedback: telaFeedback };
    $app.innerHTML = (telas[ui.tela] || telaInicio)();
    window.scrollTo(0, 0);
  }

  // ---------------- ações ----------------
  const acoes = {
    entrar() {
      const nome = (document.getElementById('nome').value || '').trim();
      const cod = document.getElementById('codigo');
      if (!nome) { ui.erro = 'Digite seu nome.'; return render(); }
      est.nome = nome;
      if (cod) est.codigo = cod.value.trim();
      ui.erro = ''; salvar();
      ui.tela = nichoAtual() ? 'home' : 'nichos';
      render();
    },
    sair() { est.nome = ''; est.codigo = ''; salvar(); ui.tela = 'inicio'; render(); },
    nicho(id) { est.nicho = id; salvar(); ui.tela = 'home'; ui.aba = 'teoria'; render(); },
    trocarNicho() { ui.tela = 'nichos'; render(); },
    aba(id) { ui.tela = 'home'; ui.aba = id; ui.aviso = ''; render(); },
    modulo(i) { ui.tela = 'modulo'; ui.modulo = Number(i); ui.quiz = null; render(); },
    quiz(i) {
      if (ui.quiz !== null) return;
      ui.quiz = Number(i);
      prog().quiz[ui.modulo] = ui.quiz === nichoAtual().modulos[ui.modulo].certa;
      salvar(); render();
    },
    ligar(i) { iniciarLigacao(Number(i)); },
    mudo() {
      lig.mudo = !lig.mudo;
      const b = document.getElementById('btnMudo');
      if (b) b.textContent = lig.mudo ? 'Reativar microfone' : 'Silenciar';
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
    if (e.key === 'Enter' && ui.tela === 'inicio' && e.target.tagName === 'INPUT') acoes.entrar();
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
  function status(t) { const el = $('status'); if (el) el.textContent = t; }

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
      status('Conectando…');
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
      status('Em ligação');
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
    if (m.goAway) status('A sessão vai terminar em instantes…');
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
    const ultima = lig.falas[lig.falas.length - 1];
    if (ultima && ultima.quem === quem) {
      ultima.texto += texto;
      const el = box && box.lastElementChild;
      if (el) el.textContent = ultima.texto.trim();
    } else {
      const nova = { quem, texto: texto.replace(/^\s+/, '') };
      lig.falas.push(nova);
      if (box) {
        const el = document.createElement('div');
        el.className = 'bolha ' + quem;
        el.textContent = nova.texto;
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
    ui.tela = 'home'; ui.aba = 'treino'; ui.aviso = msg;
    render();
  }

  function encerrarLigacao() {
    const tinhaFala = lig.falas.some((f) => f.quem === 'vendedor');
    ui.transcricao = lig.falas.map((f) => ({ quem: f.quem, texto: f.texto.trim() })).filter((f) => f.texto);
    limparLigacao();
    if (!tinhaFala) {
      ui.tela = 'home'; ui.aba = 'treino';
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
      $app.innerHTML = '<div class="tela centro"><div class="erro">Não foi possível carregar o app. Verifique a conexão e recarregue a página.</div></div>';
      return;
    }
    if (est.nome && (!conteudo.pedeCodigo || est.codigo)) ui.tela = nichoAtual() ? 'home' : 'nichos';
    render();
  })();
})();
