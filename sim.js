// Regras do jogo, sem nenhuma dependência de tela. Fácil de portar para GDScript.
(function (root) {
  // Textos: tt traduz um modelo com {0}, {1}...; sem lang.js, fica o português original
  const LG = root.Lang, tt = LG ? LG.t : (s, ...a) => s.split('|')[0].replace(/\{(\d)\}/g, (_, i) => a[i]), lc = LG ? LG.lc : s => s[0].toLowerCase() + s.slice(1);
  // Tipo do dado = tipo da tropa. Face = quantidade. g = multiplicador de dano contra os tipos em good.
  const T = {
    4:  { n: 'Cavaleiro',  p: 'Cavaleiros',  hp: 77, dmg: 10, cd: 1.1, r: 13, sp: 34, sweep: 2, good: [8, 20], g: 1.35, tip: 'Golpeia 2 alvos' },
    6:  { n: 'Espadachim', p: 'Espadachins', hp: 57, dmg: 9.2, cd: .9,  r: 10, sp: 22, good: [10, 12], g: 2.1, tip: 'Linha de frente resistente' },
    8:  { n: 'Arqueiro',   p: 'Arqueiros',   hp: 26, dmg: 8.1,  cd: 1.3, r: 105, sp: 16, good: [6], g: 1.5, tip: 'Ataca de longe' },
    10: { n: 'Lanceiro',   p: 'Lanceiros',   hp: 34, dmg: 7.7,  cd: 1,   r: 17, sp: 21, good: [4], g: 2.3, tip: 'Alcance de lança' },
    12: { n: 'Lobo',       p: 'Lobos',       hp: 28, dmg: 5.3,  cd: .6,  r: 9,  sp: 46, good: [8, 20], g: 1.45, tip: 'Dá a volta e caça arqueiros' },
    20: { n: 'Camponês',   p: 'Camponeses',  hp: 24, dmg: 5.4,  cd: .9,  r: 9,  sp: 23, good: [10], g: 1.65, tip: 'Vence pelo número' },
    // Só do inimigo (foe). bad: quem tem vantagem contra ele; sz: soldados que valem um dado; arc: ataca de longe; spr: linha em img/inimigos.webp
    21: { n: 'Carniçal', p: 'Carniçais', hp: 38, dmg: 7, cd: .8, r: 9, sp: 32, good: [20], g: 1.4, bad: [4, 8], sz: 11, foe: 1, spr: 0, tip: 'Cada soldado que ele mata cura metade da vida dele. Derrube de longe ou com um choque só' },
    22: { n: 'Paveseiro', p: 'Paveseiros', hp: 60, dmg: 8, cd: 1.1, r: 11, sp: 15, good: [8], g: 1.3, bad: [20], sz: 7, foe: 1, spr: 1, tip: 'Sofre 40% menos dano, e 70% menos de flechas. Fraco contra camponeses' },
    23: { n: 'Incendiário', p: 'Incendiários', hp: 25, dmg: 4.2, cd: 2, r: 75, sp: 15, good: [6], g: 1.3, bad: [4, 12], sz: 6, foe: 1, spr: 2, arc: 1, sw: 4, tip: 'O pote de fogo acerta até 5 soldados juntos. Fraco contra cavaleiros e lobos' },
    24: { n: 'Tamborileiro', p: 'Tamborileiros', hp: 74, dmg: 9, cd: 1, r: 9, sp: 20, good: [], g: 1, bad: [8, 12], sz: 5, foe: 1, spr: 3, tip: 'Tropas inimigas perto dele atacam 35% mais rápido. Derrube primeiro' }
  };
  T[8].arc = 1;
  // Chefes: cada um com UMA regra. t: tropa de base (alcance e vantagem de tipo); k: peso da vida e do dano; dois: vêm em dupla
  const BOSS = {
    mae:      { n: 'Mãe das Covas', d: 'Fica atrás e a cada 5 segundos levanta soldados caídos dela. Só para quando ela morrer', t: 20, k: 1.25 },
    cobrador: { n: 'O Cobrador', d: 'Cada nova rolagem que você usar tira 8% da vida e do dano das suas tropas nesta batalha', t: 10, k: 1.1 },
    touro:    { n: 'Touro de Ferro', d: 'Atravessa a sua linha em investidas. Lanceiros de frente param a investida e deixam ele tonto', t: 4, k: 1 },
  };
  const FOES = [21, 22, 23, 24], bossOf = hz => hz ? hz.split('+').find(k => BOSS[k]) || null : null;
  const beats = (a, b) => T[a].good.includes(b) || !!T[b].bad && T[b].bad.includes(a); // a tem vantagem de tipo contra b
  const TYPES = [4, 6, 8, 10, 12, 20], QN = ['Recruta', 'Veterano', 'Elite', 'Lendário', 'Mítico', 'Divino'];
  // r: raridade (0 comum, 1 rara, 2 lendária)
  // Motores: conjuntos, heróis, multidão, tropa de elite e ouro. Cada um tem peças que habilitam e peças que pagam.
  const RELICS = {
    // Gerais
    chumbo:  { r: 1, n: 'Dado de chumbo', d: '+1 nova rolagem por batalha' },
    couraca: { r: 0, n: 'Couraça gasta', d: 'Todos com +20% de vida' },
    tambor:  { r: 0, n: 'Tambor de guerra', d: 'Todos atacam 15% mais rápido' },
    fogo:    { r: 0, n: 'Pontas em brasa', d: 'Arqueiros com +40% de dano' },
    fenix:   { r: 1, n: 'Pena de fênix', d: 'A próxima derrota não custa estandarte' },
    // Conjuntos
    amarra:  { r: 1, n: 'Corda de tendão', d: 'Seu segundo dado sempre conta como igual ao primeiro' },
    gemeos:  { r: 1, n: 'Ossos gêmeos', d: 'Pares e trincas dão +1 qualidade extra' },
    escada:  { r: 1, n: 'Escada de ossos', d: '3 números em sequência: +2 qualidade nesses dados' },
    bolsao:  { r: 0, n: 'Bolsa de ossos', d: 'Cada par ou trinca dá +3 de ouro na vitória' },
    // Comandantes
    coroa:   { r: 2, n: 'Coroa partida', d: 'Os números 2 e 3 também trazem um comandante. Comandantes têm +1 qualidade e o dobro da guarda' },
    heroi:   { r: 1, n: 'Sangue antigo', d: 'Comandantes com +60% de vida e dano, e raio de comando 40% maior' },
    juramento:{ r: 0, n: 'Último juramento', d: 'Comandantes se levantam uma vez com metade da vida' },
    presas:  { r: 0, n: 'Coleira de presas', d: 'Lobos com +40% de vida e dano' },
    foice:   { r: 0, n: 'Foice da revolta', d: 'Camponeses com +50% de dano' },
    cupom:   { r: 0, n: 'Selo do mercador', d: 'Lojas 25% mais baratas' },
    sobra:   { r: 0, n: 'Mão contida', d: 'Ao vencer, +3 de ouro por nova rolagem que sobrou' },
    soldo:   { r: 1, n: 'Soldo em dia', d: '+2% de vida e dano a cada 5 de ouro guardados (até 20%)' },
    // Mudam qual rolagem vale a pena
    balanca: { r: 1, n: 'Balança dos mortos', d: 'Com 3 dados ou mais, se todos os números forem pares ou todos forem ímpares: +1 qualidade em tudo' },
    estacas: { r: 0, n: 'Estacas', d: 'Cavaleiros e lobos inimigos causam 35% menos dano' },
    paves:   { r: 0, n: 'Couro molhado', d: 'Suas tropas sofrem 25% menos dano de flechas e de fogo' },
    // Arqueiros
    rosario: { r: 0, n: 'Contas de rezar', d: 'Números primos (2, 3, 5, 7, 11, 13, 17 e 19) trazem 30% mais soldados' },
    ampulheta:{ r: 1, n: 'Ampulheta quebrada', d: 'Enquanto você não rolar de novo na batalha: +25% de vida e dano' },
    ferradura:{ r: 0, n: 'Ferradura benta', d: 'Cavaleiros com +40% de vida' },
    hasta:   { r: 0, n: 'Hasta longa', d: 'Lanceiros com +40% de dano' },
    amolar:  { r: 0, n: 'Pedra de amolar', d: 'Espadachins com +35% de dano' },
    pao:     { r: 0, n: 'Pão de guerra', d: 'Camponeses com +40% de vida' },
    primeiro:{ r: 1, n: 'Primeiro golpe', d: 'O primeiro golpe de cada soldado seu causa o dobro do dano' },
  };
  // Generais: um por campanha, cada um com uma regra. ok(G): feito que libera
  const GENS = {
    ilda:  { n: 'Ilda, a Paciente', d: '+1 nova rolagem por batalha. Ao vencer, cada nova rolagem que sobrou vira 1 de ouro', u: '', ok: () => true },
  };
  // Runas: gravadas num dado. A posição importa, e repetir a mesma runa sobe o nível.
  const RUNES = {
    comando: { n: 'Comando', d: l => tt('Dados vizinhos com +{0} qualidade', l) },
    gemea:   { n: 'Gêmea', d: l => tt('Conta como igual a um vizinho se a diferença for até {0}', l) },
    fartura: { n: 'Fartura', d: l => tt('+{0}% de soldados neste dado', 25 * l) },
    sangue:  { n: 'Sangue', d: l => tt('Esta tropa se cura em {0}% do dano que causa', 25 * l) },
    lamina:  { n: 'Lâmina', d: l => tt(l > 1 ? 'Golpes desta tropa acertam {0} alvos a mais' : 'Golpes desta tropa acertam {0} alvo a mais', l) },
    fortuna: { n: 'Fortuna', d: l => tt('Vencer com número acima da metade: +{0} de ouro', 2 * l) },
    brasao:  { n: 'Brasão', d: l => tt('Neste dado, números até {0} trazem um comandante', 1 + l) },
    ego:     { n: 'Orgulho', d: l => tt('Esta tropa tem +{0}% de vida e dano; as vizinhas têm -20%', 35 * l) },
    eco:     { n: 'Eco', d: l => tt('Traz também soldados iguais a {0}% do maior número vizinho', 25 * l) },
    martir:  { n: 'Mártir', d: l => tt('Todos os outros dados com +{0} qualidade; esta tropa tem -50% de vida e dano', l) }
  };
  // Fortaleza: até o joelho cada nível vale cheio e o preço sobe rápido; depois cada nível vale pouco e o preço sobe devagar. É ali que mora o jogo longo
  const PASSO = .05, JOELHO = 8, PASSO2 = .01, LONGO = 1.13;
  const bonus = l => PASSO * Math.min(l | 0, JOELHO) + PASSO2 * Math.max(0, (l | 0) - JOELHO); // vida e dano de Quartel e Forja
  const cofre = l => 6 * Math.min(l | 0, 5) + 2 * Math.max(0, (l | 0) - 5); // ouro inicial do Tesouro
  const sina = l => Math.min(l | 0, 5) + .25 * Math.max(0, (l | 0) - 5); // Amuleto
  const raio = l => .1 * Math.min(l | 0, 4) + .03 * Math.max(0, (l | 0) - 4); // Casa dos capitães
  const UP = {
    vida:  { n: 'Quartel', d: '+5% de vida até o nível 8; depois, +1%', c: 20, k: 1.55, max: 3, j: 8 },
    dano:  { n: 'Forja', d: '+5% de dano até o nível 8; depois, +1%', c: 20, k: 1.55, max: 3, j: 8 },
    mao:   { n: 'Mão firme', d: '+1 nova rolagem', c: 60, k: 3.2, max: 1 },
    recruta: { n: 'Recrutador', d: 'Dados custam 2 de ouro a menos na loja', c: 45, k: 2, max: 1 },
    bolsa: { n: 'Tesouro', d: '+6 de ouro ao iniciar campanha até o nível 5; depois, +2', c: 30, k: 1.8, max: 2, j: 5 },
    band:  { n: 'Estandarte', d: '+1 vida por campanha', c: 90, k: 3.5, max: 1 },
    ouro:  { n: 'Cronista', d: '+20% de glória', c: 35, k: 1.7, max: 2 },
    sorte: { n: 'Amuleto', d: 'Mais relíquias raras e lendárias', c: 40, k: 1.9, max: 1, j: 5 },
    // Arte da guerra: cada construção abre comandos novos no plano de batalha. lv: o que cada nível libera
    mapas: { n: 'Sala de mapas', d: 'Mais controle sobre as setas de movimento', c: 15, k: 2.2, max: 1, lv: ['1 ponto por seta e a ordem Segurar', '2 pontos por seta e a ordem Carregar', '4 pontos por seta'] },
    forma: { n: 'Campo de treino', d: 'Libera uma formação nova por nível', c: 50, k: 1.6, max: 1, lv: ['Crescente', 'Dispersa', 'Quadrado'] },
    flanco: { n: 'Torre dos batedores', d: 'Abre novas entradas no campo e revela os planos do inimigo', c: 25, k: 1.8, max: 1, lv: ['Entrada pelo flanco norte', 'Entrada pelo flanco sul e a ordem Emboscar', 'Mostra as setas do inimigo', 'Uma tropa pequena entra pela retaguarda inimiga'] },
    tatica: { n: 'Estado-maior', d: 'Libera uma tática pronta por nível', c: 45, k: 1.55, max: 1, lv: ['Parede e flechas', 'Ordem oblíqua', 'Pinça', 'Ruptura central', 'Recuo fingido'] },
    capitao: { n: 'Casa dos capitães', d: '+10% no raio de comando até o nível 4; depois, +3%', c: 25, k: 1.7, max: 1, j: 4 },
    selo: { n: 'Selo do intendente', d: '+1 item que pode ser banido por campanha e +1 item travado na loja', c: 25, k: 2, max: 1 }
  };
  const hyp = (x, y) => Math.sqrt(x * x + y * y); // bem mais rápido que Math.hypot
  const R = () => Math.random(), ri = n => Math.floor(R() * n), pick = a => a[ri(a.length)];
  const cost = (id, l) => { const u = UP[id], j = u.j || 99; return Math.round(u.c * u.k ** Math.min(l, j) * LONGO ** Math.max(0, l - j)); };
  const on = (hz, id) => !!hz && hz.split('+').includes(id); // perigo duplo: 'a+b'
  const roll = d => 1 + ri(d.t);

  // Conjuntos: dados de número igual, mais os ligados por runa Gêmea e Corda de tendão. Devolve o grupo de cada dado.
  function groups(dice, faces, rel = {}) {
    const g = dice.map((_, i) => faces.indexOf(faces[i])), join = (a, b) => { const x = g[a], y = g[b]; if (x != y) g.forEach((v, i) => { if (v == y) g[i] = x; }); };
    if (rel.amarra && dice.length > 1) join(0, 1);
    dice.forEach((d, i) => { if (d.r && d.r.id == 'gemea') for (const j of [i - 1, i + 1]) if (j >= 0 && j < dice.length && Math.abs(faces[i] - faces[j]) <= d.r.l) join(i, j); });
    return g;
  }
  const sizes = g => g.reduce((c, x) => (c[x] = (c[x] || 0) + 1, c), {});
  const isHero = (d, f, rel) => !on(rel._hz, 'maldicao') && f <= Math.max(rel.coroa ? 3 : 1, d.r && d.r.id == 'brasao' ? 1 + d.r.l : 1);
  const PRIMO = new Set([2, 3, 5, 7, 11, 13, 17, 19]);
  const GUARD = .18; // guarda do comandante, em fração do dado
  // Dados + faces -> tropas com quantidade e qualidade
  function resolve(dice, faces, rel = {}) {
    const has = new Set(faces), N = dice.length, sil = on(rel._hz, 'silencio'), gr = groups(dice, faces, rel), sz = sizes(gr);
    const mix = rel.mista && new Set(dice.map(d => d.t)).size >= 4 ? 1 : 0, ex = dice.map(() => []), weak = dice.map(() => 1), hero = dice.map((d, i) => isHero(d, faces[i], rel));
    dice.forEach((d, i) => { for (const j of [i - 1, i + 1]) if (j >= 0 && j < N) {
      if (d.r && d.r.id == 'comando') ex[j].push([tt('Comando'), d.r.l]);
      if (d.r && d.r.id == 'ego') weak[j] *= .8;
      if (rel.linhagem && hero[i]) ex[j].push([tt('Linhagem'), 1]);
    } });
    dice.forEach((d, i) => { if (d.r && d.r.id == 'martir') ex.forEach((e, j) => j != i && e.push([RUNES.martir.n, d.r.l])); });
    const alt = rel.fileira && N > 3 && dice.every((d, i) => !i || d.t != dice[i - 1].t), azar = rel.treze && N > 1 && faces.reduce((a, f) => a + f, 0) % 13 == 0;
    const N2 = faces.filter((f, i) => f * 2 > dice[i].t).length, alto = rel.corvo && N > 2 && N2 == N, baixo = rel.mortalha && N > 1 && !N2;
    const even = rel.balanca && N > 2 && faces.every(f => f % 2 == faces[0] % 2);
    const speed = (rel.trio && Math.max(0, ...Object.values(sz)) > 2 ? 1.4 : 1) * (rel.mare && faces.reduce((a, f) => a + f, 0) >= 30 ? 1.3 : 1);
    const out = dice.map((d, i) => {
      const f = faces[i], g = sz[gr[i]] - 1, why = [], ru = d.r || {}, is = id => ru.id == id;
      let q = (d.q || 0) + mix, dm = weak[i];
      const add = (n, b) => { q += b; why.push(n + ' +' + b); };
      if (g && !sil) add(g == 1 ? tt('Par') : g == 2 ? tt('Trinca') : tt('{0} iguais', g + 1), g + (rel.gemeos ? 1 : 0));
      if (f == d.t) add(tt('Máximo|face'), rel.vazio && N < 5 ? 3 : 1);
      if (rel.escada && [0, 1, 2].some(k => [0, 1, 2].every(j => has.has(f - k + j)))) add(tt('Sequência'), 2);
      if (even) add(RELICS.balanca.n, 1);
      if (alt) add(RELICS.fileira.n, 1);
      if (azar) add(RELICS.treze.n, 2);
      if (alto) add(RELICS.corvo.n, 2);
      if (rel.nobreza && d.t < 8) q++;
      ex[i].forEach(e => add(...e));
      const eq = q; if (hero[i]) { why.push(tt('Comandante')); if (rel.coroa) q++; }
      if (is('ego')) dm *= 1 + .35 * ru.l;
      if (is('martir')) dm *= .5;
      if (rel.irmandade) dm *= 1 + .1 * (dice.filter(e => e.t == d.t).length - 1);
      let hm = dm; if (rel.irmandade) hm /= 1 + .1 * (dice.filter(e => e.t == d.t).length - 1);
      if (rel.ancora && N > 1) { if (!i) hm *= 1.4; if (i == N - 1) dm *= 1.4; }
      if (on(rel._hz, 'juiz')) { const lo = f * 2 <= d.t; dm *= lo ? .65 : 1.15; why.push(tt(lo ? 'Condenado' : 'Absolvido')); }
      if (on(rel._hz, 'eclipse') && f % 2) dm *= .65, why.push(tt('Eclipse'));
      const mu = (is('fartura') ? 1 + .25 * ru.l : 1) * (rel.enxame && d.t > 10 ? 1.2 : 1) * (rel.espelho && i < 2 ? [1.6, .5][i] : 1) * (rel.espinha && f * 2 == d.t ? 2 : 1) * (rel.abismo && f == d.t ? 1.6 : 1) * (rel.rosario && PRIMO.has(f) ? 1.3 : 1) * (baixo ? 1.6 : 1) * (rel.corrente && g ? 1.2 : 1);
      const fl = rel.torto && i == N - 1 && N > 1 && !hero[i] && f * 3 < d.t * 2 ? d.t * 2 / 3 : f; if (fl != f) why.push(RELICS.torto.n);
      if (rel.abismo && f == d.t) why.push(RELICS.abismo.n); if (rel.rosario && PRIMO.has(f) && !hero[i]) why.push(RELICS.rosario.n);
      if (rel.espinha && f * 2 == d.t && !hero[i]) why.push(RELICS.espinha.n); if (baixo) why.push(RELICS.mortalha.n); if (rel.corrente && g) why.push(RELICS.corrente.n);
      // Máscara: a tropa muda; os reforços mudam na mesma proporção
      const as = rel.mascara && gr[i] == gr[0] ? dice[0].t : d.t; if (as != d.t) why.push(RELICS.mascara.n);
      const lv = (d.l || 0) * lvlUp({ t: as }) / lvlUp(d) + (is('eco') ? .25 * ru.l * Math.max(0, faces[i - 1] || 0, faces[i + 1] || 0) : 0), n = hero[i] ? 1 : (fl + lv) * mu;
      const esc = hero[i] ? Math.max(1, Math.round((lv + d.t * GUARD * (rel.coroa ? 2 : 1) * (rel.guarda ? 1.5 : 1)) * mu)) : 0; // a guarda do comandante: parte do dado mais os reforços
      q = Math.min(12, q);
      return { gid: i, t: as, n: Math.max(1, Math.round(n)), q, hero: hero[i], hs: hero[i] ? d.t : 0, esc, eq: Math.min(12, eq), why, hm, dm, sp: speed, ls: (is('sangue') ? .25 * ru.l : 0) + (rel.sanguessuga ? .2 : 0), sw: (is('lamina') ? ru.l : 0) + (rel.titan && q > 2 ? 1 : 0) };
    });
    if (rel.remendo && N > 1) { const b = Math.max(...out.map(t => t.q)), t = out[faces.indexOf(Math.min(...faces))]; if (b > t.q) t.why.push(RELICS.remendo.n + ' +' + (b - t.q)), t.eq = t.q = b; }
    // Ceifa: tira um terço do dado que traria mais soldados
    if (on(rel._hz, 'ceifa')) { const m = out.filter(t => !t.hero).reduce((a, t) => !a || t.n > a.n ? t : a, null); if (m) m.n = Math.max(1, Math.round(m.n * 2 / 3)), m.why.push(tt('Ceifa')); }
    return out;
  }
  // Separa a guarda do comandante numa tropa própria
  const flat = trs => trs.flatMap((t, i) => t.gid === undefined ? [{ ...t, gid: i }] : [t]).flatMap(t => t.esc ? [t, { ...t, n: t.esc, q: t.eq, hero: false, hs: 0, esc: 0, ad: 1 }] : [t]);
  function stat(tr, m = {}) {
    const b = T[tr.t], rel = m.rel || {}, k = 1 + .25 * tr.q;
    let hp = b.hp * k * (m.hp || 1) * (tr.hm || 1), dmg = b.dmg * k * (m.dmg || 1) * (tr.dm || 1), cd = b.cd / (tr.sp || 1);
    if (rel.couraca) hp *= 1.2; if (rel.tambor) cd /= 1.15;
    if (rel.presas && tr.t == 12) hp *= 1.4, dmg *= 1.4;
    if (rel.fogo && tr.t == 8) dmg *= 1.4;
    if (rel.foice && tr.t == 20) dmg *= 1.5;
    if (rel.ferradura && tr.t == 4) hp *= 1.4; if (rel.hasta && tr.t == 10) dmg *= 1.4; if (rel.amolar && tr.t == 6) dmg *= 1.35; if (rel.pao && tr.t == 20) hp *= 1.4;
    if (rel.vidro) dmg *= 1.5, hp *= .75;
    // Comandante: um lutador forte, mas o que pesa é a presença dele no campo (RG.aura, RG.raio)
    if (tr.hero) { const h = rel.heroi ? 1.6 : 1; hp *= (1.2 + .05 * (tr.hs || tr.t)) * h; dmg *= (1 + .02 * (tr.hs || tr.t)) * h; }
    if (tr.boss) { hp *= tr.boss * 1.05; dmg *= tr.boss * .37; }
    return { hp, dmg, cd };
  }
  // Estimativa de força, calibrada em batalhas simuladas: multidão rende menos que a soma (n^0,65) e o arqueiro rende mais por atirar de longe.
  // Conta por alto alvos extras, cura e segundas chances.
  const power = (trs, m = {}) => { let h = 0, d = 0; const rel = m.rel || {}; flat(trs).forEach(t => { const s = stat(t, m), n = t.n ** .65 * (T[t.t].arc ? 1.25 : 1); d += n * s.dmg / s.cd * ((T[t.t].sweep ? 1.5 : 1) + (T[t.t].sw ? 1 : 0) + .45 * (t.sw || 0)); h += n * s.hp * (1 + .8 * (t.ls || 0)) * (rel.juramento && t.hero ? 1.5 : rel.cova && t.t > 10 ? 1.35 : 1) * (t.t == 22 ? 1.4 : t.t == 21 ? 1.2 : t.t == 24 ? 1.6 : 1); }); return Math.sqrt(h * d) * (trs.some(t => t.hero) ? 1.1 : 1); }; // comandante em campo vale pela presença

  // ================= BATALHA =================
  // Mundo medido em unidades: cada soldado ocupa uns 13 de espaço. O campo cresce com o número de soldados e sempre sobra terreno nos flancos.
  // Formações: a forma do bloco de cada tropa e a disposição do exército (tatica.js). FX guarda os números usados nos textos.
  // asp: largura/fundura do bloco; gap: espaço entre soldados; ini: 1º golpe; alvo/flecha: dano de arqueiros sofrido a mais/a menos; firme: dano corpo a corpo de frente a menos;
  // passo: velocidade; frag: dano a mais sofrido por flanco e retaguarda; todo: não tem flanco nem retaguarda; para: segura carga de frente; envolve: dano a mais dado por flanco e retaguarda
  const FX = {
    linha: { asp: 2 }, cunha: { asp: .9, ini: .6, passo: 1.15, alvo: .3, frag: .3 }, muralha: { asp: 2.4, gap: .92, flecha: .4, firme: .1, passo: .8, frag: .15 },
    cerco: { asp: 3.4, passo: 1.08, envolve: .35, fino: .06 }, quadrado: { asp: 1, todo: 1, para: 1, passo: .7, firme: .12, alvo: .2 }, dispersa: { asp: 2, gap: 1.35, flecha: .5, passo: 1.12, fino: .36 }
  };
  const FORMS = {
    linha:    { n: 'Linha', d: 'Frente larga e equilibrada, sem bônus e sem ponto fraco próprio' },
    cunha:    { n: 'Cunha', d: 'Anda 15% mais rápido e o primeiro golpe causa 60% a mais. Sofre 30% mais dano de arqueiros, pelos flancos e pela retaguarda' },
    muralha:  { n: 'Muralha', d: 'De frente, sofre 10% menos dano. Flechas causam 40% menos dano. Anda 20% mais devagar e sofre 15% mais pelos flancos e pela retaguarda' },
    cerco:    { n: 'Crescente', d: 'Alas adiantadas. Causa 35% a mais ao atacar por flanco ou retaguarda, mas sofre 6% mais dano de frente' },
    quadrado: { n: 'Quadrado', d: 'Olha para todos os lados: não tem flanco nem retaguarda e para qualquer carga. Sofre 12% menos dano corpo a corpo, anda 30% mais devagar e sofre 20% mais com flechas' },
    dispersa: { n: 'Dispersa', d: 'Soldados afastados: flechas causam 50% menos dano e a tropa anda 12% mais rápido, mas sofre 36% mais dano corpo a corpo' }
  };
  // Regras da manobra. Ficam aqui para os textos e o equilíbrio usarem os mesmos números
  const RG = { flanco: 1.6, costas: 2.3, cerco: .45, aura: .1, escudo: .05, firma: .18, raio: 32, cansa: .15, espera: 1, carga: { 4: 1.6, 12: .9 }, cargaO: .5, corrida: 45, arqPerto: .35, solta: 16, volta: 1.7, esquiva: .5, perto: 30, passa: -6, desvia: 11 }; // volta: velocidade do lobo ao dar a volta; esquiva: flechas causam menos dano nele durante a corrida

  // Espaço de cada soldado: [lado a lado, da frente para trás]. Lobo e cavalo têm corpo comprido
  const GAP = { 4: [14, 17], 12: [13, 15.5] }, gaps = (form, t) => { const k = (FX[form] || {}).gap || 1, g = GAP[t] || [13, 13]; return [g[0] * k, g[1] * k]; };
  const field = (a, b) => { const h = Math.max(134, 23.5 * Math.sqrt(Math.max(1, a | 0, b | 0))); return { w: h * 2.4, h }; };
  const TC = () => root.Tatica || (typeof require == 'function' ? require('./tatica.js').Tatica : null);
  const count = (trs, mul = 1) => flat(trs).reduce((a, t) => a + (t.hero || t.boss ? 1 : Math.max(1, Math.round(t.n * mul))), 0);
  // Lugar de cada soldado dentro do bloco da tropa: x para a frente, y para o lado
  function block(form, n, t) {
    const f = FX[form] || FX.linha, [g, h] = gaps(form, t), o = [];
    if (form == 'cunha') { const top = Math.max(1, Math.round(Math.sqrt(n) * 1.15)); for (let c = 0, k = n; k > 0; c++) { const m = Math.min(k, 1 + 2 * c, top); for (let i = 0; i < m; i++) o.push([-c * h, (i - (m - 1) / 2) * g]); k -= m; } }
    else if (form == 'quadrado' && n > 15) { let s = Math.ceil(Math.sqrt(n)); const c = (s - 1) / 2, l = []; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) l.push([(i - c) * h, (j - c) * g]); l.sort((a, b) => Math.max(Math.abs(b[0]), Math.abs(b[1])) - Math.max(Math.abs(a[0]), Math.abs(a[1])) || b[0] - a[0]); return l.slice(0, n); }
    else { const row = Math.max(1, Math.round(Math.sqrt(n * f.asp))); for (let i = 0; i < n; i++) { const c = Math.floor(i / row), m = Math.min(row, n - c * row), y = (i % row - (m - 1) / 2) * g; o.push([-c * h - (form == 'cerco' ? -Math.abs(y) * .35 : 0), y]); } }
    const mx = o.reduce((a, p) => a + p[0], 0) / n; for (const p of o) p[0] -= mx; return o;
  }
  // Um boneco por soldado. opt.mul: soldados por ponto do dado (a força total não muda); opt.plan: plano do lado; opt.form: formação quando não há plano; opt.field: campo
  // Jogo base: a tropa espera como gente, não em grade. Desvio fixo por lugar (a prévia e a luta mostram a mesma posição), depois quem ficou colado se afasta
  function espalha(L) {
    const n = L.length, h = (i, k) => { const v = Math.sin((i + 1) * 127.1 + n * 7.7 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; if (n < 3) return;
    L.forEach((u, i) => { if (u.big) return; const a = h(i, 1) * 6.28, r = 7.5 * Math.sqrt(h(i, 2)); u.ox = u.ox * 1.06 + Math.cos(a) * r; u.oy = u.oy * 1.06 + Math.sin(a) * r; });
    for (let q = n > 220 ? 1 : 4; q--;) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = L[i], b = L[j], x = a.ox - b.ox, y = a.oy - b.oy; if (x > 10 || x < -10 || y > 10 || y < -10) continue; const d = Math.hypot(x, y) || .1, k = (10 - d) / d * .5; if (k <= 0) continue; if (!a.big) a.ox += x * k, a.oy += y * k; if (!b.big) b.ox -= x * k, b.oy -= y * k; }
  }
  function units(trs, m, side, opt = {}) {
    trs = trs.map((t, i) => t.gid === undefined ? { ...t, gid: i } : t);
    const mul = opt.mul || 1, N = count(trs, mul), F = opt.field || field(N, N), rel = m.rel || {}, out = [];
    let plan = opt.plan; if (!plan || !plan.g) plan = TC().auto(trs, FORMS[opt.form] ? opt.form : 'linha', null, null, side);
    const form = FORMS[plan.form] ? plan.form : 'linha', fx = FX[form], by = {};
    for (const tr of flat(trs)) {
      const c = tr.hero || tr.boss ? 1 : Math.max(1, Math.round(tr.n * mul)), f = tr.n / c, s = stat(tr, m), b = T[tr.t], big = !!(tr.hero || tr.boss);
      for (let i = 0; i < c; i++) { const u = { side, gid: tr.gid, t: tr.t, q: tr.q, big, boss: !!tr.boss, bo: tr.bo || null, cmd: big, fl: false, hp: s.hp * f, max: s.hp * f, dmg: s.dmg * f * (1 + (fx.dano || 0)), cd0: s.cd, cd: R() * s.cd * .6, r: b.r * (rel.aljava && tr.t == 8 ? 1.6 : 1) + (big ? 5 : 0), sp: b.sp * (fx.passo || 1) * (rel.botas ? 1.25 : 1), x: 0, y: 0, ox: 0, oy: 0, hit: 0, atk: 0, walk: R() * 9, tg: null, rt: R() * .3, vi: .85 + R() * .32, at: 0,
        ls: tr.ls || 0, sw: (tr.sw || 0) + (b.sw || 0) + (rel.flecha && tr.t == 8 && R() < .5 ? 1 : 0), rev: rel.cova && tr.t > 10 && R() < .35 ? 1 : rel.juramento && tr.hero ? .5 : rel._gen == 'cinza' && !big && R() < .3 ? .5 : 0, imm: !!(m.esc && tr.boss), form, ch: (fx.ini || 0) + (rel.primeiro ? 1 : 0), gd: rel.casca ? 1 : 0, raio: big && rel.heroi && tr.hero ? 1.4 : 1 };
        out.push(u); (by[tr.gid] = by[tr.gid] || []).push(u); }
    }
    for (const g in by) {
      const L = by[g], P = block(form, L.length, L[0].t), i0 = L.findIndex(u => u.big);
      if (i0 >= 0 && L.length > 2) { const j = P.reduce((a, p, k) => Math.abs(p[1]) + Math.abs(p[0]) * .5 < Math.abs(P[a][1]) + Math.abs(P[a][0]) * .5 ? k : a, 0), q = P[j]; P[j] = P[0]; P[0] = q; const c = L[i0]; L[i0] = L[0]; L[0] = c; } // o comandante vai no meio
      L.forEach((u, i) => { u.ox = P[i][0]; u.oy = P[i][1]; u.jx = R() * 1.6 - .8; u.jy = R() * 1.6 - .8; }); if (MODO.s()) espalha(L);
    }
    out.plan = plan; out.field = F; out.rel = rel; out.side = side; out.up = m.up || {}; out.fixed = !!opt.field;
    place(out, F); return out;
  }
  // Põe a tropa no ponto de saída do plano, virada para o primeiro trecho
  function place(L, F) {
    const pl = L.plan, sd = L.side;
    for (const u of L) { const p = pl.g[u.gid] || { x: sd ? .7 : .3, y: .5 }, a = sd ? Math.PI : 0, c = Math.cos(a), s = Math.sin(a); u.x = Math.max(4, Math.min(F.w - 4, p.x * F.w + u.ox * c - u.oy * s + u.jx)); u.y = Math.max(3, Math.min(F.h - 3, p.y * F.h + u.ox * s + u.oy * c + u.jy)); }
  }
  function battle(a, b, o = {}) {
    let F = o.field || (a.fixed && a.field) || (b.fixed && b.field) || field(a.length, b.length);
    const B = { u: a.concat(b), pr: [], t: 0, ev: [], win: null, field: F, g: [{}, {}], cmd: [], log: [], fk: [0, 0, 0, 0], S: F.w / 320, rl: [a.rel || {}, b.rel || {}], al: [1, 1] };
    [a, b].forEach((L, sd) => {
      if (!L.plan) return; if (L.field.w != F.w) place(L, F);
      for (const u of L) { let g = B.g[sd][u.gid]; const p = L.plan.g[u.gid] || { x: .5, y: .5, path: [], ord: 'ataque' };
        if (!g) g = B.g[sd][u.gid] = { side: sd, gid: u.gid, t: u.t, x: p.x * F.w, y: p.y * F.h, ax: p.x * F.w, ay: p.y * F.h, n: 0, n0: 0, st: 'marcha', ord: p.ord || 'ataque', path: [[p.x, p.y], ...(p.path || [])].map(q => [q[0] * F.w, q[1] * F.h]), i: 1, ang: sd ? Math.PI : 0, run: 0, tr: p.x > .55 && !sd || p.x < .45 && sd ? F.w * .5 : 0, fat: 0, sp: 1e9, q: 0, hot: 0, eng: 0, vs: {}, fo: null, tm: 0, met: {}, boss: false, cmd: false, form: u.form, wait: p.x > .55 && !sd || p.x < .45 && sd ? 5 : 0, u: [], up: L.up, bo: u.bo, fica: u.bo == 'mae', r0: u.r, rt: 1 };
        g.u.push(u); g.n++; g.n0++; g.sp = Math.min(g.sp, u.sp); if (u.boss) g.boss = true; if (u.cmd) g.cmd = true; if (!u.big || g.n0 == 1) g.t = u.t, g.q = u.q; u.g_ = g; }
    });
    // u.g_ fica fora do JSON e das cópias
    for (const u of B.u) Object.defineProperty(u, 'g_', { enumerable: false, value: u.g_, writable: true });
    command(B); return B;
  }
  const command = B => { B.cmd = []; for (const u of B.u) if (u.cmd && u.hp > 0) B.cmd.push({ side: u.side, x: u.x, y: u.y, r: RG.raio * B.S * (1 + raio((u.g_.up || {}).capitao)) * (u.raio || 1), u }); };
  const led = (B, sd, x, y) => { for (const c of B.cmd) if (c.side == sd && hyp(c.x - x, c.y - y) < c.r) return true; return false; };
  const note = (B, k, g, x) => { if (B.log.length < 400) B.log.push({ t: B.t, k, side: g.side, gid: g.gid, x: g.x, y: g.y, ...x }); };
  // De onde vem o golpe, conforme para onde a tropa atingida está virada: 0 frente, 1 flanco, 2 retaguarda
  function face(a, v) { const g = v.g_; if (!g || MODO.s() || (FX[g.form] || {}).todo || v.boss) return 0; const x = a.x - v.x, y = a.y - v.y, d = hyp(x, y) || 1, c = (x * Math.cos(g.ang) + y * Math.sin(g.ang)) / d; return c > .3 ? 0 : c > -.5 ? 1 : 2; }
  // Devolve a fração do golpe que foi gasta (quem mata com sobra usa o resto no vizinho, se for comandante ou chefe)
  function hurt(B, a, v, m = 1, z) {
    if (v.hp <= 0 || (v.imm && B.esc)) return 0;
    const ga = a.g_, gv = v.g_, f = FX[v.form] || {}, fa = FX[a.form] || {}; if (z === undefined) z = face(a, v);
    if (beats(a.t, v.t)) m *= T[a.t].g;
    const arc = T[a.t].arc; if (!z && v.t == 22) m *= arc ? .3 : .6;
    if (v.bo) { if (v.bo == 'portao' && B.al[v.side] > .5) m *= .65; if (v.stun > 0) m *= 1.6; }
    if (a.bo == 'irmaos' && B.furia) m *= 1.6;
    const ra = B.rl[a.side], rv = B.rl[v.side];
    if (ra.punhal && v.hp < v.max * .5) m *= 1.35; if (ra._gen == 'sarto' && beats(a.t, v.t)) m *= 1.25;
    if (ra.cabecas && v.big) m *= 1.5; if (ra.cisne && B.al[a.side] < .5) m *= 1.4;
    if (ra.poucos && B.nw && B.nw[a.side] < B.nw[1 - a.side]) m *= 1.2; if (v.gd) v.gd = 0, m *= .5;
    if (rv.paves && arc) m *= .75; if (rv.estacas && (a.t == 4 || a.t == 12)) m *= .65;
    if (arc) m *= 1 + (f.alvo || 0) - (f.flecha || 0); else m *= z ? 1 : (1 - (f.firme || 0) + (f.fino || 0)) * (gv && gv.set > 1.5 ? 1 - RG.firma : 1); // set: tempo parada em ordem, esperando o choque
    if (arc && gv && gv.corre) m *= RG.esquiva;
    if (z) { const k = (z > 1 ? RG.costas : RG.flanco) - 1; m *= (arc ? 1 + k * .5 : 1 + k) * (1 + (f.frag || 0)) * (arc ? 1 : 1 + (fa.envolve || 0)); B.fk[a.side * 2 + z - 1]++; }
    if (ga) { m *= (1 - RG.cansa * ga.fat) * (1 - RG.cerco * (ga.cer || 0)); if (B.cmd.length && led(B, a.side, a.x, a.y)) m *= 1 + RG.aura; }
    if (B.cmd.length && !v.cmd && led(B, v.side, v.x, v.y)) m *= 1 - RG.escudo;
    if (B.t > 45) m *= 1 + (B.t - 45) * .15; // evita empate infinito
    const x = a.dmg * m, used = Math.min(1, v.hp / x);
    if (a.ls && a.hp > 0) a.hp = Math.min(a.max, a.hp + Math.min(x, v.hp) * a.ls);
    v.hp -= x; v.hit = .12;
    if (v.hp <= 0) {
      if (a.t == 21 && a.hp > 0) a.hp = Math.min(a.max, a.hp + a.max * .5);
      if (v.rev) { v.hp = v.max * v.rev; v.rev = 0; return used; }
      B.ev.push(v); if (gv) { if (v.cmd) { if (B.rl[v.side].sucessor) gv.su = B.su = [B.su && B.su[0] || !v.side, B.su && B.su[1] || !!v.side]; note(B, 'cmd', gv); command(B); } }
    }
    return used;
  }
  // Grade de células: listas encadeadas em vetores fixos, refeitas a cada passo
  const CE = 12;
  function mesh(B, L) {
    const C = Math.ceil(B.field.w / CE) + 1, W = Math.ceil(B.field.h / CE) + 1, G = B.gr = B.gr && B.gr.C == C && B.gr.W == W ? B.gr : { C, W, h: [new Int32Array(C * W), new Int32Array(C * W)] };
    G.h[0].fill(-1); G.h[1].fill(-1); G.L = L; if (!G.nx || G.nx.length < L.length) G.nx = new Int32Array(L.length + 64);
    for (let i = 0; i < L.length; i++) { const u = L[i], k = (u.y / CE | 0) * C + (u.x / CE | 0), h = G.h[u.side]; G.nx[i] = h[k]; h[k] = i; }
    return G;
  }
  // Inimigo de pé mais próximo até a distância r. Fugitivos só contam se não houver outro
  function seek(B, u, r) {
    const G = B.gr, h = G.h[1 - u.side], x0 = Math.max(0, (u.x - r) / CE | 0), x1 = Math.min(G.C - 1, (u.x + r) / CE | 0), y0 = Math.max(0, (u.y - r) / CE | 0), y1 = Math.min(G.W - 1, (u.y + r) / CE | 0); let bd = r, bt = null;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = h[j * G.C + i]; k >= 0; k = G.nx[k]) { const v = G.L[k]; if (v.hp <= 0 || (v.imm && B.esc)) continue; let d = hyp(v.x - u.x, v.y - u.y); if (v.big) d -= 5; if (u.t == 12 && v.t == 8) d *= .6; if (d < bd) bd = d, bt = v; }
    return bt;
  }
  // Cada soldado escolhe o próprio alvo (jogo base): perto, que ele vença e com menos companheiros já em cima. Assim a tropa se abre e cerca, em vez de andar em bloco
  const preco = (u, v, d) => (d - (v.big ? 5 : 0)) * (beats(u.t, v.t) ? .8 : 1) + (v.big ? .8 : 5) * Math.max(0, (v.at | 0) - (v == u.tg ? 1 : 0));
  function mira(B, u, r) {
    const G = B.gr, h = G.h[1 - u.side], x0 = Math.max(0, (u.x - r) / CE | 0), x1 = Math.min(G.C - 1, (u.x + r) / CE | 0), y0 = Math.max(0, (u.y - r) / CE | 0), y1 = Math.min(G.W - 1, (u.y + r) / CE | 0); let bd = 1e9, bt = null;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = h[j * G.C + i]; k >= 0; k = G.nx[k]) { const v = G.L[k]; if (v.hp <= 0 || (v.imm && B.esc)) continue; const d = hyp(v.x - u.x, v.y - u.y); if (d > r) continue; const c = preco(u, v, d); if (c < bd) bd = c, bt = v; }
    return bt;
  }
  // Alvos extras ao redor de quem levou o golpe, com 70% do dano. Comandantes e chefes varrem o que sobrar do golpe
  function splash(B, u, g, s, k) {
    if (s <= 0) return; const G = B.gr, h = G.h[1 - u.side], r = 19, x0 = Math.max(0, (g.x - r) / CE | 0), x1 = Math.min(G.C - 1, (g.x + r) / CE | 0), y0 = Math.max(0, (g.y - r) / CE | 0), y1 = Math.min(G.W - 1, (g.y + r) / CE | 0);
    let p = u.big ? s * .7 : s, c = 0;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let q = h[j * G.C + i]; q >= 0; q = G.nx[q]) { const v = G.L[q]; if (v == g || v.hp <= 0 || hyp(v.x - g.x, v.y - g.y) >= r) continue; if (u.big) { const f = Math.min(1, p); p -= f * hurt(B, u, v, k * f); if (p < .02 || ++c > 30) return; } else { hurt(B, u, v, .7 * k); if (--p <= 0) return; } }
  }
  const near = (B, g, all) => { let b = null, bd = 1e9; for (const k in B.g[1 - g.side]) { const e = B.g[1 - g.side][k]; if (!e.n || (e.boss && B.esc && e.n == 1 && !all)) continue; const d = hyp(e.x - g.x, e.y - g.y); if (d < bd) bd = d, b = e; } return b; };
  // Cada tropa escolhe quem atacar (jogo base). Lobo: sempre os atiradores primeiro. Cavaleiro: atiradores e quem ele vence, longe das lanças.
  // Atirador: quem chega perto, depois quem ele vence, dentro do alcance. As outras: quem elas vencem, se não estiver longe demais
  function alvo(B, g) {
    let b = null, bs = 1e9; const arc = T[g.t].arc;
    for (const k in B.g[1 - g.side]) { const e = B.g[1 - g.side][k]; if (!e.n || (e.boss && B.esc && e.n == 1)) continue;
      const d = hyp(e.x - g.x, e.y - g.y) / B.S, up = beats(g.t, e.t), dn = beats(e.t, g.t), ea = T[e.t].arc; let v = d + 12;
      if (arc) { if (d > g.r0) v += 200; else if (!ea && d < 55) v *= .45; if (up) v *= .7; }
      else if (g.t == 12) { if (ea) v -= e.t == 8 ? 2e5 : 1e5; else if (up) v *= .5; }
      else if (g.t == 4) { if (ea) v *= .4; else if (up) v *= .6; if (dn) v *= 2; }
      else { if (up) v *= .6; if (dn) v *= 1.3; }
      if (e == g.fo) v *= .75; if (v < bs) bs = v, b = e; }
    return b || near(B, g);
  }
  // Jogo base: a formação é só o ponto de partida. Quando a luta começa cada soldado anda por conta própria, com arranque, ritmo, desvio e adversário só dele.
  // Devolve direção e velocidade, ou null para quem segue o lugar na formação (chefes, ordem de segurar)
  function sozinho(B, u, g) {
    if (!MODO.s() || u.boss || g.wait > 0 || g.ord == 'segura' || g.ord == 'embosca' || !g.fo || !g.fo.n) return null;
    const S = B.S, F = B.field, E = g.fo, dir = u.side ? -1 : 1, arc = !!T[u.t].arc;
    if (u.so === undefined) { u.so = u.big ? 0 : R() * R() * (u.t == 12 ? 1.1 : 1.6); u.sm0 = R(); u.sn0 = R(); u.sw0 = R() * 6.28; }
    if (B.t < u.so) return [0, 0, 0];
    const passo = (u.vi || 1) * (1 + .16 * Math.sin(B.t * (.9 + u.sm0) + u.sw0)); let gx, gy, v = g.sp * S * passo, giro = .5;
    if (g.cc && u.t == 12) { // lobo: a volta é de cada um. wk beirada, sm e sn quanto se afasta dela e quando fecha
      if (u.we !== E) { u.we = E; u.wp = hyp(E.x - u.x, E.y - u.y) < RG.perto * S || (E.x - u.x) * dir < 0 ? 2 : 0; if (!u.wk) u.wk = g.cc.pz ? u.jy > 0 ? 1 : -1 : u.sm0 < .15 && !u.big ? -g.cc.k : g.cc.k; }
      const m = 7 + u.sn0 * F.h * .24, y = u.wk < 0 ? m : F.h - m;
      if (u.wp == 0 && (Math.abs(u.y - y) < 8 || (E.x - u.x) * dir < 30 * S)) u.wp = 1;
      if (u.wp == 1 && (u.x - E.x) * dir > (RG.passa - 12 + 24 * u.sm0) * S || B.t > 40) u.wp = 2;
      if (u.wp < 2) { v *= RG.volta * (.82 + .4 * u.sw0 / 6.28); giro = .75; gy = y; gx = u.wp ? E.x + dir * 40 * S : u.x + dir * Math.max(26 * S, Math.abs(y - u.y) * (.5 + .6 * u.sm0)); }
    }
    if (gx === undefined) {
      // adversário marcado de longe: um dos que estão à altura dele, sem todos escolherem o mesmo
      if (!u.al || u.al.hp <= 0 || u.al.g_ !== E || B.t > u.ar) { u.ar = B.t + 1.5 + R() * 2; let b = null, bd = 1e9; const L = E.u; for (let k = 0; k < 9; k++) { const e = L[ri(L.length)]; if (e.hp <= 0 || (e.imm && B.esc)) continue; const c = hyp((e.x - u.x) * .5, e.y - u.y) + R() * 24; if (c < bd) bd = c, b = e; } u.al = b; }
      const e = u.al || E; gx = e.x; gy = e.y; if (arc && hyp(gx - u.x, gy - u.y) < u.r * S * (.72 + .24 * u.sm0)) return [0, 0, 0];
    }
    const d = hyp(gx - u.x, gy - u.y) || 1, a = Math.atan2(gy - u.y, gx - u.x) + giro * Math.min(1, d / (50 * S)) * (.65 * Math.sin(B.t * (.7 + .8 * u.sn0) + u.sw0) + .35 * Math.sin(B.t * (1.9 + u.sm0) + u.sw0 * 2));
    return [Math.cos(a), Math.sin(a), Math.min(v, d * 4 + 4)];
  }
  // Lobos dão a volta: 0 abre para uma beirada (a mais livre; se tanto faz, sorteia), 1 corre por ela até emparelhar com o alvo, 2 fecha, cada lobo no seu alvo.
  // pz: pinça, metade da matilha por cada beirada. b: quanto se afasta da beirada, para uma volta não ser igual à outra
  const cacador = g => g.t == 12 && !g.boss && MODO.s();
  function volta(B, g, E) {
    const F = B.field, S = B.S, dir = g.side ? -1 : 1, H = g.cc = g.cc || { e: null, p: 0, k: 0 }, m = 9 + 2.2 * Math.sqrt(g.cc && g.cc.pz ? g.n / 2 : g.n) + (g.cc && g.cc.b || 0) * F.h, gy = g.cc && g.cc.pz && g.cc.p < 2 ? g.ay : g.y;
    if (H.e != E) { const perto = hyp(E.x - g.x, E.y - g.y) < RG.perto * S || (E.x - g.x) * dir < 0; H.e = E; H.p = perto ? 2 : 0;
      if (!H.k) { let a = 0, b = 0; for (const j in B.g[1 - g.side]) { const e = B.g[1 - g.side][j]; if (e.n) { const q = Math.max(0, Math.min(1, e.y / F.h)); a += e.n * (1 - q); b += e.n * q; } } a += Math.max(0, g.y - F.h / 2) * .25; b += Math.max(0, F.h / 2 - g.y) * .25; for (const j in B.g[g.side]) { const h = B.g[g.side][j]; if (h != g && h.cc && h.cc.k) h.cc.k < 0 ? a += 30 : b += 30; } H.k = a < b * .75 ? -1 : b < a * .75 ? 1 : R() < .5 ? -1 : 1; H.pz = g.n >= 10 && !Object.values(B.g[g.side]).some(h => h != g && h.cc && h.cc.k) && R() < .4; H.b = R() * .12; } }
    const y = H.k < 0 ? m : F.h - m;
    if (H.p == 0 && (Math.abs(gy - y) < 9 || (E.x - g.x) * dir < 30 * S)) H.p = 1;
    if (H.p == 1 && (g.x - E.x) * dir > RG.passa * S) H.p = 2;
    if (B.t > 40) H.p = 2;
    if (MODO.s()) { let s = 0, n = 0; for (const u of g.u) if (u.hp > 0 && u.wp !== undefined) s += u.wp, n++; if (n) H.p = Math.round(s / n); } // a fase da matilha é a da maioria
    return H.p == 2 ? [E.x, E.y] : H.p ? [Math.max(8, Math.min(F.w - 8, E.x + dir * (RG.passa + 22) * S)), y] : [g.x + dir * Math.max(26 * S, Math.abs(y - gy) * .7), y];
  }
  const turn = (a, b, m) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return a + Math.max(-m, Math.min(m, d)); };
  // Uma tropa: fadiga, para onde anda e para onde está virada
  function drive(B, g, dt) {
    let x = 0, y = 0, n = 0; for (const u of g.u) if (u.hp > 0) x += u.x, y += u.y, n++; g.n = n; if (!n) { if (g.st != 'morto') g.st = 'morto'; return; } g.x = x / n; g.y = y / n;
    const F = B.field, S = B.S, en = g.hot / n; g.eng = en;
    // Cercada: presa pela frente e atacada de lado ou por trás, a tropa se divide e bate menos
    { let fr = 0, la = 0, sum = 0; const C = Math.cos(g.ang), Z = Math.sin(g.ang); for (const k in g.vs) { const e = B.g[1 - g.side][k]; if (!e || !e.n) continue; const dx = e.x - g.x, dy = e.y - g.y, c = (dx * C + dy * Z) / (hyp(dx, dy) || 1), v = g.vs[k]; sum += v; if (c > .3) fr += v; else la += v * (c > -.5 ? 1 : 1.4); }
      const w = sum && fr / sum > .12 && la / sum > .12 && !(FX[g.form] || {}).todo && !g.boss ? Math.min(1, la / sum * 2) : 0; g.cer = (g.cer || 0) + (w - (g.cer || 0)) * Math.min(1, dt * 3); }
    g.fat = Math.max(0, Math.min(1, (g.tr / F.w - .45) / .8));
    if (g.ord == 'segura' && en < .1 && !g.fica) { let k = false; for (const j in B.g[g.side]) { const h = B.g[g.side][j]; if (h != g && h.n && h.eng > .15) { k = true; break; } } g.wt = (g.wt || 0) + (k ? dt : 0); if (g.wt > RG.espera) { g.ord = 'ataque'; g.i = 99; g.ax = g.x; g.ay = g.y; } } // segura a posição, mas não assiste parada à morte do aliado
    if (B.t > 60) g.fica = false; if (B.t > 60 && g.ord != 'ataque' && g.ord != 'atira') g.ord = 'ataque'; // ninguém espera para sempre
    g.tm -= dt; if (g.tm <= 0 || !g.fo || !g.fo.n) { g.tm = .5; let b = null, c = 0; for (const k in g.vs) { const e = B.g[1 - g.side][k], v = g.vs[k] * (e == g.fo ? 2.5 : 1); if (e && e.n && v > c) c = v, b = e; } g.fo = !MODO.s() || g.boss ? b || near(B, g) : cacador(g) || T[g.t].arc ? alvo(B, g) : b || alvo(B, g); }
    const E = g.fo; if (!E) return; if (MODO.s() && !g.boss && g.wait <= 0) { g.ax = g.x; g.ay = g.y; } // o centro acompanha os soldados, não os puxa
   
    const C2 = cacador(g) ? volta(B, g, E) : null, livre = C2 && en < .4 && (g.cc.p < 2 || hyp(E.x - g.x, E.y - g.y) > 26 * S); g.corre = C2 && g.cc.p < 2;
    if (en > .1 && !livre) { // briga: a tropa vira devagar para quem a prende
      if (g.st != 'luta') g.st = 'luta'; g.ax += (g.x - g.ax) * Math.min(1, dt * 2); g.ay += (g.y - g.ay) * Math.min(1, dt * 2); g.ang = turn(g.ang, Math.atan2(E.y - g.y, E.x - g.x), dt * .35); g.run = Math.max(0, g.run - dt * 60 * S); return;
    }
    const hold = g.ord == 'segura' || g.ord == 'embosca' || g.ord == 'atira'; let gx, gy, go = 1; g.wait -= dt;
    if (g.wait > 0) go = 0;
    else if (g.ord == 'embosca' && B.t < RG.solta) { let k = false; for (const j in B.g[g.side]) { const h = B.g[g.side][j]; if (h != g && h.eng > .1) { k = true; break; } } const e = near(B, g); if (k || e && hyp(e.x - g.x, e.y - g.y) < 30 * S) g.ord = 'carga', note(B, 'embosca', g); else go = 0; }
    // Briga por perto: quem não tem ordem de esperar larga o fim da seta e ajuda, dando a volta no aliado que está na frente
    g.aj = null; if (go && !C2 && !T[g.t].arc && g.ord != 'segura' && g.ord != 'embosca' && (g.i >= g.path.length - 1)) {
      let bd = 75 * S, H = null; for (const j in B.g[g.side]) { const h = B.g[g.side][j]; if (h == g || h.eng < .1 || !h.fo || !h.fo.n) continue; const d = hyp(h.fo.x - g.x, h.fo.y - g.y); if (d < bd) bd = d, H = h; }
      if (H) { const e = H.fo, ux = e.x - H.x, uy = e.y - H.y, l = hyp(ux, uy) || 1, px = -uy / l, py = ux / l, off = (g.x - H.x) * px + (g.y - H.y) * py, k = off < 0 ? -1 : 1, w = 7 * (Math.sqrt(H.n) + Math.sqrt(g.n)) + 6, back = ((g.x - e.x) * ux + (g.y - e.y) * uy) / l < -10;
        g.aj = e.gid; g.fo = e; gx = e.x; gy = e.y; if (back && Math.abs(off) < w * .8) { gx = H.x + px * k * w; gy = Math.max(8, Math.min(F.h - 8, H.y + py * k * w)); } }
    }
    if (go && g.aj === null) {
      if (C2) [gx, gy] = C2;
      else if (MODO.s() && !T[g.t].arc && !g.boss && g.ord == 'ataque' && B.t > 1.2) gx = E.x, gy = E.y;
      else if (g.i < g.path.length) [gx, gy] = g.path[g.i];
      else if (g.ord == 'segura' && (B.t < RG.solta || g.fica)) go = 0;
      else if (T[g.t].arc) { const d = hyp(E.x - g.x, E.y - g.y), rg = g.r0 * S * .9; if (d < rg) go = 0; else gx = E.x, gy = E.y; }
      else gx = E.x, gy = E.y;
    }
    // arqueiro em marcha para quando o alvo entra no alcance, se a ordem é atirar
    if (go && T[g.t].arc && g.ord == 'atira' && hyp(E.x - g.x, E.y - g.y) < g.r0 * S * .8) go = 0;
    if (!go) { g.st = 'segura'; g.run = 0; g.set = (g.set || 0) + dt; g.ang = turn(g.ang, Math.atan2(E.y - g.y, E.x - g.x), dt * .7); return; }
    g.st = 'marcha'; g.set = 0; const dx = gx - g.ax, dy = gy - g.ay, d = hyp(dx, dy), last = g.i >= g.path.length - 1, dash = g.corre ? RG.volta : last && g.ord == 'carga' ? 1.3 : 1, lag = g.corre && g.cc.pz ? Math.abs(g.x - g.ax) : hyp(g.x - g.ax, g.y - g.ay), v = g.sp * S * dash * (1 - .25 * g.fat) * (lag > 16 + 6 * S ? .35 : 1) * dt;
    if (d <= Math.max(v, 3)) { if (g.aj !== null) { g.ax = gx; g.ay = gy; return; } if (g.i < g.path.length) g.i++; else g.ax = gx, g.ay = gy; return; }
    const w = Math.atan2(dy, dx); if (Math.cos(w - g.ang) < .5) g.run *= .5; g.ang = turn(g.ang, w, dt * 2.6); const s = v; g.ax += dx / d * s; g.ay += dy / d * s; g.run += s; g.tr += s * (dash > 1 ? 1.5 : 1) * (g.t == 4 || g.t == 12 ? .6 : 1);
  }
  // Primeiro contato entre duas tropas: aviso de flanco e carga
  function meet(B, u, v) {
    const g = u.g_, h = v.g_; if (!g || !h || g.met[h.gid]) return; g.met[h.gid] = 1; const z = face(u, v), k = Math.min(1.2, g.n / Math.max(1, h.n) * 1.4);
    if (z) { note(B, z > 1 ? 'retaguarda' : 'flanco', g, { v: h.gid }); }
    if (g.run > RG.corrida * B.S * .5 && (RG.carga[g.t] || g.ord == 'carga')) { const brace = !z && (h.t == 10 || (FX[h.form] || {}).para); g.chg = B.t; g.brk = brace ? h.gid : null; if (brace) note(B, 'parada', h, { v: g.gid }); else note(B, 'carga', g, { v: h.gid }); }
  }
  // Regras dos chefes durante a luta. Tudo que aparece para o jogador vira nota em B.log: ergue, investida, tonto, furia
  function chiefs(B, dt) {
    const S = B.S, F = B.field; let br = 0, vivo = null;
    for (const u of B.u) if (u.bo) {
      if (u.bo == 'irmaos') { br++; if (u.hp > 0) vivo = vivo === null ? u : 0; }
      if (u.hp <= 0) continue; if (u.stun > 0) u.stun -= dt;
      if (u.bo == 'mae') {
        if ((u.bt = (u.bt ?? 5) - dt) > 0) continue; u.bt = 5;
        const D = B.u.filter(v => v.side == u.side && v.hp <= 0 && !v.big && (v.nr | 0) < 3); let k = Math.ceil(B.u.reduce((a, v) => a + (v.side == u.side && !v.big), 0) * .14);
        if (D.length) note(B, 'ergue', u.g_);
        while (k-- > 0 && D.length) { const v = D.splice(ri(D.length), 1)[0], g = v.g_; v.nr = (v.nr | 0) + 1; v.hp = v.max * .6; v.x = Math.max(4, Math.min(F.w - 4, u.x + (u.side ? -1 : 1) * (10 + R() * 18))); v.y = Math.max(3, Math.min(F.h - 3, u.y + (R() - .5) * 46)); v.tg = null; v.ch = 0; if (!g.n) { g.n = 1; g.st = 'marcha'; g.ax = g.x = v.x; g.ay = g.y = v.y; g.i = 99; g.ord = T[g.t].arc ? 'atira' : 'ataque'; g.wait = 0; } }
      }
      if (u.bo == 'touro' && !(u.stun > 0)) {
        if (u.inv > 0) {
          u.inv -= dt; u.x += u.ix * 125 * S * dt; u.y += u.iy * 125 * S * dt; u.walk += dt * 30; u.mvx = u.ix; u.mvy = u.iy;
          if (u.x < 8 || u.x > F.w - 8 || u.y < 8 || u.y > F.h - 8) u.inv = 0;
          u.x = Math.max(4, Math.min(F.w - 4, u.x)); u.y = Math.max(3, Math.min(F.h - 3, u.y));
          for (const v of B.u) { if (v.side == u.side || v.hp <= 0 || v.iv == u.n1 || hyp(v.x - u.x, v.y - u.y) > 15) continue; v.iv = u.n1;
            if (v.t == 10 && !face(u, v) || (FX[v.form] || {}).para) { u.inv = 0; u.stun = 3.5; note(B, 'tonto', v.g_, { v: u.gid }); break; }
            hurt(B, u, v, .8, face(u, v)); const s = (v.x - u.x) * -u.iy + (v.y - u.y) * u.ix < 0 ? -1 : 1; v.x += -u.iy * s * 7; v.y += u.ix * s * 7; }
        } else if ((u.bt = (u.bt ?? 3) - dt) <= 0) {
          let b = null; for (const k in B.g[1 - u.side]) { const g = B.g[1 - u.side][k]; if (g.n && (!b || g.n > b.n)) b = g; }
          if (b) { const x = b.x - u.x, y = b.y - u.y, d = hyp(x, y) || 1; u.bt = 6; u.ix = x / d; u.iy = y / d; u.inv = Math.min(2.4, d / (125 * S) + .4); u.n1 = (u.n1 | 0) + 1; note(B, 'investida', u.g_, { v: b.gid }); }
        }
      }
    }
    if (br > 1 && vivo && !B.furia) { B.furia = 1; note(B, 'furia', vivo.g_); }
  }
  function step(B, dt) {
    if (B.win !== null) return;
    B.t += dt; const L = B.u.filter(u => u.hp > 0), F = B.field, S = B.S;
    B.esc = L.some(u => u.side && !u.boss); // escolta viva protege o chefe na Guarda jurada
    { const c = [0, 0]; for (const u of L) c[u.side]++; B.nw = c; B.n0 = B.n0 || c; B.al = [c[0] / (B.n0[0] || 1), c[1] / (B.n0[1] || 1)]; }
    chiefs(B, dt); command(B); mesh(B, L);
    const DR = L.filter(u => u.t == 24); // tamborileiros marcam o ritmo de quem está perto
    for (const sd of [0, 1]) for (const k in B.g[sd]) { const g = B.g[sd][k]; g.rt = (B.su && B.su[sd] ? 1.4 : 1) * (B.rl[sd].voz && B.cmd.length && led(B, sd, g.x, g.y) ? 1.25 : 1); if (DR.length && g.n && g.t != 24) for (const d of DR) if (d.side == sd && hyp(d.x - g.x, d.y - g.y) < 60 * S) { g.rt *= 1.35; break; } }
    for (const sd of [0, 1]) for (const k in B.g[sd]) drive(B, B.g[sd][k], dt);
    for (const sd of [0, 1]) for (const k in B.g[sd]) { const g = B.g[sd][k]; g.hot = 0; g.vs = {}; g.c = Math.cos(g.ang); g.s = Math.sin(g.ang); }
    const G = B.gr;
    for (let i = 0; i < L.length; i++) {
      const u = L[i], g = u.g_; if (u.hp <= 0) continue;
      u.hit -= dt; u.atk -= dt; u.cd -= dt * g.rt; u.rt -= dt; if (u.stun > 0 || u.inv > 0) continue; let mx = 0, my = 0, sp = 0;
      {
        const fight = g.st == 'luta', arc = !!T[u.t].arc;
        if (!u.tg || u.tg.hp <= 0 || u.rt <= 0 || (u.tg.imm && B.esc)) {
          u.rt = .3 + R() * .2; let t = null; const cc = g.cc, solto = MODO.s() && !u.boss;
          const wp = cc ? u.wp ?? cc.p : 0; if (cc && g.fo && g.fo.n) { if (wp) { let bd = wp > 1 ? 1e9 : RG.desvia * S; for (const v of g.fo.u) if (v.hp > 0 && !(v.imm && B.esc)) { const d = hyp(v.x - u.x, v.y - u.y); if (wp > 1 || d < RG.desvia * S) { const c = preco(u, v, d); if (c < bd) bd = c, t = v; } } } }
          else if (solto && !arc && g.st != 'segura') { t = mira(B, u, 30); if (!t && g.fo && g.fo.n && hyp(g.fo.x - g.x, g.fo.y - g.y) < 105 * S) t = mira(B, u, 85 * S); }
          else t = seek(B, u, arc ? 16 : fight ? 44 : g.ord == 'segura' ? 26 : 32);
          if (!t && arc && g.fo && !(g.fo.boss && B.esc)) { let bd = 1e9; const E = g.fo.u; for (let k = 0; k < 7; k++) { const v = E[ri(E.length)]; if (v.hp > 0 && !(v.imm && B.esc)) { const d = hyp(v.x - u.x, v.y - u.y); if (d < bd) bd = d, t = v; } } }
          if (u.tg) u.tg.at = (u.tg.at | 0) - 1; if (t) t.at = (t.at | 0) + 1; u.tg = t;
        }
        const v = u.tg;
        if (v) {
          const dx = v.x - u.x, dy = v.y - u.y, d = hyp(dx, dy) || 1, reach = (arc ? u.r * S : u.r * 1.2) + (v.big ? 6 : 0), close = d < 52;
          if (close) { g.hot++; if (v.g_) g.vs[v.g_.gid] = (g.vs[v.g_.gid] || 0) + 1; }
          if (d <= reach) { if (u.cd <= 0 && !(arc && g.st == 'marcha' && g.ord != 'atira' && !close && g.i < g.path.length)) {
            u.cd = u.cd0; u.atk = .18; let k = 1 + (u.ch || 0); u.ch = 0;
            if (arc) { if (d < 20) hurt(B, u, v, k * RG.arqPerto); else B.pr.push({ x: u.x, y: u.y, sx: u.x, sy: u.y, g: v, a: u, m: k, t: 0, T: .15 + d / (260 * S), z: 0 }); }
            else {
              meet(B, u, v);
              if (g.chg !== undefined && B.t - g.chg < 1.5 && !u.cg) { u.cg = 1; if (g.brk === v.g_.gid) { if (!v.big) hurt(B, v, u, 1.5, 0); if (u.hp <= 0) continue; } else k += ((RG.carga[u.t] || 0) + (g.ord == 'carga' ? RG.cargaO : 0)) * (B.rl[u.side].espora ? 2 : 1) * (v.g_.set > 1.5 && !face(u, v) ? .3 : 1); }
              hurt(B, u, v, k); splash(B, u, v, (T[u.t].sweep || 1) - 1 + (u.big ? 2 : 0) + (u.sw || 0), k);
            } } }
          else if (!arc || close) { mx = dx / d; my = dy / d; sp = u.sp * (d > 20 ? Math.sqrt(S) : 1) * (u.vi || 1); }
        } 
        if (!sp && !(v && hyp(v.x - u.x, v.y - u.y) <= (arc ? u.r * S : u.r * 1.2) + (v.big ? 6 : 0))) {
          const z = sozinho(B, u, g); if (z) [mx, my, sp] = z;
          else if (fight && (g.ord != 'segura' || g.eng > .3) && !arc && g.fo) { const dx = g.fo.x - u.x, dy = g.fo.y - u.y, d = hyp(dx, dy) || 1; mx = dx / d; my = dy / d; sp = u.sp * Math.sqrt(S) * .8; }
          else if (!(arc && v && g.st != 'marcha')) { const A = MODO.s() && g.st == 'marcha' && !u.big ? (g.corre ? 11 : 3.5) * Math.min(1, B.t / 2) : 0, pz = g.corre && g.cc.pz && u.jy > 0, oy = u.oy * (g.corre ? .55 : 1), dx = g.ax + u.ox * g.c - oy * g.s - u.x + A * Math.sin(B.t * u.vi * 1.7 + u.oy * 1.3 + u.jx * 4), dy = (pz ? B.field.h - g.ay - u.ox * g.s - oy * g.c : g.ay + u.ox * g.s + oy * g.c) - u.y + A * Math.cos(B.t * u.vi * 1.4 + u.ox * 1.7 + u.jy * 4), d = hyp(dx, dy); if (d > 1.5) { mx = dx / d; my = dy / d; sp = (u.vi || 1) * Math.min(g.sp * S * 1.45 * (g.corre ? RG.volta : 1), d * 4 + 4); } }
        }
      }
      if (sp) { u.x += mx * sp * dt; u.y += my * sp * dt; u.walk += dt * sp * .3 / S; }
      u.mvx = mx; u.mvy = my;
      // Espaço entre companheiros
      const h = G.h[u.side], w = 11.5, ci = u.x / CE | 0, cj = u.y / CE | 0; let px = 0, py = 0;
      for (let j = Math.max(0, cj - 1), j1 = Math.min(G.W - 1, cj + 1); j <= j1; j++) for (let c = Math.max(0, ci - 1), c1 = Math.min(G.C - 1, ci + 1); c <= c1; c++) for (let k = h[j * G.C + c]; k >= 0; k = G.nx[k]) { const v = G.L[k]; if (v == u) continue; const ax = u.x - v.x, ay = u.y - v.y; if (ax > w || ax < -w || ay > w || ay < -w) continue; const e = hyp(ax, ay) || .1; if (e < w) px += ax / e * (w - e), py += (ay / e || .5) * (w - e); }
      if (px || py) { if (sp && u.tg && MODO.s() && px * mx + py * my < 0) { const k = (px * -my + py * mx) || u.jy, l = hyp(px, py) * .9 * (k < 0 ? -1 : 1); px += -my * l; py += mx * l; } // companheiro no caminho: contorna em vez de empurrar
        const e = hyp(px, py), m = Math.min(26 * dt * Math.min(e, 3) / e, 1); u.x += px * m; u.y += py * m; }
      u.x = Math.max(4, Math.min(F.w - 4, u.x)); u.y = Math.max(3, Math.min(F.h - 3, u.y));
    }
    const P = B.pr; B.pr = P.filter(p => { p.t += dt; const k = p.t / p.T; p.x = p.sx + (p.g.x - p.sx) * k; p.y = p.sy + (p.g.y - p.sy) * k; if (k >= 1) { hurt(B, p.a, p.g, p.m); splash(B, p.a, p.g, (p.a.big ? 2 : 0) + p.a.sw, p.m); return false; } return true; });
    // A luta só acaba quando um dos lados não tem mais ninguém de pé
    let a = false, b = false; for (const u of L) if (u.hp > 0) u.side ? b = true : a = true;
    if (!b) B.win = true; else if (!a) B.win = false;
  }
  // ================= CAMPANHA =================
  // Escala inimiga por batalha w (1, 2, 3...): nk = batalhas por dado extra, h/d = vida e dano (base e crescimento),
  // q/l = batalhas por qualidade e nível, b = chefe (base, por batalha), ini = ajuste por batalha (suaviza a entrada de cada dado extra), inf = ritmo após a 12ª
  const E = { z: 1.27, nk: 2.5, h: 1.06, hk: 1.08, d: 1.06, dk: 1.065, q: 9, l: 6, b: 1.5, bk: .27, ini: [.55, .68, .8, .92, .87, 1.04, 1.12, .99, .97, .87, .935, .985], inf: 1.1 };
  const LEN = 6, GOAL = 6; // batalhas por ato e por campanha
  const HZ = {
    nevoa:   { n: 'Névoa', d: 'Você tem 1 nova rolagem a menos' },
    silencio:{ n: 'Silêncio', d: 'Números iguais não dão qualidade' },
    fome:    { n: 'Fome', d: 'Suas tropas têm 15% menos vida' },
    furia:   { n: 'Fúria', d: 'O inimigo causa 15% mais dano' },
    maldicao:{ n: 'Maldição', d: 'Nenhum número traz comandante' },
    eclipse: { n: 'Eclipse', d: 'Tropas de número ímpar causam 35% menos dano' },
    ceifa:   { n: 'Ceifa', d: 'Seu dado com mais soldados perde um terço deles' },
    escolta: { n: 'Guarda jurada', d: 'O chefe não sofre dano enquanto a escolta dele viver' }
  };
  // Elites pesam nos números; chefes mudam qual rolagem vale a pena
  const HZE = ['nevoa', 'silencio', 'fome', 'furia'], HZB = Object.keys(BOSS), HZX = [...HZE, 'maldicao', 'eclipse', 'ceifa'];
  // O chefe é o próprio perigo: a regra dele aparece onde os perigos já aparecem (cartão da rota, aviso e topo da batalha)
  for (const k in BOSS) HZ[k] = { n: BOSS[k].n, d: BOSS[k].d };
  // Que chefe fecha cada ato. As dificuldades altas trocam os chefes de lugar
  const chief = (w, tier) => pick(['mae', 'cobrador', 'touro']);
  // Perigos duplos do último chefe (dificuldade 5): entradas prontas em HZ, fora das listagens
  for (const a of [...HZB, 'maldicao', 'eclipse', 'ceifa', 'escolta', 'silencio']) for (const b of HZE) if (a != b) Object.defineProperty(HZ, a + '+' + b, { value: { get n() { return tt('{0} e {1}', HZ[a].n, HZ[b].n); }, get d() { return HZ[a].d + '; ' + lc(HZ[b].d); } } });
  // Dificuldades: cada uma mantém as regras das anteriores e soma a sua
  const TIERS = [
    { n: 'Normal', d: 'Sem regras extras' }
  ];
  const shuf = a => a.map(v => [R(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  function enemy(w, el, tier, bo) {
    const boss = w % LEN == 0, n = Math.max(1, Math.min(9, 1 + Math.floor(w / E.nk)) - (boss ? 1 : 0));
    const pool = shuf(TYPES).slice(0, Math.min(3, 1 + Math.floor(n / 2))), dice = [];
    if (w > 3 && n > 1 && pool.length > 1 && R() < (w < 6 ? .45 : .7)) pool[pool.length - 1] = pick(FOES); // tropa que só o inimigo tem
    for (let i = 0; i < n; i++) dice.push({ t: pool[i % pool.length], q: Math.min(4, Math.floor((w + i) / E.q)), l: Math.floor((w + i) / E.l) });
    const tr = dice.map(d => ({ t: d.t, n: Math.max(2, Math.round((T[d.t].sz || d.t) * (.4 + R() * .35))) + d.l * Math.max(1, Math.round((T[d.t].sz || d.t) / 8)), x: d.l * Math.max(1, Math.round((T[d.t].sz || d.t) / 8)), q: d.q + (el ? 1 : 0) + (tier > 3 ? 1 : 0), why: [] }));
    if (boss) { bo = bo || chief(w, tier); const b = BOSS[bo]; for (let i = 0; i <= (b.dois | 0); i++) tr.push({ t: b.t, n: 1, q: tier > 3 ? 2 : 1, boss: (E.b + w * E.bk) * b.k, bo, why: [] }); }
    const z = E.z * (E.ini[w - 1] || 1) * E.inf ** Math.max(0, w - GOAL);
    tr.forEach((t, i) => t.gid = i); if (el && w > 3 && tr.length > 1) { const t = tr[0]; Object.assign(t, { hero: true, hs: t.t, esc: Math.max(1, t.n - 1), eq: t.q, n: 1 }); } // elites trazem um comandante
    const zz = tier > 8 && (el || boss) ? 1.12 : 1;
    return { tr, w, tier: tier | 0, sd: 1 + ri(1e9), m: { hp: E.h * z * E.hk ** (w - 1) * (tier > 5 ? 1.08 : 1) * zz, dmg: E.d * z * E.dk ** (w - 1) * (tier > 7 ? 1.08 : 1) * zz }, boss, form: w < 3 || R() < .4 ? 'linha' : pick(w < 6 ? ['cunha', 'muralha', 'cerco'] : ['cunha', 'muralha', 'cerco', 'dispersa', 'quadrado']) };
  }
  // tier (opcional): dificuldade; passe run.tier ao abrir um novo ato.
  // Mapa do ato: colunas alternam batalha e parada, com 3 trilhas que se cruzam; o chefe fecha o ato
  function map(act, tier) {
    tier |= 0;
    const L = [], last = LEN * 2 - 2;
    for (let c = 0; c <= last; c++) {
      if (c % 2 == 0) {
        const w = act * LEN + c / 2 + 1, boss = c == last, el = !boss && w > 2 && (tier > 1 || R() < .75) ? ri(3) : -1, el2 = tier > 1 && el >= 0 ? (el + 1 + ri(2)) % 3 : -1;
        L.push((boss ? [0] : [0, 1, 2]).map(i => { const e = !boss && (i == el || i == el2); let hz = boss ? chief(w, tier) : e && R() < .5 ? pick(w > LEN ? HZX : HZE) : null; const bo = hz; if (w == GOAL && tier > 4) { const a = hz; hz += '+' + pick(HZE.filter(x => x != a)); } return { k: boss ? 'boss' : e ? 'elite' : 'battle', w, en: enemy(w, e, tier, boss ? bo : null), hz }; }));
      } else {
        const p = []; if (c == (act ? 1 : 3) || c == 5 || c == last - 1) p.push('shop'); // no começo ainda não há ouro para loja
        while (p.length < 3) { const x = R(), k = x < .34 ? 'event' : x < .6 ? 'forge' : x < .82 ? 'chest' : 'shop'; if (!p.includes(k)) p.push(k); }
        L.push(shuf(p).map(k => ({ k })));
      }
    }
    L.forEach((col, c) => { const nx = L[c + 1]; if (nx) col.forEach((n, i) => { n.to = nx.length == 1 ? [0] : [i]; if (nx.length > 1) for (const j of [i - 1, i + 1]) if (j >= 0 && j < 3 && R() < .42) n.to.push(j); n.to.sort(); }); });
    return L;
  }
  // ---- Infinito: não há muro. A conta de força (power) subestima exércitos evoluídos: no ato 8 eles valem 1,7x a conta e no ato 25, quase 3x, e por isso
  // o infinito ficava fácil. Agora cada ato começa com batalhas de teste contra os inimigos do mapa, que acham a força em que a chance é meio a meio com
  // rolagens comuns (prova). Daí saem as batalhas: INF.r em cima disso, mais difícil a cada luta (sobe), com alguma folga para quem está acima da curva fixa (piso) e teto para quem está abaixo
  const INF = { piso: .85, teto: 1.06, r: .76, sobe: .0002, ate: 100, cede: .9, fixo: .1, elite: 1.15, boss: 1.06, tier: .015, gente: .75,
    ref: [[12, 1500], [24, 3700], [48, 15000], [96, 170000], [144, 780000]] };
  function refInf(w) { const L = INF.ref; let i = 0; while (i < L.length - 2 && w > L[i + 1][0]) i++; const [a, x] = L[i], [b, y] = L[i + 1]; return x * (w / a) ** Math.min(3.75, Math.log(y / x) / Math.log(b / a)); }
  // Força média do exército com os dados que ele tem, sem contar rolagens novas
  function forcaMedia(r, up) { const c = ctx({ ...r, phase: 'x' }), m = mods(up || {}, c); let s = 0; for (let k = 0; k < 24; k++) s += power(resolve(r.dice, r.dice.map((d, i) => 1 + (i * 7 + k * 5 + (k * i >> 1)) % d.t), c), m); return s / 24; }
  // Quantas vezes a força calculada o exército aguenta, medido em lutas curtas com poucos bonecos (o número deles não muda o resultado)
  function prova(r, up, L, P) {
    const c = ctx({ ...r, phase: 'x' }), m = mods(up || {}, c), T0 = TC(), Z = [.5, .35, .25, .2, .17, .15, .13, .12, .11, .1, .09, .08]; if (!T0 || !L.length) return 1.6; let lk = .4, s = 0;
    Z.forEach((z, i) => { const en = L[i % L.length].en, tr = resolve(r.dice, r.dice.map(d => 1 + ri(d.t)), c), k0 = { hp: 1.03, dmg: 1 }, k = Math.exp(lk) * P / power(en.tr, k0), mul = Math.min(1, 90 / (count(tr) + count(en.tr)));
      const B = battle(units(tr, m, 0, { mul, plan: T0.auto(tr, 'linha', null, {}) }), units(en.tr, { hp: k0.hp * k, dmg: k }, 1, { mul, plan: T0.enemy(en, undefined, true) })); while (B.win === null && B.t < 80) step(B, .1);
      lk += B.win ? z : -z; if (i > 5) s += lk; });
    return Math.max(.8, Math.min(8, Math.exp(s / 6)));
  }
  // Refaz a força das batalhas do infinito que ainda não foram lutadas. aqui: inclui a batalha de agora
  function ajusta(r, up, aqui) {
    if (!r.dice.length || !r.map.some(c => c.some(n => n.w > GOAL))) return; const c = ctx({ ...r, phase: 'x' }), P = forcaMedia(r, up), Np = Array.from({ length: 6 }, (_, k) => resolve(r.dice, r.dice.map((d, i) => 1 + (i * 7 + k * 5) % d.t), c).reduce((a, t) => a + t.n + (t.esc | 0), 0)).reduce((a, b) => a + b) / 6, w0 = Math.max(GOAL, r.w), K = prova(r, up, r.map.flat().filter(n => n.k == 'battle' && n.w > GOAL), P);
    r.map.forEach((col, x) => col.forEach((n, y) => { if (!n.en || n.w <= GOAL || x < r.pos[0] || x == r.pos[0] && !(aqui && y == r.pos[1])) return; desfaz(n);
      const en = n.en, k0 = { hp: 1.03, dmg: 1 }, cr = refInf(n.w), f = n.k == 'boss' ? INF.boss : n.k == 'elite' ? INF.elite : en.f || .86 + R() * .3, Ne = en.tr.reduce((a, t) => a + t.n + (t.esc | 0), 0), g = Np * INF.gente / Ne;
      if (g > 1) for (const t of en.tr) if (!t.boss) { if (t.hero) t.esc = Math.max(1, Math.round(t.esc * g)); else t.n = Math.round(t.n * g); t.x = Math.round((t.x | 0) * g); }
      const Pw = P * (cr / refInf(w0)) ** .9, alvo = Pw * Math.max(INF.piso, Math.min(INF.teto, (cr / Pw) ** INF.fixo)) * K * (INF.r + INF.sobe * Math.min(INF.ate, n.w - GOAL)) * (1 + INF.tier * (r.tier | 0)) * f, k = alvo / power(en.tr, k0);
      en.f = f; en.m = { hp: k0.hp * k, dmg: k0.dmg * k }; }));
    r.aj = 2; r.kf = K;
  }
  const paths = r => { const c = r.pos[0] + 1; return r.map[c] ? (r.pos[0] < 0 ? [0, 1, 2] : r.map[r.pos[0]][r.pos[1]].to).map(i => [c, i]) : []; };
  // Relíquias, bônus de situação e perigos viram um só contexto para as contas
  const ctx = (r, hz) => ({ ...r.rel, _n: r.dice.length, _lost: r.lost || 0, _ban: r.ban, _inf: r.inf || 0, _gold: r.gold || 0, _rr: r.tempo || 0, _hz: hz || null, _gen: r.gen || null, _nr: Object.keys(r.rel).length, _rl: r.phase == 'roll' && r.faces ? r.rr : undefined });
  // novas rolagens já usadas na batalha de agora
  const used = (up, c) => c._rl === undefined ? 0 : Math.max(0, rerolls(up, c) - c._rl);
  // Reforços com que cada primeiro dado já começa: iguala a chance de vencer a campanha (medido com 100 campanhas por dado)
  const START = { 4: 0, 6: 1, 8: 0, 10: 1, 12: 2, 20: 3 };
  const starters = () => shuf(TYPES).slice(0, 3).sort((a, b) => a - b).map(t => ({ k: 'die', t, l: START[t] * lvlUp({ t }) }));
  const newRun = (up, tier = 0, gen = null) => ({ gen, tier: tier | 0, act: 0, map: map(0, tier), pos: [-1, 0], w: 1, ban: 3 + (up.band || 0) - ((tier | 0) > 2 ? 1 : 0), gold: cofre(up.bolsa), rel: {}, lost: 0, inf: 0, got: 0, dice: [], of: starters(), phase: 'pick' });
  const mods = (up, c) => { let k = 1, h = 1; if (c.solitario && c._n <= 3) k *= 1.2; k *= 1 + .02 * (c._inf || 0); if (c.soldo) k *= 1 + .02 * Math.min(10, Math.floor((c._gold || 0) / 5)); if (on(c._hz, 'fome')) h = .85; const us = used(up, c); if (on(c._hz, 'cobrador')) k *= Math.max(.4, 1 - .08 * us); if (c.ampulheta && !us) k *= 1.25; if (c.pobreza && (c._gold || 0) < 15) k *= 1.2; if (c.arauto && c._n > 5) k *= 1.12; if (c.negro && c._ban === 1) k *= 1.3; if (c.relicario) k *= 1 + .03 * (c._nr || 0); const fb = c.febre ? 1 + .05 * us : 1; return { hp: (1 + bonus(up.vida)) * k * h, dmg: (1 + bonus(up.dano)) * k * fb * (c.vinganca ? 1 + .15 * (c._lost || 0) : 1), rel: c, up }; };
  const foe = (en, hz) => hz ? { ...en.m, dmg: en.m.dmg * (on(hz, 'furia') ? 1.15 : 1), esc: on(hz, 'escolta') } : en.m;
  const rerolls = (up, c) => Math.max(0, 2 + (c._rr || 0) + (up.mao || 0) + (c.chumbo ? 1 : 0) + (c.febre ? 1 : 0) + (c._gen == 'ilda' ? 1 : 0) + (c.vazio && c._n < 5 ? 1 : 0) - (on(c._hz, 'nevoa') ? 1 : 0));
  const glory = (w, win, up, rel, tier) => Math.round((win ? 4 + 2 * Math.min(w, GOAL) + .5 * Math.max(0, w - GOAL) + (w % LEN ? 0 : 14) : 2 + Math.min(w, GOAL) + .25 * Math.max(0, w - GOAL)) * (1 + .2 * (up.ouro || 0)) * (rel.tributo ? 1.5 : 1) * (1 + .25 * (tier | 0)));
  // Vitória: devolve o ouro ganho e aplica o crescimento permanente das relíquias. Chamar uma vez por vitória.
  function loot(r, node, faces) {
    let g = 5 + Math.floor(node.w / 2) + (node.k == 'boss' ? 10 : node.k == 'elite' ? 7 : 0) - ((r.tier | 0) > 6 ? 2 : 0);
    if (r.rel.juros) g += Math.min(6, Math.floor(r.gold / 8));
    if (r.rel.tributo) g += 2;
    if (r.rel.sobra) g += 3 * (r.rr || 0);
    if (r.gen == 'ilda') g += r.rr || 0;
    if (r.rel.caca && (node.k == 'elite' || node.k == 'boss')) g += 8;
    if (r.div) { const x = Math.min(r.div, g); g -= x; r.div -= x; } // dívida com o usurário
    if (r.rel.bolsao) g += 3 * Object.values(sizes(groups(r.dice, faces, r.rel))).filter(n => n > 1).length;
    r.dice.forEach((d, i) => { if (d.r && d.r.id == 'fortuna' && faces[i] > d.t / 2) g += 2 * d.r.l; });
    if (r.rel.lenda) { const c = ctx(r, node.hz), h = r.dice.map((d, i) => isHero(d, faces[i], c)); r.dice.forEach((d, i) => { if (h[i]) d.l += lvlUp(d); }); }
    if (r.rel.coveiro && (r.rel.coveiro = r.rel.coveiro % 2 + 1) == 1) { const d = r.dice[faces.indexOf(Math.min(...faces))]; d.l += lvlUp(d); }
    if (r.rel.dizimo) g += r.dice.length >> 1;
    if (r.rel.trofeu && node.k == 'boss') r.dice.forEach(d => d.q++);
    if (r.rel.aprendiz && (r.rel.aprendiz = r.rel.aprendiz % 2 + 1) == 1) r.dice[r.dice.length - 1].q++;
    if (r.rel.bigorna && node.k == 'elite') r.dice.reduce((a, d) => d.q > a.q ? d : a).q++;
    return g;
  }
  const lvlUp = d => Math.max(1, Math.round(d.t / 5));
  // Só oferece o que pode funcionar com os dados atuais. Relíquia sem regra aqui serve sempre.
  const some = (...t) => r => r.dice.some(d => t.includes(d.t)), kinds = r => new Set(r.dice.map(d => d.t)).size;
  const heroic = r => r.rel.coroa || r.dice.some(d => d.t < 10 || (d.r && d.r.id == 'brasao'));
  // O jogo base não tem flanco, formação nem setas. Isso é da DLC tática: ela liga TAT e o modo Tático (ver DLC.md)
  const DLC = root.DLC || (typeof process == 'object' && process.env && process.env.DLC ? { tatica: 1 } : {}), TAT = ['mapas', 'forma', 'flanco', 'tatica'];
  const UP0 = { ...UP }; if (!DLC.tatica) for (const k of TAT) delete UP[k]; // UP0: preços de tudo, para devolver a glória de quem já tinha comprado
  const MODO = { s: () => !DLC.tatica }; // o jogo diz aqui se está no modo Simples
  const FIT = {
    presas: some(12), fogo: some(8), foice: some(20), enxame: some(12, 20), cova: some(12, 20), nobreza: some(4, 6),
    vinganca: r => r.lost > 0, amarra: r => r.dice.length > 1, espelho: r => r.dice.length > 1, gemeos: r => r.dice.length > 1, bolsao: r => r.dice.length > 1,
    balanca: r => r.dice.length > 2, mascara: r => r.dice.length > 1 && kinds(r) > 1,
    trio: r => r.dice.length > 2, escada: r => r.dice.length > 2, mista: r => r.dice.length > 2 && kinds(r) > 2,
    heroi: heroic, juramento: heroic, lenda: heroic, linhagem: r => heroic(r) && r.dice.length > 1,
    aljava: some(8), flecha: some(8), voz: heroic, sucessor: heroic, espora: some(4, 12), irmandade: r => kinds(r) < r.dice.length || r.dice.length < 3, fileira: r => r.dice.length > 2, ancora: r => r.dice.length > 1, torto: r => r.dice.length > 1, treze: r => r.dice.length > 1,
    ferradura: some(4), hasta: some(10), amolar: some(6), pao: some(20), guarda: heroic, corvo: r => r.dice.length > 1, mortalha: r => r.dice.length > 1, corrente: r => r.dice.length > 1, remendo: r => r.dice.length > 1, dizimo: r => r.dice.length > 1, arauto: r => r.dice.length > 3, negro: r => r.ban < 3,
    mare: r => r.dice.reduce((a, d) => a + d.t, 0) >= 36, solitario: r => r.dice.length < 4, vazio: r => r.dice.length < 4
  };
  const fits = (r, id) => !FIT[id] || !!FIT[id](r);
  // Banidos e travados. Chave do item: relic:chumbo, rune:gemea, die:4. Só esses três podem ser banidos
  const key = o => o.k + ':' + (o.id || o.t || ''), banned = (r, o) => !!(r.ban_it && r.ban_it.includes(key(o))), bannable = o => o.k == 'relic' || o.k == 'rune' || o.k == 'die';
  const banLeft = (r, up = {}) => 1 + (up.selo | 0) - (r.ban_it || []).length, keepMax = (up = {}) => 1 + (up.selo | 0);
  const same = (a, b) => a && b && key(a) == key(b) && a.i === b.i;
  // Tipos de dado: sempre sobram ao menos três para sortear; runas, ao menos quatro
  const canBan = (r, o, up) => bannable(o) && !o.sold && !banned(r, o) && banLeft(r, up) > 0 && !(o.k == 'die' && (r.ban_it || []).filter(k => k.startsWith('die')).length > 2) && !(o.k == 'rune' && (r.ban_it || []).filter(k => k.startsWith('rune')).length > 3);
  function banItem(r, o, up) { if (!canBan(r, o, up)) return false; (r.ban_it = r.ban_it || []).push(key(o)); r.keep = (r.keep || []).filter(x => key(x) != key(o)); r.of = (r.of || []).map(x => x && x.k && key(x) == key(o) ? { ...x, sold: true, banned: true } : x); return true; }
  const isKept = (r, o) => (r.keep || []).some(x => same(x, o));
  // Trava ou solta; devolve true se ficou travado
  function keepItem(r, o, up) { r.keep = r.keep || []; if (isKept(r, o)) { r.keep = r.keep.filter(x => !same(x, o)); return false; } if (o.sold || r.keep.length >= keepMax(up)) return false; const { sold, ...c } = o; r.keep.push(c); return true; }
  // Fusão: dois dados do mesmo tipo viram um. Soma qualidade e reforços, ganha +1 qualidade e +2 reforços. rune: 'i', 'j' ou o id da runa que fica; runas iguais somam os níveis
  const canFuse = r => { const o = []; r.dice.forEach((a, i) => r.dice.forEach((b, j) => { if (j > i && a.t == b.t) o.push([i, j]); })); return o; };
  function meld(a, b, rune) { a.q = (a.q || 0) + (b.q || 0) + 1; a.l = (a.l || 0) + Math.round((b.l || 0) / lvlUp(b)) * lvlUp(a); if (b.r) a.r = !a.r ? b.r : a.r.id == b.r.id ? { id: a.r.id, l: a.r.l + b.r.l } : rune == 'j' || rune === b.r.id ? b.r : a.r; return a; }
  const fusePreview = (r, i, j, rune) => { const a = r.dice[i], b = r.dice[j]; if (!a || !b || i == j || a.t != b.t) return null; const c = meld({ ...a }, b, rune); c.l += FUSE * lvlUp(c); return c; };
  function fuse(r, i, j, rune) { const c = fusePreview(r, i, j, rune); if (!c) return null; r.dice[i] = c; r.dice.splice(j, 1); const cut = a => Array.isArray(a) && a.length > j ? a.splice(j, 1) : 0; cut(r.faces); cut(r.lock); r.plan = null; r.keep = (r.keep || []).filter(o => o.i === undefined); (Array.isArray(r.of) ? r.of : []).forEach(o => { if (o && o.i !== undefined) { if (o.i == j) o.i = i; if (o.i > j) o.i--; } }); return r.dice[i > j ? i - 1 : i]; }
  const FUSE = 2;
  // Raridade: 0 comum, 1 rara, 2 lendária. Sorte desloca a chance. min é respeitado; sem opção, devolve null.
  function relic(r, up, min = 0, not = []) {
    const s = .08 * sina(up.sorte), x = R(), want = Math.max(min, x < .07 + s * .5 ? 2 : x < .34 + s ? 1 : 0);
    const all = Object.keys(RELICS).filter(k => !r.rel[k] && !not.includes(k) && !banned(r, { k: 'relic', id: k }) && RELICS[k].r >= min), good = all.filter(k => fits(r, k));
    for (const pool of [good, all]) for (const q of [want, want - 1, want + 1, 0, 1, 2]) { const p = pool.filter(k => RELICS[k].r == q); if (p.length) return pick(p); }
    return null;
  }
  // Runas que dependem de vizinho não aparecem para quem tem um dado só
  const rune = r => ({ k: 'rune', id: pick(Object.keys(RUNES).filter(k => !banned(r, { k: 'rune', id: k })).filter(k => r.dice.length > 1 || (k != 'comando' && k != 'gemea' && k != 'eco')).filter(k => r.dice.length > 2 || k != 'martir')) });
  function offers(r, up, node) {
    const o = [], used = new Set(), n = r.dice.length, add = x => { const k = x.k + (x.id || '') + (x.i ?? ''); if (!used.has(k)) used.add(k), o.push(x); };
    if (n == 1 && node.w == 2) for (const t of shuf(TYPES).slice(0, 2)) if (!banned(r, { k: 'die', t }) && o.length < 1) add({ k: 'die', t }); // segundo dado garantido entre os espólios da batalha 2
    if (node.k != 'battle') { const id = relic(r, up, node.k == 'boss' ? 1 : 0); if (id) add({ k: 'relic', id }); }
    if (node.k == 'boss' && n < 8) add({ k: 'die', t: pick(TYPES) });
    for (let g = 0; o.length < 3 && g < 60; g++) { const x = R(); add(x < .34 ? { k: 'lvl', i: ri(n) } : x < .6 ? { k: 'forge', i: ri(n) } : x < .8 ? rune(r) : { k: 'gold', g: 6 + Math.floor(node.w / 2) }); }
    return o;
  }
  // Aposta antes de rolar: paga 10 de ouro, o inimigo fica 20% mais forte e a vitória dá duas recompensas
  const BET = { g: 10, k: 1.2 };
  const forte = en => ({ ...en, m: { ...en.m, hp: en.m.hp * BET.k, dmg: en.m.dmg * BET.k } });
  function aposta(r, node) { if (r.gold < BET.g || node.bet) return false; r.gold -= BET.g; node.bet = node.en.m; node.en = forte(node.en); return true; }
  // Derrota no infinito: custa o estandarte, mas a mesma batalha volta 10% mais fraca. Assim nenhuma luta vira muro
  const cede = node => { if (node.w > GOAL && node.en && node.en.m) node.en = { ...node.en, m: { ...node.en.m, hp: node.en.m.hp * INF.cede, dmg: node.en.m.dmg * INF.cede } }; };
  const desfaz = node => { if (node.bet) { node.en = { ...node.en, m: node.bet }; delete node.bet; } };
  // Revanche: dois mercenários à escolha, por uma luta só. O primeiro é o tipo que melhor enfrenta este inimigo
  const MERC = 12;
  function revanche(r, node) { const L = node.en.tr, W = t => L.reduce((a, e) => { const n = (e.hero ? e.esc | 0 : 0) + e.n; return a + n * ((beats(t, e.t) ? 1 : 0) - (beats(e.t, t) ? 1 : 0)); }, 0), S0 = shuf(TYPES).sort((a, b) => W(b) - W(a)); return [S0[0], pick(S0.slice(1, 4))]; }
  const mercenario = (r, t) => { r.gold -= MERC; r.dice.push({ t, q: 0, l: 0, m: 1 }); };
  function dispensa(r) { for (let i = r.dice.length - 1; i >= 0; i--) if (r.dice[i].m) { r.dice.splice(i, 1); for (const k of ['faces', 'lock']) if (r[k] && r[k].length > i) r[k].splice(i, 1); } }
  // A ordem dos dados só importa para algumas runas e relíquias: mede se alguma troca muda a força
  const ordem = r => { const n = r.dice.length; if (n < 2) return false; if (r.rel.aprendiz) return true; const c = ctx({ ...r, phase: 'x' }), P = (D, F) => power(resolve(D, F, c), {}), sw = (a, i, j) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };
    for (let k = 0; k < 4; k++) { const F = r.dice.map((d, i) => 1 + (i * 7 + k * 5 + 3) % d.t), v = P(r.dice, F); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(P(sw(r.dice, i, j), sw(F, i, j)) / v - 1) > .004) return true; } return false; };
  function shop(r, up) {
    const o = [], n = r.dice.length, i = ri(n), j = ri(n), a = relic(r, up), b = relic(r, up, 0, [a]);
    if (n < 8) for (const t of shuf(TYPES.filter(t => !banned(r, { k: 'die', t }))).slice(0, 2)) o.push({ k: 'die', t, p: 4 + 7 * n - 2 * (up.recruta || 0) });
    for (const id of [a, b]) if (id) o.push({ k: 'relic', id, p: [14, 20, 30][RELICS[id].r] });
    o.push({ ...rune(r), p: 11 }, { k: 'lvl', i, p: 8 }, { k: 'forge', i: j, p: 10 + 4 * r.dice[j].q }, { k: 'ban', p: 16 + Math.round(.6 * Math.max(0, r.w - GOAL)) });
    // Itens travados voltam no lugar de um item parecido, com o preço de quando foram travados
    const K = (r.keep || []).filter(x => !(x.k == 'die' && n > 7) && !(x.k == 'relic' && r.rel[x.id]) && !(x.i !== undefined && x.i >= n)); r.keep = K;
    const s = pick(o); s.sale = true; s.p = Math.ceil(s.p / 2);
    if ((r.tier | 0) > 0) o.forEach(x => x.p = Math.ceil(x.p * 1.25));
    if (r.rel.cupom) o.forEach(x => x.p = Math.ceil(x.p * .75));
    for (const x of K) { const e = o.findIndex(y => !y.kept && key(y) == key(x)), j = e >= 0 ? e : o.findIndex(y => !y.kept && y.k == x.k), z = { ...x, kept: true }; j >= 0 ? o[j] = z : o.unshift(z); }
    return o;
  }
  const worth = d => d.q * 3 + d.l / lvlUp(d) + (d.r ? 3 * d.r.l : 0), legends = r => Object.keys(RELICS).some(k => RELICS[k].r == 2 && !r.rel[k]), lesser = r => Object.keys(r.rel).filter(k => RELICS[k] && RELICS[k].r < 2);
  // Eventos: cada opção pode ter condição (ok) e devolve o que aconteceu
  const nm = d => 'd' + d.t + ' ' + T[d.t].n;
  const EV = {
    altar: { n: 'Altar de sangue', d: 'Ossos antigos pedem um estandarte em troca de poder.', o: [
      { n: 'Entregar um estandarte', d: 'Perde 1 estandarte e ganha uma relíquia rara ou melhor', ok: r => r.ban > 1, f: (r, up) => { r.ban--; r.lost = (r.lost || 0) + 1; const id = relic(r, up, 1); if (id) r.rel[id] = 1; return id ? tt('Você recebeu {0}.', RELICS[id].n) : tt('O altar ficou em silêncio.'); } },
      { n: 'Virar as costas', d: 'Nada acontece', f: () => tt('Você seguiu viagem.') }] },
    mercenarios: { n: 'Mercenários na estrada', d: 'Eles lutam por ouro, ou treinam seus homens por uma refeição.', o: [
      { n: 'Contratar por 12 de ouro', d: 'Ganha um dado sorteado', ok: r => r.gold >= 12 && r.dice.length < 8, f: r => { r.gold -= 12; const t = pick(TYPES); r.dice.push({ t, q: 0, l: 0 }); return tt('Um d{0} entrou no seu exército.', t); } },
      { n: 'Pedir treinamento', d: 'Reforça um dado sorteado', f: r => { const d = pick(r.dice); d.l += lvlUp(d); return tt('O {0} foi reforçado.', nm(d)); } }] },
    ossuario: { n: 'Ossuário', d: 'Um dado seu pode descansar aqui. Os outros herdam a força dele.', o: [
      { n: 'Sacrificar o dado mais fraco', d: 'Perde o dado com menos melhorias; os outros ganham +1 qualidade', ok: r => r.dice.length > 2, f: r => { const m = r.dice.reduce((a, d) => worth(d) < worth(a) ? d : a); r.dice.splice(r.dice.indexOf(m), 1); r.dice.forEach(d => d.q++); return tt('O {0} foi sacrificado.', nm(m)); } },
      { n: 'Saquear as tumbas', d: 'Ganha 8 de ouro', f: r => { r.gold += 8; return tt('Você saiu com {0} de ouro.', 8); } }] },
    aposta: { n: 'Jogador encapuzado', d: 'Ele balança dois ossos na mão e sorri.', o: [
      { n: 'Apostar 8 de ouro', d: 'Metade das vezes você ganha 20', ok: r => r.gold >= 8, f: r => { if (R() < .5) { r.gold += 12; return tt('Você ganhou a aposta: +12 de ouro no total.'); } r.gold -= 8; return tt('Os ossos caíram contra você: -8 de ouro.'); } },
      { n: 'Recusar', d: 'Ele joga 3 moedas aos seus pés', f: r => { r.gold += 3; return tt('+{0} de ouro.', 3); } }] },
    ferreiro: { n: 'Ferreiro cego', d: 'Ele forja pelo som, e nem sempre acerta o aço.', o: [
      { n: 'Confiar no martelo', d: 'Metade das vezes +2 qualidade num dado; na outra metade, perde 1 (mínimo 0)', f: r => { const d = pick(r.dice), g = R() < .5; d.q = Math.max(0, d.q + (g ? 2 : -1)); return tt(g ? 'O {0} ganhou 2 de qualidade.' : 'O {0} perdeu 1 de qualidade.', nm(d)); } },
      { n: 'Vender sucata', d: 'Ganha 6 de ouro', f: r => { r.gold += 6; return tt('+{0} de ouro.', 6); } }] },
    caravana: { n: 'Caravana abandonada', d: 'Só dá tempo de carregar uma coisa.', o: [
      { n: 'Levar o cofre', d: 'Ganha 10 de ouro', f: r => { r.gold += 10; return tt('+{0} de ouro.', 10); } },
      { n: 'Levar a pedra gravada', d: 'Uma runa sorteada é gravada num dado sorteado e substitui a que houver', f: r => { const d = pick(r.dice), x = rune(r); engrave(d, x.id); return tt('Runa {0} gravada no {1}.', RUNES[x.id].n, nm(d)); } }] },
    vila: { n: 'Vila sitiada', d: 'Eles podem costurar uma bandeira, ou pagar para você ir embora.', o: [
      { n: 'Comprar mantimentos para eles', d: 'Paga 12 de ouro e ganha 1 estandarte', ok: r => r.gold >= 12, f: r => { r.gold -= 12; r.ban++; return tt('A vila costurou um estandarte para você.'); } },
      { n: 'Saquear a vila', d: 'Ganha 24 de ouro e perde 1 estandarte', ok: r => r.ban > 1, f: r => { r.gold += 24; r.ban--; r.lost = (r.lost || 0) + 1; return tt('+24 de ouro, mas um estandarte ficou nas cinzas.'); } },
      { n: 'Cobrar pedágio', d: 'Ganha 6 de ouro', f: r => { r.gold += 6; return tt('+{0} de ouro.', 6); } }] },
    encruzilhada: { sc: 'road', n: 'Encruzilhada', d: 'A coluna pode dar meia-volta aqui. Quem estava atrás vai na frente.', o: [
      { n: 'Inverter a marcha', d: 'A ordem dos seus dados se inverte, e o novo primeiro dado ganha +1 qualidade', ok: r => r.dice.length > 1, f: r => { r.dice.reverse(); r.dice[0].q++; return tt('Agora o {0} vai na frente, com +1 qualidade.', nm(r.dice[0])); } },
      { n: 'Dividir o exército', d: 'Perde o último dado e ganha 1 estandarte', ok: r => r.dice.length > 2, f: r => { const d = r.dice.pop(); r.ban++; return tt('O {0} seguiu outra estrada e deixou um estandarte.', nm(d)); } },
      { n: 'Seguir a placa', d: 'Ganha 5 de ouro', f: r => { r.gold += 5; return tt('+{0} de ouro.', 5); } }] },
    ponte: { sc: 'road', n: 'Ponte quebrada', d: 'O rio está cheio e do outro lado há tambores.', o: [
      { n: 'Pagar a balsa', d: 'Paga 14 de ouro e todos os seus dados ganham um reforço', ok: r => r.gold >= 14, f: r => { r.gold -= 14; r.dice.forEach(d => d.l += lvlUp(d)); return tt('Todos chegaram secos e reforçados.'); } },
      { n: 'Atravessar a nado', d: 'Metade das vezes todos os dados ganham um reforço; na outra metade, o último dado perde os reforços', f: r => { if (R() < .5) { r.dice.forEach(d => d.l += lvlUp(d)); return tt('A correnteza ajudou: todos os dados foram reforçados.'); } const d = r.dice[r.dice.length - 1]; d.l = 0; return tt('O rio levou os reforços do {0}.', nm(d)); } },
      { n: 'Dar a volta', d: 'Nada acontece', f: () => tt('Você seguiu viagem.') }] },
  };
  // Mesma runa no mesmo dado sobe de nível; runa diferente substitui
  const engrave = (d, id) => d.r = d.r && d.r.id == id ? { id, l: d.r.l + 1 } : { id, l: 1 };
  const LVL = 2; // reforços que um prêmio ou item de loja dá
  function take(r, o, target) {
    if (o.p && r.keep) r.keep = r.keep.filter(x => !same(x, o));
    if (o.k == 'die') r.dice.push({ t: o.t, q: 0, l: o.l || 0 });
    if (o.k == 'lvl') { const d = r.dice[target ?? o.i]; d.l += LVL * lvlUp(d); }
    if (o.k == 'forge') { const d = r.dice[target ?? o.i]; d.q++; d.l += lvlUp(d); }
    if (o.k == 'rune') engrave(r.dice[target], o.id);
    if (o.k == 'relic') r.rel[o.id] = 1;
    if (o.k == 'gold') r.gold += o.g;
    if (o.k == 'ban') r.ban++;
  }
  const qn = q => QN[q] || QN[5] + ' +' + (q - 5);
  if (LG) LG.bind(T, BOSS, GENS, RELICS, RUNES, UP, HZ, EV, FORMS, TIERS, QN);
  Object.defineProperty(HZ, 'escolta', { enumerable: false }); // só campanhas antigas ainda têm; fora das listas e das conquistas
  root.Sim = { cede, DLC, TAT, UP0, MODO, E, START, GENS, bonus, cofre, sina, raio, used, BOSS, FOES, bossOf, beats, FORMS, FX, flat, TIERS, T, TYPES, QN, qn, RG, field, gaps, count, canFuse, fuse, fusePreview, canBan, banItem, banLeft, keepItem, keepMax, isKept, itemKey: key, RELICS, RUNES, UP, HZ, EV, LEN, GOAL, cost, roll, resolve, stat, power, units, battle, step, map, paths, ctx, newRun, mods, foe, rerolls, glory, loot, lvlUp, fits, groups, relic, offers, shop, take, LVL, FUSE, BET, MERC, INF, ajusta, forcaMedia, forte, aposta, desfaz, revanche, mercenario, dispensa, ordem };
})(typeof module == 'object' ? module.exports : window);
