/* Trilha: toca mus/*.mp3 (feitas por t/musica) por cena, em camadas, com laço exato e passagem suave. Completa Sfx:
   Sfx.music(cena) com 'menu'|'mapa'|'loja'|'batalha'|'chefe'|null; Sfx.baixa(liga) abaixa sob diálogos. Sem arquivo ou sem som, o jogo segue calado. */
(function () {
  'use strict';
  // n: amostras do laço a 32 kHz (cada arquivo traz 0,2 s a mais de cada lado, então a emenda cai em trechos idênticos); v: volume; ini: pontos de entrada em segundos
  var SR = 32000, MG = 0.1, BT = 60 / 138, C = {
    menu: { n: 3258182, f: ['menu'], v: 1 }, mapa: { n: 2468571, f: ['mapa'], v: 0.8 }, loja: { n: 2671304, f: ['loja'], v: 0.85 },
    batalha: { n: 2448696, f: ['batalha1', 'batalha2', 'batalha3'], v: 0.8, ini: [0, 76 * BT, 140 * BT, 44 * BT], cam: [[-1, 0], [0.1, 0.4], [0.4, 0.78]] },
    chefe: { n: 2764800, f: ['chefe1', 'chefe2'], v: 0.85, cam: [[-1, 0], [0.15, 0.55]] } },
    VIN = { win: ['vitoria', 1.05, 6.5], lose: ['derrota', 1.1, 8] },
    // sons que pedem a frente: quanto a música cede e por quanto tempo
    CEDE = { horn: [0.55, 1.6], boss: [0.5, 1.8], hero: [0.6, 1.2], turn: [0.6, 1.2], fall: [0.6, 1], rise: [0.75, 0.8], relic: [0.6, 1.2], rune: [0.7, 1], cheer: [0.65, 1.2], silence: [0.5, 1.6], forge: [0.75, 0.9], azar: [0.6, 1] },
    raw = {}, buf = {}, want = null, cur = null, pos = {}, nb = 0, inten = 0, low = false, off = false, bus = null, dk = null, dl = null, ctx = null, quiet = 0, S = window.Sfx, seq = 0, ord = [];
  if (!S) return;
  function get(n) { return raw[n] || (raw[n] = new Promise(function (ok, no) { // XHR: também lê arquivo local dentro do aplicativo
    var x = new XMLHttpRequest(); x.open('GET', 'mus/' + n + '.mp3'); x.responseType = 'arraybuffer'; x.onload = function () { x.response && x.response.byteLength > 1000 && (x.status == 200 || !x.status) ? ok(x.response) : no(Error(n + ' ' + x.status)); }; x.onerror = function () { no(Error(n)); }; x.send();
  }).catch(function (e) { delete raw[n]; throw e; })); }
  function dec(n) { return buf[n] || (buf[n] = get(n).then(function (a) { return new Promise(function (ok, no) { var c;
    try { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext; c = new O(2, 1, SR); } catch (e) { c = ctx; } // 32 kHz: menos memória
    var p = c.decodeAudioData(a.slice(0), ok, no); if (p && p.catch) p.catch(no); }); }).catch(function (e) { delete buf[n]; throw e; })); }
  // só ficam abertas as duas últimas cenas e as vinhetas
  function trim(k) { ord = [k].concat(ord.filter(function (c) { return c != k; })).slice(0, 2); for (var c in C) if (ord.indexOf(c) < 0) C[c].f.forEach(function (n) { delete buf[n]; }); }
  function ready() { var o = S._ac(); if (!o) return false; if (ctx !== o.ac) { ctx = o.ac; bus = ctx.createGain(); dk = ctx.createGain(); dl = ctx.createGain(); bus.gain.value = o.m * o.m * 1.35; dl.gain.value = low ? 0.4 : 1; dk.connect(dl); dl.connect(bus); bus.connect(o.out); cur = null; } return true; }
  var lv = function (c, i) { return Math.max(0, Math.min(1, (inten - c[0]) / (c[1] - c[0]))); };
  function layers(tc) { if (!cur || !cur.c.cam) return; cur.c.cam.forEach(function (c, i) { cur.lg[i].gain.setTargetAtTime(lv(c), ctx.currentTime, tc); }); }
  function drop(o, d) { var t = ctx.currentTime, g = o.g.gain; pos[o.k] = (t - o.t0 + o.off) % (o.c.n / SR); g.cancelScheduledValues(t); g.setTargetAtTime(0, t, d / 3.5); o.src.forEach(function (s) { try { s.stop(t + d * 1.6); } catch (e) { /* já parou */ } }); }
  function start(k, bs) {
    var c = C[k], L = c.n / SR, t = Math.max(ctx.currentTime + 0.03, quiet), old = cur, g = ctx.createGain(), o = { k: k, c: c, g: g, t0: t, off: c.ini ? c.ini[nb++ % c.ini.length] : k == 'chefe' ? 0 : pos[k] || 0, src: [], lg: [] };
    if (old) drop(old, c.cam ? 0.7 : 1.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(c.v, t + (c.cam ? 0.35 : 1.8)); g.connect(dk);
    bs.forEach(function (b, i) { var s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = MG; s.loopEnd = MG + L; a.gain.value = c.cam ? lv(c.cam[i]) : 1; s.connect(a); a.connect(g); s.start(t, MG + o.off % L); o.src.push(s); o.lg.push(a); });
    cur = o; S.tom(k == 'chefe' ? 0.8909 : 1);
  }
  function sync() {
    S.tocando = !!cur && !off && S._ac() && S._ac().m > 0; if (!ready() || off) return;
    if (!want) { if (cur) { drop(cur, 1.4); cur = null; } S.tocando = false; return; }
    if (cur && cur.k == want) return; var k = want, id = ++seq;
    Promise.all(C[k].f.map(dec)).then(function (b) { if (id != seq || k != want || off || !ctx) return; trim(k); start(k, b); S.tocando = S._ac().m > 0; }).catch(function (e) { if (!sync.w) sync.w = console.warn('trilha', e) || 1; });
  }
  S.music = function (k) { try { k = C[k] ? k : null; if (k === want) return; want = k; if (k) C[k].f.forEach(function (n) { get(n).catch(function () {}); }); sync(); } catch (e) { /* som é opcional */ } };
  S.baixa = function (v) { v = !!v; if (v === low) return; low = v; try { if (dl) dl.gain.setTargetAtTime(v ? 0.4 : 1, ctx.currentTime, v ? 0.15 : 0.5); } catch (e) { /* idem */ } };
  function cede(v, d, w) { var g = dk.gain, t = ctx.currentTime + (w || 0); if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 0.06); g.setTargetAtTime(1, t + d, 0.5); }
  // chamado por Sfx.play: abaixa a música e troca a fanfarra de fim de luta pela vinheta gravada
  S._som = function (n) { if (!ctx || off) return false; var v = VIN[n];
    if (v && buf[v[0]] && buf[v[0]].b) { var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[v[0]].b; g.gain.value = v[1]; s.connect(g); g.connect(bus); s.start(ctx.currentTime + 0.02); cede(0.0001, v[2] - 1.2); return true; }
    if (CEDE[n]) cede(CEDE[n][0], CEDE[n][1]); return false; };
  S._int = function (i) { inten = i; if (cur && cur.c.cam && ctx && Math.abs(i - (cur.li === undefined ? -1 : cur.li)) > 0.03) { cur.li = i; layers(i > 0.05 ? 0.7 : 1.6); } };
  S._vm = function (m) { if (bus) bus.gain.setTargetAtTime(m * m * 1.35, ctx.currentTime, 0.04); S.tocando = !!cur && !off && m > 0; };
  S._on = function (v) { off = !v; try { if (off) { if (cur) { drop(cur, 0.08); cur = null; } S.tocando = false; } else { if (S._init()) { S._wake(); } sync(); } } catch (e) { /* idem */ } };
  S._up = function () { try { for (var v in VIN) (function (n) { dec(n).then(function (b) { if (buf[n]) buf[n].b = b; }).catch(function () {}); })(VIN[v][0]); sync(); } catch (e) { /* idem */ } };
  S._est = function () { return { cena: cur && cur.k, quer: want, cam: cur && cur.lg.map(function (g) { return +g.gain.value.toFixed(2); }), g: bus && +bus.gain.value.toFixed(2), cede: dk && +dk.gain.value.toFixed(2), baixa: low, ctx: ctx && ctx.state, abertas: Object.keys(buf) }; };
  // no aplicativo o som é livre desde o começo: a trilha entra sem esperar toque
  if (window.desk) addEventListener('load', function () { setTimeout(function () { try { if (S.on) S._init(); } catch (e) { /* idem */ } }, 200); });
})();
