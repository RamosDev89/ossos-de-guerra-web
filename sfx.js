/* Sfx: síntese em WebAudio, sem arquivos. Global `Sfx` { on, play(nome), ambience(liga) }. Nunca lança erro. */
(function (root) {
  'use strict';
  var ac = null, out = null, bus = null, nz = null, pans = [], inten = 0, share = 0.5, seq = { t: 0, i: 0 }, prev = {}, last = {}, vol = 1, on = true, live = 0, master = null, fxg = null, V = { g: 1, m: 0.7, e: 1 }, away = false, KEY = 1, MAXV = 56,
    amb = { want: false, src: null, g: null, buf: null, busy: false },
    VOL = { tique: 4, roll: 1.3, lock: 3.4, horn: 0.5, hit: 5.4, arrow: 6.5, death: 2.2, win: 0.72, lose: 0.85, buy: 2.1, hero: 0.8, coin: 1.8, forge: 1.5, rune: 1.2, map: 1.6, boss: 0.95, relic: 1, volley: 2.8, heavy: 1.35, impact: 3.2, gallop: 2.5, howl: 1.5, fall: 1, rise: 1, turn: 0.75, last: 1.1, cheer: 1.5, silence: 0.9 },
    GAP = { tique: 0.024, hit: 0.075, death: 0.13, arrow: 0.09, roll: 0.08, lock: 0.03, boss: 0.6, horn: 0.4, hero: 0.4, win: 1, lose: 1, volley: 0.28, heavy: 0.22, impact: 0.12, gallop: 0.42, howl: 2, fall: 0.5, rise: 0.25, turn: 1, last: 1, cheer: 1, silence: 1 },
    // sons de fundo da luta cedem lugar quando há vozes demais
    LOW = { hit: 0.5, arrow: 0.45, death: 0.65, volley: 0.6, gallop: 0.6, impact: 0.7, heavy: 0.8 };
  function R(a, b) { return a + Math.random() * (b - a); }
  function wire(ctx) {
    ac = ctx; bus = ac.createGain(); bus.gain.value = 0.34; out = bus;
    var lp = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor(), end = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 9500; lp.Q.value = 0.4; // tira a aspereza digital
    cp.threshold.value = -15; cp.knee.value = 12; cp.ratio.value = 7; cp.attack.value = 0.004; cp.release.value = 0.16;
    end.gain.value = 0.72 * V.e * V.e; fxg = end; bus.connect(lp); lp.connect(cp); cp.connect(end);
    // saída comum de efeitos e música, com freio de picos
    var lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12;
    master = ac.createGain(); master.gain.value = away ? 0 : V.g * V.g; end.connect(master); master.connect(lim); lim.connect(ac.destination);
    // eco curto de campo aberto: duas repetições abafadas
    var d = ac.createDelay(0.5), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.createGain();
    d.delayTime.value = 0.115; f.type = 'lowpass'; f.frequency.value = 1300; g.gain.value = 0.3; s.gain.value = 0.16;
    bus.connect(s); s.connect(d); d.connect(f); f.connect(g); g.connect(d); f.connect(lp);
    // cinco posições fixas da esquerda à direita: o som vem de onde a luta está, sem criar nós a cada golpe
    pans = ac.createStereoPanner ? [-0.6, -0.3, 0, 0.3, 0.6].map(function (v) { var p = ac.createStereoPanner(); p.pan.value = v; p.connect(bus); return p; }) : [];
    nz = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var a = nz.getChannelData(0);
    for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  function init() { var C = root.AudioContext || root.webkitAudioContext; if (!C) return false; wire(new C()); if (Sfx._up) Sfx._up(); return true; }
  function track(s) { live++; s.onended = function () { live--; }; }
  // envoltória com ataque mínimo de 3 ms e final em zero: sem estalos
  function env(t, a, d, v) { var g = ac.createGain(); a = Math.max(0.003, a); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * vol, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(1e-5, v * vol * 0.001), t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + 0.015); g.connect(out); return g; }
  function flt(type, f, q) { var b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.8; return b; }
  function noise(t, a, d, v, type, f, q, f2) {
    var s = ac.createBufferSource(); s.buffer = nz; s.loop = true; var b = flt(type, f, q);
    if (f2) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d); }
    s.connect(b); b.connect(env(t, a, d, v)); s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.03); track(s); }
  function tone(t, a, d, v, type, f, f2, lp) {
    var o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    var g = env(t, a, d, v); if (lp) { var b = flt('lowpass', lp, 0.7); o.connect(b); b.connect(g); } else o.connect(g);
    o.start(t); o.stop(t + a + d + 0.03); track(o); }
  // metal: parciais inarmônicas; n controla o peso (e o custo) do som
  function metal(t, f, d, v, n) { var P = [1, 1.52, 2.17, 2.83, 3.71]; for (var i = 0; i < (n || 4); i++) tone(t, 0.003, d / (1 + i * 0.55), v / (1 + i * 0.75), 'sine', f * P[i] * R(0.985, 1.015)); }
  function knock(t, f, v) { noise(t, 0.003, 0.028, v * 1.5, 'bandpass', f, 4); tone(t, 0.003, 0.05, v * 0.6, 'triangle', f * 0.42, f * 0.28); }
  function drum(t, v, f) { f = f || 88; tone(t, 0.004, 0.45, v, 'sine', f * 1.25, f * 0.45); noise(t, 0.003, 0.08, v * 0.45, 'lowpass', 480, 0.7); noise(t, 0.004, 0.3, v * 0.16, 'lowpass', 160, 1); tone(t, 0.003, 0.16, v * 0.3, 'triangle', f * 3.1, f * 2.2); noise(t, 0.003, 0.03, v * 0.5, 'bandpass', 1100, 0.8); }
  function thud(t, v) { noise(t, 0.003, 0.09, v * 0.6, 'lowpass', 320, 0.8); tone(t, 0.004, 0.1, v * 0.3, 'sine', 110, 55); noise(t, 0.003, 0.045, v * 0.8, 'bandpass', R(780, 1000), 0.9, 480); noise(t, 0.003, 0.012, v * 0.45, 'bandpass', 2400, 0.9); }
  // trompa: serras desafinadas, filtro que abre e sopro
  function horn(t, f, d, v, bend) {
    f *= KEY; // no tom da música que está tocando
    var b = flt('lowpass', 180, 1.2), g = ac.createGain(), V = v * vol;
    b.frequency.setValueAtTime(180, t); b.frequency.linearRampToValueAtTime(f * 5, t + d * 0.35); b.frequency.linearRampToValueAtTime(f * 1.6, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V, t + 0.13); g.gain.setValueAtTime(V, t + d * 0.6); g.gain.linearRampToValueAtTime(0, t + d);
    b.connect(g); g.connect(out);
    [0.5, 0.994, 1.007, 1.5].forEach(function (m, i) { var o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; og.gain.value = [0.5, 0.5, 0.45, 0.1][i];
      o.frequency.setValueAtTime(f * m * 0.93, t); o.frequency.exponentialRampToValueAtTime(f * m, t + 0.13);
      o.frequency.setValueAtTime(f * m, t + d * 0.7); o.frequency.exponentialRampToValueAtTime(f * m * (bend || 0.985), t + d);
      o.connect(og); og.connect(b); o.start(t); o.stop(t + d + 0.03); track(o); });
    noise(t, 0.1, d * 0.8, v * 0.12, 'bandpass', f * 4, 1.2);
  }
  // voz rouca: serra grave por dois formantes
  function grunt(t, f, d, v) { [[520, 5], [1050, 6]].forEach(function (p, i) { var o = ac.createOscillator(), b = flt('bandpass', p[0] * R(0.85, 1.2), p[1]); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + d);
      o.connect(b); b.connect(env(t, 0.02, d, v / (1 + i))); o.start(t); o.stop(t + d + 0.03); track(o); }); }
  function pick(k, n) { var v = Math.random() * n | 0; if (v === prev[k]) v = (v + 1 + (Math.random() * (n - 1) | 0)) % n; prev[k] = v; return v; }
  var S = {
    roll: function (t) { var u = 0; for (var i = 0; i < 10; i++) { knock(t + u, R(1000, 2300), R(0.4, 0.75) * (1 - i * 0.055)); u += R(0.02, 0.045) + i * 0.007; } noise(t, 0.05, 0.42, 0.1, 'bandpass', 700, 0.7); },
    lock: function (t) { knock(t, R(760, 880), 0.7); thud(t, 0.4); metal(t + 0.025, R(560, 640), 0.12, 0.09, 3); },
    horn: function (t) { horn(t, 110, 0.75, 0.5); horn(t + 0.62, 146.8, 1.5, 0.6, 0.94); drum(t, 0.8); drum(t + 0.62, 1); drum(t + 0.95, 0.6); },
    // seis golpes: lâmina, lâmina grave, escudo, carne, metal arrastado e haste que lasca; nunca o mesmo duas vezes seguidas
    hit: function (t) { var g = R(0.7, 1.1), k = pick('hit', 6);
      if (k == 0) { metal(t, R(900, 1500), R(0.08, 0.2), 0.24 * g, 3); noise(t, 0.003, R(0.03, 0.06), 0.8 * g, 'bandpass', R(2100, 3600), 1.1); knock(t, R(600, 800), 0.3 * g); }
      else if (k == 1) { metal(t, R(520, 760), R(0.12, 0.22), 0.24 * g, 4); noise(t, 0.003, 0.05, 0.7 * g, 'bandpass', R(1400, 2100), 1.1); thud(t, 0.4 * g); }
      else if (k == 2) { knock(t, R(700, 1050), 0.9 * g); thud(t, 0.6 * g); }
      else if (k == 3) { noise(t, 0.003, 0.08, 1.1 * g, 'bandpass', R(620, 900), 1.2, 360); thud(t, 0.6 * g); noise(t, 0.003, 0.02, 0.5 * g, 'bandpass', 2600, 1); }
      else if (k == 4) { noise(t, 0.008, 0.12, 0.7 * g, 'bandpass', R(2200, 3000), 2.4, 1400); metal(t + 0.02, R(900, 1200), 0.14, 0.2 * g, 3); thud(t + 0.01, 0.3 * g); }
      else { knock(t, R(1000, 1500), 0.8 * g); noise(t + 0.012, 0.003, 0.05, 0.7 * g, 'bandpass', R(1500, 2200), 1.6, 800); } },
    volley: function (t) { for (var i = 0; i < 3; i++) tone(t + i * R(0.015, 0.035), 0.003, 0.07, 0.2, 'triangle', R(150, 230), 100); noise(t + 0.03, 0.09, R(0.24, 0.34), 0.34, 'bandpass', R(1900, 2500), 1.4, 800); for (i = 0; i < 3; i++) noise(t + R(0.24, 0.42), 0.004, 0.05, 0.3, 'lowpass', R(420, 640)); },
    // golpe de herói ou chefe: ar cortado e pancada funda
    heavy: function (t) { noise(t, 0.05, 0.1, 0.34, 'bandpass', R(500, 700), 1.4, 1900); thud(t + 0.07, 1.4); tone(t + 0.07, 0.004, 0.18, 0.34, 'sine', R(80, 96), 44); metal(t + 0.075, R(480, 700), 0.3, 0.26, 4); noise(t + 0.07, 0.003, 0.07, 0.6, 'bandpass', 1500, 0.9, 700); },
    impact: function (t) { thud(t, 1.1); noise(t, 0.004, 0.16, 0.9, 'bandpass', R(900, 1300), 0.9, 420); knock(t + 0.02, R(700, 1000), 0.8); knock(t + R(0.05, 0.08), R(900, 1400), 0.5); metal(t + 0.015, R(700, 1000), 0.16, 0.14, 3); },
    gallop: function (t) { var u = 0, f = R(0.9, 1.1); for (var i = 0; i < 6; i++) { var h = R(0.75, 1.1) * (i % 3 ? 0.8 : 1); noise(t + u, 0.003, 0.05, h * 0.55, 'bandpass', R(520, 760) * f, 1.1, 300); knock(t + u, R(820, 1150) * f, h * 0.32); tone(t + u, 0.003, 0.05, h * 0.16, 'sine', 105 * f, 60); u += i % 3 == 2 ? 0.105 : 0.055 + R(0, 0.012); } },
    howl: function (t) { [[0, 1, 1], [0.35, 1.26, 0.6]].forEach(function (p) { var f = R(300, 340) * p[1], o = ac.createOscillator(), b = flt('bandpass', 620, 1.6), T0 = t + p[0]; o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.7, T0); o.frequency.linearRampToValueAtTime(f * 1.25, T0 + 0.28); o.frequency.linearRampToValueAtTime(f * 1.15, T0 + 0.75); o.frequency.exponentialRampToValueAtTime(f * 0.72, T0 + 1.25); o.connect(b); b.connect(env(T0, 0.2, 1.05, 0.34 * p[2])); o.start(T0); o.stop(T0 + 1.3); track(o); }); },
    fall: function (t) { grunt(t, R(78, 96), 0.55, 1.2); thud(t + 0.28, 1); metal(t + 0.3, 190, 0.9, 0.16, 4); metal(t + 0.42, 520, 0.4, 0.07, 3); drum(t + 0.3, 0.9, 62); },
    rise: function (t) { noise(t, 0.3, 0.4, 0.22, 'bandpass', 420, 2, 1500); tone(t + 0.05, 0.25, 0.6, 0.2, 'triangle', 196, 294, 1100); metal(t + 0.34, 588, 0.7, 0.07, 3); },
    turn: function (t) { drum(t, 0.9); drum(t + 0.18, 0.7); horn(t + 0.05, 146.8, 0.4, 0.4); horn(t + 0.36, 220, 1, 0.5, 0.97); drum(t + 0.36, 1); },
    last: function (t) { drum(t, 0.9, 58); drum(t + 0.2, 0.6, 52); drum(t + 0.9, 0.7, 58); drum(t + 1.1, 0.45, 52); },
    // brado da tropa: muitas gargantas roucas subindo juntas
    cheer: function (t) { for (var i = 0; i < 9; i++) grunt(t + R(0, 0.32), R(105, 215), R(0.6, 1.1), 0.42); noise(t, 0.35, 1.3, 0.34, 'bandpass', 700, 0.8, 520); noise(t + 0.1, 0.4, 1.1, 0.12, 'bandpass', 1500, 1); [0.15, 0.45, 0.75].forEach(function (d) { metal(t + d, R(420, 560), 0.12, 0.07, 3); knock(t + d, 600, 0.3); }); },
    silence: function (t) { noise(t, 0.5, 1.7, 0.3, 'lowpass', 340, 0.7, 160); drum(t + 0.1, 0.8, 54); drum(t + 1, 0.5, 50); },
    arrow: function (t) { tone(t, 0.003, 0.07, 0.3, 'triangle', R(170, 230), 105); noise(t + 0.01, 0.03, R(0.12, 0.18), 0.32, 'bandpass', R(2100, 2900), 2.2, 850); if (Math.random() < 0.6) noise(t + R(0.17, 0.24), 0.004, 0.06, 0.4, 'lowpass', 520); },
    death: function (t) { if (Math.random() < 0.65) grunt(t, R(95, 165), R(0.14, 0.28), 1.1); noise(t, 0.008, 0.13, 0.55, 'bandpass', R(600, 950), 1.3, 340); thud(t + R(0.09, 0.15), 0.7); for (var i = 0; i < 3; i++) knock(t + 0.12 + i * R(0.03, 0.055), R(1000, 1900), 0.34 - i * 0.07); if (Math.random() < 0.3) metal(t + 0.16, R(900, 1500), 0.12, 0.12, 2); }, // corpo cai e os ossos se espalham
    win: function (t) { horn(t, 146.8, 0.5, 0.45); horn(t + 0.4, 174.6, 0.5, 0.45); horn(t + 0.8, 220, 1.7, 0.5); horn(t + 0.8, 146.8, 1.7, 0.35); [0, 0.4, 0.8, 1.0, 1.2].forEach(function (d) { drum(t + d, 0.75); }); noise(t + 0.8, 0.4, 1.3, 0.16, 'bandpass', 750, 0.8); },
    lose: function (t) { horn(t, 110, 1.1, 0.45, 0.9); horn(t + 0.95, 82.4, 2.2, 0.55, 0.8); metal(t + 0.1, 98, 2.6, 0.35); metal(t + 1.4, 92, 2.2, 0.3); noise(t, 0.6, 2.2, 0.14, 'lowpass', 300); },
    buy: function (t) { S.coin(t); thud(t + 0.02, 0.45); },
    // roleta: estalo da garra num cravo, e o golpe seco de quando a sorte vira
    tique: function (t) { knock(t, R(1750, 1950), 0.5); noise(t, 0.001, 0.012, 0.3, 'bandpass', 4200, 2); metal(t, R(2300, 2500), 0.05, 0.05, 2); },
    azar: function (t) { thud(t, 1); drum(t + 0.02, 0.8); horn(t + 0.16, 92.5, 0.7, 0.3, 0.8); },
    coin: function (t) { for (var i = 0; i < 4; i++) { var u = t + i * 0.052 + R(0, 0.02); metal(u, R(1350, 2000), 0.11, 0.1, 2); noise(u, 0.003, 0.018, 0.16, 'bandpass', 3600, 1.5); } },
    hero: function (t) { noise(t, 0.12, 0.42, 0.26, 'bandpass', 1300, 2.6, 3800); metal(t + 0.12, 660, 1, 0.12); drum(t + 0.3, 1); horn(t + 0.3, 98, 1.3, 0.5); horn(t + 0.3, 146.8, 1.3, 0.3); },
    // três marteladas na bigorna e chiado da têmpera
    forge: function (t) { [0, 0.2, 0.4].forEach(function (d, i) { var g = [0.7, 0.8, 1][i]; metal(t + d, R(840, 880), 0.42, 0.17 * g, 5); knock(t + d, 1300, 0.45 * g); thud(t + d, 0.35 * g); }); noise(t + 0.62, 0.05, 0.6, 0.2, 'bandpass', 3400, 0.7, 1500); },
    // pedra riscada e um zumbido grave que acende
    rune: function (t) { for (var i = 0; i < 3; i++) noise(t + i * 0.12, 0.03, 0.08, 0.35, 'bandpass', R(900, 1500), 3, 700); [110, 165, 220.7].forEach(function (f, i) { tone(t + 0.34, 0.18, 1, 0.24 / (1 + i * 0.4), 'triangle', f, f * 1.01, 900); }); metal(t + 0.38, 440, 0.9, 0.05, 3); },
    // pergaminho e passos na terra
    map: function (t) { noise(t, 0.05, 0.1, 0.26, 'bandpass', 1900, 0.9, 2800); noise(t + 0.13, 0.03, 0.09, 0.2, 'bandpass', 2600, 0.9, 1500); thud(t + 0.24, 0.5); thud(t + 0.42, 0.4); },
    boss: function (t) { drum(t, 1.1, 66); drum(t + 0.42, 0.9, 60); metal(t, 78, 2.2, 0.4); horn(t + 0.12, 73.4, 1.9, 0.6, 0.9); horn(t + 0.12, 77.8, 1.9, 0.35, 0.86); noise(t, 0.3, 1.5, 0.22, 'lowpass', 240); },
    relic: function (t) { knock(t, 420, 0.5); noise(t + 0.04, 0.12, 0.25, 0.16, 'bandpass', 600, 2, 1700); [293.7, 349.2, 440].forEach(function (f, i) { metal(t + 0.2 + i * 0.13, f, 1.1, 0.13, 3); }); tone(t + 0.2, 0.2, 1.1, 0.2, 'triangle', 146.8, 146.8, 700); }
  };
  /* ambiente: laço de 12 s de multidão ao longe, em mono a 16 kHz. Os tambores são tocados ao vivo (battle) para nunca se repetirem iguais */
  function buildAmb() {
    var sr = 16000, len = 12, n = sr * len, fade = sr, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), x = new Float32Array(n + fade), l1 = 0, l2 = 0, l3 = 0, i, t;
    for (i = 0; i < n + fade; i++) { t = i / sr; var w = Math.random() * 2 - 1; l1 += (w - l1) * 0.055; l2 += (l1 - l2) * 0.055; l3 += (w - l3) * 0.3;
      var sw = 0.7 + 0.2 * Math.sin(t * Math.PI * 2 / 6) + 0.1 * Math.sin(t * Math.PI * 2 / 2.4 + 1); // ondas de gritos
      x[i] = l2 * 1.15 * sw + (l3 - l1) * 0.022 * sw; }
    for (i = 0; i < n; i++) d[i] = i < fade ? x[i] * Math.sqrt(i / fade) + x[n + i] * Math.sqrt(1 - i / fade) : x[i]; // emenda sem corte
    return b;
  }
  // tinir de armas ao longe, 7,3 s: o tamanho não casa com o da multidão, então a mistura não se repete tão cedo
  function buildDin() {
    var sr = 16000, n = sr * 7.3 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), i, j;
    for (i = 0; i < 150; i++) { var o = Math.random() * n | 0, wood = Math.random() < 0.4, f = wood ? R(190, 420) : R(520, 1700), L = (wood ? 0.05 : R(0.05, 0.14)) * sr | 0, a = R(0.05, 0.2) * (wood ? 1.3 : 0.7), w = 6.28318 * f / sr;
      for (j = 0; j < L; j++) { var e = 1 - j / L; d[(o + j) % n] += (Math.sin(w * j) + Math.sin(w * 1.52 * j) * 0.6 + (Math.random() - 0.5) * 1.4 * e * e) * a * e * e * e * Math.min(1, j / 40); } }
    return b;
  }
  // tambores de guerra ao vivo: o desenho adensa com a luta e fica mais grave quando você está perdendo
  var PAT = [[1, 0, 0, 0, 0.5, 0, 0, 0], [1, 0, 0.45, 0, 0.75, 0, 0.4, 0.25], [1, 0.25, 0.6, 0.3, 0.9, 0.25, 0.7, 0.55]];
  function beat(at) {
    var p = PAT[inten > 0.62 ? 2 : inten > 0.25 ? 1 : 0], v = p[seq.i++ % 8]; seq.t = at + 60 / (92 + inten * 34) / 2;
    if (!v || Math.random() < (v < 0.8 ? 0.22 : 0.03)) return;
    if (Sfx.tocando) return; vol = 0.42 + inten * 0.3; out = pans[seq.i % 3 + 1] || bus; drum(at, v * R(0.85, 1.05), (share < 0.35 ? 58 : 72) * R(0.95, 1.06) * (v < 0.5 ? 1.35 : 1)); out = bus;
  }
  function hid() { return away || typeof document !== 'undefined' && document.hidden; }
  function syncAmb() {
    if (!ac) return; var go = amb.want && on && !hid();
    if (go && !amb.src) { if (!amb.buf) amb.buf = buildAmb(); amb.g = ac.createGain(); amb.g.gain.value = 0; amb.g.connect(bus); amb.src = ac.createBufferSource(); amb.src.buffer = amb.buf; amb.src.loop = true; amb.src.connect(amb.g); amb.src.start();
      if (!amb.dbuf) amb.dbuf = buildDin(); amb.d = ac.createGain(); amb.d.gain.value = 0; amb.d.connect(amb.g); amb.din = ac.createBufferSource(); amb.din.buffer = amb.dbuf; amb.din.loop = true; amb.din.connect(amb.d); amb.din.start(); seq.t = 0; seq.i = 0; inten = 0; }
    if (!amb.src) return; var g = amb.g.gain, now = ac.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    if (go) { amb.t0 = now; g.linearRampToValueAtTime(0.3, now + 1.2); }
    else { g.linearRampToValueAtTime(0, now + (on ? 0.9 : 0.05)); amb.src.stop(now + 1); amb.din.stop(now + 1); amb.src = null; }
  }
  function wake() { if (away) return; if (ac.state !== 'running' && ac.state !== 'closed' && ac.resume) { var p = ac.resume(); if (p && p.catch) p.catch(function () {}); } }
  /* ---- dado sobre a mesa ----
     Quem manda é a simulação de dice.js: ela avisa cada contato (hora, velocidade, lugar, tamanho do dado, onde bateu) e a força do arrasto. */
  var DK = { 4: 1.32, 6: 1.04, 8: 1.16, 10: 1, 12: 0.86, 20: 0.76 }, rec = [], scr = null, dg = null;
  function dbus() { if (!dg || dg.context !== ac) { dg = ac.createGain(); dg.gain.value = 1.5; dg.connect(bus); dg.pans = ac.createStereoPanner ? [-0.7, -0.35, 0, 0.35, 0.7].map(function (v) { var p = ac.createStereoPanner(); p.pan.value = v; p.connect(dg); return p; }) : []; } return dg; }
  function contact(e, t) {
    // muitos dados ao mesmo tempo: cada batida cede um pouco às vizinhas, e as fraquinhas somem atrás das fortes
    rec = rec.filter(function (r) { return Math.abs(r[0] - t) < 0.07; }); var n = rec.length, top = rec.reduce(function (m, r) { return Math.max(m, r[1]); }, 0), a = Math.pow(Math.min(1, e.v / 20), 1.25);
    if (n > 3 && a < top * 0.12 || n > 9) return 0; rec.push([t, a]); vol = 1; var g = dbus(), v = a / Math.sqrt(1 + n * 0.8) * R(0.92, 1.05), k = (DK[e.d] || 1) * R(0.96, 1.05), m = 1 / Math.sqrt(k);
    out = g.pans[Math.max(0, Math.min(4, Math.round((e.p || 0) / 0.35) + 2))] || g;
    try {
      if (e.k === 'dado') { tone(t, 0.001, 0.022, v * 0.5, 'sine', 2500 * k, 2350 * k); tone(t, 0.001, 0.013, v * 0.32, 'sine', 4150 * k); noise(t, 0.001, 0.007, v * 0.8, 'bandpass', 3700 * k, 1.4); }
      else if (e.k === 'borda') { noise(t, 0.001, 0.018, v * 1.1, 'bandpass', 1150 * k, 2.2); tone(t, 0.002, 0.075, v * 0.62, 'sine', 505 * k, 480 * k); tone(t, 0.002, 0.045, v * 0.34, 'sine', 1130 * k, 1090 * k); tone(t, 0.003, 0.07, v * 0.4, 'sine', 150, 96); }
      else { // tampo de madeira sob o pano: estalo abafado do osso, corpo curto e, nas pancadas, o oco da mesa
        noise(t, 0.001, 0.012, v * 1.15, 'bandpass', 1500 * k, 1.3); tone(t, 0.002, 0.032, v * 0.62, 'triangle', 415 * k, 285 * k); if (e.v > 4) tone(t, 0.003, 0.075, v * 0.8 * m, 'sine', 138 * k, 74); }
      if (e.q > 0 && e.q < 3 && e.v > 5) metal(t, 1900 * k, 0.09, v * 0.07, 2);
    } finally { out = bus; } return v;
  }
  function slide(l, p) {
    if (!scr) { if (l < 0.03) return; dbus(); scr = { s: ac.createBufferSource(), f: flt('bandpass', 620, 0.9), g: ac.createGain(), p: ac.createStereoPanner ? ac.createStereoPanner() : null }; scr.s.buffer = nz; scr.s.loop = true; scr.g.gain.value = 0; scr.s.connect(scr.f); scr.f.connect(scr.g); if (scr.p) { scr.g.connect(scr.p); scr.p.connect(dg); } else scr.g.connect(dg); scr.s.start(0, Math.random()); }
    var n = ac.currentTime; scr.g.gain.setTargetAtTime(l * 0.13, n, 0.012); scr.f.frequency.setTargetAtTime(420 + l * 900, n, 0.02); if (scr.p) scr.p.pan.setTargetAtTime((p || 0) * 0.7, n, 0.03);
  }
  function slideEnd() { if (!scr) return; var n = ac.currentTime; scr.g.gain.cancelScheduledValues(n); scr.g.gain.setTargetAtTime(0, n, 0.012); scr.s.stop(n + 0.08); scr = null; }
  var Sfx = {
    // e: contato da simulação; late: segundos até ele acontecer. O atraso da placa de som é descontado
    die: function (e, late) { try { if (!on || hid() || !ac && !init()) return; wake(); if (ac.state !== 'running') return; var lt, t = Math.max(ac.currentTime + 0.002, ac.currentTime + late - (lt = Math.min(0.05, ac.outputLatency || 0) + 0.006)), v = contact(e, t); if (Sfx.log) Sfx.log.push({ t: e.t, k: e.k, d: e.d, v: v, at: performance.now() + (t - ac.currentTime + lt) * 1000 }); } catch (x) { /* som é opcional */ } },
    slide: function (l, p) { try { if (!on || !ac || ac.state !== 'running') return; slide(hid() ? 0 : l, p); } catch (x) { /* idem */ } },
    slideEnd: function () { try { if (ac) slideEnd(); } catch (x) { /* idem */ } },
    // só para testes: desenha uma rolagem inteira fora do tempo real
    _dice: function (ctx, ev) { var k = [ac, out, bus, nz, live, pans, dg, rec, master, fxg]; rec = []; wire(ctx); live = 0; var h = ev.map(function (e) { return [e.t, contact(e, e.t)]; }); ac = k[0]; out = k[1]; bus = k[2]; nz = k[3]; live = k[4]; pans = k[5]; dg = k[6]; rec = k[7]; master = k[8]; fxg = k[9]; return ctx.startRendering().then(function (b) { return [b, h]; }); },
    // o: { p: posição de -1 a 1, v: volume }
    play: function (name, o) {
      try {
        if (!on || !Object.prototype.hasOwnProperty.call(S, name) || hid()) return;
        if (!ac && !init()) return;
        wake(); var now = Date.now() / 1000; if (now - (last[name] || 0) < (GAP[name] || 0.05) * (name == 'hit' ? 1 + inten * 1.1 + Math.random() * 0.8 : 1)) return;
        if (live > MAXV * (LOW[name] || 1.4)) return; last[name] = now; if (Sfx._som && Sfx._som(name)) return; vol = (VOL[name] || 1) * R(0.88, 1.05) * (o && o.v || 1) * (LOW[name] ? 1 - inten * 0.3 : 1);
        out = o && o.p && pans[Math.max(0, Math.min(4, Math.round(o.p / 0.3) + 2))] || bus; try { S[name](ac.currentTime + 0.005); } finally { out = bus; }
      } catch (e) { /* som é opcional */ }
    },
    /* volumes de 0 a 1 (g geral, m música, e efeitos); a curva é quadrática, como o ouvido espera */
    vol: function (v) { try { v = v || {}; ['g', 'm', 'e'].forEach(function (k) { var x = +v[k], d = k == 'm' ? 0.7 : 1; V[k] = v[k] === undefined || v[k] === null || !isFinite(x) ? d : Math.max(0, Math.min(1, x)); }); if (ac) { var t = ac.currentTime; fxg.gain.setTargetAtTime(0.72 * V.e * V.e, t, 0.03); if (!away) master.gain.setTargetAtTime(V.g * V.g, t, 0.03); } if (Sfx._vm) Sfx._vm(V.m); } catch (e) { /* som é opcional */ } },
    /* janela sem foco ou escondida: tudo some em 0,1 s e o relógio do som para; ao voltar, segue do mesmo ponto */
    pausa: function (p) { try { p = !!p; if (p === away) return; away = p; if (!ac) return; var g = master.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(p ? 0 : V.g * V.g, t, p ? 0.03 : 0.12); clearTimeout(Sfx._pt);
      if (p) Sfx._pt = setTimeout(function () { if (away && ac.suspend) ac.suspend(); }, 160); else wake(); syncAmb(); } catch (e) { /* idem */ } },
    tom: function (k) { KEY = k || 1; },
    _ac: function () { return ac && { ac: ac, out: master, m: V.m }; }, _init: function () { return !!ac || init(); }, _wake: function () { if (ac) wake(); },
    // chamar por quadro na luta: i = intensidade de 0 a 1, s = sua parte da força de 0 a 1
    battle: function (i, s) { try { inten = Math.max(0, Math.min(1, +i || 0)); share = s; if (Sfx._int) Sfx._int(inten); if (!on || !ac || !amb.src || hid()) return; var now = ac.currentTime;
      if (now - (seq.g || 0) > 0.15 || now < seq.g) { seq.g = now; amb.g.gain.setTargetAtTime(0.3 + i * 0.3, Math.max(now, (amb.t0 || 0) + 1.25), 0.5); amb.d.gain.setTargetAtTime(i * 1.1, now, 0.35); }
      if (seq.t < now) seq.t = now + 0.05; if (seq.t < now + 0.12) beat(seq.t); } catch (e) { /* idem */ } },
    ambience: function (v) { try { amb.want = !!v; if (v && on && !ac && !init()) return; if (ac) { if (v && on) wake(); syncAmb(); } } catch (e) { /* idem */ } },
    // só para testes: desenha um som num OfflineAudioContext
    _render: function (ctx, name) { var k = [ac, out, bus, nz, live, pans, master, fxg]; wire(ctx); if (name === 'ambience') { var s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0.42; s.buffer = buildAmb(); s.loop = true; s.connect(g); g.connect(bus); s.start(); } else { [].concat(name).forEach(function (n) { var a = typeof n === 'string' ? [n, 0.01] : n; vol = VOL[a[0]] || 1; S[a[0]](a[1]); }); } ac = k[0]; out = k[1]; bus = k[2]; nz = k[3]; live = k[4]; pans = k[5]; master = k[6]; fxg = k[7]; return ctx.startRendering(); },
    names: Object.keys(S)
  };
  // `on` continua uma propriedade comum para quem usa, mas desligar cala o ambiente na hora
  Object.defineProperty(Sfx, 'on', { enumerable: true, get: function () { return on; }, set: function (v) { v = !!v; if (v === on) return; on = v; try { if (Sfx._on) Sfx._on(v); syncAmb(); } catch (e) { /* idem */ } } });
  try {
    document.addEventListener('visibilitychange', function () { Sfx.pausa(document.hidden); });
    root.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus()) Sfx.pausa(true); }, 0); }); root.addEventListener('focus', function () { Sfx.pausa(document.hidden); });
    // navegadores só soltam o som depois de um toque: o primeiro gesto (e qualquer um depois de o sistema calar o jogo) acorda tudo
    ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { root.addEventListener(n, function (e) { try { if (away && !document.hidden) Sfx.pausa(false); if (!on || ac && ac.state === 'running' || e.key === 'Escape' && !ac) return; if (!ac && !init()) return; wake(); } catch (x) { /* som é opcional */ } }, { capture: true, passive: true }); });
  } catch (e) { /* sem document */ }
  root.Sfx = Sfx;
})(typeof window !== 'undefined' ? window : this);
