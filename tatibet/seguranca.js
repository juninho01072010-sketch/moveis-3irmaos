/*
 * TatiBet — seguranca.js
 * Roda ANTES do script principal. Valida e limpa o que está salvo no
 * localStorage, porque qualquer pessoa pode abrir o DevTools e editar esses
 * valores (ex.: colocar saldo "NaN", negativo, ou HTML/JS no histórico).
 *
 * Também expõe window.TatiSeguranca com helpers (esc, numero) para o resto do site.
 * Tudo em try/catch: se algo der errado aqui, o site continua funcionando.
 */
(function () {
  'use strict';

  var CHAVE_JOGOS = 'tatibet-games-v1';
  var CHAVE_CARTEIRA = 'tatibet-carteira-v1';
  var SALDO_MAX = 1e9;              // teto de sanidade para créditos fictícios
  var HISTORICO_MAX = 15;           // o index.html guarda no máximo 15 jogadas
  var TAMANHO_MAX = 100 * 1024;     // valor salvo maior que 100 KB é descartado
  var PROFUNDIDADE_MAX = 8;
  var JOGOS_VALIDOS = ['Mines', 'Crash', 'Double', 'Baccarat', 'Dice', 'Cara ou Coroa'];
  var HTML_PERIGOSO = /[<>"'`&]|javascript:|data:text\/html/i;

  function log(msg) {
    try { console.warn('[TatiBet segurança] ' + msg); } catch (e) {}
  }

  /* Escapa texto antes de ir para innerHTML / template string. */
  function esc(valor) {
    return String(valor).replace(/[&<>"'`]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c];
    });
  }

  /* Número finito dentro de [min, max]; senão devolve o padrão. */
  function numero(valor, min, max, padrao) {
    var n = typeof valor === 'number' ? valor : NaN;
    if (!isFinite(n)) return padrao;
    if (n < min) return min;
    if (n > max) return max;
    return Math.round(n * 100) / 100;
  }

  function ehObjeto(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function lerJSON(chave) {
    var bruto = localStorage.getItem(chave);
    if (bruto === null) return { existe: false };
    if (bruto.length > TAMANHO_MAX) return { existe: true, invalido: 'grande demais' };
    try { return { existe: true, valor: JSON.parse(bruto) }; }
    catch (e) { return { existe: true, invalido: 'JSON quebrado' }; }
  }

  function descartar(chave, motivo) {
    try { localStorage.removeItem(chave); } catch (e) {}
    log('"' + chave + '" descartado (' + motivo + ').');
  }

  /* ---------- tatibet-games-v1: { balance: number, history: [...] } ---------- */
  function limparJogos() {
    var lido = lerJSON(CHAVE_JOGOS);
    if (!lido.existe) return;
    if (lido.invalido) return descartar(CHAVE_JOGOS, lido.invalido);
    var s = lido.valor;
    if (!ehObjeto(s)) return descartar(CHAVE_JOGOS, 'formato errado');

    var limpo = {
      balance: numero(s.balance, 0, SALDO_MAX, 0),
      history: []
    };
    if (limpo.balance !== s.balance) log('saldo inválido (' + String(s.balance).slice(0, 30) + ') corrigido para ' + limpo.balance + '.');

    var hist = Array.isArray(s.history) ? s.history : [];
    for (var i = 0; i < hist.length && limpo.history.length < HISTORICO_MAX; i++) {
      var h = hist[i];
      if (!ehObjeto(h)) continue;
      if (JOGOS_VALIDOS.indexOf(h.game) === -1) continue;          // texto fora da lista = descarta
      var stake = numero(h.stake, 0, SALDO_MAX, NaN);
      var mult = numero(h.mult, 0, 1e6, NaN);
      var net = numero(h.net, -SALDO_MAX, SALDO_MAX, NaN);
      if (isNaN(stake) || isNaN(mult) || isNaN(net) || stake <= 0) continue;
      limpo.history.push({ game: h.game, stake: stake, mult: mult, net: net });
    }
    if (limpo.history.length !== hist.length) log('histórico: ' + (hist.length - limpo.history.length) + ' item(ns) inválido(s) removido(s).');

    localStorage.setItem(CHAVE_JOGOS, JSON.stringify(limpo));
  }

  /* ---------- tatibet-carteira-v1: formato livre (carteira.js), limpeza genérica ---------- */
  var CAMPOS_DINHEIRO = /^(saldo|balance|valor|amount|total|depositado|sacado)$/i;
  var CHAVES_PROIBIDAS = { '__proto__': 1, 'constructor': 1, 'prototype': 1 };

  function limparValor(v, nomeCampo, prof) {
    if (prof > PROFUNDIDADE_MAX) return undefined;
    if (typeof v === 'number') {
      if (!isFinite(v)) return 0;
      if (CAMPOS_DINHEIRO.test(nomeCampo || '')) return numero(v, 0, SALDO_MAX, 0);
      return v;
    }
    if (typeof v === 'string') {
      if (CAMPOS_DINHEIRO.test(nomeCampo || '')) return numero(parseFloat(v), 0, SALDO_MAX, 0);
      var s = v.slice(0, 500);
      return HTML_PERIGOSO.test(s) ? s.replace(/[<>"'`&]/g, '').replace(/javascript:|data:text\/html/gi, '') : s;
    }
    if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) {
      var arr = [];
      for (var i = 0; i < v.length && i < 200; i++) {
        var item = limparValor(v[i], nomeCampo, prof + 1);
        if (item !== undefined) arr.push(item);
      }
      return arr;
    }
    if (ehObjeto(v)) {
      var obj = {};
      Object.keys(v).forEach(function (k) {
        if (CHAVES_PROIBIDAS[k] || HTML_PERIGOSO.test(k)) return;
        var item = limparValor(v[k], k, prof + 1);
        if (item !== undefined) obj[k] = item;
      });
      return obj;
    }
    return undefined;
  }

  /* Formato atual do carteira.js: array de
     { id, tipo:'deposito'|'saque', metodo, valor, extra, ts } (máx. 100). */
  function limparTransacao(t) {
    if (!ehObjeto(t)) return null;
    if (t.tipo !== 'deposito' && t.tipo !== 'saque') return null;
    var valor = numero(t.valor, 0, SALDO_MAX, NaN);
    var ts = typeof t.ts === 'number' && isFinite(t.ts) ? t.ts : NaN;
    if (isNaN(valor) || valor <= 0 || isNaN(ts)) return null;
    return {
      id: String(limparValor(String(t.id || ''), 'id', 0)).slice(0, 40),
      tipo: t.tipo,
      metodo: String(limparValor(String(t.metodo || ''), 'metodo', 0)).slice(0, 40),
      valor: valor,
      extra: String(limparValor(String(t.extra || ''), 'extra', 0)).slice(0, 200),
      ts: ts
    };
  }

  function limparCarteira() {
    var lido = lerJSON(CHAVE_CARTEIRA);
    if (!lido.existe) return;
    if (lido.invalido) return descartar(CHAVE_CARTEIRA, lido.invalido);
    var antes = JSON.stringify(lido.valor);
    var limpo;
    if (Array.isArray(lido.valor)) {
      limpo = [];
      for (var i = 0; i < lido.valor.length && limpo.length < 100; i++) {
        var t = limparTransacao(lido.valor[i]);
        if (t) limpo.push(t);
      }
    } else if (ehObjeto(lido.valor)) {
      limpo = limparValor(lido.valor, '', 0);   // formato antigo/futuro: limpeza genérica
    } else {
      return descartar(CHAVE_CARTEIRA, 'formato errado');
    }
    var depois = JSON.stringify(limpo);
    if (antes !== depois) {
      localStorage.setItem(CHAVE_CARTEIRA, depois);
      log('"' + CHAVE_CARTEIRA + '" tinha dados suspeitos e foi corrigido.');
    }
  }

  try { limparJogos(); } catch (e) { try { descartar(CHAVE_JOGOS, 'erro na validação'); } catch (e2) {} }
  try { limparCarteira(); } catch (e) { try { descartar(CHAVE_CARTEIRA, 'erro na validação'); } catch (e2) {} }

  try {
    window.TatiSeguranca = Object.freeze({ esc: esc, numero: numero });
  } catch (e) {}
})();
