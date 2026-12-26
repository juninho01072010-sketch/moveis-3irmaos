# Segurança do TatiBet

O TatiBet é um site **de demonstração**: tudo roda no navegador e o dinheiro é fictício (TatiCoins). O trabalho aqui foi fechar os buracos que dá pra fechar num site estático. Isso **não** deixa o site pronto para dinheiro real (veja o aviso no fim).

## O que foi feito

| Arquivo | Para quê |
|---|---|
| `vercel.json` | Cabeçalhos de segurança quando o site é publicado na Vercel (com a pasta `tatibet/` como raiz do projeto). |
| `_headers` | Os mesmos cabeçalhos para Netlify e Cloudflare Pages. |
| `seguranca.js` | Roda **antes** do script principal e limpa o `localStorage` (`tatibet-games-v1` e `tatibet-carteira-v1`). Também expõe `window.TatiSeguranca.esc()` para escapar texto. |
| `img/*.svg` | Ilustrações originais, sem script dentro e sem nada carregado de fora. O site usa as 6 capas de jogo e o `favicon.svg`. O `hero.svg` e o `logo.svg` ficam de reserva, porque o cabeçalho e o banner são feitos em CSS. O canto superior esquerdo das capas fica livre para os selos (HOT/NOVO). |

### Cabeçalhos

- **Content-Security-Policy**: `default-src 'self'`, então só carrega arquivos do próprio site. `img-src 'self' data:`, `connect-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` (ninguém pode pôr o site num iframe, o que bloqueia clickjacking) e `upgrade-insecure-requests`.
- **Por que `'unsafe-inline'` em `script-src` e `style-src`**: o `index.html` tem todo o JS e o CSS dentro da própria página, além de handlers inline (`onclick="..."` no logo e `onerror="this.remove()"` nas imagens). Sem `'unsafe-inline'` o site para de funcionar. O custo: se alguém conseguir injetar HTML na página, a CSP não segura o script. Por isso o XSS precisa ser fechado no código (correções 1 e 2 abaixo).
  **Como tirar o `'unsafe-inline'` depois**: (a) mover o JS para `app.js` e o CSS para `app.css`; (b) trocar `onclick=`/`onerror=` por `addEventListener`; (c) mover os `style="..."` para classes. Aí `script-src 'self'; style-src 'self'` basta. Hashes (`'sha256-...'`) também funcionam, mas mudam a cada edição do HTML e não cobrem atributos `onclick` sem `'unsafe-hashes'`, então separar em arquivos é mais simples.
- **X-Content-Type-Options: nosniff**, **Referrer-Policy: strict-origin-when-cross-origin**, **X-Frame-Options: DENY** (para navegadores antigos).
- **Permissions-Policy**: desliga câmera, microfone, geolocalização, pagamento, USB, serial, HID, MIDI, sensores e captura de tela.
- **Strict-Transport-Security**: `max-age=31536000; includeSubDomains`. Só tem efeito em HTTPS.
- **Cross-Origin-Opener-Policy: same-origin** e **Cross-Origin-Resource-Policy: same-origin**.

Testado com Playwright: servi a pasta com esses cabeçalhos e abri o `index.html` atual. Nenhuma violação de CSP, nenhum aviso no console, as 6 capas carregam e o botão de créditos funciona.

### seguranca.js

- `tatibet-games-v1`: se não for um objeto JSON (ou passar de 100 KB), o valor é descartado. O saldo vira um número finito entre 0 e 1.000.000.000 (string, NaN e negativo viram 0). No histórico, só ficam itens cujo `game` está na lista dos 6 jogos e cujos `stake`/`mult`/`net` são números finitos, no máximo 15 itens.
- `tatibet-carteira-v1` (do `carteira.js`, um array de `{id, tipo, metodo, valor, extra, ts}`): ficam só as transações com `tipo` `deposito` ou `saque`, `valor` finito > 0 e `ts` numérico, no máximo 100. Os textos (`id`, `metodo`, `extra`) perdem `< > " ' \` &`, `javascript:` e `data:text/html` e são cortados no tamanho. Se um dia o formato virar objeto, entra uma limpeza genérica: campos de dinheiro viram número ≥ 0, textos são limpos, e ficam fora as chaves `__proto__`/`constructor`/`prototype` e o que passa de 8 níveis de profundidade. Dados válidos não mudam.
- Tudo dentro de `try/catch`. Se a validação quebrar, a chave é apagada e o site começa do zero.

Teste feito com Playwright: gravei no `localStorage` um histórico com `game: '<img src=x onerror="window.pwned=1">'` e saldo `"1e999x"`.
- **Sem** `seguranca.js`: o script **executou** (`window.pwned === true`) e o saldo apareceu como "1e999x".
- **Com** `seguranca.js`: o item malicioso foi removido, o saldo ficou 0,00 e nada executou.

## Problemas achados no `index.html` (correções sugeridas)

**Status:** as correções 1 a 6 já foram aplicadas no `index.html` pelo chefe. Na 6, a trava de 300 ms do Crash ficou no clique do botão `#crashBtn`, não dentro de `crashCashout()`, para não atrapalhar o auto-retirar. A 7 e a 8 continuam como sugestão. As referências abaixo usam nomes de função, não números de linha.

### 1. XSS armazenado no histórico (grave): `renderHistory()` (aplicada)
`h.game` vai direto para `innerHTML`. Quem editar o `localStorage` executa JS na página. Se o `mult` não for número, `toFixed` quebra o script inteiro.
```js
// antes
`<tr><td>${h.game}</td><td>${fmt(h.stake)}</td><td>${h.mult.toFixed(2)}×</td>
// depois
const esc = s => String(s).replace(/[&<>"'`]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
`<tr><td>${esc(h.game)}</td><td>${fmt(+h.stake || 0)}</td><td>${(+h.mult || 0).toFixed(2)}×</td>
```
(Outra opção: montar as linhas com `document.createElement` + `textContent`.)

### 2. Estado do localStorage usado sem validação: leitura de `state` no início da carteira (aplicada)
```js
// antes
try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
state = state || { balance: 1000, history: [] };
// depois
try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
if (!state || typeof state !== 'object' || !Number.isFinite(state.balance) || state.balance < 0) state = { balance: 1000, history: [] };
if (!Array.isArray(state.history)) state.history = [];
state.history = state.history.filter(h => h && typeof h.game === 'string' && [h.stake, h.mult, h.net].every(Number.isFinite)).slice(0, 15);
```
O `seguranca.js` já faz isso antes. Manter a checagem aqui também protege se alguém tirar o `<script src="seguranca.js">`.

### 3. API pública da carteira aceita Infinity e valores gigantes: `TatiWallet.credit` / `TatiWallet.debit` (aplicada)
`credit(Infinity)` passa no teste `v > 0` e deixa o saldo `Infinity` para sempre.
```js
// antes
credit(v){ v = +v; if (!(v > 0)) return false; ...
debit(v){ v = +v; if (!(v > 0) || v > state.balance) return false; ...
// depois
credit(v){ v = Math.round(+v * 100) / 100; if (!Number.isFinite(v) || v <= 0 || v > 1e6) return false; ...
debit(v){ v = Math.round(+v * 100) / 100; if (!Number.isFinite(v) || v <= 0 || v > state.balance) return false; ...
```

### 4. Dice: multiplicador infinito se a chance for 0: `diceChance` → `diceTgt()` (aplicada)
O slider vai de 2 a 98, mas basta mudar o `min`/`max` no DevTools para a chance virar 0, o multiplicador virar `99/0 = Infinity` e o saldo virar `Infinity`.
```js
// antes
const diceChance = () => diceMode() === 'under' ? +tgt.value : 100 - +tgt.value;
// depois
const diceTgt = () => Math.min(98, Math.max(2, Math.round(+tgt.value) || 50));
const diceChance = () => diceMode() === 'under' ? diceTgt() : 100 - diceTgt();
```
Troque também `+tgt.value` por `diceTgt()` em `updateDice()` e na checagem de vitória do `#diceBtn`.

### 5. Defesa geral em `settle()` (aplicada)
Para nenhum bug futuro gravar NaN ou Infinity no saldo:
```js
// antes
function settle(game, stake, mult){
  const payout = +(stake * mult).toFixed(2);
// depois
function settle(game, stake, mult){
  if (!Number.isFinite(mult) || mult < 0) mult = 0;
  const payout = +(stake * mult).toFixed(2);
```

### 6. Crash: clique duplo no início devolve a aposta: `#crashBtn` / `crashCashout()` (aplicada no clique do botão)
O primeiro clique já põe `phase = 'running'`. O segundo clique (no mesmo instante) cai em `crashCashout()` em 1,00×. Não dá prejuízo, mas é um bug de clique duplo. Correção aplicada: ignorar a retirada **manual** nos primeiros 300 ms, no handler do botão. Assim o auto-retirar, que chama `crashCashout()` direto, não é afetado.
```js
// no clique de #crashBtn, quando a rodada está em andamento:
if (crash.phase === 'running'){ if (performance.now() - crash.start >= 300) crashCashout(); return; }
```
Os outros jogos (Double, Baccarat, Dice, Cara ou Coroa) já têm a trava `xxxBusy` e desativam o botão, então não gastam duas vezes. O Mines é protegido por `mines.on`.

### 7. Handlers inline obrigam a usar `'unsafe-inline'`: `onclick` do logo e `onerror` das capas dos jogos
```html
<!-- antes -->
<div class="logo" onclick="window.scrollTo({top:0,behavior:'smooth'})">
<img src="img/mines.svg" ... onerror="this.remove()">
<!-- depois -->
<div class="logo" id="logoTop">   +  $('#logoTop').addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));
<img src="img/mines.svg" ...>     +  $$('.gthumb img').forEach(i => i.addEventListener('error', () => i.remove()));
```

### 8. Menores
- **Aleatoriedade**: `Math.random()` não é criptográfico. Para uma demo, tudo bem. Se quiser algo melhor sem servidor, use `crypto.getRandomValues(new Uint32Array(1))[0] / 2**32`.
- **Duas abas abertas**: cada aba guarda o saldo em memória e sobrescreve a outra ao salvar. Dá pra ouvir `window.addEventListener('storage', ...)` e recarregar o `state`.
- **Resultado visível no cliente**: o ponto do Crash e as bombas do Mines ficam na memória do navegador. Com o depurador, dá pra ver o resultado antes. Isso não tem conserto sem servidor (veja abaixo).

## Como incluir o seguranca.js

Coloque esta linha **imediatamente antes** do `<script>` principal (o que começa com `(() => {` e define `KEY = 'tatibet-games-v1'`), ou no `<head>`:
```html
<script src="seguranca.js"></script>
```
Ele não pode ir no marcador `<!-- MODULOS-JS -->` do fim da página, porque precisa rodar **antes** de o script principal ler o `localStorage`.

## Aviso importante: isto não serve para dinheiro real

Num site estático, **o navegador do jogador controla tudo**: o saldo, o sorteio e o resultado. Qualquer pessoa com o DevTools pode mudar o saldo, ver onde estão as bombas do Mines ou chamar `TatiWallet.credit()`. Os cabeçalhos e o `seguranca.js` evitam ataques de terceiros (XSS, clickjacking) e dados corrompidos. Eles **não** impedem o próprio usuário de trapacear.

Um site de apostas com dinheiro real precisaria, no mínimo, de:
- **Backend autoritativo**: o servidor sorteia os resultados e guarda o saldo. O navegador só mostra o que o servidor mandar.
- **Banco de dados** com transações atômicas (nada de saldo no `localStorage`), trilha de auditoria e proteção contra condições de corrida e gasto duplo.
- **Autenticação** forte (senha com hash, 2FA), sessões seguras (cookies `HttpOnly; Secure; SameSite`), proteção contra CSRF e limite de tentativas.
- **RNG certificado**, ou "provably fair" com seed do servidor + seed do cliente, auditado por terceiros.
- **Gateway de pagamento** regulamentado, KYC/verificação de idade, prevenção a fraude e lavagem de dinheiro.
- **Licença** da autoridade competente. No Brasil, apostas de quota fixa são reguladas pela Lei 14.790/2023 e pela SPA do Ministério da Fazenda. Também é preciso cumprir a LGPD e ter ferramentas de jogo responsável (limites, autoexclusão).
- Pentest, monitoramento e resposta a incidentes.

Sem isso, o TatiBet deve continuar sendo só uma demonstração com créditos fictícios.
