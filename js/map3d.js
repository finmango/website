/* 3D map of the United States. Hand-written WebGL2, with a flat canvas fallback.
   Usage: const m = FMMap.mount(hostElement, { onPick: abbr => {} });
          m.update({ heights, colors, tags, sel, label, pitch, zoom });
   heights: { OH: 100 }  colors: { OH: [r, g, b] }  tags: { OH: ['Ohio', '45% of pay'] } */
window.FMMap = (function () {
const GEO = {"AL":["3208,1920 238,-22 66,237 36,65 -14,16 -4,34 13,36 -2,38 13,20 -86,10 -164,16 -3,15 24,20 6,27 -12,18 -39,-11 -13,-30 -9,42 -26,-4 -21,-172 7,-344"],"AK":["254,2523 42,-19 32,-5 -2,21 45,-2 -15,-18 10,-12 -33,-10 -2,-17 -34,-39 11,-18 28,3 16,-13 24,-37 32,-15 25,-1 14,-16 29,19 31,0 15,17 23,-7 25,10 43,4 17,-10 34,14 72,363 37,1 39,26 6,12 29,-45 57,40 59,57 37,7 15,30 -8,27 -15,-15 -28,-7 -23,-41 -25,-10 -25,-34 -10,1 -24,-28 6,27 -23,14 -40,-25 -45,-16 -52,-6 -26,8 -49,-21 -6,-10 -26,9 9,28 -37,8 -24,30 -20,-1 9,-58 27,-22 -28,10 -30,54 -21,13 17,20 -19,29 -30,13 -39,35 -27,34 -30,3 -16,13 -103,29 9,-16 40,-7 27,-25 22,-3 44,-29 29,-27 15,-51 -41,15 -24,-28 -31,18 5,-37 -10,-29 -27,12 -29,-34 9,-7 -17,-35 48,-62 19,10 43,-23 -2,-46 -25,13 -42,-3 -20,-9 3,-28","467,2877 28,-24 28,14 -46,31","925,2865 9,-17 38,31 6,22 -30,-13","846,2807 12,-18 19,4 9,20 -17,11","172,2589 25,0 27,23 -20,10"],"AZ":["725,2035 19,0 7,-31 -14,-4 3,-42 22,-13 7,-43 45,-34 -15,-20 -18,-53 3,-14 10,-17 -3,-39 9,-70 33,2 17,18 13,-18 17,-90 134,24 183,30 126,19 -89,641 -193,-29 -182,-105 -147,-88"],"CO":["1385,1186 281,34 141,13 170,12 -8,114 -21,344 -86,-6 -119,-9 -167,-16 -253,-32 19,-145"],"FL":["3554,2344 17,31 258,-18 19,21 -4,-48 6,-6 51,6 13,48 21,53 40,67 55,70 3,41 25,37 42,76 14,49 5,102 -10,-4 3,44 -13,17 -64,19 -32,-60 -37,-18 -6,6 -33,-61 -26,-20 6,-19 -19,7 -56,-70 24,-48 -33,-17 14,22 -13,15 -15,-19 9,-81 -8,-35 -16,-26 -19,-1 -45,-32 -3,-17 -25,-22 -41,-19 -24,3 -5,24 -18,1 -33,25 -22,3 9,14 -31,-5 -8,-31 -50,-26 -35,-11 -41,-2 -84,21 12,-18 -6,-27 -24,-20 3,-15 164,-16"],"GA":["3446,1898 118,-14 110,-16 -16,40 47,19 37,54 31,17 37,31 18,30 28,13 14,42 34,34 3,19 24,6 -18,39 -6,60 -16,29 10,29 -51,-6 -6,6 4,48 -19,-21 -258,18 -17,-31 -13,-20 2,-38 -13,-36 4,-34 14,-16 -36,-65"],"IN":["3202,1149 34,4 24,-15 168,-18 1,7 34,294 5,37 -55,17 5,16 -33,35 -14,38 -28,-20 -13,27 -26,-4 -27,26 -43,-18 -37,24 -7,-12 43,-95 -2,-29 -14,-23 8,-22"],"KS":["1969,1359 143,8 212,7 226,2 32,12 -14,41 25,37 19,10 2,243 -169,1 -150,-2 -132,-4 -215,-11"],"ME":["4551,751 -28,-25 -69,-214 20,4 -3,-20 29,-65 -9,-18 9,-44 -5,-32 35,-99 14,0 18,23 51,-32 36,20 45,150 29,0 8,36 16,13 13,-8 25,34 -21,19 -13,35 -17,-7 -15,31 -24,16 -9,-19 -7,39 -20,-16 -4,-22 -9,52 5,12 -61,41 -26,37"],"MA":["4355,838 65,-14 95,-21 32,-29 25,18 -25,37 38,27 24,33 35,-13 11,8 -55,33 -11,-20 -12,29 -13,6 -11,-18 -4,-3 -22,-31 -33,10 -138,30"],"MN":["2397,353 157,1 0,-43 24,10 23,66 53,7 4,12 44,-15 54,20 11,25 8,-15 42,16 12,17 54,-25 7,15 48,-4 43,14 -71,34 -47,40 -13,19 -55,50 6,9 -21,5 2,67 -27,17 -17,41 18,13 -7,19 -2,62 21,20 17,0 35,24 4,15 37,22 17,24 4,31 -136,6 -167,4 -126,0 1,-204 -32,-35 24,-38 -3,-44 -15,-38 -3,-105 -22,-65 4,-58"],"NJ":["4246,1229 3,-7 5,-15 49,-53 -34,-22 -19,-28 8,-23 -10,-12 27,-49 75,25 -4,37 -1,4 -12,21 24,5 9,74 -16,51 -23,49 -14,9 2,-26 -22,2 -34,-22 -12,-17"],"NC":["3778,1670 124,-15 158,-27 234,-48 -14,7 17,28 -60,49 43,-16 36,-1 12,26 -29,49 -41,1 -43,-6 56,18 -19,44 22,-15 22,4 19,-18 -37,56 -21,-2 -38,19 -29,29 -18,31 -5,37 -21,-3 -32,14 -123,-89 -103,15 -1,-13 -27,-20 -113,11 -73,33 -110,16 -1,-27 23,-11 19,-33 26,-4 58,-58 15,2 32,-27 18,2 21,-37"],"ND":["1884,328 138,11 202,10 173,4 10,36 -4,58 22,65 3,105 15,38 3,44 -147,-2 -237,-11 -207,-14"],"OK":["1862,1697 86,6 215,11 132,4 150,2 169,-1 1,57 19,127 -2,201 -34,-12 -36,-25 -66,9 -38,23 -31,-26 -21,-4 -26,24 -3,-21 -15,11 -29,-20 -17,16 -8,-16 -38,-20 -12,10 -66,-33 -45,-7 -27,-22 9,-221 -147,-8 -124,-8"],"PA":["3781,1045 57,-44 5,31 159,-29 202,-42 32,22 12,29 27,8 -27,49 10,12 -8,23 19,28 34,22 -49,53 -30,16 -142,30 -171,31 -88,15 -17,-103"],"SD":["1845,779 10,-107 207,14 237,11 147,2 -24,38 32,35 -1,204 -12,0 13,43 -16,41 15,31 -20,-17 -51,-26 -47,0 -6,10 -45,-27 -265,-11 -193,-15"],"TX":["1858,1754 124,8 147,8 -9,221 27,22 45,7 66,33 12,-10 38,20 8,16 17,-16 29,20 15,-11 3,21 26,-24 21,4 31,26 38,-23 66,-9 36,25 34,12 12,10 30,-1 1,60 2,117 22,25 -1,20 29,46 1,41 -16,29 3,59 -21,27 9,15 -29,5 -62,30 22,-20 -24,5 8,-26 -26,7 8,44 16,-3 -64,54 -92,48 -59,46 -26,35 -23,54 -1,40 16,65 -18,-56 -1,-35 10,-44 44,-70 44,-24 -24,3 -35,23 -16,32 -27,-6 20,20 -17,42 -8,58 18,80 15,17 -39,7 -13,-16 -61,-7 -58,-35 -29,-7 -15,-47 -17,-21 -2,-53 -39,-37 -4,-20 -35,-36 -9,-35 -21,-37 -4,-23 -36,-42 -19,-10 -19,-28 -63,-6 -57,4 -27,59 -21,22 -17,-1 -26,-22 -55,-30 -36,-37 -11,-29 2,-29 -26,-60 -36,-23 -48,-63 -23,-14 -13,-32 -14,-8 -5,-25 218,22 120,9 19,-228 22,-284"],"WY":["1845,779 -19,226 -19,228 -141,-13 -281,-34 -167,-25 18,-113 44,-279 9,-59 203,30 204,25"],"CT":["4356,920 138,-30 17,65 -2,12 -42,18 -43,7 -15,21 -39,29 -9,-12 10,-25"],"MO":["2510,1309 97,1 117,-4 131,-8 27,26 -4,39 12,35 59,51 8,37 18,-6 30,12 -17,54 0,20 43,37 4,-4 35,33 -1,35 24,33 13,0 -5,47 -17,10 -6,0 -5,1 -13,30 11,12 -11,16 -59,4 25,-33 -8,-26 -268,12 -135,3 -1,-57 -2,-243 -19,-10 -25,-37 14,-41 -32,-12 -27,-36"],"WV":["3666,1474 23,-7 10,-18 -6,-22 14,-29 13,16 12,-49 17,-18 19,0 21,-30 16,-84 -11,-28 12,-9 17,103 88,-15 10,59 51,-56 30,4 21,-24 30,15 17,20 -6,23 -51,-29 1,34 -31,53 -13,-8 -18,55 -33,-16 0,19 -19,54 -20,39 3,20 -18,6 -59,38 -14,-9 -15,17 -27,-5 -14,-27 -31,-11 -36,-47"],"IL":["2882,1324 5,-27 19,-8 12,-50 -15,-15 5,-20 33,-8 25,-16 12,-25 0,-36 -20,-11 -23,-31 154,-8 82,-7 -1,22 32,65 23,269 -8,22 14,23 2,29 -43,95 7,12 -10,16 8,21 -34,13 7,27 -10,10 -36,-16 -16,30 -13,0 -24,-33 1,-35 -35,-33 -4,4 -43,-37 0,-20 17,-54 -30,-12 -18,6 -8,-37 -59,-51 -12,-35"],"NM":["1323,1640 253,32 167,16 119,9 -4,57 -3,0 -22,284 -19,228 -120,-9 -218,-22 5,25 -160,-19 -6,51 -81,-11"],"AR":["2615,1776 135,-3 268,-12 8,26 -25,33 59,-4 3,20 -21,11 9,11 -28,30 13,28 -22,18 6,9 -28,22 1,37 -16,6 -10,39 -18,7 10,22 -21,26 16,47 -7,16 -272,8 -1,-60 -30,1 -12,-10 2,-201"],"CA":["163,800 255,74 84,22 -86,332 368,553 -3,14 18,53 15,20 -45,34 -7,43 -22,13 -3,42 14,4 -7,31 -19,0 -228,-27 -7,-17 4,-52 -11,-28 -51,-62 -21,-3 -3,-34 -26,-3 -33,-25 -24,-38 -51,-20 -30,-5 -12,-19 17,-61 -19,-18 7,-17 -29,-40 -22,-68 -12,-17 7,-36 17,-15 -7,-23 -15,-2 -19,-34 1,-38 8,-29 8,25 18,21 1,-25 -14,-39 -13,14 -19,-27 -16,-6 10,-16 -6,-36 -13,-17 -21,-53 6,-48 11,-18 2,-33 -28,-60 3,-21 38,-46 23,-55"],"DE":["4224,1223 30,-16 -5,15 -2,25 17,15 10,28 32,23 13,38 -56,12"],"HI":["1527,2922 25,-33 -3,-26 62,28 19,31 30,24 -17,20 -56,25 -18,25 -23,-14 0,-34","1458,2790 12,-13 12,16 16,-7 34,18 -5,16 -34,8 -10,-23","1290,2715 33,-15 14,29 20,18 -49,-1","1130,2663 25,-22 22,2 2,28 -29,8","1393,2769 5,-13 59,7 -18,12"],"IA":["2453,976 126,0 167,-4 136,-6 14,28 -9,14 13,45 28,9 7,15 23,31 20,11 0,36 -12,25 -25,16 -33,8 -5,20 15,15 -12,50 -19,8 -5,27 -27,-26 -131,8 -117,4 -97,-1 -15,-85 -13,-25 2,-29 -13,-22 -18,-57 -15,-31 16,-41 -13,-43"],"KY":["3106,1700 16,-30 36,16 10,-10 -7,-27 34,-13 -8,-21 10,-16 37,-24 43,18 27,-26 26,4 13,-27 28,20 14,-38 33,-35 -5,-16 55,-17 -5,-37 30,-5 26,33 32,2 18,12 12,-10 22,9 32,-22 7,18 24,16 3,34 36,47 31,11 -30,36 -30,21 -11,28 -20,20 -46,23 -78,10 -161,12 -136,14 -20,-3 3,21 -123,9 17,-10"],"MD":["3911,1284 171,-31 142,-30 39,140 56,-12 -6,51 -36,17 -19,7 -20,-48 -10,18 -21,-25 2,-14 23,0 -37,-26 1,-35 12,-37 -24,11 6,44 -9,30 21,51 17,26 -46,-13 -24,-20 -14,13 0,-32 5,-19 -11,-15 -38,-14 3,-13 -24,-6 -17,-20 -30,-15 -21,24 -30,-4 -51,56"],"MI":["3260,1138 15,-17 18,-43 7,-54 -6,-34 -32,-69 7,-20 -10,-27 17,-34 -1,-41 11,-24 20,-7 12,-29 2,41 11,8 8,-22 -3,-38 35,-18 -19,-18 25,-28 46,12 10,13 51,11 22,35 -12,10 17,25 1,42 -16,16 0,19 -19,10 -7,29 25,15 28,-48 26,-15 27,24 19,67 13,27 -3,43 -24,-2 -5,36 -35,76 -112,18 -1,-7","2927,615 42,-28 34,-8 90,-76 29,-5 -45,61 1,24 15,-21 48,10 24,32 53,3 41,-31 51,-6 40,-15 -1,33 33,4 35,-18 5,33 29,24 15,-13 4,20 -44,-2 -20,8 -24,-11 -11,22 -15,-14 -42,-5 -9,16 -42,4 -11,21 -26,19 12,-24 -20,1 -3,16 -26,9 -27,67 -7,-27 -19,-3 5,-34 -29,-14 1,-12 -53,-6 -26,-12 -83,-17","3007,462 43,-33 1,14 -34,24"],"MS":["2947,2165 7,-16 -16,-47 21,-26 -10,-22 18,-7 10,-39 16,-6 -1,-37 28,-22 -6,-9 194,-14 10,11 -7,344 21,172 -10,7 -41,-5 -57,28 -36,-52 7,-40 -182,11 -2,-31 12,-1 -1,-29 41,-70 -11,-8 25,-16 -22,-16 2,-47"],"MT":["990,195 174,36 163,28 187,28 188,24 182,17 -29,344 -10,107 -149,-14 -204,-25 -203,-30 -9,59 -17,-31 -15,17 -65,-13 -10,13 -49,-9 -4,-38 -23,-15 -4,-31 -20,-71 -33,22 -14,-14 3,-24 14,-7 -2,-23 26,-64 -23,-3 -40,-79 -28,-28 8,-27 -18,-36"],"NH":["4431,553 2,-27 21,-14 69,214 28,25 -4,23 -32,29 -95,21 -9,-7 -8,-88 13,-64 -7,-25 31,-30 -12,-26"],"NY":["3838,1001 44,-40 20,-31 -17,-20 -11,-30 45,-21 60,-7 20,8 46,-14 38,-37 14,-4 -13,-33 13,-10 -23,-10 1,-20 27,-26 41,-66 18,-18 127,-33 8,47 14,34 -4,28 15,28 -3,17 17,8 20,87 1,82 15,85 -10,25 9,12 15,0 70,-21 18,-23 25,11 -69,56 -71,31 -12,-14 4,-37 -75,-25 -27,-8 -12,-29 -32,-22 -202,42 -159,29"],"OH":["3429,1127 112,-18 47,18 7,-9 33,19 37,-21 23,0 54,-51 39,-20 25,151 -12,9 11,28 -16,84 -21,30 -19,0 -17,18 -12,49 -13,-16 -14,29 6,22 -10,18 -23,7 -24,-16 -7,-18 -32,22 -22,-9 -12,10 -18,-12 -32,-2 -26,-33 -30,5"],"OR":["355,351 30,18 16,31 -6,34 36,23 38,-8 22,4 23,20 46,-4 32,11 22,-6 67,5 13,-5 159,38 25,50 -68,88 -23,33 21,33 -18,36 -46,202 -136,-31 -106,-27 -84,-22 -255,-74 -8,-17 13,-51 -4,-32 49,-71 14,-26 59,-141 20,-55 5,-32 14,-22"],"TN":["3060,1816 11,-16 -11,-12 13,-30 5,-1 6,0 123,-9 -3,-21 20,3 136,-14 161,-12 78,-10 179,-24 -3,21 -21,37 -18,-2 -32,27 -15,-2 -58,58 -26,4 -19,33 -23,11 1,27 -118,14 -238,22 -194,14 22,-18 -13,-28 28,-30 -9,-11 21,-11"],"UT":["989,1005 247,43 -18,113 167,25 -43,309 -19,145 -126,-19 -183,-30 -134,-24"],"VA":["3736,1566 14,27 27,5 15,-17 14,9 59,-38 18,-6 -3,-20 20,-39 19,-54 0,-19 33,16 18,-55 13,8 31,-53 -1,-34 51,29 6,-23 24,6 -3,13 38,14 11,15 -5,19 -12,24 25,1 11,19 32,1 39,23 10,65 -14,-8 20,33 -10,17 -35,-20 31,28 42,-10 20,38 -234,48 -158,27 -124,15 -179,24 46,-23 20,-20 11,-28 30,-21","4277,1419 36,-17 -21,39 -9,66 -20,-4 1,-43"],"WA":["918,180 -64,282 -1,50 -159,-38 -13,5 -67,-5 -22,6 -32,-11 -46,4 -23,-20 -22,-4 -38,8 -36,-23 6,-34 -16,-31 -30,-18 -26,-5 -8,-20 9,-40 24,-16 -20,-15 4,-84 -10,-20 4,-34 17,-16 36,35 66,29 22,-1 10,31 -21,67 19,-2 9,-51 19,-21 -5,-53 8,-30 -15,-9 3,-24 200,55"],"WI":["2801,606 39,-8 41,-23 18,5 -14,34 16,-12 26,13 24,25 83,17 26,12 53,6 -1,12 29,14 -5,34 19,3 7,27 -17,18 -14,45 9,3 23,-37 16,-9 10,-31 19,-16 -31,88 0,42 -15,36 5,22 -13,51 17,51 0,34 -82,7 -154,8 -7,-15 -28,-9 -13,-45 9,-14 -14,-28 -4,-31 -17,-24 -37,-22 -4,-15 -35,-24 -17,0 -21,-20 2,-62 7,-19 -18,-13 17,-41 27,-17 -2,-67"],"NE":["1826,1005 193,15 265,11 45,27 6,-10 47,0 51,26 20,17 18,57 13,22 -2,29 13,25 15,85 13,31 27,36 -226,-2 -212,-7 -143,-8 8,-114 -170,-12"],"SC":["3674,1868 73,-33 113,-11 27,20 1,13 103,-15 123,89 -32,30 -15,33 1,24 -65,77 -42,24 4,15 -34,39 -24,-6 -3,-19 -34,-34 -14,-42 -28,-13 -18,-30 -37,-31 -31,-17 -37,-54 -47,-19"],"ID":["853,512 1,-50 64,-282 72,15 -24,113 18,36 -8,27 28,28 40,79 23,3 -26,64 2,23 -14,7 -3,24 14,14 33,-22 20,71 4,31 23,15 4,38 49,9 10,-13 65,13 15,-17 17,31 -44,279 -247,-43 -245,-51 46,-202 18,-36 -21,-33 23,-33 68,-88"],"NV":["502,896 106,27 136,31 245,51 -109,562 -17,90 -13,18 -17,-18 -33,-2 -9,70 3,39 -10,17 -368,-553"],"VT":["4288,589 143,-36 -3,31 12,26 -31,30 7,25 -13,64 8,88 9,7 -65,14 -20,-87 -17,-8 3,-17 -15,-28 4,-28 -14,-34"],"LA":["2675,2173 272,-8 10,13 -2,47 22,16 -25,16 11,8 -41,70 1,29 -12,1 2,31 182,-11 -7,40 36,52 -28,18 23,16 10,-23 12,18 -4,30 -23,3 17,28 31,2 13,20 -4,20 -52,-30 -20,-2 -36,29 -22,-29 -36,37 -16,-15 -37,-12 -31,-48 -25,4 -2,-14 -22,12 2,14 -21,10 -85,-24 -65,11 -9,-15 21,-27 -3,-59 16,-29 -1,-41 -29,-46 1,-20 -22,-25"],"RI":["4509,967 2,-12 -17,-65 33,-10 22,31 -15,-5 4,48"],"DC":["4158,1338 -4,13 -11,7 -13,0 -11,-7 -5,-13 5,-13 11,-8 13,0 11,8"]};
const rgb = ([a, h]) => [a, [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))];
const mix = (st, v) => { let i = 0; while (i < st.length - 2 && v > st[i + 1][0]) i++; const [a, p] = st[i], [b, q] = st[i + 1], t = Math.max(0, Math.min(1, (v - a) / (b - a))); return p.map((c, k) => c + (q[k] - c) * t); };
const css = (c) => 'rgb(' + c.map(Math.round).join(',') + ')';
function makeMap(cv, G, opt) {
  const AB = Object.keys(G), N = AB.length, IX = {};
  AB.forEach((a, i) => { IX[a] = i; });
  const BV = 1.3, GAP = 0.3;
  const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const S = AB.map((a) => G[a].map((str) => {
    let x = 0, y = 0;
    const r = str.split(' ').map((t) => { const c = t.split(','); x += +c[0]; y += +c[1]; return [x / 5 - 487, 305 - y / 5]; });
    return area(r) < 0 ? r.reverse() : r;
  }));
  const inset = (r, d) => r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length];
    let ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1];
    const ul = Math.hypot(ux, uy) || 1, vl = Math.hypot(vx, vy) || 1; ux /= ul; uy /= ul; vx /= vl; vy /= vl;
    let nx = -uy - vy, ny = ux + vx; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const k = Math.min(1.8, 1 / Math.max(0.3, -uy * nx + ux * ny));
    return [p[0] + nx * d * k, p[1] + ny * d * k];
  });
  const inTri = (p, a, b, c) => {
    const f = (u, v) => (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]);
    return f(a, b) >= 0 && f(b, c) >= 0 && f(c, a) >= 0;
  };
  const ears = (r) => {
    const v = r.map((_, i) => i), out = []; let guard = 0;
    while (v.length > 3 && guard++ < 4000) {
      let cut = -1;
      for (let i = 0; i < v.length; i++) {
        const a = r[v[(i + v.length - 1) % v.length]], b = r[v[i]], c = r[v[(i + 1) % v.length]];
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue;
        if (v.some((k) => r[k] !== a && r[k] !== b && r[k] !== c && inTri(r[k], a, b, c))) continue;
        cut = i; break;
      }
      if (cut < 0) cut = 0;
      out.push(v[(cut + v.length - 1) % v.length], v[cut], v[(cut + 1) % v.length]);
      v.splice(cut, 1);
    }
    if (v.length === 3) out.push(v[0], v[1], v[2]);
    return out;
  };
  const centre = S.map((rs) => {
    const r = rs[0]; let a = 0, x = 0, y = 0;
    r.forEach((p, i) => { const q = r[(i + 1) % r.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; });
    return [x / (3 * a), y / (3 * a)];
  });
  const box = S.map((rs) => { const xs = rs.flat().map((p) => p[0]), ys = rs.flat().map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });

  const H = new Float32Array(N), HT = new Float32Array(N), C = new Float32Array(N * 3), CT = new Float32Array(N * 3), wait = new Float32Array(N);
  let sel = -1, first = true, raf = 0, last = 0, yaw = 0, pitch = 0.9, tilt = 0, lean = 0, leanT = 0, dead = false;
  const view = { zoom: 1, shiftX: 0, shiftY: 0, pitch: 0.9 };

  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const look = (e, t, u) => {
    let z = [e[0] - t[0], e[1] - t[1], e[2] - t[2]]; const zl = Math.hypot(...z); z = z.map((v) => v / zl);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; const xl = Math.hypot(...x); x = x.map((v) => v / xl);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
  };
  const camera = () => {
    const w = cv.clientWidth || 1, h = cv.clientHeight || 1, asp = w / h, f = 1 / Math.tan(0.115);
    const p = Math.min(1.45, Math.max(0.35, view.pitch + tilt)), y = yaw + lean;
    const fitW = 1010 / 2 * f / asp, fitH = (640 * Math.sin(p) + 150 * Math.cos(p)) / 2 * f;
    const D = Math.max(fitW + 150, fitH + 60) / view.zoom * (1 + 0.42 * Math.pow(Math.sin(yaw), 2) + 0.05 * Math.abs(yaw)), t = [0, 0, 26];
    const e = [t[0] + D * Math.cos(p) * Math.sin(y), t[1] - D * Math.cos(p) * Math.cos(y), t[2] + D * Math.sin(p)];
    const n = D * 0.4, r = D * 1.9;
    const P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -view.shiftX * 2, -view.shiftY * 2, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]);
    return { m: mul(P, look(e, t, [0, 0, 1])), e, w, h };
  };
  const project = (c, x, y, z) => { const m = c.m, q = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / q * 0.5 + 0.5) * c.w, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / q * 0.5) * c.h]; };
  const inside = (s, x, y) => {
    const b = box[s]; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
    return S[s].some((r) => { let o = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], c = r[j]; if ((a[1] > y) !== (c[1] > y) && x < (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1]) + a[0]) o = !o; } return o; });
  };
  const pickAt = (px, py) => {
    const c = camera(); let hi = 1; for (let i = 0; i < N; i++) hi = Math.max(hi, H[i]);
    const at = (z) => { // screen point to the plane at height z
      const m = c.m, X = px / c.w * 2 - 1, Y = 1 - py / c.h * 2;
      const a = m[0] - X * m[3], b = m[4] - X * m[7], e = X * (m[11] * z + m[15]) - (m[8] * z + m[12]);
      const d = m[1] - Y * m[3], g = m[5] - Y * m[7], k = Y * (m[11] * z + m[15]) - (m[9] * z + m[13]), q = a * g - b * d;
      return [(e * g - b * k) / q, (a * k - e * d) / q];
    };
    for (let i = 0; i <= 70; i++) { const z = hi * (1 - i / 70), p = at(z); for (let s = 0; s < N; s++) if (H[s] >= z - 0.01 && inside(s, p[0], p[1])) return s; }
    return -1;
  };

  /* WebGL 2 renderer, with a plain 2D drawing where the browser has none */
  const gl = opt.flat ? null : cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  let draw;
  if (gl) {
    const V = [];
    const put = (x, y, z, n, s) => V.push(x, y, z, n[0], n[1], n[2], s);
    S.forEach((rs, s) => rs.forEach((r) => {
      const o = inset(r, GAP), q = inset(r, GAP + BV);
      r.forEach((_, i) => {
        const j = (i + 1) % r.length, a = o[i], b = o[j], c = q[i], d = q[j];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0], m = [n[0] * 0.62, n[1] * 0.62, 0.785];
        put(a[0], a[1], 0, n, s); put(b[0], b[1], 0, n, s); put(b[0], b[1], 1, n, s); put(a[0], a[1], 0, n, s); put(b[0], b[1], 1, n, s); put(a[0], a[1], 1, n, s);
        put(a[0], a[1], 1, m, s); put(b[0], b[1], 1, m, s); put(d[0], d[1], 2, m, s); put(a[0], a[1], 1, m, s); put(d[0], d[1], 2, m, s); put(c[0], c[1], 2, m, s);
      });
      ears(q).forEach((k) => put(q[k][0], q[k][1], 2, [0, 0, 1], s));
    }));
    const nState = V.length / 7;
    [[-1400, -1400], [1400, -1400], [1400, 1400], [-1400, -1400], [1400, 1400], [-1400, 1400]].forEach((p) => put(p[0], p[1], 3, [0, 0, 1], 0));
    const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN'); gl.bindAttribLocation(p, 2, 'aS'); gl.linkProgram(p); return p; };
    const zed = 'float zOf(){float h=max(uH[int(aS)],1.6);return aP.z<.5?0.:aP.z<1.5?h-1.3:aP.z<2.5?h:0.;}';
    const pD = prog(`in vec3 aP;in vec3 aN;in float aS;uniform mat4 uL;uniform float uH[${N}];${zed}void main(){gl_Position=uL*vec4(aP.xy,zOf(),1.);}`, 'void main(){}');
    const pM = prog(`in vec3 aP;in vec3 aN;in float aS;uniform mat4 uM,uL;uniform float uH[${N}];uniform vec3 uC[${N}];uniform float uSel;
out vec3 vN,vC,vL;out float vZ;flat out float vK,vOn;${zed}
void main(){float z=zOf();vec4 w=vec4(aP.xy,z,1.);vN=aN;vC=uC[int(aS)];vZ=z;vK=aP.z>2.5?1.:0.;vOn=abs(aS-uSel)<.5?1.:0.;vec4 l=uL*vec4(w.xyz+aN*1.6,1.);vL=l.xyz*.5+.5;gl_Position=uM*w;}`,
      `in vec3 vN,vC,vL;in float vZ;flat in float vK,vOn;uniform sampler2DShadow uD;uniform vec3 uSun;uniform vec3 uShade,uRim;uniform float uGround;uniform vec2 uRes;out vec4 o;
float sh(float w){float s=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++)s+=texture(uD,vec3(vL.xy+vec2(i,j)*w/2048.,vL.z-.0014));return s/49.;}
void main(){float s=sh(vK>.5?3.4:1.5);
if(vK>.5){vec2 q=min(gl_FragCoord.xy,uRes-gl_FragCoord.xy)/(uRes.x*.045);float a=(1.-s)*uGround*smoothstep(0.,1.,q.x)*smoothstep(0.,1.,q.y);o=vec4(uShade*a,a);return;}
vec3 n=normalize(vN);float d=max(dot(n,uSun),0.)/uSun.z;float top=step(.98,n.z),bev=step(.5,n.z)*(1.-top);
float wall=.16+.62*min(d,1.)*s+.16*max(-n.x*.5-n.y*.5,0.);wall*=mix(.62,1.,smoothstep(-6.,70.,vZ));
float lit=mix(wall,mix(.34,1.,s),max(top,bev));
vec3 deep=mix(vC*vC*vec3(.80,.66,.70),vC*vec3(.86,.76,.74),.72);vec3 c=mix(deep,vC,clamp(lit,0.,1.));
c=mix(c,vec3(1.),bev*.42*s);
c=mix(c,uRim,vOn*bev);
o=vec4(c,1.);}`);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o); });
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 2048, 2048, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const sun = (() => { const v = [-0.62, 0.36, 0.95], l = Math.hypot(...v); return v.map((a) => a / l); })();
    const R = 640, O = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 900, 0, 0, 0, 0, 1]);
    const LM = mul(O, look(sun.map((v) => v * 10), [0, 0, 0], [0, 1, 0]));
    const u = (p, n) => gl.getUniformLocation(p, n);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    draw = (c) => {
      gl.useProgram(pD); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u(pD, 'uL'), false, LM); gl.uniform1fv(u(pD, 'uH'), H); gl.drawArrays(gl.TRIANGLES, 0, nState);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pM); gl.uniformMatrix4fv(u(pM, 'uM'), false, c.m); gl.uniformMatrix4fv(u(pM, 'uL'), false, LM);
      gl.uniform1fv(u(pM, 'uH'), H); gl.uniform3fv(u(pM, 'uC'), C); gl.uniform1f(u(pM, 'uSel'), sel); gl.uniform3fv(u(pM, 'uSun'), sun);
      gl.uniform3fv(u(pM, 'uShade'), opt.shade || [0.24, 0.2, 0.15]); gl.uniform3fv(u(pM, 'uRim'), opt.rim || [0.12, 0.1, 0.08]); gl.uniform2f(u(pM, 'uRes'), cv.width, cv.height); gl.uniform1f(u(pM, 'uGround'), opt.ground ?? 0.15);
      gl.drawArrays(gl.TRIANGLES, 0, nState + 6);
    };
  } else {
    const g = cv.getContext('2d');
    draw = (c) => {
      const k = cv.width / c.w; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, c.w, c.h);
      const css = (i, m) => 'rgb(' + [0, 1, 2].map((q) => Math.round(255 * Math.min(1, C[i * 3 + q] * m))).join(',') + ')';
      const trace = (r, z) => { g.beginPath(); r.forEach((p, i) => { const q = project(c, p[0], p[1], z); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); };
      const list = []; S.forEach((rs, s) => rs.forEach((r) => list.push([s, r, r.reduce((t, p) => t + project(c, p[0], p[1], 0)[1], 0) / r.length])));
      list.sort((a, b) => a[2] - b[2]).forEach(([s, r]) => {
        const h = Math.max(1.6, H[s]), n = Math.ceil(h / 2);
        g.fillStyle = css(s, 0.62); g.strokeStyle = css(s, 0.62); g.lineWidth = 0.6;
        for (let i = 0; i < n; i++) { trace(r, h * i / n); g.fill(); }
        trace(r, h); g.fillStyle = css(s, 1); g.fill(); g.strokeStyle = s === sel ? '#1E1B16' : 'rgba(255,255,255,.75)'; g.lineWidth = s === sel ? 2.4 : 0.8; g.stroke();
      });
    };
  }

  const frame = (now) => {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    let busy = false; const k = 1 - Math.exp(-dt * 7);
    for (let i = 0; i < N; i++) {
      if (wait[i] > 0) { wait[i] -= dt; busy = true; continue; }
      const d = HT[i] - H[i]; if (Math.abs(d) > 0.05) { H[i] += d * k; busy = true; } else H[i] = HT[i];
      for (let q = i * 3; q < i * 3 + 3; q++) { const e = CT[q] - C[q]; if (Math.abs(e) > 0.002) { C[q] += e * k; busy = true; } else C[q] = CT[q]; }
    }
    const l = leanT - lean; if (Math.abs(l) > 0.0004) { lean += l * (1 - Math.exp(-dt * 5)); busy = true; }
    paint(); if (busy) go();
  };
  const go = () => { if (!raf && !dead) { raf = requestAnimationFrame(frame); } };
  const paint = () => {
    const r = Math.min(2, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) || 1), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r);
    if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = camera(); draw(c);
    if (opt.onTag) opt.onTag(sel < 0 ? null : project(c, centre[sel][0], centre[sel][1], H[sel]), c);
  };
  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    is3d: !!gl,
    set(heights, colors, on, v) {
      Object.assign(view, v || {});
      AB.forEach((a, i) => { HT[i] = heights[a] ?? 2; const c = colors[a] || [200, 200, 200]; for (let q = 0; q < 3; q++) CT[i * 3 + q] = c[q] / 255; });
      sel = on && IX[on] !== undefined ? IX[on] : -1;
      if (first || calm()) { H.set(HT); C.set(CT); first = false; paint(); }
      last = performance.now(); go();
    },
    rise() { if (calm()) return; for (let i = 0; i < N; i++) { H[i] = 2; wait[i] = 0.1 + (centre[i][0] + 487) / 975 * 0.7; } last = performance.now(); go(); },
    turn(dx, dy) { yaw = Math.max(-0.95, Math.min(0.95, yaw - dx * 0.006)); tilt = Math.max(-0.5, Math.min(0.55, tilt + dy * 0.005)); last = performance.now(); paint(); },
    lean(v) { if (calm()) return; leanT = v; last = performance.now(); go(); },
    pick(px, py) { const s = pickAt(px, py); return s < 0 ? null : AB[s]; },
    paint, stop() { dead = true; if (raf) cancelAnimationFrame(raf); if (gl) { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } }
  };
}

function mount(host, opt) {
  opt = opt || {};
  host.classList.add('map3d');
  host.innerHTML = '<canvas role="img"></canvas><div class="tag" aria-hidden="true" style="visibility: hidden"><i></i><div><span></span><b></b></div></div>';
  const cv = host.firstChild, tag = host.lastChild, name = tag.querySelector('span'), val = tag.querySelector('b');
  let d = { heights: {}, colors: {}, tags: {}, sel: null }, over = null, drag = null, map = null, ready = false;
  const place = (q, c) => {
    if (!q) { tag.style.visibility = 'hidden'; return; }
    tag.style.visibility = 'visible';
    const half = Math.min(110, tag.lastChild.offsetWidth / 2 + 6);
    tag.style.transform = 'translate(' + Math.max(half, Math.min(c.w - half, q[0])).toFixed(1) + 'px,' + Math.max(90, q[1]).toFixed(1) + 'px)';
  };
  const sync = () => {
    const on = over || d.sel, t = d.tags[on] || ['', ''];
    name.textContent = t[0]; val.textContent = t[1];
    map.set(d.heights, d.colors, on, { zoom: d.zoom || 1, shiftX: 0, shiftY: 0, pitch: d.pitch || 0.84 });
  };
  /* Building the map is the heaviest thing on the page, so it waits until the reader is close. */
  const start = () => {
    if (map || host.hidden) return;
    try { map = makeMap(cv, GEO, { onTag: place }); } catch (e) { host.hidden = true; return; }
    if (ready) sync();
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const hover = (a) => { if (a !== over) { over = a; sync(); } };
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, far: 0 }; if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
        if (drag.far > 6) { cv.style.cursor = 'grabbing'; map.turn(dx, dy); }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const p = at(e); map.lean((p[0] / cv.clientWidth - 0.5) * -0.14);
      const a = map.pick(p[0], p[1]); cv.style.cursor = a ? 'pointer' : 'grab'; hover(a);
    });
    cv.addEventListener('pointerup', (e) => {
      const was = drag; drag = null; cv.style.cursor = 'grab';
      if (!was || was.far > 6) return;
      const p = at(e), a = map.pick(p[0], p[1]); if (a && opt.onPick) opt.onPick(a);
    });
    const leave = () => { drag = null; map.lean(0); hover(null); };
    cv.addEventListener('pointerleave', leave); cv.addEventListener('pointercancel', leave);
    if (window.ResizeObserver) new ResizeObserver(() => map.paint()).observe(cv);
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); map.rise(); } }, { threshold: 0.35 });
      io.observe(cv);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => map.paint());
  };
  if (window.IntersectionObserver) {
    const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); start(); } }, { rootMargin: '700px 0px' });
    near.observe(host);
    window.addEventListener('beforeprint', start);
  } else start();
  return { update(next) { Object.assign(d, next); ready = true; if (next.label) cv.setAttribute('aria-label', next.label); if (map) sync(); } };
}
return { mount, mix, rgb, css };
})();
