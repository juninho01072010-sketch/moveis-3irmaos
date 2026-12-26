/* TatiBet — Carteira SIMULADA.
 * Só move TatiCoins fictícias via window.TatiWallet.
 * Sem gateway, sem API de pagamento, sem requisições de rede, sem dados de cartão reais.
 * O "QR Pix" é um desenho aleatório, NÃO é um BR Code/EMV válido. */
(function () {
  'use strict';
  var KEY = 'tatibet-carteira-v1';
  var LIM = { depMin: 10, depMax: 5000, saqMin: 20, saqMax: 5000 };
  var AVISO = 'Simulação — nenhum dinheiro real é cobrado ou pago.';
  var METODOS = { pix: 'Pix', cartao: 'Cartão', cripto: 'Cripto' };
  var timers = [];

  function W() { return window.TatiWallet; }
  function fmt(n) { var w = W(); return w && w.fmt ? w.fmt(n) : (+n).toFixed(2).replace('.', ','); }
  function toast(m) { var w = W(); if (w && w.toast) w.toast(m); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }
  function stopAll() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }

  /* ---------- histórico (localStorage) ---------- */
  function loadHist() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveHist(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 100))); } catch (e) { /* armazenamento indisponível */ } }
  function addHist(tipo, metodo, valor, extra) {
    var a = loadHist();
    a.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tipo: tipo, metodo: metodo, valor: valor, extra: extra || '', ts: Date.now() });
    saveHist(a); renderHist();
  }

  /* ---------- HTML ---------- */
  var html =
    '<div class="cw-modal" role="dialog" aria-modal="true" aria-labelledby="cwTitle">' +
      '<div class="cw-head"><h2 id="cwTitle">Carteira</h2>' +
        '<div class="cw-bal">Saldo: <b id="cwBal">0,00</b> TC</div>' +
        '<button class="cw-x" id="cwClose" aria-label="Fechar">×</button></div>' +
      '<div class="cw-warn">' + AVISO + '</div>' +
      '<div class="cw-tabs" role="tablist">' +
        '<button class="cw-tab cw-on" role="tab" aria-selected="true" data-tab="dep">Depositar</button>' +
        '<button class="cw-tab" role="tab" aria-selected="false" data-tab="saq">Sacar</button>' +
        '<button class="cw-tab" role="tab" aria-selected="false" data-tab="hist">Histórico</button></div>' +
      '<div class="cw-body">' +
        /* DEPOSITAR */
        '<div class="cw-pane cw-on" data-pane="dep">' +
          '<div id="cwDepForm">' +
            '<span class="cw-label">Método (simulado)</span>' +
            '<div class="cw-methods" id="cwDepMethods">' +
              '<button class="cw-method cw-on" aria-pressed="true" data-m="pix"><span><svg class="i-svg" aria-hidden="true"><use href="#i-pix"/></svg></span>Pix</button>' +
              '<button class="cw-method" aria-pressed="false" data-m="cartao"><span><svg class="i-svg" aria-hidden="true"><use href="#i-card"/></svg></span>Cartão</button>' +
              '<button class="cw-method" aria-pressed="false" data-m="cripto"><span><svg class="i-svg" aria-hidden="true"><use href="#i-btc"/></svg></span>Cripto</button></div>' +
            '<span class="cw-label">Valor em TatiCoins</span>' +
            '<div class="cw-quick" data-for="cwDepVal"><button>20</button><button>50</button><button>100</button><button>500</button></div>' +
            '<input class="cw-input" id="cwDepVal" type="text" inputmode="decimal" autocomplete="off" aria-describedby="cwDepHint cwDepErr" value="100" style="margin-top:8px">' +
            '<div class="cw-hint" id="cwDepHint">Mínimo ' + fmt(LIM.depMin) + ' TC · máximo ' + fmt(LIM.depMax) + ' TC por depósito.</div>' +
            '<div id="cwCardBox" style="display:none">' +
              '<span class="cw-label">Cartão de teste (fixo, não editável)</span>' +
              '<div class="cw-card"><div class="cw-tag">TESTE</div><div class="cw-chip"></div>' +
                '<div class="cw-num">4242 4242 4242 4242</div>' +
                '<div class="cw-meta"><span>TESTE</span><span>12/30</span></div></div>' +
              '<div class="cw-hint" style="text-align:center">Nenhum dado de cartão é pedido, guardado ou enviado.</div></div>' +
            '<div id="cwCoinBox" style="display:none">' +
              '<span class="cw-label">Moeda (apenas rótulo)</span>' +
              '<div class="cw-coins" id="cwCoins"><button class="cw-on" aria-pressed="true">BTC</button><button aria-pressed="false">ETH</button><button aria-pressed="false">USDT</button></div></div>' +
            '<div class="cw-err" id="cwDepErr"></div>' +
            '<button class="cw-go" id="cwDepGo">Gerar depósito simulado</button>' +
          '</div>' +
          '<div class="cw-flow" id="cwFlow"></div>' +
        '</div>' +
        /* SACAR */
        '<div class="cw-pane" data-pane="saq">' +
          '<div id="cwSaqForm">' +
            '<span class="cw-label">Destino (simulado)</span>' +
            '<div class="cw-methods" id="cwSaqMethods">' +
              '<button class="cw-method cw-on" aria-pressed="true" data-m="pix"><span><svg class="i-svg" aria-hidden="true"><use href="#i-pix"/></svg></span>Pix</button>' +
              '<button class="cw-method" aria-pressed="false" data-m="cartao"><span><svg class="i-svg" aria-hidden="true"><use href="#i-card"/></svg></span>Cartão</button>' +
              '<button class="cw-method" aria-pressed="false" data-m="cripto"><span><svg class="i-svg" aria-hidden="true"><use href="#i-btc"/></svg></span>Cripto</button></div>' +
            '<span class="cw-label">Valor em TatiCoins</span>' +
            '<div class="cw-quick" data-for="cwSaqVal"><button>20</button><button>50</button><button>100</button><button>500</button></div>' +
            '<input class="cw-input" id="cwSaqVal" type="text" inputmode="decimal" autocomplete="off" aria-describedby="cwSaqHint cwSaqErr" value="50" style="margin-top:8px">' +
            '<div class="cw-hint" id="cwSaqHint">Mínimo ' + fmt(LIM.saqMin) + ' TC · máximo ' + fmt(LIM.saqMax) + ' TC · até o seu saldo.</div>' +
            '<div class="cw-err" id="cwSaqErr"></div>' +
            '<button class="cw-go" id="cwSaqGo">Sacar (simulado)</button>' +
          '</div>' +
          '<div class="cw-flow" id="cwSaqFlow"></div>' +
        '</div>' +
        /* HISTÓRICO */
        '<div class="cw-pane" data-pane="hist">' +
          '<ul class="cw-hist" id="cwHist"></ul>' +
          '<div style="text-align:center"><button class="cw-clear" id="cwHistClear">Limpar histórico</button></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var ov, $ = function (s) { return ov.querySelector(s); };
  var depM = 'pix', saqM = 'pix', coin = 'BTC', busy = false;

  function readVal(id, min, max, extraMax) {
    /* aceita "100", "100,50", "1.000", "1.000,50" e "100.50" */
    var raw = String($(id).value).replace(/\s/g, '');
    if (raw.indexOf(',') >= 0 || /^\d{1,3}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(raw)) return { err: 'Digite um valor válido (ex.: 100 ou 100,50).' };
    var v = Math.round(+raw * 100) / 100;
    if (!isFinite(v) || v <= 0) return { err: 'Digite um valor válido.' };
    if (v < min) return { err: 'O mínimo é ' + fmt(min) + ' TC.' };
    if (v > max) return { err: 'O máximo é ' + fmt(max) + ' TC.' };
    if (extraMax != null && v > extraMax) return { err: 'Saldo insuficiente (você tem ' + fmt(extraMax) + ' TC).' };
    return { v: v };
  }

  /* Desenho decorativo tipo "QR". Padrão aleatório sem estrutura de QR (sem BR Code/EMV): não é lido como Pix. */
  function drawFakeQR(canvas) {
    var n = 29, s = 6, ctx = canvas.getContext('2d');
    canvas.width = canvas.height = n * s;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, n * s, n * s);
    ctx.fillStyle = '#0b0f14';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (Math.random() < 0.47) ctx.fillRect(x * s, y * s, s, s);
    function box(x, y) { /* cantos estilizados com o T da TatiBet */
      ctx.fillStyle = '#0b0f14'; ctx.fillRect(x * s, y * s, 7 * s, 7 * s);
      ctx.fillStyle = '#fff'; ctx.fillRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s);
      ctx.fillStyle = '#19a866'; ctx.fillRect((x + 2) * s, (y + 2) * s, 3 * s, s); ctx.fillRect((x + 3) * s, (y + 2) * s, s, 3 * s);
    }
    box(0, 0); box(n - 7, 0); box(0, n - 7); box(n - 7, n - 7);
  }

  function setDepFormVisible(on) { $('#cwDepForm').style.display = on ? '' : 'none'; $('#cwFlow').classList.toggle('cw-on', !on); if (on) $('#cwFlow').innerHTML = ''; }
  function setSaqFormVisible(on) { $('#cwSaqForm').style.display = on ? '' : 'none'; $('#cwSaqFlow').classList.toggle('cw-on', !on); if (on) $('#cwSaqFlow').innerHTML = ''; }

  function finishDeposit(v, metodo, extra) {
    var w = W();
    if (!w || !w.credit(v)) { $('#cwFlow').innerHTML = '<div class="cw-big" style="color:var(--red,#ff4d5e)">Falha na simulação</div><button class="cw-go cw-alt" data-back="dep">Voltar</button>'; busy = false; return; }
    addHist('deposito', metodo, v, extra);
    toast('Depósito simulado: +' + fmt(v) + ' TC');
    $('#cwFlow').innerHTML =
      '<div class="cw-ok"><svg class="i-svg" aria-hidden="true"><use href="#i-check"/></svg></div><div class="cw-big cw-okc">+' + fmt(v) + ' TC</div>' +
      '<div class="cw-hint">Depósito simulado concluído via ' + esc(METODOS[metodo]) + '. Nenhum valor real foi cobrado.</div>' +
      '<button class="cw-go" data-back="dep">Novo depósito</button>';
    busy = false; renderBal();
  }

  function startDeposit() {
    if (busy) return;
    var r = readVal('#cwDepVal', LIM.depMin, LIM.depMax);
    $('#cwDepErr').textContent = r.err || '';
    if (r.err) return;
    var v = r.v; busy = true; setDepFormVisible(false);
    var f = $('#cwFlow');
    if (depM === 'pix') {
      var code = 'TATIBET-DEMO-PIX-' + Math.random().toString(36).slice(2, 8).toUpperCase() + '-NAO-E-PIX-REAL';
      var secs = 6;
      f.innerHTML =
        '<div class="cw-hint">Pix simulado de</div><div class="cw-big">' + fmt(v) + ' TC</div>' +
        '<div class="cw-qr"><canvas id="cwQR" aria-label="Desenho ilustrativo, não é um QR Code Pix"></canvas><i>DEMO</i></div>' +
        '<div class="cw-hint">Desenho ilustrativo — não é um QR Code Pix e não pode ser pago.</div>' +
        '<div class="cw-code"><input class="cw-input" id="cwPixCode" readonly value="' + esc(code) + '"><button id="cwCopy">Copiar</button></div>' +
        '<div class="cw-timer" id="cwTimer">Confirmando automaticamente em <b>' + secs + 's</b>…</div>' +
        '<button class="cw-go cw-alt" id="cwCancel">Cancelar</button>';
      drawFakeQR($('#cwQR'));
      $('#cwCopy').onclick = function () {
        var done = function () { toast('Código de exemplo copiado (não é Pix real).'); };
        try { navigator.clipboard.writeText(code).then(done, function () { $('#cwPixCode').select(); done(); }); }
        catch (e) { $('#cwPixCode').select(); done(); }
      };
      var iv = every(function () {
        secs--;
        var t = $('#cwTimer');
        if (secs > 0) { if (t) t.innerHTML = 'Confirmando automaticamente em <b>' + secs + 's</b>…'; return; }
        clearInterval(iv); finishDeposit(v, 'pix', code);
      }, 1000);
    } else if (depM === 'cartao') {
      f.innerHTML =
        '<div class="cw-card" style="margin-bottom:8px"><div class="cw-tag">TESTE</div><div class="cw-chip"></div>' +
        '<div class="cw-num">4242 4242 4242 4242</div><div class="cw-meta"><span>TESTE</span><span>12/30</span></div></div>' +
        '<div class="cw-spin"></div><div class="cw-big">Processando…</div>' +
        '<div class="cw-hint" id="cwStep">Validando cartão de teste</div>' +
        '<button class="cw-go cw-alt" id="cwCancel">Cancelar</button>';
      later(function () { var s = $('#cwStep'); if (s) s.textContent = 'Autorizando ' + fmt(v) + ' TC (simulado)'; }, 1200);
      later(function () { finishDeposit(v, 'cartao', 'Cartão de teste •••• 4242'); }, 2600);
    } else {
      var addr = 'TATI-DEMO-0000-' + coin + '-' + Math.random().toString(16).slice(2, 10).toUpperCase() + '-FALSO';
      var need = 3, got = 0, bars = '';
      for (var i = 0; i < need; i++) bars += '<span></span>';
      f.innerHTML =
        '<div class="cw-hint">Depósito cripto simulado (' + esc(coin) + ')</div><div class="cw-big">' + fmt(v) + ' TC</div>' +
        '<span class="cw-label">Endereço de exemplo (falso, não envie nada)</span>' +
        '<div class="cw-code"><input class="cw-input" readonly value="' + esc(addr) + '"></div>' +
        '<div class="cw-confs" id="cwConfs">' + bars + '</div>' +
        '<div class="cw-timer" id="cwConfTxt">Aguardando confirmações… <b>0/' + need + '</b></div>' +
        '<button class="cw-go cw-alt" id="cwCancel">Cancelar</button>';
      var spans = $('#cwConfs').children; spans[0].classList.add('cw-pulse');
      var iv2 = every(function () {
        spans[got].classList.remove('cw-pulse'); spans[got].classList.add('cw-done'); got++;
        var t = $('#cwConfTxt'); if (t) t.innerHTML = 'Aguardando confirmações… <b>' + got + '/' + need + '</b>';
        if (got < need) { spans[got].classList.add('cw-pulse'); return; }
        clearInterval(iv2); finishDeposit(v, 'cripto', coin + ' · ' + addr);
      }, 1100);
    }
    var c = $('#cwCancel');
    if (c) c.onclick = function () { stopAll(); busy = false; setDepFormVisible(true); toast('Depósito simulado cancelado.'); };
  }

  function startWithdraw() {
    if (busy) return;
    var w = W();
    var r = readVal('#cwSaqVal', LIM.saqMin, LIM.saqMax, w ? w.balance : 0);
    $('#cwSaqErr').textContent = r.err || '';
    if (r.err) return;
    var v = r.v;
    if (!w || !w.debit(v)) { $('#cwSaqErr').textContent = 'Saldo insuficiente.'; return; }
    busy = true; setSaqFormVisible(false);
    var f = $('#cwSaqFlow');
    f.innerHTML = '<div class="cw-spin"></div><div class="cw-big">Processando saque…</div><div class="cw-hint">' + fmt(v) + ' TC via ' + esc(METODOS[saqM]) + ' (simulado)</div>';
    later(function () {
      addHist('saque', saqM, v);
      toast('Saque simulado concluído: -' + fmt(v) + ' TC');
      f.innerHTML =
        '<div class="cw-ok"><svg class="i-svg" aria-hidden="true"><use href="#i-check"/></svg></div><div class="cw-big cw-okc">Saque simulado concluído</div>' +
        '<div class="cw-big" style="color:var(--red,#ff4d5e)">-' + fmt(v) + ' TC</div>' +
        '<div class="cw-hint">Os TatiCoins saíram do saldo. Nenhum valor real foi pago.</div>' +
        '<button class="cw-go" data-back="saq">Novo saque</button>';
      busy = false; renderBal();
    }, 1500);
  }

  function renderBal() { var w = W(), b = ov && $('#cwBal'); if (b) b.textContent = fmt(w ? w.balance : 0); }

  function renderHist() {
    if (!ov) return;
    var a = loadHist(), ul = $('#cwHist');
    if (!a.length) { ul.innerHTML = '<li class="cw-empty" style="display:block;border:0">Nenhuma transação simulada ainda.</li>'; return; }
    ul.innerHTML = a.map(function (t) {
      var dep = t.tipo === 'deposito', d = new Date(t.ts);
      var quando = isNaN(d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      return '<li><div>' + (dep ? '⬇️ Depósito' : '⬆️ Saque') + ' · ' + esc(METODOS[t.metodo] || t.metodo) +
        '<small>' + esc(quando) + ' · simulado</small></div>' +
        '<span class="' + (dep ? 'cw-pos">+' : 'cw-neg">-') + fmt(+t.valor || 0) + ' TC</span></li>';
    }).join('');
  }

  function tab(name) {
    ov.querySelectorAll('.cw-tab').forEach(function (b) { var on = b.dataset.tab === name; b.classList.toggle('cw-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    ov.querySelectorAll('.cw-pane').forEach(function (p) { p.classList.toggle('cw-on', p.dataset.pane === name); });
    if (name === 'hist') renderHist();
  }

  var prev = null;
  function open(which) {
    prev = document.activeElement;
    renderBal(); renderHist(); if (which) tab(which);
    ov.classList.add('cw-show'); document.body.style.overflow = 'hidden';
    $('#cwClose').focus();
  }
  function close() {
    if (!ov.classList.contains('cw-show')) return;
    ov.classList.remove('cw-show'); document.body.style.overflow = '';
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus();
    prev = null;
  }
  function focusables() {
    return Array.prototype.filter.call(
      ov.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  /* Tab preso dentro do modal; Esc fecha */
  function onKey(e) {
    if (!ov.classList.contains('cw-show')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(); if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || !ov.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !ov.contains(a))) { e.preventDefault(); first.focus(); }
  }

  function pickMethod(container, cb) {
    container.addEventListener('click', function (e) {
      var b = e.target.closest('.cw-method'); if (!b || busy) return;
      container.querySelectorAll('.cw-method').forEach(function (x) { x.classList.toggle('cw-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      cb(b.dataset.m);
    });
  }

  function init() {
    if (document.getElementById('cwOverlay')) return;
    ov = document.createElement('div');
    ov.className = 'cw-overlay'; ov.id = 'cwOverlay';
    ov.innerHTML = html;
    document.body.appendChild(ov);

    /* botão no cabeçalho, ou flutuante */
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'cwOpen'; btn.className = 'cw-open-btn';
    btn.innerHTML = '<svg class="i-svg" aria-hidden="true"><use href="#i-wallet"/></svg><span class="cw-txt">Carteira</span>';
    btn.setAttribute('aria-label', 'Abrir carteira (simulada)');
    var bal = document.getElementById('balance');
    var bar = (bal && bal.closest('.bar')) || document.querySelector('.bar');
    if (bar) {
      var anchor = bal ? (bal.closest('.balance') || bal) : null;
      if (anchor && anchor.parentNode === bar) bar.insertBefore(btn, anchor.nextSibling);
      else if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
      else bar.appendChild(btn);
    } else { btn.classList.add('cw-float'); document.body.appendChild(btn); }
    btn.onclick = function () { open(); };

    $('#cwClose').onclick = close;
    ov.addEventListener('click', function (e) {
      if (e.target === ov) close();
      var back = e.target.closest('[data-back]');
      if (back) { if (back.dataset.back === 'dep') setDepFormVisible(true); else setSaqFormVisible(true); }
      var tb = e.target.closest('.cw-tab'); if (tb) tab(tb.dataset.tab);
      var q = e.target.closest('.cw-quick button');
      if (q) { var inp = $('#' + q.parentNode.dataset.for); inp.value = q.textContent; }
    });
    document.addEventListener('keydown', onKey);

    pickMethod($('#cwDepMethods'), function (m) {
      depM = m;
      $('#cwCardBox').style.display = m === 'cartao' ? '' : 'none';
      $('#cwCoinBox').style.display = m === 'cripto' ? '' : 'none';
    });
    pickMethod($('#cwSaqMethods'), function (m) { saqM = m; });
    $('#cwCoins').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      coin = b.textContent;
      $('#cwCoins').querySelectorAll('button').forEach(function (x) { x.classList.toggle('cw-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    $('#cwDepGo').onclick = startDeposit;
    $('#cwSaqGo').onclick = startWithdraw;
    $('#cwHistClear').onclick = function () { saveHist([]); renderHist(); toast('Histórico da carteira limpo.'); };

    var w = W();
    if (w && w.onChange) w.onChange(renderBal);
    renderBal(); renderHist();

    window.TatiCarteira = { open: open, close: close };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
