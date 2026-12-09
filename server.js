// Servidor do Treino de Vendas. Sem dependências externas: precisa só do Node 18 ou mais novo.
// Inicie com:  node server.js
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ---------- configuração (.env) ----------
(function carregarEnv() {
  const arq = path.join(__dirname, '.env');
  if (!fs.existsSync(arq)) return;
  for (const linha of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();

const CHAVE = process.env.GEMINI_API_KEY || '';
const MODELO_VOZ = process.env.MODELO_VOZ || 'gemini-3.8-live';
const MODELO_FEEDBACK = process.env.MODELO_FEEDBACK || 'gemini-3.5-flash';
const CODIGO_ACESSO = process.env.CODIGO_ACESSO || '';
const PORTA = Number(process.env.PORT) || 3000;
const API = 'https://generativelanguage.googleapis.com/v1beta';

const { NICHOS, promptCliente, promptFeedback } = require('./content');

if (!CHAVE) {
  console.warn('\n⚠  GEMINI_API_KEY não definida. Crie o arquivo .env (veja .env.exemplo).\n');
}

// ---------- utilidades ----------
function json(res, status, corpo) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(corpo));
}

function lerCorpo(req, limite = 300 * 1024) {
  return new Promise((ok, erro) => {
    let tam = 0;
    const partes = [];
    req.on('data', (c) => {
      tam += c.length;
      if (tam > limite) { erro(new Error('corpo grande demais')); req.destroy(); return; }
      partes.push(c);
    });
    req.on('end', () => {
      try { ok(partes.length ? JSON.parse(Buffer.concat(partes).toString('utf8')) : {}); }
      catch (e) { erro(new Error('JSON inválido')); }
    });
    req.on('error', erro);
  });
}

function codigoOk(req) {
  if (!CODIGO_ACESSO) return true;
  const enviado = Buffer.from(String(req.headers['x-codigo-acesso'] || ''));
  const certo = Buffer.from(CODIGO_ACESSO);
  return enviado.length === certo.length && crypto.timingSafeEqual(enviado, certo);
}

function acharNivel(idNicho, idx) {
  const nicho = NICHOS.find((n) => n.id === idNicho && n.ativo);
  const i = Number(idx);
  if (!nicho || !Number.isInteger(i) || i < 0 || i >= nicho.niveis.length) return null;
  return { nicho, nivel: nicho.niveis[i], i };
}

// Limite simples por IP para ninguém esgotar a cota grátis por acidente.
const contagem = new Map();
function dentroDoLimite(req, maxPorHora = 60) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const agora = Date.now();
  const lista = (contagem.get(ip) || []).filter((t) => agora - t < 3600e3);
  if (lista.length >= maxPorHora) return false;
  lista.push(agora);
  contagem.set(ip, lista);
  return true;
}

// ---------- rotas da API ----------
async function rotaConteudo(req, res) {
  // Envia ao navegador tudo MENOS os roteiros secretos dos clientes.
  const publico = NICHOS.map((n) => ({
    id: n.id, nome: n.nome, descricao: n.descricao, ativo: n.ativo,
    modulos: n.modulos,
    niveis: n.niveis.map((v) => ({ nome: v.nome, perfil: v.perfil, dificuldade: v.dificuldade, objecaoPrincipal: v.objecaoPrincipal }))
  }));
  json(res, 200, { nichos: publico, pedeCodigo: Boolean(CODIGO_ACESSO) });
}

async function rotaToken(req, res) {
  if (!codigoOk(req)) return json(res, 401, { erro: 'Código de acesso inválido.' });
  if (!CHAVE) return json(res, 500, { erro: 'O servidor está sem a chave do Gemini (GEMINI_API_KEY).' });
  if (!dentroDoLimite(req)) return json(res, 429, { erro: 'Muitas ligações nesta rede na última hora. Tente mais tarde.' });
  const corpo = await lerCorpo(req);
  const achado = acharNivel(corpo.nicho, corpo.nivel);
  if (!achado) return json(res, 400, { erro: 'Nível inválido.' });

  const agora = Date.now();
  const base = {
    uses: 1,
    expireTime: new Date(agora + 30 * 60e3).toISOString(),
    newSessionExpireTime: new Date(agora + 2 * 60e3).toISOString()
  };
  const criarToken = (extra) => fetch(`${API}/auth_tokens`, {
    method: 'POST',
    headers: { 'x-goog-api-key': CHAVE, 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({}, base, extra))
  });
  // Tenta travar o token no modelo de voz; se a API não aceitar o campo, cria o token simples.
  let resp = await criarToken({ bidiGenerateContentSetup: { model: `models/${MODELO_VOZ}` } });
  if (resp.status === 400) resp = await criarToken({});
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok || !dados.name) {
    console.error('Falha ao criar token:', resp.status, JSON.stringify(dados));
    return json(res, 502, { erro: 'Não foi possível iniciar a ligação com o Google. ' + ((dados.error && dados.error.message) || '') });
  }

  // Mensagem de configuração que o navegador manda ao abrir a conexão de voz.
  const setup = {
    model: `models/${MODELO_VOZ}`,
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: achado.nivel.voz } }
      }
    },
    systemInstruction: { parts: [{ text: promptCliente(achado.nicho, achado.nivel) }] },
    inputAudioTranscription: {},
    outputAudioTranscription: {}
  };
  json(res, 200, { token: dados.name, setup });
}

async function rotaFeedback(req, res) {
  if (!codigoOk(req)) return json(res, 401, { erro: 'Código de acesso inválido.' });
  if (!CHAVE) return json(res, 500, { erro: 'O servidor está sem a chave do Gemini (GEMINI_API_KEY).' });
  const corpo = await lerCorpo(req);
  const achado = acharNivel(corpo.nicho, corpo.nivel);
  if (!achado) return json(res, 400, { erro: 'Nível inválido.' });
  const falas = Array.isArray(corpo.transcricao) ? corpo.transcricao.slice(0, 400) : [];
  const texto = falas
    .filter((f) => f && typeof f.texto === 'string' && f.texto.trim())
    .map((f) => `${f.quem === 'vendedor' ? 'VENDEDOR' : 'CLIENTE'}: ${f.texto.trim().slice(0, 2000)}`)
    .join('\n');
  if (!texto.includes('VENDEDOR:')) return json(res, 400, { erro: 'A ligação não tem falas do vendedor para avaliar.' });

  const resp = await fetch(`${API}/models/${MODELO_FEEDBACK}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': CHAVE, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: promptFeedback(achado.nicho, achado.nivel, achado.i + 1, texto) }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
    })
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    console.error('Falha no feedback:', resp.status, JSON.stringify(dados));
    return json(res, 502, { erro: 'Não foi possível gerar o feedback agora. ' + ((dados.error && dados.error.message) || '') });
  }
  const bruto = (((dados.candidates || [])[0] || {}).content || {}).parts || [];
  const txt = bruto.map((p) => p.text || '').join('').trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  try {
    json(res, 200, JSON.parse(txt));
  } catch (e) {
    console.error('Feedback não veio em JSON:', txt.slice(0, 500));
    json(res, 502, { erro: 'O avaliador respondeu num formato inesperado. Tente de novo.' });
  }
}

// ---------- arquivos estáticos ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const ARQUIVOS_PUBLICOS = new Set(['/index.html', '/app.js', '/styles.css']);

function servirArquivo(req, res) {
  let rel = new URL(req.url, 'http://x').pathname;
  if (rel === '/') rel = '/index.html';
  if (!ARQUIVOS_PUBLICOS.has(rel)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
  const alvo = path.join(__dirname, rel.slice(1));
  fs.readFile(alvo, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(alvo)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

// ---------- servidor ----------
const servidor = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  try {
    const rota = new URL(req.url, 'http://x').pathname;
    if (rota === '/api/saude') return json(res, 200, { ok: true });
    if (rota === '/api/conteudo' && req.method === 'GET') return await rotaConteudo(req, res);
    if (rota === '/api/token' && req.method === 'POST') return await rotaToken(req, res);
    if (rota === '/api/feedback' && req.method === 'POST') return await rotaFeedback(req, res);
    if (rota.startsWith('/api/')) return json(res, 404, { erro: 'Rota não encontrada.' });
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    servirArquivo(req, res);
  } catch (e) {
    console.error(e);
    const semRede = e && e.message === 'fetch failed';
    if (!res.headersSent) json(res, semRede ? 502 : 500, { erro: semRede ? 'O servidor não conseguiu falar com o Google. Verifique a internet do servidor.' : 'Erro interno: ' + e.message });
  }
});

servidor.listen(PORTA, () => {
  console.log(`\n✅ Treino de Vendas rodando em http://localhost:${PORTA}`);
  console.log(`   Voz: ${MODELO_VOZ} · Feedback: ${MODELO_FEEDBACK} · Código de acesso: ${CODIGO_ACESSO ? 'ativado' : 'desativado'}\n`);
});
