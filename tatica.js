// Regras de plano e tática, sem tela. Coordenadas do plano: 0..1; x 0 = borda do jogador, 1 = borda inimiga; y 0 = topo.
// plano = {form, tac, g:{[gid]:{x,y,path:[[x,y],...],ord}}}; o último ponto de path é o ponto de ataque.
(function (root) {
  const S = () => root.Sim || require('./sim.js').Sim, LG = root.Lang, tt = LG ? LG.t : (s, ...a) => s.split('|')[0].replace(/\{(\d)\}/g, (_, i) => a[i]);
  const FO = ['linha', 'cunha', 'muralha', 'cerco', 'dispersa', 'quadrado'], TA = ['bigorna', 'defesa', 'obliqua', 'pinca', 'ruptura', 'emboscada'];
  const ORDS = {
    ataque:  { n: 'Atacar', d: 'Segue a seta e ataca o inimigo mais próximo ao chegar' },
    atira:   { n: 'Atirar', d: 'Arqueiros: avança só até o alvo entrar no alcance e atira de lá' },
    segura:  { n: 'Segurar', d: 'Para no fim da seta e espera o inimigo chegar. Depois de um tempo, avança' },
    carga:   { n: 'Carregar', d: 'Corre no último trecho: o primeiro choque é mais forte, mas cansa. Lanças, quadrados e linhas paradas em ordem seguram a carga' },
    embosca: { n: 'Emboscar', d: 'Espera parada até outra tropa sua entrar em luta e então carrega' }
  };
  // min: tropas necessárias; pts: pontos no trajeto que a tática ensina junto
  const TACS = {
    defesa:    { n: 'Parede e flechas', d: 'A linha segura o inimigo no lugar enquanto os arqueiros atiram por trás', min: 2, pts: 0, zones: [] },
    obliqua:   { n: 'Ordem oblíqua', d: 'Quase tudo ataca um lado só. Uma tropa recua e segura o outro', min: 2, pts: 1, zones: [] },
    bigorna:   { n: 'Martelo e bigorna', d: 'A linha prende o inimigo de frente e a tropa mais rápida dá a volta para bater nas costas', min: 2, pts: 2, zones: [] },
    pinca:     { n: 'Pinça', d: 'O centro prende o inimigo e duas alas fecham pelos dois flancos ao mesmo tempo', min: 3, pts: 2, zones: ['flancoN', 'flancoS'] },
    ruptura:   { n: 'Ruptura central', d: 'As tropas pesadas carregam juntas contra o centro e abrem a linha inimiga ao meio', min: 2, pts: 1, zones: [] },
    emboscada: { n: 'Recuo fingido', d: 'O centro fica atrás como isca. As alas esperam nos lados e carregam quando o inimigo entra no meio', min: 3, pts: 1, zones: ['flancoN', 'flancoS'] }
  };
  const ZN = { frente: { n: 'Frente', r: [.04, .14, .4, .86] }, flancoN: { n: 'Flanco norte', r: [.04, 0, .52, .14] }, flancoS: { n: 'Flanco sul', r: [.04, .86, .52, 1] }, retaguarda: { n: 'Retaguarda inimiga', r: [.9, .1, .99, .9] } };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), CAV = t => t == 4 || t == 12, ARC = t => !!S().T[t].arc, RKF = { 6: 0, 22: .5, 10: 1, 20: 2, 21: 2.5, 24: 9 };
  function unlocked(up) {
    up = up || {}; const m = up.mapas | 0, z = up.flanco | 0;
    return { forms: FO.slice(0, 3 + (up.forma | 0)), tacs: TA.slice(0, 1 + (up.tatica | 0)), pts: [0, 1, 2, 4][Math.min(3, m)], zones: ['frente', ...(z > 0 ? ['flancoN'] : []), ...(z > 1 ? ['flancoS'] : []), ...(z > 3 ? ['retaguarda'] : [])],
      ords: ['ataque', 'atira', ...(m > 0 ? ['segura'] : []), ...(m > 1 ? ['carga'] : []), ...(z > 1 ? ['embosca'] : [])], arrows: z > 2 };
  }
  const all = { mapas: 3, forma: 3, flanco: 4, tatica: 5 };
  function zone(form, up, tac) { const u = unlocked(up || all), x = tac && TACS[tac] ? TACS[tac].zones : []; return Object.entries(ZN).map(([id, z]) => ({ id, n: z.n, x0: z.r[0], y0: z.r[1], x1: z.r[2], y1: z.r[3], on: u.zones.includes(id) || x.includes(id) })); }
  // Aceita a campanha (com dados e faces) ou a lista de tropas
  function troops(r, up) { const s = S(); if (Array.isArray(r)) return r.map((t, i) => t.gid === undefined ? { ...t, gid: i } : t); if (!r || !r.dice || !r.faces) return []; const c = r.map && r.pos && r.map[r.pos[0]], n = c && c[r.pos[1]]; return s.resolve(r.dice, r.faces, s.ctx(r, n && n.hz)); }
  const cnt = t => (t.boss ? 8 : t.hero ? 3 : t.n) + (t.esc || 0), pw = t => S().power([{ ...t, hero: false, n: cnt(t) }]);
  /* ---------- disposição ---------- */
  // Tamanho do bloco em fração do campo
  function box(t, form, N) { const s = S(), n = Math.max(1, cnt(t) * 5), F = s.field(N, N), f = s.FX[form] || {}, [g, d] = s.gaps(form, t.t), row = Math.max(1, Math.round(Math.sqrt(n * (f.asp || 1.5)))); return { h: row * g / F.h + .03, w: Math.ceil(n / row) * d / F.w + .025 }; }
  // Fileiras de tropas: x da frente, faixa vertical [a, b]; devolve a profundidade usada
  function rows(L, form, N, P, x, a = .2, b = .8, bow = 0) {
    while (L.length) { const r = []; let h = 0; while (L.length && (h + L[0].b.h <= b - a || !r.length)) { h += L[0].b.h; r.push(L.shift()); }
      // a mais forte no meio
      const o = []; r.sort((p, q) => pw(q.t) - pw(p.t)).forEach((e, i) => i % 2 ? o.push(e) : o.unshift(e));
      let y = (a + b) / 2 - h / 2, dp = 0; o.forEach(e => { const cy = cl(y + e.b.h / 2, .03, .97); P[e.t.gid] = [cl(x - e.b.w / 2 + bow * Math.abs(cy - .5) * 2, .05, .5), cy]; y += e.b.h; dp = Math.max(dp, e.b.w); }); x -= dp; }
    return x;
  }
  // Plano pronto para formação e tática, no referencial de quem ataca da esquerda. side 1 devolve espelhado
  function auto(src, form, tac, up, side) {
    const s = S(), trs = troops(src); form = s.FORMS[form] ? form : 'linha'; const T = trs.map(t => ({ t, b: null })), N = trs.reduce((a, t) => a + cnt(t), 0) * 5; T.forEach(e => e.b = box(e.t, form, N));
    if (tac && (!TACS[tac] || T.length < TACS[tac].min || trs.every(t => ARC(t.t)))) tac = null;
    const P = {}, g = {}, arc = T.filter(e => ARC(e.t.t)), mel = T.filter(e => !ARC(e.t.t)), fr = mel.filter(e => !CAV(e.t.t)).sort((a, b) => RKF[a.t.t] - RKF[b.t.t]), cv = mel.filter(e => CAV(e.t.t));
    const put = (e, path, ord) => { const p = P[e.t.gid]; g[e.t.gid] = { x: p[0], y: p[1], path, ord }; }, ahead = (e, x = .84) => [[x, P[e.t.gid][1]]];
    const base = (L, x = .36, a, b) => rows(L.slice(), form, N, P, x, a, b, form == 'cerco' ? .06 : form == 'cunha' ? -.05 : 0);
    const shoot = x => { base(arc, Math.max(.12, x)); arc.forEach(e => put(e, ahead(e, .5), 'atira')); };
    // as mais rápidas primeiro, para as alas; os arqueiros ficam no centro
    const fast = mel.slice().sort((a, b) => s.T[b.t.t].sp * (b.t.boss ? .3 : 1) - s.T[a.t.t].sp * (a.t.boss ? .3 : 1));
    if (tac == 'defesa') { const x = base([...fr, ...cv], .34); mel.forEach(e => put(e, ahead(e, P[e.t.gid][0] + .02), 'segura')); shoot(x); }
    else if (tac == 'obliqua') { const L = [...cv, ...fr].sort((a, b) => pw(b.t) - pw(a.t)), w = L.length > 2 ? L.splice(L.length - 1, 1) : []; const x = base(L, .38, .1, .6); L.forEach(e => put(e, [[.6, P[e.t.gid][1] * .8], [.82, cl(P[e.t.gid][1], .2, .5)]], CAV(e.t.t) ? 'carga' : 'ataque')); w.forEach(e => { P[e.t.gid] = [.18, .74]; put(e, [[.24, .7]], 'segura'); }); shoot(x); }
    else if (tac == 'bigorna') { const h = fast[0], L = mel.filter(e => e != h); if (!L.length && arc.length) L.push(arc.shift()); const x = base(L, .4); L.forEach(e => put(e, ahead(e, ARC(e.t.t) ? .5 : .46), ARC(e.t.t) ? 'atira' : 'segura')); P[h.t.gid] = [.34, .08]; put(h, [[.6, .06], [.82, .22], [.74, .46]], 'carga'); shoot(x); }
    else if (tac == 'pinca') { const W = fast.slice(0, 2), L = mel.filter(e => !W.includes(e)); if (W.length < 2) return auto(src, form, null, up, side); const x = base(L.length ? L : [], .38); L.forEach(e => put(e, ahead(e, .55), 'ataque')); W.forEach((e, i) => { const y = i ? .92 : .08, m = v => i ? 1 - v : v; P[e.t.gid] = [.42, y]; put(e, [[.62, m(.07)], [.84, m(.2)], [.76, m(.42)]], 'carga'); }); shoot(x); }
    else if (tac == 'ruptura') { const L = [...cv, ...fr].sort((a, b) => pw(b.t) - pw(a.t)); let x = .4; L.forEach((e, i) => { const y = L.length > 1 ? .5 + (i % 2 ? .5 : -.5) * e.b.h : .5; P[e.t.gid] = [cl(x - e.b.w / 2, .06, .4), y]; if (i % 2) x -= e.b.w; put(e, [[.62, .5 + (y - .5) * .7], [.9, .5 + (y - .5) * .6]], 'carga'); }); shoot(.2); }
    else if (tac == 'emboscada') { const W = fast.slice(0, 2), L = mel.filter(e => !W.includes(e)); if (W.length < 2) return auto(src, form, null, up, side); const x = base(L, .2, .22, .78); L.forEach(e => put(e, ahead(e, P[e.t.gid][0] + .01), 'segura')); W.forEach((e, i) => { const y = i ? .91 : .09; P[e.t.gid] = [.34, y]; put(e, [[.4, i ? .74 : .26], [.27, .5]], 'embosca'); }); shoot(x); }
    else { // sem tática: frente com lanças e espadas, montaria nas pontas de trás, arqueiros atrás
      const x = base([...fr, ...cv], .38); mel.forEach(e => put(e, ahead(e), 'ataque')); shoot(x); }
    spread(T, g);
    if (up) { const u = unlocked(up), z = TACS[tac], n = Math.max(u.pts, z ? z.pts : 0); for (const k in g) if (g[k].path.length > n + 1) g[k].path = [...g[k].path.slice(0, n), g[k].path.pop()]; }
    const p = { form, tac: tac || null, g }; return side ? flip(p) : p;
  }
  // Afasta blocos que ficaram uns sobre os outros; o trajeto acompanha só no primeiro trecho reto
  function spread(T, g) {
    const hit = (a, b) => [(a.b.w + b.b.w) / 2 - .02 - Math.abs(g[a.t.gid].x - g[b.t.gid].x), (a.b.h + b.b.h) / 2 - .025 - Math.abs(g[a.t.gid].y - g[b.t.gid].y)];
    const y0 = {}; T.forEach(e => y0[e.t.gid] = g[e.t.gid].y);
    for (let k = 0; k < 80; k++) { let any = false; for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) { const a = g[T[i].t.gid], b = g[T[j].t.gid], [ox, oy] = hit(T[i], T[j]); if (ox <= .002 || oy <= .002) continue; any = true;
      const wing = q => q.y < .14 || q.y > .86;
      if (ox < oy * (k > 40 ? 3 : 1) && k < 60) { const s = a.x > b.x || a.x == b.x && i < j ? 1 : -1, f = Math.min(a.x, b.x) < .07 || Math.max(a.x, b.x) > .39 ? 1 : .5; const m = ox * .5 + .001; a.x = cl(a.x + s * m, .05, .4); b.x = cl(b.x - s * m, .05, .4); }
      else { const s = a.y > b.y || a.y == b.y && i > j ? 1 : -1, m = oy * .5 + .001, wa = wing(a), wb = wing(b); if (!wa) a.y = cl(a.y + s * m * (wb ? 2 : 1), .15, .85); if (!wb) b.y = cl(b.y - s * m * (wa ? 2 : 1), .15, .85); } } if (!any) break; }
    for (const e of T) { const q = g[e.t.gid], d = q.y - y0[e.t.gid]; if (d && q.path.length == 1 && q.path[0][1] == y0[e.t.gid]) q.path[0][1] = q.y; }
  }
  const flip = p => ({ ...p, g: Object.fromEntries(Object.entries(p.g).map(([k, v]) => [k, { ...v, x: 1 - v.x, y: v.y, path: v.path.map(q => [1 - q[0], q[1]]) }])) });
  /* ---------- validação ---------- */
  function valid(plan, trs, up) {
    trs = troops(trs); const s = S(), u = unlocked(up), why = [], w = t => { if (!why.includes(t)) why.push(t); }; let p = plan && plan.g ? JSON.parse(JSON.stringify(plan)) : auto(trs, 'linha', null, up);
    if (!u.forms.includes(p.form)) { w(tt('Formação ainda não liberada na Fortaleza')); p.form = 'linha'; }
    if (p.tac && !u.tacs.includes(p.tac)) { w(tt('Tática ainda não liberada na Fortaleza')); p.tac = null; }
    const z = zone(p.form, up, p.tac).filter(q => q.on), tc = TACS[p.tac], n = Math.max(u.pts, tc ? tc.pts : 0), base = auto(trs, p.form, null, up), num = x => typeof x == 'number' && isFinite(x), tot = trs.reduce((a, t) => a + cnt(t), 0); let rear = 0; const g = {};
    for (const t of trs) {
      let q = p.g[t.gid]; if (!q || !num(q.x) || !num(q.y)) q = base.g[t.gid]; q = { x: cl(q.x, .02, .99), y: cl(q.y, .02, .98), path: (Array.isArray(q.path) ? q.path : []).filter(a => a && num(a[0]) && num(a[1])).map(a => [cl(a[0], .01, .99), cl(a[1], .02, .98)]), ord: q.ord || 'ataque' };
      const inz = r => q.x >= r.x0 - 1e-6 && q.x <= r.x1 + 1e-6 && q.y >= r.y0 - 1e-6 && q.y <= r.y1 + 1e-6; let c = z.find(inz);
      if (c && c.id == 'retaguarda' && (rear || cnt(t) > tot * .4 && trs.length > 1 || trs.length < 2)) { w(tt('Só uma tropa pequena pode entrar pela retaguarda')); c = null; q.x = .3; }
      if (c && c.id == 'retaguarda') rear++;
      if (!c) { let b = null, bd = 9; for (const r of z) if (r.id != 'retaguarda') { const x = cl(q.x, r.x0, r.x1), y = cl(q.y, r.y0, r.y1), d = Math.hypot(x - q.x, y - q.y); if (d < bd) bd = d, b = [x, y]; } if (bd > .001) w(tt('Essa entrada ainda não está liberada')); [q.x, q.y] = b; }
      if (!q.path.length) q.path = [[.84, q.y]];
      if (q.path.length > n + 1) { w(tt('Trajeto com pontos demais: o máximo é {0}', n)); q.path = [...q.path.slice(0, n), q.path[q.path.length - 1]]; }
      // sem mapas a seta não faz curva (n = 0), mas a ponta é livre desde a primeira batalha
      const ok = u.ords.concat(tc ? ['segura', 'carga', 'embosca'] : []); if (!ORDS[q.ord] || !ok.includes(q.ord)) { w(tt('Ordem ainda não liberada na Fortaleza')); q.ord = t.t == 8 ? 'atira' : 'ataque'; } if (q.ord == 'atira' && t.t != 8) q.ord = 'ataque';
      g[t.gid] = q;
    }
    return { ok: !why.length, plan: { form: p.form, tac: p.tac || null, g }, why };
  }
  /* ---------- inimigo ---------- */
  const gen = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  // Quanto mais longe na campanha e maior a dificuldade, mais o inimigo manobra. Sempre o mesmo plano para o mesmo inimigo
  // plano (só no modo Simples): todo mundo em linha, frente a frente; só os chefes guardam o lugar próprio
  function enemy(en, seed, plano) {
    const r = gen(seed === undefined ? en.sd || hash(JSON.stringify(en.tr)) : seed | 0), lv = (en.w || 1) + 2 * (en.tier | 0), n = en.tr.length, x = r(), y = r(); let form = !plano && S().FORMS[en.form] ? en.form : 'linha', tac = null;
    if (!plano && lv > 5 && n > 1 && x < Math.min(.8, (lv - 4) * .1)) { const L = ['defesa', 'obliqua', ...(lv > 7 ? ['bigorna', 'ruptura'] : []), ...(lv > 9 ? ['pinca', 'emboscada'] : [])].filter(k => TACS[k].min <= n); tac = L[Math.floor(y * L.length)] || null; }
    const p = auto(en.tr, form, tac, null, 1); if (!plano && r() < .5) for (const k in p.g) { const q = p.g[k]; q.y = 1 - q.y; q.path = q.path.map(a => [a[0], 1 - a[1]]); }
    // chefes com lugar próprio no campo
    let k = 0; en.tr.forEach((t, i) => { const q = t.bo && p.g[t.gid === undefined ? i : t.gid]; if (!q) return; if (t.bo == 'mae') Object.assign(q, { x: .92, y: .5, path: [[.9, .5]], ord: 'segura' }); if (t.bo == 'touro') Object.assign(q, { x: .8, y: .5, path: [[.6, .5]], ord: 'ataque' }); if (t.bo == 'portao') Object.assign(q, { x: .62, y: .5, path: [[.4, .5]], ord: 'ataque' }); if (t.bo == 'irmaos') { const y = k++ ? .9 : .1; Object.assign(q, { x: .66, y, path: [[.42, y], [.26, .5]], ord: 'ataque' }); } });
    return p;
  }
  /* ---------- estimativa ---------- */
  // Poucas lutas rápidas com sorteio próprio: não mexe no sorteio da campanha. o: {up, n: lutas, en, hz}
  function preview(run, plan, o = {}) {
    const s = S(), c = run.map && run.map[run.pos[0]], nd = c && c[run.pos[1]] || {}, en = o.en || nd.en, hz = o.en ? o.hz : nd.hz, up = o.up || {}; if (!en) return { pct: 50, why: [] };
    const trs = troops(run), m = s.mods(up, s.ctx(run, hz)), em = s.foe(en, hz), ep = enemy(o.cego ? { ...en, w: 1, tier: 0 } : en), n = o.n || 6, old = Math.random; let w = 0; const fk = [0, 0, 0, 0], lg = {};
    try { Math.random = gen(hash(JSON.stringify([plan, run.faces, en.tr]))); for (let i = 0; i < n; i++) { const B = s.battle(s.units(trs, m, 0, { mul: 1, plan }), s.units(en.tr, em, 1, { mul: 1, plan: ep })); while (B.win === null && B.t < 150) s.step(B, .08); const h = [0, 0], q = [1e-9, 1e-9]; for (const u of B.u) { q[u.side] += u.max; if (u.hp > 0) h[u.side] += u.hp; } const k = h[0] / q[0], e = h[1] / q[1]; w += B.win ? .5 + Math.min(.5, .15 + k * .8) : .5 - Math.min(.5, .15 + e * .8); B.fk.forEach((v, j) => fk[j] += v); for (const l of B.log) lg[l.k + l.side] = (lg[l.k + l.side] || 0) + 1; } } finally { Math.random = old; }
    const why = [], hit = (a, t) => { if (a >= n * .5) why.push(t); };
    hit(lg.retaguarda0, tt('Você ataca pela retaguarda')); hit(lg.flanco0, tt('Você ataca pelo flanco')); hit(lg.retaguarda1, tt('O inimigo chega às suas costas')); hit(lg.flanco1, tt('O inimigo pega o seu flanco')); hit(lg.parada1, tt('As lanças inimigas param a sua carga')); hit(lg.parada0, tt('Suas lanças param a carga inimiga')); hit(lg.cmd0, tt('Seu comandante costuma cair'));
    return { pct: Math.round(cl(w / n, .02, .98) * 100), why: why.slice(0, 3) };
  }
  // Chance de vencer, luta a luta, para não travar a tela: e = chance(run, node, o); e.next() faz uma luta; e.w / e.n
  // o: {up, mul, simples, rola: true para sortear os dados (no mapa), plan}. Sorteio próprio: não mexe no da campanha
  function chance(run, node, o = {}) {
    const s = S(), up = o.up || {}, en = o.en || node.en, hz = node.hz, em = s.foe(en, hz), g = gen(hash(JSON.stringify([run.dice, o.rola ? 0 : run.faces, en.tr, en.m.hp]))), mul = o.mul || 1, ep = enemy(en, undefined, o.simples);
    const base = o.rola ? { ...run, phase: 'x' } : run, c = s.ctx(base, hz), m0 = s.mods(up, c), rr = s.rerolls(up, c), t0 = o.rola ? null : s.resolve(run.dice, run.faces, c);
    const rolls = () => { let F = run.dice.map(s.roll), k = rr; for (; k > 0; k--) { const H = F.map((f, i) => f > run.dice[i].t * .5 || run.dice[i].t < 13 && s.resolve([run.dice[i]], [f], c)[0].hero); if (H.every(Boolean)) break; F = F.map((f, i) => H[i] ? f : s.roll(run.dice[i])); } const c2 = s.ctx({ ...run, phase: 'roll', faces: F, rr: k }, hz); return [s.resolve(run.dice, F, c2), s.mods(up, c2)]; };
    // passo(ms): avança até acabar o tempo dado; next(): uma luta inteira
    const abre = () => { const [tr, m] = t0 ? [t0, m0] : rolls(), pl = o.simples ? auto(tr, 'linha', null, {}) : o.plan || auto(tr, run.form || 'linha', null, up); return s.battle(s.units(tr, m, 0, { mul, plan: pl }), s.units(en.tr, em, 1, { mul, plan: ep })); };
    return { n: 0, w: 0, B: null, passo(ms) { const old = Math.random, T = Date.now(); try { Math.random = g; const B = this.B = this.B || abre(); let k = 0; while (B.win === null && B.t < 150) { s.step(B, .05); if (++k % 6 == 0 && Date.now() - T >= ms) return this; }
      if (B.win === null) { const h = q => B.u.reduce((a, u) => a + (u.side == q && u.hp > 0 ? u.hp : 0), 0) / (B.u.reduce((a, u) => a + (u.side == q ? u.max : 0), 0) || 1); B.win = h(0) > h(1); } this.n++; if (B.win) this.w++; this.B = null; } finally { Math.random = old; } return this; }, next() { const n = this.n; while (this.n == n) this.passo(1e9); return this; } };
  }
  // Saves da rodada 1: quem já jogava mantém as quatro formações que tinha de graça
  function migrate(G) { G.up = G.up || {}; if (G.tv > 1) return G; if (!G.tv) { G.tv = 1; if (S().UP.forma && (G.best > 0 || G.st && G.st.win > 0)) { G.up.forma = Math.max(G.up.forma | 0, 3); G.up.mapas = Math.max(G.up.mapas | 0, 1); } }
    // Rodada 3: duas formações e uma tática viraram livres, e Quartel e Forja ganharam teto. O que foi pago a mais volta em glória
    G.tv = 2; const U = S().UP, pay = (c, k, a, b) => { let s = 0; for (let l = a; l < b; l++) s += Math.round(c * k ** l); return s; }; let v = 0; const u = G.up;
    const f = U.forma ? u.forma | 0 : 0, t = U.tatica ? u.tatica | 0 : 0; if (f) { u.forma = Math.max(0, f - 2); v += Math.max(0, pay(20, 1.6, 0, f) - pay(U.forma.c, U.forma.k, 0, u.forma)); } if (t) { u.tatica = Math.max(0, t - 1); v += Math.max(0, pay(30, 1.55, 0, t) - pay(U.tatica.c, U.tatica.k, 0, u.tatica)); }
    for (const k of ['vida', 'dano']) if ((u[k] | 0) > 8) { v += pay(20, 1.55, 8, u[k]); u[k] = 8; } // agora vai a 30, com preço e ganho menores depois do 8
    if (v) { G.g = (G.g || 0) + v; G.dev = v; } return G; }
  if (LG) LG.bind(TACS, ORDS, ZN);
  root.Tatica = { FORMS: FO, TACS, TAC: TA, ORDS, ZN, ALL: all, unlocked, auto, valid, zone, enemy, preview, chance, troops, flip, migrate };
})(typeof module == 'object' ? module.exports : window);
