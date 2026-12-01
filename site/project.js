/* project.js — INFIMUM: CONFIG, the live Hyperliquid layer (HL), the pool reader (POOL) and the watch network (NET).
   Real data first: Hyperliquid's public info API (marks, mids, fills) and Solana RPC (pool balance).
   Emulated (beta): the node network that sets and watches floors, and the automatic rebates. */

/* ---------------- CONFIG: change per launch ---------------- */
window.CONFIG = {
  ca: '59vXRMXtMXbRzcx3HnUmKFJXsbx3JK95dqLSq3rXpump', // $INFIMUM mint on pump.fun. Empty hides the CA chip.
  ticker: '$INFIMUM',
  x: 'https://x.com/InfimumFloor',
  poolWallet: '',                 // creator-fee wallet that is the rebate pool. Empty = pool reads 0 until launch.
  rpc: 'https://solana-rpc.publicnode.com',
  hl: 'https://api.hyperliquid.xyz/info',
  slotMs: 3000,                   // one watch round
  window: 20,                     // rounds per lead region (one minute)
  floorPct: 2,                    // the floor drawn in the hero field, % of a 24 h long
  rho: 0.5,                       // rebate rate: share of a loss paid back
  kappa: 0.02,                    // pool cap: no rebate takes more than this share of the pool
  quorum: 3,
  regions: [['TYO', 'Tokyo'], ['SEL', 'Seoul'], ['SGP', 'Singapore'], ['FRA', 'Frankfurt'], ['IAD', 'Virginia']],
  steps: [
    ['Register', 'A trader posts a position and its floor: the most it may lose, in dollars.'],
    ['Watch', 'Every node reads the Hyperliquid mark for that market once per round.'],
    ['Trip', 'A node that sees PnL at or below the floor signs a trip for the position.'],
    ['Quorum', 'Three trips from five nodes in one round close the position.'],
    ['Close', 'A reduce-only order exits on Hyperliquid. The overshoot is recorded.'],
    ['Rebate', 'The pool pays back ρ of the loss, capped at κ of what the pool holds.'],
  ],
};

/* ---------------- snapshot: every Hyperliquid perp, taken 30 Nov 2026 17:36 UTC (name, mark, 24 h %, OI $M, max lev) ---------------- */
const SNAP = { t: '2026-11-30T17:36:49Z', d: 'BTC,59012,-1.55,2200.5,40;ETH,1642.3,-0.74,1084.4,25;ATOM,1.1726,1.15,3.4,5;DYDX,0.0703,-0.5,1.1,5;SOL,70.933,-1.33,283.1,20;AVAX,6.4191,-0.63,11,10;BNB,552.33,-0.07,20.5,10;APE,0.06865,-0.98,0.5,5;OP,0.06869,-3.32,1.5,5;LTC,43.026,-2.6,12.3,10;ARB,0.1081,-3.53,6.7,10;DOGE,0.058194,0.95,23.3,10;INJ,5.8435,-4.65,3.9,5;SUI,0.6501,-1.92,15.6,10;kPEPE,0.003473,-0.26,17.9,10;CRV,0.16911,-0.73,5,10;LDO,0.23278,-1.17,5.3,5;LINK,9.094,-1.45,31.6,10;STX,0.25745,-1.19,1.1,5;CFX,0.033074,-2.45,1.4,5;GMX,8.6013,1.42,0.7,3;SNX,0.14066,0.6,0.4,3;XRP,0.92905,-1.57,56.1,20;BCH,209.3,-0.64,3.6,10;APT,0.3761,-2.03,2,10;AAVE,93,0.4,35,10;COMP,17.712,-1.76,0.5,5;WLD,0.2419,-0.62,19,10;YGG,0.020762,1.49,0.3,3;TRX,0.29572,-1.1,9.6,10;kSHIB,0.003638,0.22,2.5,10;UNI,4.6438,-1.25,20.4,10;SEI,0.036682,-2.21,1.5,5;RUNE,0.56739,0.32,2.3,5;ZRO,1.0912,-2.01,38.8,5;DOT,0.64175,0.25,5.2,10;BANANA,2.5337,4.65,0.1,3;TRB,12.781,-2.23,0.3,3;BIGTIME,0.004266,-14.03,0.5,3;KAS,0.02566,-1.79,0.9,3;BLUR,0.003988,-18.93,0.8,3;TIA,0.32192,-4.65,3.3,5;BSV,14.217,0.64,0.5,3;ADA,0.14412,-0.81,20.9,10;MINA,0.040917,1.77,0.9,3;POLYX,0.025364,0.56,0,3;GAS,0.92475,0.19,0.1,3;PENDLE,1.1624,0.28,4.9,5;FET,0.1185,-5.11,2.7,5;NEAR,2.9791,0.03,104.1,10;MEME,0.000282,-0.7,0.3,3;ORDI,2.557,0.53,0.2,3;NEO,1.5323,2.84,0.3,5;ZEN,3.6678,-0.77,0.2,5;FIL,0.51298,-0.21,2.4,5;PYTH,0.044075,-5.01,1.6,5;SUSHI,0.14551,1.34,0.2,3;IMX,0.0904,1.44,0.7,5;kBONK,0.002089,-0.52,2.8,10;GMT,0.005114,0.55,0.1,3;SUPER,0.11332,-0.16,0.4,3;JUP,0.24324,-0.7,6.3,10;kLUNC,0.045402,-2.27,1.1,3;RSR,0.001229,-0.89,0.3,3;GALA,0.001357,0.52,0.3,3;JTO,0.22713,1.05,1.4,5;ACE,0.0732,-13.37,0.3,3;WIF,0.13738,-0.08,2.2,5;CAKE,1.5205,-1.77,0.8,3;PEOPLE,0.005003,3.03,0.2,3;ENS,3.3376,-0.38,0.5,5;ETC,5.69,-1.21,1.4,5;XAI,0.00519,-0.19,0.2,3;MANTA,0.03282,-1.23,0.2,3;UMA,0.22729,1.17,0.1,3;ONDO,0.27503,-2.05,8.5,10;ALT,0.004303,1.01,0.5,3;ZETA,0.02817,-2.9,0.5,3;DYM,0.01057,-0.94,0.2,3;W,0.00894,-1.22,1.4,5;STRK,0.02859,-4.22,17.7,5;TAO,181.27,-1.99,17.4,5;AR,2.1785,-1.09,0.5,5;kFLOKI,0.015965,-1.26,0.3,5;BOME,0.000461,0,0.2,3;ETHFI,0.41341,0.16,9,5;ENA,0.099225,-1.48,26.1,10;MNT,0.39119,2.24,1.4,5;TNSR,0.01842,-0.11,0,3;SAGA,0.01353,-2.45,1.5,3;MERL,0.026856,-2.24,0.6,3;HBAR,0.050913,-2.5,5.3,5;POPCAT,0.027191,0.02,1,3;EIGEN,0.1006,-3.18,1.1,5;REZ,0.002584,7.4,0.4,3;NOT,0.000279,-2.11,0.2,3;TURBO,0.000578,1.23,0.1,3;BRETT,0.003048,0.43,0.2,3;IO,0.09356,-2.23,0.4,3;ZK,0.005881,-0.14,0.6,5;RENDER,1.2691,-4.03,1.7,5;POL,0.074425,-2.18,3.2,5;CELO,0.058105,-1.05,0.5,3;HMSTR,0.000113,-1.74,1.4,3;kNEIRO,0.04626,-0.34,0.1,3;GOAT,0.011668,-1.34,1.4,3;MOODENG,0.028557,-0.23,0.3,3;GRASS,0.3552,1.35,10.4,3;PURR,0.071798,-8.58,8,3;PNUT,0.02641,0.11,0.4,3;XLM,0.12185,-0.98,4.7,5;SAND,0.033114,0.01,0.4,5;IOTA,0.030859,-2.15,0.6,3;ALGO,0.077384,-2.24,2.5,5;HYPE,64.744,-1.84,1214.5,10;ME,0.03392,3.38,0.3,3;MOVE,0.00449,-5.29,0.4,3;VIRTUAL,0.34975,-1.32,2.8,5;PENGU,0.00435,-1.05,2.5,5;USUAL,0.01162,-0.17,0.4,3;FARTCOIN,0.07961,2.3,9.7,10;AIXBT,0.012223,-0.07,0.1,3;BIO,0.01443,-0.68,0.5,3;GRIFFAIN,0.010195,0.2,0.9,3;SPX,0.2691,-1.36,2.2,5;S,0.026965,-1.74,0.3,5;MORPHO,1.521,-1.29,3,5;TRUMP,0.735,0.67,9.7,10;MELANIA,0.04666,-2.51,1,3;ANIME,0.002198,1.9,0.2,3;VVV,23.824,-8.45,56.2,3;BERA,0.07372,3.25,1.1,5;LAYER,0.042104,-1.51,0.2,3;KAITO,0.15411,6.56,0.4,5;NIL,0.041105,-1.78,0.7,3;PAXG,3622.4,-0.95,18.5,10;BABY,0.008377,-11.66,0.5,3;WCT,0.027361,1.48,0.2,3;HYPER,0.038774,2.38,0.1,3;ZORA,0.004345,4.77,0.4,3;INIT,0.094245,2.95,0.4,3;NXPC,0.1283,0.38,0.1,3;SOPH,0.000819,-0.97,0.4,3;RESOLV,0.014141,-2.27,1.6,3;SYRUP,0.070578,3.79,2.4,3;PUMP,0.002664,0.26,43.9,10;PROVE,0.12799,-0.25,0.1,3;XPL,0.044836,-3.4,22.2,10;WLFI,0.01269,-22.68,7.5,5;LINEA,0.001638,1.68,0.7,3;SKY,0.049137,4.47,3.9,3;ASTER,0.47015,-5.15,10.6,5;AVNT,0.060515,1.72,0.5,5;STBL,0.019543,-3,1.5,3;0G,0.10264,1.9,0.7,3;HEMI,0.003094,1.24,0.4,3;APEX,0.12181,0.51,0.3,3;2Z,0.01756,10.24,0.6,3;ZEC,775.16,4.26,345.5,10;MON,0.008968,-4.45,23.6,5;MET,0.16167,0.62,1.8,3;MEGA,0.037896,-0.16,5.6,3;CC,0.074717,-0.25,4.6,3;ICP,1.9244,-0.48,2.2,5;AERO,0.37805,0.2,7.3,3;STABLE,0.0235,-1.03,0.6,3;FOGO,0.001387,-5.71,0.1,3;LIT,2.8239,-1.71,89.9,5;XMR,380.14,-8.59,65.6,5;AXS,0.63527,2.99,0.2,5;DASH,35.43,-2.14,1.5,5;SKR,0.009476,3.27,0.2,3;AZTEC,0.00824,-0.22,0.7,3;CHIP,0.02814,1.25,3.4,3;GRAM,0.95578,-1.45,8.8,5;CASHCAT,0.054973,18.24,9.2,3;PONS,0.11667,7,6.7,3;USELESS,0.07813,10.24,3.5,3;XTEN,0.14267,-0.33,5.2,3;xyz:XYZ100,27049,0.39,344.2,30;xyz:TSLA,409.63,1.72,51.7,20;xyz:NVDA,151.71,-0.07,346.7,10;xyz:GOLD,3632.4,-0.9,272.4,25;xyz:HOOD,68.825,-0.03,6.7,10;xyz:INTC,59.13,1.47,62.4,10;xyz:PLTR,170.74,-1.8,5.8,10;xyz:COIN,105.83,-2.12,8.2,10;xyz:META,630.12,-0.24,47.2,20;xyz:AAPL,353.46,-1.76,129,20;xyz:MSFT,490.08,-1.3,16.8,20;xyz:ORCL,110.43,1.44,8.8,10;xyz:GOOGL,291.51,4.02,241,20;xyz:AMZN,256.51,-0.38,29.9,20;xyz:AMD,432.85,0.44,19.9,10;xyz:MU,697.1,4.43,168.3,10;xyz:SNDK,89.396,-0.43,45.3,10;xyz:MSTR,80.29,-1.96,21.6,10;xyz:CRCL,48.313,-3.76,46.1,10;xyz:NFLX,61.318,0.36,4.8,10;xyz:COST,1081.2,-1.39,5.5,20;xyz:LLY,1382.3,-1.71,4.8,10;xyz:SKHX,930.99,5.69,264.6,10;xyz:TSM,367.47,2.69,12.3,10;xyz:JPY,159.67,0.12,29.5,50;xyz:EUR,1.0872,-0.66,39.1,50;xyz:SILVER,43.071,-2.24,138.9,25;xyz:RIVN,12.322,0.6,1,10;xyz:BABA,88.302,-2.47,10,10;xyz:CL,83.61,0.58,136.5,20;xyz:COPPER,5.5369,-1.61,4.7,20;xyz:NATGAS,3.3997,-1.99,11.8,10;xyz:SMSN,144.82,3.29,28.2,10;xyz:PLATINUM,1317.2,-1.51,2.8,20;xyz:USAR,6.8202,1.11,1.8,10;xyz:CRWV,48.193,7.51,7.4,10;xyz:URNM,37.682,0.12,1,10;xyz:PALLADIUM,892.42,-1.42,1.7,20;xyz:GME,25.509,-3.28,3.1,10;xyz:KR200,810.59,3.11,0.9,20;xyz:SOFTBANK,19.063,2.63,1.2,10;xyz:JP225,60132,1.71,3,20;xyz:HYUNDAI,211.72,1.87,1.2,10;xyz:KIOXIA,60.475,9.09,6.2,10;xyz:EWY,144.31,2.62,13.5,20;xyz:EWJ,89.855,0.44,0.6,20;xyz:BRENTOIL,91.38,1.05,114.4,20;xyz:HIMS,15.215,0.54,1.2,10;xyz:SP500,7336.2,0,482,50;xyz:DKNG,17.665,-1.4,0.2,10;xyz:LITE,552.21,4.95,6.8,10;xyz:XLE,62.418,0.45,0.9,20;xyz:BX,122.25,-0.49,0.3,10;xyz:PURRDAT,7.7829,-2.84,13.6,10;xyz:MRVL,146.29,1.63,7.7,10;xyz:RKLB,54.794,6.44,2.9,10;xyz:BIRD,1.2087,5.08,0,10;xyz:DRAM,40.969,4.75,62.5,20;xyz:CBRS,97.974,2.47,19.9,10;xyz:EWZ,33.142,-0.63,4.6,20;xyz:ZM,88.75,-0.96,0.4,10;xyz:EBAY,108.69,-4.72,0.4,10;xyz:NIFTY,25972,0.99,0.2,20;xyz:ARM,171.94,-1.7,2.1,10;xyz:EWT,91.07,3.81,0.5,20;xyz:GBP,1.3029,-0.47,0.6,50;xyz:SPCX,136.32,2.17,130.4,20;xyz:ASML,1334,-0.2,1,10;xyz:MINIMAX,14.474,-4.33,1.3,10;xyz:BB,9.4634,3.98,5.5,10;xyz:QNT,35.841,4.3,1.2,10;xyz:DELL,332.6,3.91,3.8,10;xyz:IBM,247.32,-1.16,3.6,10;xyz:AVGO,328.41,3.59,10.6,10;xyz:NOW,90.942,-2.85,1.9,10;xyz:NBIS,97.724,6.3,61.3,10;xyz:WDC,320.69,7.14,1.2,10;xyz:NOK,7.957,4.68,1,10;xyz:SMH,452.32,1.6,2.6,20;xyz:BE,177.34,6.55,2.8,10;xyz:ZHIPU,45.253,-4.52,5.8,10;xyz:QCOM,175.59,-2.92,3.2,10;xyz:STRC,98.45,0.06,13.8,10;xyz:BOT,18.486,0.24,1.6,10;xyz:AMAT,337.97,3.36,0.6,10;xyz:GIGADEV,36.734,6.83,1,10;xyz:SHAZ,22.627,22.91,2.9,10;xyz:SKHY,129.03,4.6,105,10;xyz:KSTR,20.096,-0.31,0.9,10;xyz:CXMT,5.9961,3.46,13.5,10;xyz:GEV,774.13,4.6,0.3,10;xyz:KORU,7.1961,7.3,11.4,10;xyz:UNITREE,114.63,-2.83,32.7,10;xyz:LYTE,16.147,4.59,0.2,10;xyz:NCLD,12.065,7.05,0.4,10;xyz:SOXL,40.616,5.07,109.5,10;xyz:MAGS,67.205,0.26,0.1,10;xyz:IREN,14.936,6.65,13.6,10;xyz:NET,325.94,9.49,2.7,10;xyz:CRWD,232.93,5.84,1,10;xyz:RDDT,94.712,0.2,0.7,10;xyz:AAOI,42.642,1.11,1.3,10;xyz:MRNA,233.31,1.04,10.6,10;xyz:XBI,157.94,-0.88,0.2,10;xyz:SHEIN,4.3791,-1.73,0.4,10;xyz:BMNR,13.767,0.43,2.9,10;xyz:SNXX,2.094,-0.88,2.8,10;xyz:CVX,213.64,-0.31,0.1,10;xyz:TLT,81.08,0.17,9,20;xyz:HO,3.6715,-0.69,0,10;xyz:OURA,48.295,0.18,0.5,5;xyz:LRCX,201.39,2.99,0.2,10;xyz:UMC,13.985,4.23,0.1,10;xyz:CAMBRICON,170.59,0.18,0,10;xyz:TWST,116.57,5.18,0.2,10;xyz:GLW,109.29,2.65,0.4,10;xyz:RELIANCE,14.913,1.37,0,10;xyz:JIO,15.179,3.18,1.1,10;xyz:TTWO,232.64,1.25,1.5,10;xyz:MUU,12.505,8.84,0.6,10;xyz:ANT,102.47,10.24,371.4,10;xyz:ICE,177.85,-0.91,0,10;xyz:PANW,406.24,9.22,0.3,10;xyz:SOXS,47.431,-5.65,6.3,10;xyz:TQQQ,50.455,0.98,0.6,10;para:TOTAL2,828.92,-0.7,0.6,20;para:OTHERS,153.26,-1.23,0.8,10;para:BTCD,58.783,-0.26,0.8,20;para:AVGO,328.08,3.17,0.2,10;para:COHR,245.99,5.73,0.8,10;para:GLW,109.3,3.11,0.4,10;para:CRDO,121.66,2.24,0.3,10;para:LRCX,201.32,2.85,0.1,10;para:NET,325.94,9.38,0,10;para:STX,555.08,7.88,0.5,10;para:IREN,14.935,6.75,0.2,10;para:VST,126.19,2.09,0.3,10;para:TER,241.07,6.92,0.1,10;para:AAOI,42.639,1.1,0.1,10;para:10Y,4.9735,0.46,1.5,20;para:CIEN,278.29,6.92,0.1,10;para:RDDT,94.655,0.19,0.1,10;para:UNITREE,115.08,-2.66,1.1,10;para:CRWD,233.02,5.86,0.2,10;para:MELI,1524.6,-0.59,0.2,10;para:SMCI,24.054,0.08,0.3,10;para:ANSEM,0.017451,1.81,0.1,3;para:30Y,5.339,0.18,0.1,20;para:2Y,4.781,1.12,0.7,20;para:IGV,99.277,1.74,0.2,10;para:SOFI,13.499,-0.14,0.1,10;para:ANTH,102.52,10.24,0.2,10;para:TTWO,232.64,1.29,1.2,10;para:CIFR,6.3029,7.8,0.1,10;para:TREAD,1.4304,8.54,0.2,5;para:DRV,0.37266,2.22,1.5,5;para:GDX,78.415,-1.39,0.1,10;para:SMH,452.1,2.04,0.1,10;mkts:BVIV,54.413,-4.83,0.1,5;io:OAI,1304.1,5.68,7,6;io:ANTH,1806.1,10.55,75.5,15;io:SNDK,89.49,-0.43,5.3,15;io:IONQ,26.721,6.67,0.8,10;io:NBIS,97.746,6.37,5.8,15;io:EWY,144.38,2.66,0.3,25;io:GPRO,0.52765,-2.18,0.1,5;io:TCNT,45.17,-1.3,0.1,10;io:DRAM,41.015,4.82,1.2,25;io:PRL,1.7165,-2.09,9.4,3;io:XIAOMI,3.379,-5.72,0.1,10;io:NVDA,151.8,-0.12,8.5,25;io:SKHX,930.93,5.98,1.5,15;io:AAPL,353.55,-1.8,0.5,25;io:CRCL,48.352,-3.77,0.2,15;io:GOOGL,291.57,4.07,0.2,25;io:MU,697.2,4.55,0.4,15;io:META,630.55,-0.2,0.1,25;io:INTC,59.17,1.53,0.1,15;io:NVDL,13.971,2.41,0,15' };

/* ---------------- HL: every Hyperliquid perp, live (marks every minute, mids every round) ---------------- */
window.HL = (() => {
  const q = new URLSearchParams(location.search);
  const st = { mode: 'connecting', t: 0, markets: [], byName: new Map(), dexs: [''], subs: [], ticks: 0 };
  const post = (b) => fetch(CONFIG.hl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  const emit = () => st.subs.forEach((f) => { try { f(st); } catch (e) { console.error(e); } });
  const label = (name) => name.includes(':') ? name.split(':')[1] : name;
  const fromSnap = () => {
    st.markets = SNAP.d.split(';').map((row) => {
      const [name, px, chg, oi, lev] = row.split(',');
      return { name, label: label(name), px: +px, prev: +px / (1 + chg / 100), chg: +chg, oi: +oi, lev: +lev, flash: 0 };
    });
    st.byName = new Map(st.markets.map((m) => [m.name, m]));
    st.mode = 'snapshot'; st.t = Date.parse(SNAP.t); emit();
  };
  async function loadCtx() {
    const dx = await post({ type: 'perpDexs' }).catch(() => [null]);
    st.dexs = [''].concat((dx || []).filter(Boolean).map((d) => d.name));
    const lists = await Promise.all(st.dexs.map((d) => post(d ? { type: 'metaAndAssetCtxs', dex: d } : { type: 'metaAndAssetCtxs' }).catch(() => null)));
    const out = [];
    lists.forEach((j) => {
      if (!j) return;
      j[0].universe.forEach((m, i) => {
        const c = j[1][i];
        if (m.isDelisted || !c || !c.markPx) return;
        const px = +c.markPx, prev = +c.prevDayPx || px, old = st.byName.get(m.name);
        out.push({ name: m.name, label: label(m.name), px, prev, chg: (px / prev - 1) * 100, oi: (+c.openInterest * px) / 1e6, lev: m.maxLeverage, funding: +c.funding, flash: old ? old.flash : 0 });
      });
    });
    if (out.length < 20) throw new Error('no markets');
    st.markets = out; st.byName = new Map(out.map((m) => [m.name, m]));
    st.mode = 'live'; st.t = Date.now(); emit();
  }
  async function loadMids() {
    const lists = await Promise.all(st.dexs.map((d) => post(d ? { type: 'allMids', dex: d } : { type: 'allMids' }).catch(() => null)));
    if (!lists.some(Boolean)) throw new Error('mids');
    lists.forEach((o) => {
      if (!o) return;
      for (const k in o) {
        const m = st.byName.get(k); if (!m) continue;
        const px = +o[k];
        if (px && px !== m.px) { m.flash = Math.min(1, .25 + Math.abs(px / m.px - 1) * 600); m.px = px; m.chg = (px / m.prev - 1) * 100; st.ticks++; }
      }
    });
    st.t = Date.now(); emit();
  }
  let started = false, lastCtx = 0;
  async function start() {
    if (started) return st; started = true;
    if (q.has('snapshot')) { fromSnap(); return st; }
    try { await loadCtx(); lastCtx = Date.now(); } catch (e) { fromSnap(); }
    setInterval(async () => {
      if (document.hidden) return;
      try {
        if (st.mode !== 'live' || Date.now() - lastCtx > 60000) { await loadCtx(); lastCtx = Date.now(); }
        else await loadMids();
      } catch (e) { if (st.mode !== 'live') return; }
    }, CONFIG.slotMs);
    return st;
  }
  const on = (f) => { st.subs.push(f); if (st.markets.length) f(st); };
  /** Closed trades of a wallet (Hyperliquid userFills), grouped per order. */
  async function fills(user) {
    const f = await post({ type: 'userFills', user });
    return Array.isArray(f) ? f : [];
  }
  async function activeWallet() {
    const tr = await post({ type: 'recentTrades', coin: ['BTC', 'ETH', 'SOL', 'HYPE'][Math.floor(Math.random() * 4)] });
    const users = [...new Set(tr.flatMap((t) => t.users || []))];
    return users[Math.floor(Math.random() * users.length)];
  }
  return { st, start, on, post, fills, activeWallet, label };
})();

/* ---------------- POOL: the rebate pool, read live from the creator-fee wallet (Solana RPC) ---------------- */
window.POOL = (() => {
  const st = { sol: 0, usd: 0, mode: CONFIG.poolWallet ? 'connecting' : 'prelaunch', t: 0 };
  async function read() {
    if (!CONFIG.poolWallet) return st;
    try {
      const r = await fetch(CONFIG.rpc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [CONFIG.poolWallet] }) });
      const j = await r.json();
      st.sol = (j.result && j.result.value || 0) / 1e9; st.mode = 'live'; st.t = Date.now();
    } catch (e) { st.mode = 'offline'; }
    const sol = HL.st.byName.get('SOL');
    st.usd = st.sol * (sol ? sol.px : 0);
    return st;
  }
  return { st, read };
})();

/* ---------------- NET: the watch network (emulated, beta) ----------------
   Five watcher nodes, one per region. Each reads the Hyperliquid mark once per round (3 s), staggered so the
   network reads every 0.6 s. A trip is an event-driven simulation with real one-way delays between regions and
   to Hyperliquid's API in Tokyo. Rounds are time-anchored and seeded, so every page and tab shows the same round. */
window.NET = (() => {
  const EPOCH = Date.UTC(2026, 10, 30), S = CONFIG.slotMs, W = CONFIG.window, N = CONFIG.regions.length, GAP = S / N;
  const qs = new URLSearchParams(location.search), SEED = +(qs.get('seed') || 0);
  const CODES = CONFIG.regions.map((r) => r[0]);
  /* one-way delays in ms (about half the measured round trip between cloud regions); Hyperliquid's API sits in Tokyo */
  const D = { TYO: { TYO: .5, SEL: 17, SGP: 35, FRA: 113, IAD: 73 }, SEL: { SEL: .5, SGP: 36, FRA: 121, IAD: 88 }, SGP: { SGP: .5, FRA: 79, IAD: 106 }, FRA: { FRA: .5, IAD: 43 }, IAD: { IAD: .5 } };
  const dl = (a, b) => { const A = CODES[a], B = CODES[b]; return (D[A] && D[A][B]) ?? (D[B] && D[B][A]) ?? 60; };
  const HL_AT = 0;
  const rnd = (n) => { let t = (n * 0x9e3779b1) >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  const now = () => Math.floor((Date.now() - EPOCH) / S);
  const regionOf = (round) => Math.floor(round / W) % N;
  const heatOf = (round, cur) => Math.max(0, 1 - (cur - round) / 6);
  const HEALTHY = { down: [], slow: {}, cut: [], hlSlow: 0, gap: 0 };
  let FZ = HEALTHY, fzFrom = Infinity;
  const faultsAt = (round) => (round >= fzFrom ? FZ : HEALTHY);

  /** One trip, simulated event by event. Times are ms after the mark crosses the floor. */
  function simTrip(seed, lead0, fz) {
    const r = rnd(seed), down = new Set(fz.down), cutset = new Set(fz.cut);
    const cut = (a, b) => cutset.size > 0 && cutset.has(a) !== cutset.has(b);
    const slow = (i) => fz.slow[i] || 0;
    const jit = (ms) => ms * (1 + .06 * r()) + .2 * r();
    const read = (i) => 2 * (jit(dl(i, HL_AT)) + slow(i)) + fz.hlSlow + 1.5 + 2.5 * r();
    const alive = [...Array(N).keys()].filter((i) => !down.has(i));
    /* lead: the window's region; if it is down or cut off from most nodes, the next region in the schedule leads after a timeout */
    const side = (i) => alive.filter((j) => !cut(i, j)).length;
    let lead = lead0, fallback = 0;
    for (let k = 0; k < N && (down.has(lead) || side(lead) < CONFIG.quorum); k++) { lead = (lead + 1) % N; fallback = 250; }
    const gap = r() * GAP, first = Math.floor(r() * N);
    const pq = [], push = (t, type, i) => pq.push({ t, type, i });
    const seen = Array(N).fill(null), sig = Array(N).fill(null), arrive = Array(N).fill(null), via = Array(N).fill('');
    /* every alive node reads on its schedule anyway: first, first+1, ... one read every GAP ms */
    alive.forEach((j) => push(gap + ((j - first + N) % N) * GAP, 'sched', j));
    let quorum = null, got = 0, tripBy = null;
    while (pq.length) {
      pq.sort((a, b) => a.t - b.t);
      const e = pq.shift();
      if (e.type === 'sched' || e.type === 'trip') {
        if (seen[e.i] !== null || (e.type === 'sched' && quorum !== null)) continue;
        if (e.type === 'trip' && via[e.i]) continue;
        via[e.i] = e.type; push(e.t + read(e.i), 'see', e.i);
      } else if (e.type === 'see') {
        if (seen[e.i] !== null) continue;
        seen[e.i] = e.t; const s = e.t + .4 + .6 * r(); sig[e.i] = s;
        if (tripBy === null) {
          tripBy = e.i;
          alive.forEach((j) => { if (j !== e.i && !cut(e.i, j)) push(s + jit(dl(e.i, j)) + slow(e.i) + slow(j), 'trip', j); });
        }
        if (!cut(e.i, lead)) push(s + (e.i === lead ? 0 : jit(dl(e.i, lead)) + slow(e.i) + slow(lead) + fallback), 'sig', e.i);
      } else if (e.type === 'sig') {
        arrive[e.i] = e.t; got++;
        if (got === CONFIG.quorum && quorum === null) quorum = e.t;
      }
    }
    const sent = quorum, hl = jit(dl(lead, HL_AT)) + slow(lead), filled = quorum === null ? null : quorum + 2 * hl + fz.hlSlow + 1 + 1.5 * r();
    return { gap, first, tripBy, lead, lead0, fallback, seen, sig, arrive, via, quorum, sent, filled, late: arrive.map((a, i) => a !== null && quorum !== null && a > quorum ? i : -1).filter((i) => i >= 0), down: [...down], cut: [...cutset] };
  }

  /* ---------- positions (emulated) on real markets ---------- */
  const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const hex = (r, n) => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(r() * 16)]).join('');
  let mk = [], mkW = [], mkSum = 0;
  const markets = () => {
    const list = (window.HL && HL.st.markets.length) ? HL.st.markets : null;
    if (list && list !== mk) { mk = list; mkW = list.map((m) => Math.sqrt(Math.max(.05, m.oi || .05)) + .2); mkSum = mkW.reduce((a, b) => a + b, 0); }
    return mk;
  };
  const pickMarket = (r) => { const ms = markets(); if (!ms.length) return null; let x = r() * mkSum; for (let i = 0; i < ms.length; i++) { x -= mkW[i]; if (x <= 0) return ms[i]; } return ms[ms.length - 1]; };
  const poisson = (r, l) => { let k = 0, p = Math.exp(-l), s = p; const u = r(); while (u > s && k < 6) { k++; p *= l / k; s += p; } return k; };
  const LAMBDA = .9;
  const ASSUMED_POOL = 25000;
  const poolUsd = () => (window.POOL && POOL.st.usd > 0 ? POOL.st.usd : ASSUMED_POOL);
  const count = (round) => poisson(rnd(round * 3 + 7 + SEED * 7919), LAMBDA);

  const cache = new Map();
  function trip(round, k) {
    const key = round + ':' + k + (round >= fzFrom ? 'f' : '');
    if (cache.has(key)) return cache.get(key);
    const r = rnd(round * 131 + k * 17 + 101 + SEED * 104729), m = pickMarket(r);
    const t = simTrip(round * 977 + k * 31 + 5 + SEED * 65537, regionOf(round), faultsAt(round));
    const notional = Math.exp(Math.log(400) + r() * Math.log(120)), floorPct = 1 + 5 * r(), L = notional * floorPct / 100;
    const sdDay = Math.max(1.4, Math.abs(m ? m.chg : 2) * 1.15) / 100, sdSec = sdDay / Math.sqrt(86400);
    const z = Math.abs(Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()));
    const dt = t.filled === null ? 3 : t.filled / 1000, gapJump = faultsAt(round).gap ? faultsAt(round).gap * (.4 + .6 * r()) : 0;
    const eps = notional * (sdSec * Math.sqrt(dt) * z + .00004 + .00003 * r() + gapJump);
    const loss = L + eps, B = poolUsd(), payout = Math.min(eps + CONFIG.rho * L, CONFIG.kappa * B);
    const side = r() < .5 ? 'Long' : 'Short', lev = m ? Math.max(1, Math.round(Math.min(m.lev, 2 + 10 * r()))) : 3;
    const out = { round, k, id: `${round}-${k + 1}`, market: m ? m.name : 'BTC', label: m ? m.label : 'BTC', side, lev, notional, floorPct, L, eps, bps: eps / notional * 1e4, loss, payout, capped: payout >= CONFIG.kappa * B - 1e-9, net: payout - loss,
      trader: '0x' + hex(r, 40), wallet: Array.from({ length: 44 }, () => B58[Math.floor(r() * 58)]).join(''), t0: EPOCH + round * S + r() * (S - 1), ...t };
    if (cache.size > 6000) cache.clear();
    cache.set(key, out); return out;
  }
  const trips = (round) => Array.from({ length: count(round) }, (_, k) => trip(round, k));
  /** The most recent trips, newest first, from rounds that have closed. */
  function recent(n, from) {
    const out = []; let r = (from ?? now()) - 1;
    while (out.length < n && r > (from ?? now()) - 4000) { const ts = trips(r); for (let k = ts.length - 1; k >= 0; k--) out.push(ts[k]); r--; }
    return out.slice(0, n);
  }
  const lastTrip = (from) => recent(1, from)[0];
  const pct = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  let statKey = '', statVal = null;
  /** p50/p90 over the last 600 trips. */
  function stats(n = 600) {
    const cur = now(), key = cur + ':' + n + ':' + fzFrom + ':' + (mk.length);
    if (key === statKey) return statVal;
    const ts = recent(n, cur), ok = ts.filter((t) => t.filled !== null);
    const rounds = cur - (ts.length ? ts[ts.length - 1].round : cur) || 1;
    statVal = {
      n: ts.length, fill50: pct(ok.map((t) => t.filled), .5), fill90: pct(ok.map((t) => t.filled), .9), q50: pct(ok.map((t) => t.quorum), .5), q90: pct(ok.map((t) => t.quorum), .9),
      gap50: pct(ts.map((t) => t.gap), .5), bps50: pct(ts.map((t) => t.bps), .5), bps90: pct(ts.map((t) => t.bps), .9), perMin: ts.length / (rounds * S / 60000),
      paid: ts.reduce((a, t) => a + t.payout, 0), lost: ts.reduce((a, t) => a + t.loss, 0), capped: ts.filter((t) => t.capped).length, missed: ts.length - ok.length,
    };
    statKey = key; return statVal;
  }
  /** Measure n hypothetical trips under a fault set, instantly (the Lab). */
  function measure(fz, n = 400) {
    fz = { ...HEALTHY, ...fz };
    const ts = Array.from({ length: n }, (_, i) => simTrip(9001 + i * 37 + SEED, i % N, fz)), ok = ts.filter((t) => t.filled !== null);
    const sdSec = .02 / Math.sqrt(86400), bps = ok.map((t, i) => { const r = rnd(7 + i * 13); const z = Math.abs(Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r())); return (sdSec * Math.sqrt(t.filled / 1000) * z + .00005 + (fz.gap ? fz.gap * (.4 + .6 * r()) : 0)) * 1e4; });
    return { n, ok: ok.length, fill50: pct(ok.map((t) => t.filled), .5), fill90: pct(ok.map((t) => t.filled), .9), q50: pct(ok.map((t) => t.quorum), .5), bps50: pct(bps, .5), bps90: pct(bps, .9), fallback: ts.filter((t) => t.fallback).length, sample: ok.length ? ok.slice().sort((a, b) => Math.abs(a.filled - pct(ok.map((t) => t.filled), .5)) - Math.abs(b.filled - pct(ok.map((t) => t.filled), .5)))[0] : ts[0] };
  }
  /** Per-node view over the last 600 trips. */
  function nodes() {
    const ts = recent(600), cur = now(), fz = faultsAt(cur);
    return CONFIG.regions.map(([code, city], i) => {
      const reads = ts.filter((t) => t.seen[i] !== null), inQ = ts.filter((t) => t.arrive[i] !== null && t.quorum !== null && t.arrive[i] <= t.quorum).length;
      const rd = ts.map((t) => (t.seen[i] !== null ? t.seen[i] - (t.via[i] === 'trip' ? 0 : 0) : null)).filter((x) => x !== null);
      return { i, code, city, status: fz.down.includes(i) ? 'down' : fz.cut.includes(i) ? 'cut off' : fz.slow[i] ? 'slow' : 'up', hl: 2 * dl(i, HL_AT) + 4, signed: reads.length, inQuorum: inQ, trips: ts.filter((t) => t.tripBy === i).length, leads: ts.filter((t) => t.lead === i).length, n: ts.length, weight: 1 / N };
    });
  }
  function fault(fz) { FZ = { ...HEALTHY, ...fz }; fzFrom = now() + 1; cache.clear(); statKey = ''; }
  function heal() { FZ = HEALTHY; fzFrom = Infinity; cache.clear(); statKey = ''; }
  /** Replays one closed trade under a floor (Check page): same simulation, seeded by the trade. */
  const replay = (seed) => simTrip(seed, Math.abs(seed) % N, HEALTHY);
  const rec = (round) => ({ slot: round, region: regionOf(round), trips: trips(round) });
  return { now, rec, regionOf, heatOf, rnd, trip, trips, count, recent, lastTrip, stats, measure, nodes, fault, heal, replay, simTrip, delay: dl, EPOCH, GAP, N, ASSUMED_POOL, poolUsd, get faults() { return FZ; }, get faultFrom() { return fzFrom; } };
})();

/* ---------------- page helpers ---------------- */
window.PAGE = {
  code: (i) => CONFIG.regions[i][0],
  /** One trip as an NN.timeline: a row per node (signature reaching the lead), the read gap hatched, Hyperliquid below. */
  tripTimeline(box, t) {
    const code = PAGE.code, end = Math.max(t.filled ?? 0, ...t.arrive.filter((x) => x !== null), 500);
    const span = Math.max(600, Math.ceil((end + 150) / 100) * 100);
    NN.timeline(box, {
      aria: `Trip ${t.id || ''} timeline`, span, step: span > 1500 ? 250 : 100, strong: [0],
      zone: { from: 0, to: t.gap, label: 'read gap' },
      rows: CONFIG.regions.map((_, i) => ({ label: `${code(i)}${i === t.lead ? ' · lead' : ''}`, to: t.arrive[i] ?? 0, pending: t.arrive[i] === null, tag: t.arrive[i] === null ? undefined : t.arrive[i] + span / 120, tagText: i === t.tripBy ? 'Trip' : t.late.includes(i) ? 'Late' : 'Sig', late: t.late.includes(i), note: t.arrive[i] === null ? (t.down.includes(i) ? 'node down' : 'cut off from lead') : '' })),
      foot: { label: 'Hyperliquid', from: t.quorum ?? undefined, to: t.filled ?? undefined, marks: t.quorum === null ? [] : [{ at: t.quorum, text: `quorum ${PAGE.ms(t.quorum)}` }, { at: t.filled, text: `filled ${PAGE.ms(t.filled)} ms` }] },
    });
  },
  /** Rebate against loss for a few pool sizes (SVG). */
  capChart(box, pools) {
    const W = Math.max(300, box.clientWidth || 460), H = 210, l = 46, r = 14, tp = 14, bt = 26;
    pools = pools || [[2500, 'pool 2.5k'], [10000, 'pool 10k'], [NET.poolUsd(), POOL.st.usd > 0 ? 'live pool' : 'pool 25k, assumed']];
    const maxL = Math.max(4000, ...pools.map(([b]) => Math.min(40000, 1.6 * CONFIG.kappa * b / CONFIG.rho)));
    const maxR = Math.max(...pools.map(([b]) => Math.min(CONFIG.rho * maxL, CONFIG.kappa * b))) * 1.12;
    const x = (v) => l + (W - l - r) * v / maxL, y = (v) => H - bt - (H - bt - tp) * v / maxR, stepX = maxL / 4;
    let s = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rebate against loss for ${pools.length} pool sizes">`;
    for (let v = 0; v <= maxL + 1; v += stepX) s += `<line class="gr" x1="${x(v)}" x2="${x(v)}" y1="${tp}" y2="${H - bt}"/><text x="${x(v)}" y="${H - 8}" text-anchor="middle">${v ? '$' + NN.num(v / 1000, v % 1000 ? 1 : 0) + 'k' : '0'}</text>`;
    [0, maxR / 2, maxR / 1.12].forEach((v) => (s += `<text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">$${NN.int(v)}</text>`));
    s += `<line class="ax" x1="${l}" x2="${W - r}" y1="${H - bt}" y2="${H - bt}"/>`;
    pools.forEach(([b, lab], k) => {
      const cap = CONFIG.kappa * b, kx = Math.min(maxL, cap / CONFIG.rho), col = NN.heat([.2, .55, 1, .8][k % 4]), last = k === pools.length - 1;
      s += `<polyline fill="none" stroke="${col}" stroke-width="${last ? 2 : 1.4}" ${last ? '' : 'stroke-dasharray="4 4"'} points="${x(0)},${y(0)} ${x(kx)},${y(Math.min(cap, CONFIG.rho * kx))} ${x(maxL)},${y(Math.min(cap, CONFIG.rho * maxL))}"/>`;
      s += `<text x="${W - r}" y="${y(Math.min(cap, CONFIG.rho * maxL)) - 6}" text-anchor="end" style="fill:${col}">${lab}</text>`;
    });
    box.innerHTML = s + '</svg>';
  },
  /** Docs pages: highlight the section in view in the side nav and the toc; Enter in search jumps to the first match. */
  docSpy() {
    const hs = [...document.querySelectorAll('.prose h2[id]')], links = [...document.querySelectorAll('.toc a, .doc-nav a[href^="#"]')];
    const run = () => { let cur = hs[0]; for (const h of hs) if (h.getBoundingClientRect().top < 140) cur = h; links.forEach((a) => (a.getAttribute('href') === '#' + (cur && cur.id) ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'))); };
    addEventListener('scroll', run, { passive: true }); run();
    const inp = document.querySelector('.search input');
    if (inp) inp.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !inp.value.trim()) return; const q = inp.value.trim().toLowerCase(); const el = [...document.querySelectorAll('.prose h2, .prose h3, .prose p, .prose li, .prose td')].find((x) => x.textContent.toLowerCase().includes(q)); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.outline = '1px solid var(--accent)'; setTimeout(() => (el.style.outline = ''), 1600); } });
    addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && inp) { e.preventDefault(); inp.focus(); } });
  },
  usd: (v, d) => (v < 0 ? '−$' : '$') + NN.num(Math.abs(v), d ?? (Math.abs(v) >= 100 ? 0 : 2)),
  ms: (v) => (v === null || v === undefined ? '—' : NN.num(v, v >= 100 ? 0 : 1)),
  ago: (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? `${Math.round(s)} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`; },
  utc: (t) => new Date(t).toISOString().slice(11, 19),
  /** Rail live box + HL start + CA chips. Call once per page. */
  common() {
    const live = document.getElementById('live');
    const tick = () => { const cur = NET.now(); if (!live) return; live.dataset.status = 'live'; document.getElementById('liveRegion').textContent = CONFIG.regions[NET.regionOf(cur)][0]; document.getElementById('liveSlot').textContent = 'R ' + NN.int(cur); };
    tick(); setInterval(tick, 250);
    document.querySelectorAll('[data-ca]').forEach((el) => { if (!CONFIG.ca) return; el.hidden = false; const m = el.querySelector('.mint'); if (m) m.textContent = NN.short(CONFIG.ca, 6, 6); const c = el.querySelector('.copy'); if (c) c.dataset.copy = CONFIG.ca; });
    document.querySelectorAll('[data-x]').forEach((a) => (a.href = CONFIG.x));
    document.querySelectorAll('[data-pump]').forEach((a) => { if (CONFIG.ca) a.href = 'https://pump.fun/coin/' + CONFIG.ca; });
    HL.start(); POOL.read(); setInterval(() => !document.hidden && POOL.read(), 30000);
  },
};
