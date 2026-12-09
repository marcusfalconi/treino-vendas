# Treino de Vendas: guia de instalação

App web para a equipe comercial praticar ligações de vendas com clientes simulados por IA, por voz.

- **Teoria:** 5 módulos com quiz.
- **Treino:** 5 níveis de cliente no nicho Cosméticos (Carla, Patrícia, Renata, Marcos e Juliana).
- **Feedback:** depois de cada ligação sai uma nota por fase, o melhor momento, o que melhorar e uma resposta sugerida. Fechando a venda, o próximo nível é liberado.
- **Histórico:** fica salvo no navegador de cada vendedor.

Tudo roda em planos gratuitos: a IA usa a cota grátis do Google (Gemini) e o app fica numa hospedagem grátis (Render).

---

## Passo 1: pegar a chave grátis do Google (5 minutos)

1. Entre em **https://aistudio.google.com/apikey** com uma conta Google (pode ser uma conta da empresa).
2. Clique em **Create API key** (Criar chave de API) e copie a chave.
3. **Não ative o faturamento (billing).** Sem faturamento, o Google nunca cobra: quando a cota grátis do dia acaba, as ligações simplesmente param de funcionar até o dia seguinte.

> Trate essa chave como uma senha: não mande no grupo da equipe nem coloque no GitHub.

---

## Passo 2: testar no seu computador

1. Instale o **Node.js** (versão LTS) em https://nodejs.org.
2. Descompacte a pasta `treino-vendas`.
3. Dentro dela, faça uma cópia do arquivo `.env.exemplo` com o nome **`.env`** e cole a sua chave em `GEMINI_API_KEY=`.
4. Abra o terminal nessa pasta e rode:
   ```
   node server.js
   ```
5. Abra **http://localhost:3000** no Chrome, coloque fone de ouvido e faça uma ligação para a Carla.

O microfone funciona em `localhost`. Para a equipe usar de outros aparelhos, o app precisa estar num endereço com `https://`, que é o passo 3.

---

## Passo 3: colocar no ar de graça para a equipe (Render)

1. Crie uma conta grátis no **GitHub** (https://github.com) e um repositório novo, **privado**.
2. Envie todos os arquivos da pasta para o repositório, **menos o `.env`** (o `.gitignore` já impede isso se você usar o Git).
3. Crie uma conta grátis no **Render** (https://render.com) e clique em **New → Web Service**.
4. Conecte o repositório e preencha:
   - **Runtime:** Node
   - **Build Command:** deixe em branco (ou `npm install`)
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
5. Em **Environment Variables**, adicione:
   - `GEMINI_API_KEY`: a sua chave
   - `CODIGO_ACESSO`: um código simples para a equipe, por exemplo `vendas2026`. Assim ninguém de fora gasta a sua cota.
6. Clique em **Deploy**. Em poucos minutos sai um link `https://algumacoisa.onrender.com`. Mande esse link e o código para a equipe.

---

## Limites do plano gratuito (importante)

| O quê | Como funciona |
|---|---|
| Cota grátis do Gemini | Tem limite diário por conta/projeto. Se a equipe toda treinar muito no mesmo dia, as ligações podem parar até a cota reiniciar, por volta das 5h da manhã (horário de Brasília). Veja o seu consumo em https://aistudio.google.com |
| Privacidade | No plano grátis, o Google pode usar as conversas para melhorar os produtos dele. **Não fale dados de clientes reais, preços confidenciais ou informações internas nas ligações de treino.** |
| Render grátis | O app "dorme" depois de 15 minutos sem uso. O primeiro acesso depois disso demora cerca de 1 minuto para abrir; depois fica rápido. |
| Duração | Cada ligação tem no máximo 8 minutos. Há também um limite de 60 ligações por hora por rede de internet (escritório inteiro conta junto), para proteger a cota. |
| Progresso | Fica salvo no navegador de cada vendedor. Trocar de celular ou limpar o navegador apaga o histórico. Ainda não há painel do gestor. |

---

## Personalizar o conteúdo

Todo o conteúdo fica no arquivo **`content.js`**:

- **Módulos teóricos:** edite `MODULOS_BASE` (pontos, exemplo e quiz).
- **Clientes:** edite `NIVEIS_COSMETICOS`. Cada cliente tem contexto, jeito de ser, objeções, o que faz a confiança subir ou cair e quando ele aceita fechar.
- **Produto:** troque o texto de `produto` no nicho para descrever a sua marca. Se quiser, coloque detalhes reais dos produtos no `contexto` dos clientes.
- **Novo nicho:** copie o bloco `cosmeticos`, troque os textos, crie os níveis e mude `ativo` para `true`.

Depois de editar, reinicie o servidor (ou faça um novo envio ao GitHub, e o Render atualiza sozinho).

As **vozes** dos clientes ficam no campo `voz` de cada nível (Kore, Aoede, Leda, Charon, Zephyr, Puck, Fenrir...).

---

## Se algo der errado

| Mensagem ou sintoma | O que fazer |
|---|---|
| "Não foi possível iniciar a ligação com o Google" com algo sobre *model* ou *not found* | O Google trocou o nome do modelo de voz. No AI Studio, veja qual modelo "Live" está disponível de graça e coloque o nome em `MODELO_VOZ` (por exemplo `gemini-3.1-flash-live-preview`). |
| Erro sobre *quota*, *limit* ou *exhausted* | A cota grátis do dia acabou. Tente no dia seguinte. |
| "Sem permissão para o microfone" | Clique no cadeado ao lado do endereço no navegador e libere o microfone. |
| Botão de ligar não faz nada no celular | Abra o link `https://` no Chrome ou no Safari atualizados, não dentro do WhatsApp. |
| A cliente ouve a própria voz ou se interrompe | Use fone de ouvido. |
| Feedback não aparece | Clique em "Tentar de novo". Se repetir, o `MODELO_FEEDBACK` pode ter mudado de nome: troque por outro modelo Flash gratuito listado no AI Studio. |

Os erros detalhados aparecem no terminal (ou nos **Logs** do Render).
