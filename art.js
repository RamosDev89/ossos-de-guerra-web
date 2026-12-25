/* art.js: ícones e ilustrações em pixel art, originais, desenhados em código.
   API: Art.relic, Art.up, Art.hazard, Art.form (canvas, id) e Art.scene(canvas, id, seed). */
(function(root){
  'use strict';
  // Paleta dos ícones: mesmas letras do PAL do jogo, mais algumas sombras e brasas
  const P={k:'#120c0d',a:'#fff3d6',b:'#cdbd9c',c:'#8f7b62',g:'#e0b04f',G:'#8a6426',s:'#cfd6da',S:'#7b858b',D:'#465058',r:'#c9443c',R:'#7a1f22',m:'#5fc0aa',M:'#2f6b62',w:'#94703f',W:'#5b4128',n:'#38261f',o:'#d9793a',l:'#f4d58a',p:'#4a3850',q:'#8d7393'};
  // Moldura e fundo por raridade: osso, aço, ouro
  const FR=[['#8f7b62','#5a4c3e','#2b1d1c'],['#8fb9d6','#456a86','#1a2430'],['#f0c75e','#a06f2c','#33230f']];
  // Relíquias: raridade seguida da grade 16x16 (linhas separadas por barra)
  const REL={
    chumbo:'1||......SSSS|....SSssssSS|..SSsssksssssS|.SssssssssskssS|.DSSsskssssSSDD|.DSDSSsssSSDDDD|.SSSSDSSSDDDkDD|.SSkSSSDDDDDDDD|.SSSSSSDDDDDDDD|.SSSSkSDDkDDDDD|.SSSSSSDDDDDkDD|..SSSSSDDDDDDD|....SSSDDDDD|......SDDD',
    couraca:'0||..SS........SS|.SssS......SsSD|.SsssSk..kSssSD|.SssssSSSSsssSD|..SssssSDssssD|..SsassSDsssSD|..SsassSDsksSD|..SsassSDskSSD|..SssssSDkssSD|...SsssSDsSSD|...SssSSDSSSD|...GGGGggGGGG|...SSSSSSSSDD|..SSkSSkSDkDDD|..SS.SS.SD.DD',
    tambor:'0|............ww|.aa........wW|.aaw......wW|...wW....wW|....wWaawWaa|..aabbbbbbbbaa|.abbbbbbbbbbbbc|.GaabbbbbbbbccG|.RGGaabbbbccGGR|.RrkGGGGGGGGkRR|.RrakrraRrrkaRR|.RrrakaRrkakRRR|.RrrraRrrrakRRR|.GgkrrrrrrRRkGG|..GGgggggGGGGG|....GGGGGGGG',
    fogo:'0|.......o|......oo..o|..o...olo.oo|..oo.oolo.olo|.oloolllooollo|.olloolsloolllo|.ollllsssllallo|..olllsSsllllo|..oollsSsSllo|...oossSsSSoo|....ssSSSSSD|....sS.wW.SD|.......wW|.......wW|......cwWc|......cwWc',
    tributo:'0||....aabbbbbc|...aabbbbbbcc|..aabbbbbbbbcc|..abbbbbbbbbbc|..bggggbbggggc|..glggGkkglggG|..ggggGkkggggG|..bgGGkbbkgGGc|..cbkkbkkbkkcc|...ccbbkkbbcc|....bbbbbbbc|....bkbkbkbc|....bkbkbkbc|.....bbbbbc',
    vinganca:'1|.......gG|.......GG|.......wW|....gGGggGGG|.......sS|.rrrrrrsSrrrrR|.rrrrrksSkrrRR|.rRrrrksSkrrRR|.rrrrrrsSrrRRR|.rrRrrrsSrrrRR|.rrrrrRsSrrRR|.rR.rrRsSRrRR|.r..rR.sSR.R|....r..sS..R|.......sS|.......S',
    infinito:'2|.....gggggg|...ggGGGGGggg|..gGG..s...GGg|.gG....sS...lgg|.gG....sS...gkgg|gG.....sS...rggg|gG.....sS....rr|gG.....sS|gG.....sS.....g|gG.....sS.....gG|gG...GGggGG...gG|.gG....wW....gG|.gG....wW....gG|..gGG..GG..GGG|...ggGG..GGgG|.....gggggG',
    fenix:'1|............lo|..........ollo|.........olloo|........olllor|.......olaolor|......orlaloor|.....oorlalor|.....orlalorr|....oorlaloR|....orlaoorR|....orlaorR|....rlaorr|....RlaRR|....lbR|...lb|..cb',
    amarra:'1||.aaaaaa..aaaaaa|.abbbbc..abbbbc|.abkbbc..abkbbc|.wwwwwwwwwwwwwW|.WwWwWwwwWwWwWw|.abbbbcwWabbbbc|.abbkbcWwabbkbc|.accccckkaccccc|......wWWw|.....wW..wW|.....wW..wW|......wWwW|.......Ww|......wW.wW|.....wW...wW',
    gemeos:'1||..ab.ab..ab.ab|.abbabbcabbabbc|.abbbbbcabbbbbc|..bbbbc..bbbbc|...abc....abc|...abc....abc|...abc....abc|...abc....abc|...abc....abc|...abc....abc|..abbbc..abbbc|.abbbbbcabbbbbc|.abbcbbcabbcbbc|..bc.bc..bc.bc',
    trio:'2|......abbbc|.....abbbbbc|.....bkkbkkc|.....bkkbkkc|.....cbbkbcc|......bkkkc|.abbbckkkcabbbc|abbbbbc..abbbbbc|bkkbkkc..bkkbkkc|bkkbkkc..bkkbkkc|cbbkbcc..cbbkbcc|.bbbbc....bbbbc|.bkkkc....bkkkc|.bkkkc....bkkkc|..bbc......bbc',
    escada:'1|...ab......ab|...bbc.....bbc|...ab......ab|...abbbbbbbbb|...abccccccab|...ab......ab|...ab......ab|...abbbbbbbbb|...abccccccab|...ab......ab|...ab......ab|...abbbbbbbbb|...abccccccab|...ab......ab|..abbc....abbc|...bc......bc',
    mista:'1|.gg|.gGkkkkkkkkkkk|.wWrrrrrkSSSSSS|.wWrrrrRkSsSSSD|.wWrraRRkSSSaSD|.wWrrrrRkSSSSSD|.wWrRrrRkSSSSDD|.wWkkkkkkkkkkkk|.wWmmmmMkggggGG|.wWmMmmMkggGgGG|.wWmmmmMkggggGG|.wWmmMmMkgGggG|.wWmm.MMkgg.GG|.wWm...MkG...G|.wW|.wW',
    bolsao:'0|...ab..ab|..abb.abbc..ab|...abbabc..abbc|....abab..abbc|....WabbabbcW|...wWWabbcWWW|....GGGGGGGG|...wwWGggGWWW|..wwwwwWWWWWWW|.wwwwwwwWwWWWWn|.wwwwwwwwwWWWWn|.wwwwwwwwWwWWWn|.wwwwwwwwwWWWWn|..wwwwwwwWWWWn|...WWWWWWWWnn',
    coroa:'2||..g.....g....g|..gg...ggG...gg|.lgg...ggG..gggG|.lggg.gggGk.ggrG|.lgggggggk..gggG|.lgrgggggGk.gggG|.lggggrggk..ggG|.lgggggggGk.ggG|.GGGGGGGGk..GGG|.lgkgkgkgGk.gkG|.GGGGGGGGk.GGGG|..GGGGGGG..GGG|.........g|..........G',
    heroi:'1||..gggggggggggG|..grrrrrrrrrRG|..gRrrrrrrrRRG|..lgggggggggGG|...lggggggGGr|...lggrrggGGr|....lgRRgGG.r|.....lggGG..R|......lgG|.......gG...r|.......gG|......gggG|.....lggGGG|...lggggGGGGG|...GGGGGGGGGG',
    linhagem:'1|....g..gg..g|....gg.gg.gg|....gggggggg|....gGgrrgGg|....GGGGGGGG|.......bb|.......bb|...bbbbbbbbbb|...bb......bb|...bb......bb|.SssSSD..SssSSD|.SsrsSD..SsrsSD|.SrrrSD..SrrrSD|.SsrsSD..SsrsSD|..SsSD....SsSD|...SD......SD',
    juramento:'0|.......gG|.......GG|.......wW|...GgggggGGGG|...G...sS...G|.......sS|....r..sS|...rrr.sS..rr|....rrrrrrrr|.....rRrrRrR|.......sS.rR|.......sS..R|.......sS|.....nWsSWn|...nWWWkkWWWn|..nWwWWWWWwWWn',
    lenda:'2|..gG........gG|..abc......abc|..abc......abc|..GggggggggggG|..ab..s.s.s.bc|..ab..s.s.s.bc|..ab..s.s.s.bc|..abc.s.s.sabc|...ab.s.s.sbc|...abcs.s.sbc|....abgggGbc|.....abbbbc|....wwbbbcWW|....wwwwWWWW|.....WWWWWW',
    presas:'0|.WW..........WW|.wW..........wW|.wWW........WwW|..wWW......WwW|..aWWW....WWWa|.ab.wWWWWWWW.ab|.ab.abWwwWab.ab|.bc.ab.ab.ab.bc|.b..ab.ab.ab..c|....bc.ab.bc|....b..ab..c|.......bc|.......bc|.......b',
    foice:'0|.....sssss|...sssSSSSss|..ssSSDDDSSss|..sSD.....DSss|.sSD........SsS|.sS..........SS|.s...........DS|............SSD|..........wSSD|.........wwW|........wwW|.......wwW|......wwW|.....wwW|....wwW|....WW',
    enxame:'0|..S..........S|...S........S|....S..SS..S|.....SrDDrS|..S..DSSDDD..S|...SSDSDDDDSS|.bbb.DDDDDD.bbb|bbcbbbDDDDbbbcbb|bcbbcbkDDkbcbbcb|.bbcbbDDDDbbcbb|..bbbSkDDkDbbb|...S.DDDDDD.S|..S..kkDDkk..S|.S....DDDD....S|.......DD',
    cova:'1||...SSSSS|..SsssSSD...b|..SskssSD.b.b.b|..SkkksSD.b.b.b|..SsksSSD.bbbbb|..SsksSSDb.bbbc|..SsssSSDbbbbbc|..SSssSSD.bbbc|..SssSSDD..bbc|..SSSSSDD..bbc|.nWWSSDDWWWbbcW|nWwWWWWWWwWkkWWn|WWWWwWWWWWWWWwWn|nWWWWWWwWWWWWWnn|.nnnnnnnnnnnnnn',
    mare:'1|s...s...s...s..s|S...S...S...S..S|w.DDw.DDw.DDw.Dw|w.DDDwDDDwDDDwDD|wDkkDwkkDDkkDDkk|.DDDDDDDDDDDDDDD|kSSSkkSSSkkSSSkD|SSSSSkSSSSkSSSSS|SkkkSkkkkSkkkkSS|SSkSSkSkSSkSkSSk|kkkkkkkkkkkkkkkk|.ssssS..kssssS|ssssSSD.ssssSSD|skkkkSD.skkkkSD|ssSkSSD.ssSkSSD|rrrrrrRkrrrrrrRk',
    espelho:'2|......gggGG|....ggkkkkkGG|...gkkkpppkkkG|...gkpppppppkG|..gkapqqqqqppkG|..gakqqqqqqqpkG|..gkpqkkqkkqpkG|..gkpqkkqkkqpkG|..gkppqqkqqppkG|...gkpqkqkqpkG|...gkkppppapkG|....ggkkkkkGG|......gggGG|.......gGG|.......gGG|........G',
    nobreza:'0||.....gggggg|....grrrrrRG|....grarrrRG|....grrrrRRG|....GgRRRRGG|.....GggGGG|....gg.GG.GG|...gg......GG|..lg........GG|..lg........GG|..lg........GG|..lgg......GGG|...lgg....GGG|....ggggGGGG|......GGGG',
    solitario:'1|......sSSS|....ssSSSSDD|...ssSSGSSSDD|...sSSSGSSSDD|...sSSSGSSSDD|...GGGGgGGGGG|...skkkGkkkkD|...sSkkGkkkSD|...sSSSGSSSDD|...sSkSGSkSDD|...sSSkGSSkDD|...sSkSGSkSDD|....SSSGSSDD|.....SSGSDD|...nWWWWWWWWn|..nWWwWWWWwWWn',
    vazio:'1|..G..........G|..gWWWWWWWWWWG|..wWrrrrrrrRWW|..wWrrRrrRrRWW|..wWrRrrrrRRWW|..wWrrrRrrrRWW|..wWrrrrrrRRWW|..wWRRRRRRRRWW|.gwWkkkkkkkkWWG|.wwwrrrrrrrrWWW|.wWkrrrrrrrRkWW|.wWkGGGGGGGGkWW|.wWWWWWWWWWWWWW|.wW.kkkkkkkk.WW|.wW..........WW|.GG..........GG',
    bigorna:'1|.......l|...l...o...l|....o..l..o|.....ololo||SssssssssssssS|.SSSSssssssSSSSD|...DDSSSSSSSDDD|......SSSSSD|.......SSSD|.......SSSD|......SSSSSD|....SSSSSSSSDD|....SSSSSSDDDD|..wwwwwwwWWWWWW|..wWWWWWWWWWnnn',
    titan:'2||...sSSksSSksS|..ssSSkssSkssSk|..sssSksssksssDk|..sSSSkSSSkSSSDk|..SSDDkSDDkSDDDk|.kkkkkkkkkkkkkDk|.sssssssSDkSSSD|.ssSSSSSSDkSSSD|.sSDDDDDDDkSSSD|.kkkkkkkkkSSSDD|..SSSSSSSSSSDD|...GgggggggGG|...SsSSSSSSDD|...GgggggggGG|...SsSSSSSSDD',
    cupom:'0|..abbbbbbbbbbc|..bbccccccccbc|..bbbbbbbbbbbc|..bbcccccccbbc|..bbbbbbbbbbbc|..bbcrrrrrRbbc|..bbrrrrrrrRbc|..brrrRggRrrRc|..brrRgrrgRrRc|..brrRgrrgRrRc|...rrrRggRrRR|....rrrrrrRR|.....RRRRRR|....rR.RR.rR|....rR....rR|....R......R',
    juros:'0|.......gG|..gggggggggggG|..G....gG....G|.G.G...gG...G.G|.G.G...gG...G.G|G.g.G..gG..G...G|G.lgG..gG..G...G|GgggG..gG..SSSSD|SSSSD..gG...SSD|.SSD...gG|.......gG|.......gG|......gggG|....ggggGGGG|....GGGGGGGG',
    sobra:'0|......b..b|...b..b..b..b|...bc.bc.bc.bc|...bc.bc.bc.bc|...cc.cc.cc.cc|...bcbbcbbcbbc|.b.bbbbbbbbbbc|.bcbbcbcbcbbbc|.bbbbcbcbcbcbc|..bbbcbcbcbcc|..cbbbbbbbbbc|...cbbbbbbcc|..wwwwwwwwwwwW|..WwWwWwWwWwWW|....cbbbbbbcwW|....cbbbbbbc.wW',
    soldo:'1|.........lggG|........lgGGgG|........GggggG|........lGGGGG|...lgG..GggggG|..lgGgG.lGGGGG|..GgggG.GggggG|..lGGGG.lGGGGG|..GgggG.GggggG|..lGGGG.lGGGGG|..GgggG.GggggG|..lGGGG.lGGGGG|..GgggG.GggggG|.wWWWWWWWWWWWWW|.wWWWWWWWWWWWWn|.nnnnnnnnnnnnnn'
  };
  const SK='..kkkkkkkkkk|.kaabbbbbbbck|kaabbbbbbbbcck|kabbbbbbbbbbck|kabbbbbbbbbbck|kbkkkbbkkkbcck|kbkkkbbkkkbcck|kbkkkbbkkkbcck|kcbbbkkbbbccck|.kcbbkkbbccck|..kbbbbbbcck|..kbkbkbkcck|..kbkbkbkcck|...kkkkkkkk';
  // Melhorias permanentes
  const UPG={
    vida:'.......wr|.......wrrrR|.......wrR|.......bc|......abbc|.....abbbcc|....abbkbbcc|...abbkkkbbcc|..abbbkkkbbbcc|..abbkkkkkbbcc|.abbbkkkkkbbbcc|.abbkkkkkkkbbcc|abbbkkkkkkkbbbcc|abbbkkkkkkkbbbcc|cccckkkkkkkccccc|nWWWWWWWWWWWWWWn',
    dano:'..SSSSSSSSS|.SssssssssSD|.SssssssSSSD|.SSSSSSSSDDD|..DDDwwDDDD|.....wW|.....wW...l..o|.....wW....o|.....wW..o.l|.....wW|.oollllllllllsss|.olllaallllooSSS|..oooooooorrrSSD|.DDDDDDDDDDDDDD|...DDDDDDDDDD',
    mao:'......aaaaaa|.....abbbbbbc|.....abkbbkbc|.....abbbbbbc|.....abbbbbbc|.....abkbbkbc|..s..accccccc|.ssS........sS|.sssS.....SssSD|..ssssssssssSD|..SsssssssSSD|...SsssssSSD|....GggggGG|....SssSSSD|....SssSSSD|....GggggGG',
    recruta:'|...........GGG|..........GgggG|.........abgkkgG|........abbgkkgG|.......abbcgkkgG|gG....abbbcGgggG|bbG..abbbc..GGG|cbbbgbbbcc|.cbbgbbcc|..ccgccW|...WW..W|..W....WW|..W.....W|..WW...WW|....WWW',
    bolsa:'..wwwwwwwwwwww|.wwWWWWWWWWWWWW|.GwWkkkkkkkkWWG|.GWkkkkkkkkkkWG|.GWkklggkgglkWG|.GklggggglggGkG|.GgglggggggglgG|.GGGGGGGGGGGGGG|.wwwwwwGGwwwwWW|.GwwwwGggGwwWWG|.GwWWWGkkGWWWWG|.GwwwwwGGwwwWWG|.GwwwwwwwwwwWWG|.GWWWWWWWWWWWnG|.GGGGGGGGGGGGGG',
    band:'.......gG|.......gG|..wwwwwwwwwwWW|...rrrrrrrrrR|...rrrrrrrrrR|...rrraaaarRR|...rraaaaabRR|...rrakakabRR|...rraaaaabRR|...rrrakabrRR|...rrrrrrrRRR|...rrRrrrrRRR|...rrrrrrRrRR|...rr.rrrR.RR|...r...rR...R|.......wW',
    ouro:'.............aa|............aab|...........aab|..........aabc|..........abc|.........ac|.bbbbb..kbbbbb|bbbbbbbkbbbbbbb|bccccbbkbcccccb|bbbbbbbkbbbbbbb|bcccccbkbccccbb|bbbbbbbkbbbbbbb|bccccbbkbccccbb|bbbbbbbkbbbbbbb|WcccccckccccccW|.WWWWWWWWWWWWW',
    sorte:'..G..........G|..g..........G|...g........G|...G........g|....g......G|.....G....g|......gGGG|.....ggggGG|....gkmmmkGG|...ggmammMkGG|...ggmmmmMMGG|...ggmmmMMMGG|....gkMMMkGG|.....ggGGGG|.......GG|.......rR'
  };
  // Perigos, 12x12
  const HAZ={
    nevoa:'|...sSSSs|.SS.....SSSS||sssSSSSs|........SSSS|..DDDD|DD....DDDDDD||.sSSSSs..SS|S......SS|..DDDDDD',
    silencio:'..abbbbbbc|.abbbbbbbbc|abbbbbbbbbcc|abkkbbbkkbcc|abkkbbbkkbcc|.bbbbkbbbcc|..bbbbbbcc|.krkrkrkrk|..rkrkrkrk|..bbbbbbc|...bbbbc|',
    fome:'|..b..b..b|..b..b..b|...b..b||wkkkkkkkkkkW|wwkkkbbkkkWW|.wwwwwwWWWW|.wWWWWWWWWW|..wWWWWWWW|...WWWWWW|....nnnn',
    furia:'....SSr..ww|..SSSrr.wW|.sSSSSSwW|sSSSSSwWS|sSSSSwWSSS|rsSSwWSSSS|rrswWSSSr|r.wWsSSr|.wW.ssrr|wW....r|W|',
    maldicao:'|.g...gg...g|.gg..gg..gG|.ggggkgggGG|.ggggkkggGG|.GGGGGkGGGG|..q...k..q|.qq..qq..q|.q...q...qq|.pq..pq..p|..p...p|',
    eclipse:'.....oo|..o.oooo.o|...oolloo|.oolkkkkloo|..olkkkkkol|oolkkkkkkloo|oolkkkkkkloo|..okkkkkklo|.oolkkkkloo|...oolloo|..o.oooo.o|.....oo',
    ceifa:'..ssssss..wW|.ssSSSSSswW|sSSD....swW|sD......wWS|s......wW|.......wW|......wW|......wW|.....wW|.....wW|....wW|....W',
    escolta:'|sSSSS..sSSSS|sSrSD..sSrSD|sSrSD..sSrSD|srrrDggsrrrD|sSrSDggsSrSD|sSrSDgGsSrSD|sSrSD..sSrSD|.sSD.gG.sSD|..D..gG..D|....GGGG|'
  };
  const put=(x,g,ox,oy)=>g.split('|').forEach((r,j)=>{for(let i=0;i<r.length;i++)if(P[r[i]]){x.fillStyle=P[r[i]];x.fillRect(ox+i,oy+j,1,1);}});
  const ctx=(c,w,h)=>{c.width=w;c.height=h;return c.getContext('2d');};
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;
  function framed(c,g,r){
    const x=ctx(c,18,18),f=FR[r]||FR[0];
    x.fillStyle=f[2];x.fillRect(1,1,16,16);
    x.fillStyle=f[1];x.fillRect(2,0,14,1);x.fillRect(2,17,14,1);x.fillRect(0,2,1,14);x.fillRect(17,2,1,14);
    // Cantoneiras claras: a raridade se lê mesmo em tamanho pequeno
    x.fillStyle=f[0];for(const [a,b] of [[1,1],[16,1],[1,16],[16,16]])x.fillRect(a,b,1,1);
    for(const a of [2,13])for(const b of [0,17]){x.fillRect(a,b,3,1);x.fillRect(b,a,1,3);}
    put(x,g,1,1+((16 - g.split('|').length)>>1));
  }
  function relic(c,id){
    const e=own(REL,id),s=root.Sim&&root.Sim.RELICS&&own(root.Sim.RELICS,id);
    framed(c,e?e.slice(2):SK,s?s.r:e?+e[0]:0);
  }
  const up=(c,id)=>framed(c,own(UPG,id)||SK,0);
  const hazard=(c,id)=>put(ctx(c,12,12),own(HAZ,id)||HAZ.silencio,0,0);
  // Formações: tropa olhando para a direita
  const FORM={
    linha:[[14,1],[14,4],[14,7],[14,10],[14,13],[10,1],[10,4],[10,7],[10,10],[10,13]],
    cunha:[[18,7],[14,5],[14,9],[10,3],[10,7],[10,11],[6,1],[6,5],[6,9],[6,13]],
    muralha:[[16,2],[16,4],[16,6],[16,8],[16,10],[16,12],[13,2],[13,4],[13,6],[13,8],[13,10],[13,12],[7,4],[7,7],[7,10]],
    cerco:[[18,1],[14,1],[10,2],[7,4],[5,7],[7,10],[10,12],[14,13],[18,13]]
  };
  function form(c,id){
    const x=ctx(c,24,16),f=own(FORM,id)||FORM.linha;
    f.forEach(([a,b])=>{x.fillStyle=P.M;x.fillRect(a,b+1,2,1);x.fillStyle=P.m;x.fillRect(a,b,2,1);if(id=='muralha'&&a==16){x.fillStyle=P.s;x.fillRect(a+2,b,1,2);}});
    // Cerco: o alvo no meio. Nas outras, uma seta de avanço
    x.fillStyle=P.r;if(id=='cerco')x.fillRect(14,7,2,2);else{x.fillStyle=P.c;x.fillRect(21,6,1,1);x.fillRect(22,7,1,1);x.fillRect(21,8,1,1);}
  }

  /*---------- cenas 160x64 ----------*/
  // Cada pixel guarda material e luminosidade; no fim as luzes são somadas e tudo é pontilhado na rampa
  const W=160,H=64,hex=s=>s.split(' ').map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)));
  const MAT={
    sky:hex('17121c 251a28 3a2430 5a3036 80443a a8643f cc8f57'),
    cold:hex('10121a 191d28 262d3a 374150 4f5c69 74818a a3aba8'),
    far:hex('241c27 33252e 463138 5c4040'),
    mid:hex('17121a 211921 2e2229 403035 57423f'),
    stone:hex('100d10 1d191c 2e292b 443d3c 5f5650 80756a a69a87'),
    earth:hex('110c0d 1e1515 2f211d 453028 5f4535 7d6047'),
    wood:hex('120c0c 21150f 382418 543823 755231 9a7246'),
    bone:hex('1c1514 3a2d28 5f4e42 8f7b62 b8a687 d9caa6'),
    red:hex('140a0c 2b0f12 4d161a 7a1f22 a5352f c9554a'),
    cloth:hex('0e0b10 19151c 28222b 3a323b 51464d 6d6062'),
    steel:hex('12141a 252b32 40494f 67727a 98a3a8 cfd6da'),
    gold:hex('1f130c 48300f 8a6426 bd8c3a e0b04f f8e09a'),
    water:hex('0c1015 121c22 1c2d32 2c4648 4a6f6a 86a89c'),
    fire:hex('3a1512 7a2a18 c2542a e8913f f6cf7a fff0c4'),
    skin:hex('1c1110 3a221c 5f3a2c 8a5a42 b07e5c')
  };
  const MN=Object.keys(MAT),MI={},RAMP=MN.map(k=>MAT[k]),GLOW={sky:1,cold:1,fire:1};
  MN.forEach((k,i)=>MI[k]=i);
  // Versão da rampa banhada pela luz do fogo
  const WARM=RAMP.map(r=>r.map((c,i)=>{const t=.28*i/r.length;return [c[0]*(1 - t)+255*t+6,c[1]*(1 - t*.6)+130*t*.6,c[2]*(1 - t*1.6)];}));
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);

  function painter(seed){
    const M=new Uint8Array(W*H),L=new Float32Array(W*H),lights=[];
    let s=(seed*2654435761 ^ 0x9e3779b9)>>>0;
    const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s ^ s>>>15,1|s);t=t+Math.imul(t ^ t>>>7,61|t)^ t;return((t ^ t>>>14)>>>0)/4294967296;};
    const off=Math.floor(rnd()*999);
    const h2=(x,y)=>{let n=Math.imul(x+off,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n ^ n>>>13,1274126177);return((n ^ n>>>16)>>>0)/4294967296;};
    const nz=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x - a,v=y - b,e=u*u*(3 - 2*u),f=v*v*(3 - 2*v);return(h2(a,b)*(1 - e)+h2(a+1,b)*e)*(1 - f)+(h2(a,b+1)*(1 - e)+h2(a+1,b+1)*e)*f;};
    const px=(x,y,m,l)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H){M[y*W+x]=MI[m];L[y*W+x]=l;}};
    const rect=(x,y,w,h,m,l)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,m,typeof l=='function'?l(i/w,j/h,x+i,y+j):l);};
    // Polígono por varredura; a luz recebe u (0 a 1 na largura), v (0 a 1 na altura)
    const poly=(pt,m,l)=>{
      const ys=pt.map(p=>p[1]),y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));
      for(let y=Math.max(0,y0);y<=Math.min(H - 1,y1);y++){
        const c=[],Y=y+.5;
        pt.forEach((a,i)=>{const b=pt[(i+1)% pt.length];if((a[1]<=Y)!=(b[1]<=Y))c.push(a[0]+(Y - a[1])/(b[1] - a[1])*(b[0] - a[0]));});
        c.sort((a,b)=>a - b);
        for(let k=0;k+1<c.length;k+=2){const A=Math.round(c[k]),B=Math.round(c[k+1]);for(let x=A;x<B;x++)px(x,y,m,typeof l=='function'?l((x - A)/Math.max(1,B - A - 1),(y - y0)/Math.max(1,y1 - y0),x,y):l);}
      }
    };
    const ball=(cx,cy,rx,ry,m,l,k=.3,d=-1)=>{for(let y=Math.floor(cy - ry);y<=cy+ry;y++)for(let x=Math.floor(cx - rx);x<=cx+rx;x++){const a=(x+.5 - cx)/rx,b=(y+.5 - cy)/ry;if(a*a+b*b<=1)px(x,y,m,l+k*(a*d*.7 - b*.7));}};
    const line=(x0,y0,x1,y1,m,l,t=1)=>{const n=Math.ceil(Math.max(Math.abs(x1 - x0),Math.abs(y1 - y0)))||1;for(let i=0;i<=n;i++){const x=Math.round(x0+(x1 - x0)*i/n),y=Math.round(y0+(y1 - y0)*i/n);for(let a=0;a<t;a++)Math.abs(y1 - y0)>Math.abs(x1 - x0)?px(x+a,y,m,l - a*.12):px(x,y+a,m,l - a*.12);}};
    const light=(x,y,r,i)=>lights.push([x,y,r,i]);
    const q={px,rect,poly,ball,line,light,rnd,nz,h2,M,L};

    // Céu de crepúsculo com nuvens em faixas; o sol fica em sx
    q.sky=(hz,sx,m='sky',b=.78)=>{for(let y=0;y<hz;y++)for(let x=0;x<W;x++){const v=y/hz,d=Math.abs(x - sx)/W,cl=nz(x/26,y/3.2)*.6+nz(x/9+40,y/1.8)*.4;px(x,y,m,.06+b*Math.pow(v,1.5)*(1 - d*.75)+(cl - .5)*.34*(.35+v));}};
    q.disc=(x,y,r,m,l)=>ball(x,y,r,r,m,l,.06);
    q.ridge=(y,a,f,m,l,h=H)=>{for(let x=0;x<W;x++){const t=y - a*(nz(x/f,y)*.7+nz(x/f*3.1,y+9)*.3);for(let j=Math.floor(t);j<h;j++)px(x,j,m,l+(j - t<1?.15:0)+(nz(x/5,j/2)- .5)*.2);}};
    // Chão em perspectiva: manchas mais largas perto de quem vê
    q.ground=(y0,m,l0,l1)=>{for(let y=y0;y<H;y++){const v=(y - y0)/(H - y0),z=2+v*9;for(let x=0;x<W;x++)px(x,y,m,l0+(l1 - l0)*v+(nz((x - 80)/z+60,y/(1+v*1.4))- .5)*.5+(h2(x,y)>.965?.16:0));}};
    q.road=(y0,x0,w0,x1,w1,m,l)=>{for(let y=y0;y<H;y++){const v=(y - y0)/(H - 1 - y0),e=v*v,c=x0+(x1 - x0)*e+Math.sin(v*5)*5*(1 - v),w=w0+(w1 - w0)*v;for(let x=Math.round(c - w/2+nz(y/2,3)*3);x<c+w/2+nz(y/2,7)*3;x++){const u=(x - c)/w;px(x,y,m,l+v*.12+(nz(x/(2+v*6),y)- .5)*.3 -(Math.abs(Math.abs(u)- .22)<.05?.16:0));}}};
    q.tree=(x,y,h,m='mid',l=.08,lean=0)=>{const br=(x,y,a,n,t)=>{const x1=x+Math.cos(a)*n,y1=y+Math.sin(a)*n;line(x,y,x1,y1,m,l+(t>1?.12:.05),t);if(n>2.6){br(x1,y1,a - .3 - rnd()*.5,n*(.58+rnd()*.2),t>1?t - 1:1);br(x1,y1,a+.25+rnd()*.55,n*(.55+rnd()*.2),1);if(rnd()>.5)br((x+x1)/2,(y+y1)/2,a+(rnd()>.5?.9:-.9),n*.5,1);}};br(x,y,-1.57+lean,h*.36,h>26?3:2);};
    // Parede de blocos irregulares e arco para interiores
    q.wall=(l,y1=46)=>{for(let y=0;y<y1;y++)for(let x=0;x<W;x++){const r=Math.floor(y/7),w=13+(h2(r,77)*5|0),X=x+(r % 2)*7+r*3,e=X % w==0||y % 7==0;px(x,y,'stone',e?l - .16:l+(h2(Math.floor(X/w),r)- .5)*.13+(nz(x/3,y/2)- .5)*.16+(y % 7==1?.05:0));}};
    q.floor=(y0,l)=>{for(let y=y0;y<H;y++)for(let x=0;x<W;x++){const v=(y - y0)/(H - y0),z=.35+v,a=(x - 80)/z/24+50,e=Math.abs(a - Math.round(a))<.025/z||[0,3,8,14].includes(y - y0);px(x,y,'stone',(e?l - .14:l+(h2(Math.floor(a+.5),y - y0<3?1:y - y0<8?2:y - y0<14?3:4)- .5)*.12)+(nz(x/4,y/2)- .5)*.14+v*.05);}};
    q.skull=(x,y,r,l=.75,d=-1)=>{
      x=Math.round(x);y=Math.round(y);
      ball(x,y,r,r*.94,'bone',l,.3,d);rect(Math.round(x - r*.55),Math.round(y+r*.6),Math.max(2,Math.round(r*1.1)),Math.max(1,Math.round(r*.7)),'bone',l - .15);
      if(r<3.8){const e=r>2.6?2:1;rect(x-2,y-1,1,e,'bone',0);rect(x+1,y-1,1,e,'bone',0);if(e>1){rect(x-2,y+1,4,1,'bone',l-.05);px(x-1,y+3,'bone',.1);px(x+1,y+3,'bone',.1);}return;}
      const e=r*.27;ball(x - r*.4,y+r*.18,e,e+.3,'bone',0,0);ball(x+r*.4,y+r*.18,e,e+.3,'bone',0,0);px(x,y+r*.6,'bone',.05);
      for(let i=-r*.45;i<r*.5;i+=2)px(x+i,y+r*1.05,'bone',.1);
    };
    q.bone=(x0,y0,x1,y1,l=.65)=>{line(x0,y0,x1,y1,'bone',l);for(const [a,b] of [[x0,y0],[x1,y1]]){px(a,b - 1,'bone',l+.1);px(a,b+1,'bone',l - .1);}};
    q.pile=(x,y,w,h,n)=>{for(let i=0;i<n;i++){const t=i/n,a=x+(rnd()- .5)*w*(1 - t*.75),b=y - h*t*(.7+rnd()*.3);if(rnd()>.45)q.skull(a,b,2+rnd()*1.4,.45+t*.3);else q.bone(a - 3,b+rnd()*3 - 1,a+3,b+rnd()*3 - 1,.4+t*.3);}};
    q.flame=(x,y,w,h)=>{for(let j=0;j<h;j++){const t=j/h,k=w*.5*Math.pow(1 - t,.75)*(.8+nz(j/2.2,x)*.5),c=x+(nz(j/3,x+5)- .5)*w*.5*t*2;for(let i=Math.ceil(c - k);i<=c+k;i++)px(i,y - j,'fire',1 - t*.65 - Math.abs(i - c)/(k+.6)*.5);}};
    q.candle=(x,y,h,r=26,i=.5)=>{rect(x,y - h,2,h,'bone',u=>.75 - u*.4);px(x,y - h - 1,'fire',.7);px(x,y - h - 2,'fire',1);px(x,y - h - 3,'fire',.6);light(x+1,y - h - 2,r,i);};
    // Gente de proporção adulta (cabeça cerca de 1/7,5). d: lado iluminado (-1 esquerda, 1 direita)
    q.man=(x,y,h,o={})=>{
      const m=o.m||'cloth',l=o.l??.3,d=o.d||-1,hw=h*.125,top=y - h,sh=top+h*.19,lean=o.lean||0,X=x+lean;
      const f=(u,v,a,b)=>l+(d<0?.5 - u:u - .5)*.42+Math.sin(u*13+v*2)*.06 - v*.08;
      if(o.robe)poly([[X - hw*.5,sh - 1],[X+hw*.5,sh - 1],[X+hw*1.1,sh+h*.06],[x+hw*1.25,y - h*.3],[x+hw*1.6,y],[x - hw*1.6,y],[x - hw*1.25,y - h*.3],[X - hw*1.1,sh+h*.06]],m,f);
      else{
        poly([[x - hw*.8,y - h*.48],[x,y - h*.48],[x - hw*.35,y],[x - hw*1.05,y]],'cloth',l - .1+(d<0?.08:0));
        poly([[x,y - h*.48],[x+hw*.8,y - h*.48],[x+hw*1.1,y],[x+hw*.4,y]],'cloth',l - .12+(d>0?.08:0));
        poly([[X - hw*.5,sh - 1],[X+hw*.5,sh - 1],[X+hw*1.15,sh+h*.05],[x+hw*.95,y - h*.36],[x - hw*.95,y - h*.36],[X - hw*1.15,sh+h*.05]],m,f);
        rect(Math.round(x - hw*.9),Math.round(y - h*.5),Math.round(hw*1.8),1,'wood',l+.1);
      }
      const r=h*.068,cy=top+h*.085;
      if(o.hood){ball(X,cy+.5,r*1.45,r*1.6,m,l+.06,.3,d);ball(X+(o.face||0)*r*.4,cy+r*.4,r*.8,r*1.05,m,-.2,0);}
      else if(o.helm){ball(X,cy,r*1.15,r*1.35,'steel',l+.15,.5,d);rect(Math.round(X - r*.9),Math.round(cy+r*.25),Math.max(2,Math.round(r*1.8)),1,'steel',0);}
      else{ball(X,cy,r,r*1.25,'skin',l+.15,.5,d);ball(X,cy - r*.7,r*1.05,r*.75,'cloth',.1,.1);if(o.beard)ball(X,cy+r,r*.75,r*.9,'bone',l,.2,d);}
      return{x:X,sh,hw,cy,r};
    };
    q.arm=(x0,y0,x1,y1,x2,y2,m,l,t=3)=>{line(x0,y0,x1,y1,m,l,t);line(x1,y1,x2,y2,m,l+.05,Math.max(2,t - 1));rect(Math.round(x2)- 1,Math.round(y2),3,2,'skin',l+.25);};
    q.spear=(x,y,h,l=.35,lean=0)=>{line(x,y,x+lean,y - h,'wood',l);const a=Math.round(x+lean),b=Math.round(y - h);px(a,b - 1,'steel',.7);px(a,b - 2,'steel',.85);px(a - 1,b - 1,'steel',.5);px(a,b - 3,'steel',.9);};
    q.sword=(x,y,h,l=.6,lean=0)=>{line(x,y,x+lean,y - h*.72,'steel',l,2);const a=x+lean,b=y - h*.72;line(a - 3,b,a+4,b,'gold',.5);line(a,b,a+lean*.3,y - h,'wood',.45,2);};
    // Dado de osso em três faces
    q.die=(x,y,s,l=.7)=>{const t=s*.5;poly([[x,y - s - t],[x+s,y - s - t*.1],[x,y - s+t*.9],[x - s,y - s - t*.1]],'bone',l+.25);poly([[x - s,y - s],[x,y - s+t],[x,y+t],[x - s,y - t*.2]],'bone',l);poly([[x,y - s+t],[x+s,y - s],[x+s,y - t*.2],[x,y+t]],'bone',l - .28);if(s>4){px(x,y - s - .5,'bone',.05);px(x - s*.6,y - s*.35,'bone',0);px(x - s*.3,y+s*.1,'bone',0);px(x+s*.5,y - s*.1,'bone',0);}else{px(x - s*.5,y - s*.2,'bone',0);px(x,y - s,'bone',.1);}};
    q.banner=(x,y,h,w,hh,l=.5,d=1)=>{line(x,y,x,y - h,'wood',.4,2);for(let i=0;i<w;i++){const o=Math.sin(i*.45)*1.5,e=hh*(1 - i/w*.25)-(h2(i,5)*4|0)*(i>w*.6?1:.3);for(let j=0;j<e;j++)if(h2(i>>1,j>>1)<.97)px(x+(d>0?2+i:-1 - i),y - h+1+j+o,'red',l+Math.cos(i*.45)*.22 - j/hh*.12);}};
    q.crate=(x,y,w,h,l=.4)=>rect(x,y - h,w,h,'wood',(u,v,a,b)=>(b==y - h||b==y - 1||a==x||a==x+w - 1?l+.15:(b - y)% 3==0?l - .2:l - .05)- u*.12);
    q.wheel=(x,y,r,l=.4)=>{for(let a=0;a<6.28;a+=.5/r){px(x+Math.cos(a)*r,y+Math.sin(a)*r,'wood',l+.1 - Math.sin(a)*.15);px(x+Math.cos(a)*(r - 1),y+Math.sin(a)*(r - 1),'wood',l - .15);}for(let i=0;i<4;i++){const a=i*.785+.2;line(x - Math.cos(a)*r,y - Math.sin(a)*r,x+Math.cos(a)*r,y+Math.sin(a)*r,'wood',l - .05);}ball(x,y,2,2,'wood',l+.1);};
    q.anvil=(x,y,l=.4)=>{rect(x - 7,y - 5,14,5,'wood',(u,v)=>l - .1 - u*.2+(v?0:.15));rect(x - 4,y - 8,8,3,'steel',u=>l - .1 - u*.2);poly([[x - 13,y - 13],[x+9,y - 13],[x+9,y - 10],[x+4,y - 8],[x - 5,y - 8],[x - 8,y - 10]],'steel',(u,v)=>l+.28 - v*.4 - u*.1);};
    q.table=(x,y,w,h,l=.4)=>{rect(x,y,w,2,'wood',(u,v)=>l+.2 - v*.3);rect(x+2,y+2,w - 4,2,'wood',l - .2);rect(x+3,y+2,3,h,'wood',l - .05);rect(x+w - 6,y+2,3,h,'wood',l - .1);};
    // Fornalha de pedra com boca acesa
    q.hearth=(x,y,w,h)=>{poly([[x+w*.2,0],[x+w*.8,0],[x+w,y - h*.75],[x+w,y],[x,y],[x,y - h*.75]],'stone',(u,v,a,b)=>((b+1)% 6==0||(a+(Math.floor(b/6)% 2)*5)% 10==0?.1:.28)+(nz(a/2,b/2)- .5)*.15);const c=x+w/2,r=w*.3;for(let j=0;j<h*.6;j++)for(let i=-r;i<=r;i++){const t=h*.6 - r;if(j<t||(j - t)**2+i*i<r*r)px(c+i,y - 5 - j,'fire',.15 - j/h*.3);}q.flame(c,y - 6,r*1.7,h*.5);for(let i=0;i<14;i++)px(c - r+rnd()*r*2,y - 5 - rnd()*2,'fire',.4+rnd()*.5);light(c,y - h*.3,w*2.1,.75);};
    q.sparks=(x,y,n,r)=>{for(let i=0;i<n;i++){const a=-rnd()*3.14,k=r*(.25+rnd()*.75);px(x+Math.cos(a)*k,y+Math.sin(a)*k*.8,'fire',.55+rnd()*.45);}};
    q.chest=(x,y,w,l=.4)=>{
      const h=w*.42,t=y - h;poly([[x,t],[x+2,t - h*.95],[x+w - 2,t - h*.95],[x+w,t]],'wood',(u,v)=>v<.15?l+.2:l - .25);
      rect(x+3,Math.round(t - 3),w - 6,4,'gold',(u,v,a,b)=>.3+h2(a,b)*.7);ball(x+w/2,t - 2,w*.3,4,'gold',.6,.3);
      for(let i=0;i<w/2;i++)px(x+w*.2+rnd()*w*.6,t - rnd()*6,'gold',.5+rnd()*.5);
      rect(x,Math.round(t),w,Math.round(h),'wood',(u,v,a,b)=>(b % 4==0?l - .15:l)+.1 - u*.2);for(const i of [0,w*.3,w*.7,w - 2])rect(Math.round(x+i),Math.round(t),2,Math.round(h),'steel',l+.1);rect(x,Math.round(t),w,1,'steel',l+.3);rect(Math.round(x+w/2 - 2),Math.round(t),4,5,'gold',.55);px(x+w/2,t+2,'gold',0);
    };
    q.crow=(x,y)=>{line(x - 2,y,x+2,y - 1,'cloth',0);px(x+3,y - 2,'cloth',.05);px(x+4,y - 2,'cloth',.2);px(x - 3,y+1,'cloth',0);px(x,y+1,'cloth',.1);};
    q.bird=(x,y)=>{px(x - 2,y - 1,'cloth',.05);px(x - 1,y,'cloth',.05);px(x,y,'cloth',0);px(x+1,y,'cloth',.05);px(x+2,y - 1,'cloth',.05);};
    // Paisagem comum: céu, serra, colina e chão
    q.out=(sx,m,b,hz=38)=>{q.sky(hz+2,sx,m,b);q.ridge(hz - 2,15,30,'far',m=='cold'?.05:.4);q.ridge(hz+1,7,15,'mid',.25);q.ground(hz,'earth',.3,.22);};
    q.smoke=(x,y,h,dx)=>{for(let j=0;j<h;j++){const w=1.5+j*.22,c=x+dx*j/h+(nz(j/5,x)- .5)*5;for(let i=-w;i<=w;i++)if(nz((c+i)/3,j/3)>.3+j/h*.35)px(c+i,y - j,'mid',.25+nz(i/2+x,j/3)*.35);}};
    q.done=c=>{
      const x=ctx(c,W,H),im=x.createImageData(W,H),D=im.data;
      for(let y=0,i=0;y<H;y++)for(let X=0;X<W;X++,i++){
        const m=M[i],glow=GLOW[MN[m]];let t=0;
        if(!glow)for(const g of lights){const a=(X - g[0])/g[2],b=(y - g[1])/g[2]*1.25,d=a*a+b*b;if(d<1)t+=g[3]*(1 - d)*(1 - d);}
        // Vinheta: as bordas afundam no escuro
        const vx=(X - 80)/80,vy=(y - 32)/32,l=L[i]*(1+t*.85)+t*.16 -(vx*vx*vx*vx+vy*vy*vy*vy*.5)*.13;
        const B=BAY[(y&3)*4+(X&3)],R=RAMP[m],n=R.length - 1,k=Math.max(0,Math.min(n,Math.floor(l*n+.5+(B - .5)*.62))),C=(t>.06+B*.22?WARM:RAMP)[m][k];
        D[i*4]=C[0];D[i*4+1]=C[1];D[i*4+2]=C[2];D[i*4+3]=255;
      }
      x.putImageData(im,0,0);
    };
    return q;
  }

  const SC={
    // Estrada neutra ao entardecer
    road(q){q.out(104,'sky',.85);q.disc(104,31,5,'sky',1);q.ridge(39,7,15,'mid',.25,40);q.ground(38,'earth',.3,.2);q.road(38,100,3,70,62,'earth',.55);q.tree(26,56,46,'mid',.02,.08);q.tree(136,46,24,'mid',.05,-.1);q.rect(119,34,2,14,'wood',.25);q.rect(113,36,13,3,'wood',u=>.4 - u*.2);q.bird(70,14);q.bird(78,11);},
    altar(q){
      q.sky(42,80,'sky',.55);q.disc(80,15,9,'red',.72);q.ridge(38,9,24,'mid',.3);q.ground(39,'earth',.22,.2);
      for(const [x,w,h,k] of [[14,11,32,2],[34,9,25,-1],[118,9,27,1],[137,12,35,-2]])q.poly([[x,45],[x+k,45 - h],[x+w*.7+k,43 - h],[x+w,45]],'stone',(u,v,a,b)=>.34 - u*.25+(q.nz(a/3,b/3)- .5)*.3);
      q.rect(46,52,68,6,'stone',(u,v,a,b)=>.4 - v*.25+(q.nz(a/4,b/2)- .5)*.2);q.rect(54,39,52,13,'stone',(u,v,a,b)=>.33 - u*.12+(q.nz(a/4,b/3)- .5)*.25 -(a % 13==2?.15:0));q.rect(49,34,62,5,'stone',(u,v)=>v<.3?.72:.5 - v*.2);
      for(const [x,h] of [[60,12],[64,7],[77,17],[80,21],[83,14],[97,9]])q.rect(x,35,2,h,'red',(u,v)=>.75 - v*.35);
      q.rect(70,34,22,1,'red',.8);q.bone(64,31,73,33,.7);q.bone(66,33,75,30,.75);q.skull(81,27,5.5,.72);q.skull(92,30,3.2,.6);q.bone(94,33,102,32,.6);
      q.candle(53,34,7,34,.6);q.candle(106,34,5,30,.5);q.candle(48,52,4,16,.4);q.pile(126,57,22,5,7);
    },
    mercenarios(q){
      q.out(84,'sky',.95);q.disc(84,29,7,'sky',1);q.ridge(40,6,15,'mid',.2,41);q.ground(39,'earth',.32,.2);q.road(39,84,5,80,90,'earth',.52);
      q.man(108,51,25,{m:'cloth',l:.3,d:-1,helm:1});q.spear(115,51,34);q.man(56,50,24,{m:'red',l:.25,d:1,hood:1,robe:1});q.spear(50,50,32,.3,-1);
      q.man(82,58,40,{m:'steel',l:.3,d:1,helm:1});q.poly([[77,27],[71,33],[68,55],[75,53],[77,34]],'red',u=>.3+u*.2);q.sword(83,58,30,.55);q.arm(87,28,90,36,85,37,'steel',.4);q.arm(77,28,75,35,81,37,'steel',.25);
      q.man(128,57,34,{m:'wood',l:.28,d:-1,beard:1});q.line(121,40,137,25,'wood',.4,2);q.poly([[134,26],[136,20],[142,19],[140,25]],'steel',u=>.75 - u*.4);q.arm(124,32,121,38,126,36,'wood',.35);
      q.man(34,56,32,{m:'cloth',l:.25,d:1,helm:1});q.ball(39,42,6,8,'wood',.35,.35,1);q.ball(39,42,2,2,'steel',.6);
    },
    ossuario(q){
      q.rect(0,0,160,64,'stone',.1);q.wall(.22,52);q.floor(50,.26);
      for(let r=0;r<5;r++)for(const s of [0,1])for(let i=0;i<9;i++){const x=(s?105:3)+i*6.4+(r % 2)*3,y=8+r*9;if(i==0)q.rect(s?101:0,y - 5,59,10,'bone',-.1),q.rect(s?101:0,y+5,59,1,'stone',.4);if(q.rnd()>.07)q.skull(x,y,2.9+q.rnd()*.5,.42+q.rnd()*.14,s?-1:1);}
      for(let y=0;y<50;y++)for(let x=58;x<102;x++){const d=Math.hypot(x - 79.5,Math.max(0,24 - y));if(d<22)q.px(x,y,'stone',d>18?.42 -(Math.floor((x+y)/4)% 3?0:.18):.03);}
      q.rect(60,41,40,12,'stone',(u,v,a,b)=>.4 - v*.15 -(a % 10==0?.15:0)+(q.nz(a/3,b/2)- .5)*.15);q.rect(57,38,46,3,'stone',(u,v)=>.62 - v*.3);
      q.skull(80,33,4,.7);q.bone(68,36,76,37,.6);q.bone(84,37,93,36,.6);q.candle(62,38,6,44,.75);q.candle(97,38,4,40,.6);q.candle(100,53,3,18,.4);q.pile(128,60,26,5,8);q.pile(28,60,24,4,6);
    },
    aposta(q){
      q.rect(0,0,160,64,'wood',(u,v,a,b)=>a % 11==0?.05:.16+(q.nz(a/2,b/9)- .5)*.16);q.rect(0,6,160,4,'wood',.22);q.rect(24,0,5,50,'wood',u=>.3 - u*.2);
      for(const [x,h] of [[126,10],[133,7],[139,12],[147,9]])q.rect(x,28 - h,5,h,'steel',u=>.3 - u*.25),q.rect(x+1,25 - h,3,3,'steel',.2);q.rect(121,28,35,2,'wood',.35);
      // Vulto encapuzado de frente, sem rosto
      q.poly([[68,19],[92,19],[106,29],[113,50],[47,50],[54,29]],'cloth',(u,v,a)=>.3 - Math.abs(u - .4)*.3+Math.sin(u*20+v)*.07);q.poly([[80,2],[89,6],[93,16],[90,26],[80,30],[70,26],[67,16],[71,6]],'cloth',(u,v)=>.5 - Math.abs(u - .4)*.5);q.ball(80,18,7.5,10,'cloth',-.3,0);
      q.poly([[75,21],[85,21],[83,28],[77,28]],'skin',(u,v)=>.2+v*.28);q.line(77,24,83,23,'skin',-.1);
      q.rect(0,46,160,3,'wood',(u,v,a)=>.52 - v*.2+(q.nz(a/9,1)- .5)*.2);q.rect(0,49,160,15,'wood',(u,v,a,b)=>(b % 7==0?.08:.22)+(q.nz(a/12,b)- .5)*.22);
      q.poly([[54,30],[47,40],[50,48],[66,47],[65,42],[57,41]],'cloth',u=>.38 - u*.2);q.poly([[106,30],[113,40],[110,47],[96,46],[97,41],[104,40]],'cloth',u=>.2+u*.15);
      q.poly([[64,42],[73,42],[78,46],[66,48]],'skin',.55);for(let i=0;i<4;i++)q.line(71,43+i,78 - i % 2,44+i,'skin',i % 2?.3:.7);q.poly([[98,41],[92,42],[89,46],[97,47]],'skin',.45);
      q.die(84,53,5,.75);q.die(97,57,5,.7);for(let i=0;i<4;i++)q.rect(116 -(i % 2),44 - i*2,7,2,'gold',u=>.75 - u*.4);
      q.rect(38,29,8,14,'steel',.1);q.rect(39,32,6,9,'fire',.55);q.flame(41.5,40,4,8);q.rect(37,43,10,3,'steel',.35);q.rect(37,28,10,2,'steel',.4);q.line(40,27,43,27,'steel',.4);q.light(46,37,74,.85);
    },
    ferreiro(q){
      q.wall(.08,50);q.floor(48,.16);q.hearth(6,53,40,42);
      for(const [x,h] of [[124,20],[131,24],[139,18],[147,22]]){q.line(x,12,x,12+h,'steel',.4,2);q.line(x - 2,15,x+3,15,'steel',.3);}q.rect(118,10,38,2,'wood',.35);
      q.anvil(77,57,.4);q.line(70,43,84,43,'fire',.9,2);q.sparks(76,42,26,15);q.light(77,42,42,.7);
      q.man(98,58,43,{m:'skin',l:.52,d:-1,lean:-3,beard:1});q.rect(91,20,7,2,'bone',.75);q.px(98,21,'bone',.5);q.px(99,23,'bone',.45);q.poly([[92,28],[100,28],[103,47],[92,48]],'red',u=>.5 - u*.3);
      q.arm(91,26,84,21,78,15,'skin',.5,4);q.line(79,21,73,9,'wood',.5,2);q.rect(68,5,11,6,'steel',(u,v)=>.75 - v*.45);q.arm(101,27,97,38,86,41,'skin',.35,4);q.crate(118,58,16,10,.3);q.rect(138,47,14,12,'wood',(u,v)=>v>.3&&v<.45||v>.8?.1:.4 - u*.3);
    },
    caravana(q){
      q.out(30,'sky',.8);q.ground(39,'earth',.32,.22);q.road(40,20,4,60,80,'earth',.48);q.tree(143,50,40,'mid',.03,-.1);
      // Carroça tombada sobre a roda quebrada
      q.poly([[56,41],[112,48],[111,54],[55,48]],'wood',(u,v,a)=>(a % 7==0?.2:.42)- v*.15);q.poly([[57,41],[57,22],[63,14],[76,11],[101,15],[109,22],[112,48]],'bone',(u,v,a)=>.48 - u*.22+Math.cos(u*19)*.1 - v*.12);
      q.poly([[57,40],[58,24],[63,17],[69,20],[71,42]],'cloth',-.02);q.line(93,20,97,33,'cloth',.05,2);q.line(96,24,99,35,'cloth',.12);q.line(84,14,88,47,'wood',.3);q.line(56,45,33,56,'wood',.4,2);
      q.wheel(70,50,9,.62);q.wheel(122,56,7,.55);q.line(104,52,108,60,'wood',.3,2);
      for(const [x,y] of [[80,23],[100,28],[105,45]]){q.line(x,y,x+9,y - 6,'wood',.6);q.px(x+9,y - 7,'bone',.8);q.px(x+10,y - 6,'bone',.8);}
      q.crate(36,60,13,9,.62);q.crate(22,59,10,7,.52);q.poly([[84,63],[87,56],[94,55],[99,63]],'wood',u=>.55 - u*.3);for(let i=0;i<9;i++)q.px(98+q.rnd()*8,61+q.rnd()*2,'gold',.8);q.crow(77,10);q.bird(118,12);q.bird(126,15);q.light(30,40,80,.4);
    },
    lagoa(q){
      q.sky(32,96,'cold',.7);q.disc(98,12,7,'cold',.95);q.ridge(31,10,26,'far',.05);q.ridge(33,5,11,'mid',.15);q.ground(31,'earth',.2,.2);
      for(let y=34;y<62;y++){const v=(y - 48)/14,w=66*Math.sqrt(1 - v*v)+(q.nz(y/3,2)- .5)*9;for(let x=82 - w;x<82+w;x++){const e=Math.abs(x - 98)<7+(y - 34)*.15&&q.nz(x/5,y*1.3)>.5;q.px(x,y,'water',.24+(q.nz(x/12,y*.9)- .5)*.3+(e&&y<43?.5:0));}}
      // Reflexo pálido do dado, partido pelas ondas
      const wv=y=>Math.round(Math.sin(y*1.2)*1.3),D=(pt,l)=>q.poly(pt,'water',l);
      D([[88,40],[101,44],[88,49],[75,44]],.95);D([[75,45],[88,50],[88,61],[77,55]],.76);D([[88,50],[101,45],[99,55],[88,61]],.55);
      for(const [x,y] of [[87,44],[78,48],[84,56],[81,52],[93,53]])q.rect(x,y,2,2,'water',.1);
      for(let y=39;y<62;y++){const o=y*W,k=wv(y),r=Array.from(q.L.slice(o+68,o+110));for(let i=3;i<39;i++)q.L[o+68+i]=r[i - k]*(y % 4==3?.7:1);}
      q.tree(20,50,46,'mid',.02,.14);q.tree(147,44,30,'mid',.02,-.18);q.man(44,45,25,{m:'cloth',l:.36,d:1,hood:1,robe:1});q.rect(41,46,7,7,'water',.08);
      for(let i=0;i<22;i++){const x=i<12?2+q.rnd()*36:122+q.rnd()*36;q.line(x,63,x+q.rnd()*4 - 2,53+q.rnd()*5,'earth',.22);}
    },
    fundidor(q){
      q.wall(.14,52);q.floor(50,.2);q.hearth(54,57,54,54);q.pile(28,59,44,17,34);q.pile(132,60,34,7,12);
      q.man(119,58,40,{m:'cloth',l:.32,d:-1,robe:1,hood:1,face:-1,lean:-2});q.arm(113,29,107,36,100,37,'cloth',.45,3);q.line(76,42,114,36,'steel',.5,2);q.poly([[70,40],[80,40],[78,47],[72,47]],'steel',.25);q.rect(71,40,8,1,'fire',1);q.sparks(76,38,14,12);
    },
    colecionador(q){
      q.wall(.12,52);q.floor(50,.22);
      for(const y of [13,27,41])q.rect(4,y,50,2,'wood',.35),q.rect(108,y,48,2,'wood',.35);
      for(let i=0;i<6;i++)for(const [x0,r] of [[9,0],[112,1]])for(let j=0;j<3;j++){const x=x0+i*8,y=13+j*14,k=q.rnd();if(k<.3)q.skull(x,y - 3.5,2.8,.45);else if(k<.6){q.rect(x - 2,y - 7,5,7,'water',(u,v)=>.5 - u*.3 -(v<.2?.3:0));q.rect(x - 1,y - 8,3,1,'wood',.3);}else if(k<.8)q.rect(x - 2,y - 8,3,8,'red',.4),q.rect(x+1,y - 7,2,7,'wood',.4);else q.rect(x - 1,y - 6,3,6,'gold',(u,v)=>.5 - v*.3);}
q.rect(58,0,46,50,'cloth',(u,v)=>.1+Math.sin(u*30)*.07);q.man(74,60,52,{m:'red',l:.36,d:1,robe:1,beard:1,lean:2});q.rect(70,7,12,2,'cloth',.5);q.rect(72,4,8,3,'cloth',.4);q.line(70,19,80,19,'gold',.6,2);q.chest(82,61,32,.42);q.arm(79,20,86,30,94,33,'red',.5,4);q.light(94,40,58,.75);q.candle(60,61,9,34,.5);
    },
    arena(q){
      q.rect(0,0,160,64,'stone',.04);
      for(let r=0;r<4;r++){const y=7+r*8.5,c=1 - r*.06;for(let x=0;x<W;x++){const e=y+5+5*Math.pow((x - 80)/80,2)*-c;q.rect(x,Math.round(e),1,4,'stone',(u,v)=>(v?.16:.42)+r*.03);}for(let i=0;i<24;i++){const x=i*7+(r % 2)*3.5,e=y - 5*Math.pow((x - 80)/80,2)*c;if(q.rnd()>.1)q.skull(x,e+1.5,2.5+r*.22,.3+r*.06+q.rnd()*.1+(Math.abs(x - 80)<30?.1:0),x<80?1:-1);}}
      for(let y=41;y<H;y++)for(let x=0;x<W;x++)q.px(x,y,'earth',.22+(q.nz(x/6,y)- .5)*.3+(y==41?.3:0));
      for(let y=45;y<64;y++)for(let x=40;x<120;x++){const d=((x - 80)/38)**2+((y - 55)/8)**2;if(d<1)q.px(x,y,'earth',.9 - d*.35+(q.nz(x/4,y)- .5)*.3);}
      // Facho de luz que cai pela abertura
      for(let y=0;y<56;y++){const w=7+y*.5;for(let x=80 - w;x<80+w;x++){const i=y*W+(x|0);q.L[i]+=.2*(1 - Math.abs(x - 80)/w*.6);}}
      for(let x=70;x<98;x++)q.px(x+4,59+(x % 2),'earth',.1);q.die(80,53,9,.72);q.sword(30,60,20,.35,4);q.bone(120,60,131,58,.4);q.skull(136,58,3,.4);
    },
    gravador(q){
      q.wall(.14,64);for(let y=6;y<32;y++)for(let x=112;x<136;x++)if(y>16||(x - 123.5)**2+(y - 17)**2<132)q.px(x,y,'sky',.15+y/60+(q.nz(x/7,y/2)- .5)*.2);q.rect(123,6,2,26,'steel',.1);q.rect(112,19,24,1,'steel',.1);q.rect(109,32,30,3,'stone',.4);
      // Velho curvado sobre a peça
      q.poly([[52,26],[62,20],[73,23],[79,33],[80,50],[38,50],[41,36]],'cloth',(u,v)=>.22+u*.22+Math.sin(u*15+v*4)*.05);q.ball(78,23,5,6,'skin',.42,.45,1);q.ball(75.5,20,5.5,5,'bone',.3,.25,1);q.poly([[77,27],[83,26],[82,35],[78,33]],'bone',.5);q.px(82,23,'skin',-.1);q.px(83,25,'skin',.7);
      q.table(26,47,112,16,.38);q.arm(67,32,74,42,86,40,'cloth',.42,4);q.arm(60,33,66,44,82,44,'cloth',.3,4);
      q.die(97,45,8,.7);q.line(92,40,92,45,'red',.7);q.line(90,42,94,43,'red',.7);q.line(86,39,91,41,'steel',.85);q.line(83,34,87,39,'wood',.6,2);
      q.candle(112,47,9,62,.85);q.line(118,46,128,45,'steel',.5);q.line(120,44,126,46,'steel',.6);q.bone(36,45,47,45,.5);q.skull(33,43,3,.4,1);
    },
    vila(q){
      q.out(118,'sky',.9,40);
      const casa=(x,y,w,h,l,f)=>{q.rect(x,y - h,w,h,'bone',(u,v,a,b)=>(a - x)% 6==0||b==y - h?.05:.25+l - u*.1);q.poly([[x - 2,y - h],[x+w*.5,y - h*2.1],[x+w+2,y - h]],'wood',(u,v,a,b)=>.3+l - u*.22+(b % 2?.06:0));if(f)q.rect(x+(w>>1),y - h+3,2,3,'fire',.7);};
      q.rect(74,16,10,26,'stone',(u,v,a,b)=>.42 - u*.28+(q.nz(a/2,b/2)- .5)*.2);q.poly([[72,16],[79,3],[86,16]],'wood',u=>.4 - u*.3);q.rect(78,20,2,4,'stone',0);
      casa(40,42,17,10,.08,1);casa(58,43,14,9,.02);casa(88,42,15,10,.06,1);casa(104,43,19,11,.04);
      q.smoke(112,25,25,20);q.flame(110,32,11,13);q.flame(118,33,7,9);q.light(113,28,40,.8);q.smoke(48,24,24,12);q.flame(48,26,6,7);q.light(48,24,26,.5);
      for(let x=30;x<132;x+=3)q.poly([[x,48],[x,38+q.rnd()*2],[x+1.5,35.5+q.rnd()],[x+3,39],[x+3,48]],'wood',u=>.4 - u*.3);q.rect(30,43,102,1,'wood',.15);
      // Sitiantes de costas em primeiro plano
      q.ground(48,'earth',.25,.12);for(let i=0;i<13;i++){const x=5+i*12.4+q.rnd()*4;if(Math.abs(x - 80)<9)continue;q.spear(x+4,64,25+q.rnd()*6,.22,q.rnd()*3 - 1);q.man(x,74+q.rnd()*3,25,{m:'cloth',l:.16,d:x<80?1:-1,helm:i % 3 !=1,hood:i % 3==1});}q.banner(20,64,34,13,12,.4);
    },
    shop(q){
      q.out(24,'cold',.55);q.ground(40,'earth',.25,.2);q.tree(12,50,38,'mid',.02,.1);
      q.rect(44,18,74,30,'cloth',.05);for(const x of [42,116])q.rect(x,14,3,46,'wood',u=>.4 - u*.3);
      for(let x=36;x<126;x++){const c=Math.floor((x - 36)/9)% 2,e=21+Math.sin((x - 36)/9*3.14)**2*3;for(let y=5+Math.abs(x - 81)*.05;y<e - 2;y++)q.px(x,y,c?'bone':'red',.5 -(y - 8)*.015+(q.nz(x/3,y/2)- .5)*.15);}
      q.man(80,62,37,{m:'cloth',l:.5,d:-1,beard:1});q.ball(80,27,4,1.6,'red',.4,.2);q.arm(75,34,70,39,65,42,'cloth',.5,3);q.arm(84,34,90,39,93,42,'cloth',.4,3);
      q.rect(38,44,86,3,'wood',(u,v)=>.6 - v*.25);q.rect(40,47,82,14,'wood',(u,v,a)=>(a % 8==0?.1:.3)- v*.12);
      q.skull(50,40,3.2,.6);q.rect(57,37,4,7,'water',u=>.6 - u*.3);q.rect(58,35,2,2,'wood',.4);q.die(71,42,4,.7);for(let i=0;i<3;i++)q.rect(83,42 - i*2,6,2,'gold',u=>.8 - u*.4);q.rect(99,40,11,4,'bone',.55);q.rect(99,40,1,4,'red',.6);q.sword(114,45,20,.55);for(const [x,l] of [[52,9],[60,7],[104,10]]){q.line(x,22,x,22+l,'wood',.4);q.rect(x - 1,22+l,4,4,'steel',u=>.5 - u*.3);}
      q.line(94,21,94,26,'steel',.4);q.rect(91,26,7,8,'fire',.55);q.flame(94,33,4,6);q.rect(90,25,9,1,'steel',.5);q.rect(90,34,9,1,'steel',.5);q.light(94,31,58,.85);q.crate(128,60,14,11,.35);q.crate(131,49,9,7,.32);q.poly([[22,61],[25,50],[34,50],[37,61]],'wood',u=>.45 - u*.3);
    },
    forge(q){
      q.wall(.15,50);q.floor(48,.22);q.hearth(92,54,48,46);q.anvil(56,58,.42);q.line(48,44,66,44,'fire',.85,2);q.line(38,44,48,44,'steel',.6,2);q.light(58,43,30,.55);
      q.rect(6,12,30,2,'wood',.4);for(const x of [9,16,23]){q.line(x,13,x,27,'wood',.4,2);q.rect(x - 2,26,7,4,'steel',u=>.55 - u*.3);}
      q.rect(18,46,16,13,'wood',(u,v)=>v>.15&&v<.28||v>.75&&v<.88?.08:.42 - u*.3);q.rect(19,46,14,2,'water',.5);q.line(60,44,74,35,'wood',.5,2);q.poly([[70,28],[73,27],[82,38],[78,41]],'steel',u=>.6 - u*.4);q.sparks(112,30,18,18);q.pile(148,60,12,4,5);
    },
    chest(q){
      q.wall(.14,48);q.floor(46,.22);for(const x of [16,128]){q.rect(x,0,15,50,'stone',(u,v,a,b)=>.4 - Math.abs(u - .35)*.5+(b % 13==0?-.2:0)+(q.nz(a/2,b/3)- .5)*.15);q.rect(x - 2,48,19,4,'stone',(u,v)=>.45 - v*.2);}
      q.poly([[62,0],[92,0],[112,58],[48,58]],'stone',(u,v,a,b)=>.3+(q.nz(a/3,b/3)- .5)*.12 - v*.06 - Math.abs(u - .5)*.3);q.floor(52,.32);
      q.chest(56,58,48,.42);q.light(80,38,64,.8);q.pile(116,60,18,5,7);q.skull(42,57,3.6,.55,1);q.bone(30,60,41,61,.5);for(let i=0;i<16;i++)q.px(50+q.rnd()*62,59+q.rnd()*3,'gold',.5+q.rnd()*.5);
    },
    // Estandarte fincado no alto do campo tomado
    won(q){
      q.sky(46,88,'sky',1.02);q.disc(88,27,9,'sky',1.05);q.ridge(40,12,28,'far',.5);q.ridge(43,6,14,'mid',.3);q.ground(42,'earth',.3,.15);
      q.poly([[22,64],[48,53],[70,46],[92,45],[116,51],[146,64]],'earth',(u,v,a,b)=>.34 - v*.2+(q.nz(a/4,b/2)- .5)*.3+(v<.1?.3:0));
      for(let i=0;i<17;i++){const x=i<9?2+i*5:112+(i - 9)*6,y=58+q.rnd()*5;q.spear(x+2,y,20+q.rnd()*5,.25);q.man(x,y,15,{m:i % 4?'cloth':'red',l:.18,d:x<80?1:-1,helm:1});}
      q.banner(82,47,43,27,17,.6);q.man(76,48,27,{m:'steel',l:.3,d:1,helm:1});q.poly([[73,26],[69,30],[66,46],[73,45]],'red',u=>.25+u*.25);q.arm(79,28,82,32,82,29,'steel',.45,2);q.sword(103,50,15,.5,2);q.sword(60,53,13,.45,-2);q.bird(34,13);q.bird(42,10);q.bird(136,17);q.light(88,34,46,.3);
    },
    // Derrota: estandarte caído, espadas e corvos
    end(q){
      q.sky(40,40,'cold',.5);q.disc(38,15,8,'cold',.95);q.ridge(38,11,25,'far',.02);q.ridge(40,5,12,'mid',.12);q.ground(39,'earth',.34,.3);q.tree(140,48,42,'mid',0,-.14);q.crow(131,17);
      for(const [x,y,h,k] of [[14,47,13,1],[28,44,9,-1],[50,45,10,2],[112,46,11,-2],[124,52,16,2]])q.sword(x,y,h,.42,k);q.smoke(66,41,30,-12);
      q.line(58,57,108,33,'wood',.5,2);q.poly([[84,44],[106,33],[111,42],[104,54],[98,52],[92,60],[85,57],[78,60]],'red',(u,v,a,b)=>.52 - v*.22+Math.sin(a*.55+b*.3)*.17);q.poly([[92,45],[99,42],[100,48],[94,51]],'cloth',.02);
      // Caídos: elmo, escudo e corpos sob mantos
      q.poly([[20,60],[26,54],[38,53],[50,57],[57,61]],'cloth',(u,v)=>.4 - u*.15 - v*.15);q.ball(19,58,4,4,'steel',.5,.4);q.line(17,58,21,58,'steel',0);q.arm(30,58,33,61,40,62,'cloth',.35,2);q.ball(66,58,6,4,'wood',.42,.3);q.ball(66,57,2,1.5,'steel',.6);q.poly([[112,62],[118,57],[131,57],[142,62]],'cloth',(u,v)=>.34 - v*.15);q.skull(147,59,3.5,.5);q.spear(33,55,24,.4,4);
      q.crow(28,52);q.crow(107,31);q.bird(70,9);q.bird(80,13);q.bird(90,8);
    }
  };
  function scene(c,id,seed){
    let n=0;for(const ch of String(id))n=n*31+ch.charCodeAt(0)|0;
    const q=painter((Number(seed)|0)+n|0);(own(SC,id)||SC.road)(q);q.done(c);
  }
  // Aquece o motor em momento ocioso: a primeira cena desenhada a frio custaria uns 100 ms
  if(typeof document!='undefined'){const go=()=>['altar','aposta','caravana'].forEach((k,i)=>setTimeout(()=>{try{scene(document.createElement('canvas'),k,0);}catch(e){}},i*90));root.requestIdleCallback?root.requestIdleCallback(go,{timeout:1500}):setTimeout(go,400);}
  root.Art={relic,up,hazard,form,scene};
})(typeof window !='undefined'?window:globalThis);
