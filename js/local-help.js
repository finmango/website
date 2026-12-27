/* Which state a ZIP is in, and who near there helps people apply for SNAP. */
window.FMLocal = (function () {
  // First three digits of the ZIP -> state
  const RANGES = [[5, 9, "PR"], [10, 27, "MA"], [28, 29, "RI"], [30, 38, "NH"], [39, 49, "ME"], [50, 59, "VT"], [60, 69, "CT"], [70, 89, "NJ"], [100, 149, "NY"], [150, 196, "PA"], [197, 199, "DE"], [200, 205, "DC"], [206, 219, "MD"], [220, 246, "VA"], [247, 268, "WV"], [270, 289, "NC"], [290, 299, "SC"], [300, 319, "GA"], [320, 349, "FL"], [350, 369, "AL"], [370, 385, "TN"], [386, 397, "MS"], [400, 427, "KY"], [430, 459, "OH"], [460, 479, "IN"], [480, 499, "MI"], [500, 528, "IA"], [530, 549, "WI"], [550, 567, "MN"], [570, 577, "SD"], [580, 588, "ND"], [590, 599, "MT"], [600, 629, "IL"], [630, 658, "MO"], [660, 679, "KS"], [680, 693, "NE"], [700, 714, "LA"], [716, 729, "AR"], [730, 749, "OK"], [750, 799, "TX"], [800, 816, "CO"], [820, 831, "WY"], [832, 838, "ID"], [840, 847, "UT"], [850, 865, "AZ"], [870, 884, "NM"], [889, 898, "NV"], [900, 961, "CA"], [967, 968, "HI"], [970, 979, "OR"], [980, 994, "WA"], [995, 999, "AK"]];
  const METRO = {
    // ILLINOIS - Chicago
    '606': ['Greater Chicago Food Depository', 'https://www.chicagosfoodbank.org/get-help/benefits-outreach/snap-referral/'],
    '607': ['Greater Chicago Food Depository', 'https://www.chicagosfoodbank.org/get-help/benefits-outreach/snap-referral/'],
    '608': ['Greater Chicago Food Depository', 'https://www.chicagosfoodbank.org/get-help/benefits-outreach/snap-referral/'],
    // NEW YORK - NYC
    '100': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '101': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '102': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '103': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '104': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '110': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '111': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '112': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    '113': ['Food Bank For New York City', 'https://www.foodbanknyc.org/get-help/'],
    // Long Island
    '114': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    '115': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    '116': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    '117': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    '118': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    '119': ['Island Harvest Food Bank', 'https://www.islandharvest.org/get-help/'],
    // CALIFORNIA - Los Angeles
    '900': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '901': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '902': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '903': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '904': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '905': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '906': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '907': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    '908': ['Los Angeles Regional Food Bank', 'https://www.lafoodbank.org/get-help/calfresh/'],
    // San Francisco Bay Area
    '940': ['SF-Marin Food Bank', 'https://www.sfmfoodbank.org/get-food/calfresh/'],
    '941': ['SF-Marin Food Bank', 'https://www.sfmfoodbank.org/get-food/calfresh/'],
    '944': ['Alameda County Community Food Bank', 'https://www.accfb.org/get-food/calfresh/'],
    '945': ['Alameda County Community Food Bank', 'https://www.accfb.org/get-food/calfresh/'],
    '946': ['Alameda County Community Food Bank', 'https://www.accfb.org/get-food/calfresh/'],
    // San Diego
    '919': ['San Diego Food Bank', 'https://sandiegofoodbank.org/get-help/'],
    '920': ['San Diego Food Bank', 'https://sandiegofoodbank.org/get-help/'],
    '921': ['San Diego Food Bank', 'https://sandiegofoodbank.org/get-help/'],
    // TEXAS - Houston
    '770': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    '771': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    '772': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    '773': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    '774': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    '775': ['Houston Food Bank', 'https://www.houstonfoodbank.org/get-help/'],
    // Dallas
    '750': ['North Texas Food Bank', 'https://ntfb.org/get-help/'],
    '751': ['North Texas Food Bank', 'https://ntfb.org/get-help/'],
    '752': ['North Texas Food Bank', 'https://ntfb.org/get-help/'],
    '753': ['North Texas Food Bank', 'https://ntfb.org/get-help/'],
    // Fort Worth
    '760': ['Tarrant Area Food Bank', 'https://tafb.org/get-help/'],
    '761': ['Tarrant Area Food Bank', 'https://tafb.org/get-help/'],
    '762': ['Tarrant Area Food Bank', 'https://tafb.org/get-help/'],
    // San Antonio
    '780': ['San Antonio Food Bank', 'https://safoodbank.org/get-help/'],
    '781': ['San Antonio Food Bank', 'https://safoodbank.org/get-help/'],
    '782': ['San Antonio Food Bank', 'https://safoodbank.org/get-help/'],
    // Austin
    '786': ['Central Texas Food Bank', 'https://www.centraltexasfoodbank.org/get-help'],
    '787': ['Central Texas Food Bank', 'https://www.centraltexasfoodbank.org/get-help'],
    '788': ['Central Texas Food Bank', 'https://www.centraltexasfoodbank.org/get-help'],
    // FLORIDA - Miami/South Florida
    '330': ['Feeding South Florida', 'https://feedingsouthflorida.org/get-help/'],
    '331': ['Feeding South Florida', 'https://feedingsouthflorida.org/get-help/'],
    '332': ['Feeding South Florida', 'https://feedingsouthflorida.org/get-help/'],
    '333': ['Feeding South Florida', 'https://feedingsouthflorida.org/get-help/'],
    '334': ['Feeding South Florida', 'https://feedingsouthflorida.org/get-help/'],
    // Tampa Bay
    '335': ['Feeding Tampa Bay', 'https://feedingtampabay.org/get-help/'],
    '336': ['Feeding Tampa Bay', 'https://feedingtampabay.org/get-help/'],
    '337': ['Feeding Tampa Bay', 'https://feedingtampabay.org/get-help/'],
    // Orlando
    '327': ['Second Harvest Food Bank of Central Florida', 'https://www.feedhopenow.org/get-help/'],
    '328': ['Second Harvest Food Bank of Central Florida', 'https://www.feedhopenow.org/get-help/'],
    '329': ['Second Harvest Food Bank of Central Florida', 'https://www.feedhopenow.org/get-help/'],
    // Jacksonville
    '320': ['Feeding Northeast Florida', 'https://feedingnefl.org/get-help/'],
    '321': ['Feeding Northeast Florida', 'https://feedingnefl.org/get-help/'],
    '322': ['Feeding Northeast Florida', 'https://feedingnefl.org/get-help/'],
    // PENNSYLVANIA - Philadelphia
    '190': ['Philabundance', 'https://www.philabundance.org/get-help/'],
    '191': ['Philabundance', 'https://www.philabundance.org/get-help/'],
    // Pittsburgh
    '150': ['Greater Pittsburgh Community Food Bank', 'https://pittsburghfoodbank.org/get-help/'],
    '151': ['Greater Pittsburgh Community Food Bank', 'https://pittsburghfoodbank.org/get-help/'],
    '152': ['Greater Pittsburgh Community Food Bank', 'https://pittsburghfoodbank.org/get-help/'],
    // ARIZONA - Phoenix
    '850': ['St. Mary\'s Food Bank', 'https://www.firstfoodbank.org/get-help/'],
    '851': ['St. Mary\'s Food Bank', 'https://www.firstfoodbank.org/get-help/'],
    '852': ['St. Mary\'s Food Bank', 'https://www.firstfoodbank.org/get-help/'],
    '853': ['St. Mary\'s Food Bank', 'https://www.firstfoodbank.org/get-help/'],
    // Tucson
    '856': ['Community Food Bank of Southern Arizona', 'https://www.communityfoodbank.org/Get-Help'],
    '857': ['Community Food Bank of Southern Arizona', 'https://www.communityfoodbank.org/Get-Help'],
    // OHIO - Cleveland
    '440': ['Greater Cleveland Food Bank', 'https://greaterclevelandfoodbank.org/get-help/'],
    '441': ['Greater Cleveland Food Bank', 'https://greaterclevelandfoodbank.org/get-help/'],
    // Columbus
    '430': ['Mid-Ohio Food Collective', 'https://www.midohiofoodcollective.org/get-help/'],
    '431': ['Mid-Ohio Food Collective', 'https://www.midohiofoodcollective.org/get-help/'],
    '432': ['Mid-Ohio Food Collective', 'https://www.midohiofoodcollective.org/get-help/'],
    // Cincinnati
    '450': ['Freestore Foodbank', 'https://freestorefoodbank.org/get-help/'],
    '451': ['Freestore Foodbank', 'https://freestorefoodbank.org/get-help/'],
    '452': ['Freestore Foodbank', 'https://freestorefoodbank.org/get-help/'],
    // GEORGIA - Atlanta
    '300': ['Atlanta Community Food Bank', 'https://www.acfb.org/get-help/'],
    '301': ['Atlanta Community Food Bank', 'https://www.acfb.org/get-help/'],
    '302': ['Atlanta Community Food Bank', 'https://www.acfb.org/get-help/'],
    '303': ['Atlanta Community Food Bank', 'https://www.acfb.org/get-help/'],
    '311': ['Atlanta Community Food Bank', 'https://www.acfb.org/get-help/'],
    // MICHIGAN - Detroit
    '480': ['Gleaners Community Food Bank', 'https://www.gcfb.org/get-help/'],
    '481': ['Gleaners Community Food Bank', 'https://www.gcfb.org/get-help/'],
    '482': ['Gleaners Community Food Bank', 'https://www.gcfb.org/get-help/'],
    // WASHINGTON - Seattle
    '980': ['Northwest Harvest', 'https://www.northwestharvest.org/get-help/'],
    '981': ['Northwest Harvest', 'https://www.northwestharvest.org/get-help/'],
    // MASSACHUSETTS - Boston
    '021': ['Greater Boston Food Bank', 'https://www.gbfb.org/get-help/'],
    '022': ['Greater Boston Food Bank', 'https://www.gbfb.org/get-help/'],
    // COLORADO - Denver
    '800': ['Food Bank of the Rockies', 'https://www.foodbankrockies.org/get-help/'],
    '801': ['Food Bank of the Rockies', 'https://www.foodbankrockies.org/get-help/'],
    '802': ['Food Bank of the Rockies', 'https://www.foodbankrockies.org/get-help/'],
    // MINNESOTA - Twin Cities
    '550': ['Second Harvest Heartland', 'https://www.2harvest.org/get-help/'],
    '551': ['Second Harvest Heartland', 'https://www.2harvest.org/get-help/'],
    '554': ['Second Harvest Heartland', 'https://www.2harvest.org/get-help/'],
    '555': ['Second Harvest Heartland', 'https://www.2harvest.org/get-help/'],
    // MARYLAND - Baltimore
    '210': ['Maryland Food Bank', 'https://mdfoodbank.org/get-help/'],
    '211': ['Maryland Food Bank', 'https://mdfoodbank.org/get-help/'],
    '212': ['Maryland Food Bank', 'https://mdfoodbank.org/get-help/'],
    // DC
    '200': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    '201': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    '202': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    '203': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    '204': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    '205': ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    // NORTH CAROLINA - Charlotte
    '280': ['Second Harvest Food Bank of Metrolina', 'https://www.secondharvestmetrolina.org/get-help'],
    '281': ['Second Harvest Food Bank of Metrolina', 'https://www.secondharvestmetrolina.org/get-help'],
    '282': ['Second Harvest Food Bank of Metrolina', 'https://www.secondharvestmetrolina.org/get-help'],
    // Raleigh
    '275': ['Food Bank of Central & Eastern NC', 'https://foodbankcenc.org/get-help/'],
    '276': ['Food Bank of Central & Eastern NC', 'https://foodbankcenc.org/get-help/'],
    '277': ['Food Bank of Central & Eastern NC', 'https://foodbankcenc.org/get-help/'],
    // NEW JERSEY - Newark/Northern NJ
    '070': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '071': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '072': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '073': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '074': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '075': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '076': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '077': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '078': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    '079': ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    // TENNESSEE - Nashville
    '370': ['Second Harvest Food Bank of Middle Tennessee', 'https://secondharvestmidtn.org/get-help/'],
    '371': ['Second Harvest Food Bank of Middle Tennessee', 'https://secondharvestmidtn.org/get-help/'],
    '372': ['Second Harvest Food Bank of Middle Tennessee', 'https://secondharvestmidtn.org/get-help/'],
    // Memphis
    '380': ['Mid-South Food Bank', 'https://midsouthfoodbank.org/get-help/'],
    '381': ['Mid-South Food Bank', 'https://midsouthfoodbank.org/get-help/'],
    // INDIANA - Indianapolis
    '460': ['Gleaners Food Bank of Indiana', 'https://www.gleaners.org/get-help/'],
    '461': ['Gleaners Food Bank of Indiana', 'https://www.gleaners.org/get-help/'],
    '462': ['Gleaners Food Bank of Indiana', 'https://www.gleaners.org/get-help/'],
    // MISSOURI - St. Louis
    '630': ['St. Louis Area Foodbank', 'https://stlfoodbank.org/get-help/'],
    '631': ['St. Louis Area Foodbank', 'https://stlfoodbank.org/get-help/'],
    // Kansas City
    '640': ['Harvesters Community Food Network', 'https://www.harvesters.org/get-help/'],
    '641': ['Harvesters Community Food Network', 'https://www.harvesters.org/get-help/'],
    // WISCONSIN - Milwaukee
    '530': ['Feeding America Eastern Wisconsin', 'https://feedingamericawi.org/get-help/'],
    '531': ['Feeding America Eastern Wisconsin', 'https://feedingamericawi.org/get-help/'],
    '532': ['Feeding America Eastern Wisconsin', 'https://feedingamericawi.org/get-help/'],
    // LOUISIANA - New Orleans
    '700': ['Second Harvest Food Bank of Greater New Orleans', 'https://no-hunger.org/get-help/'],
    '701': ['Second Harvest Food Bank of Greater New Orleans', 'https://no-hunger.org/get-help/'],
    // OREGON - Portland
    '970': ['Oregon Food Bank', 'https://www.oregonfoodbank.org/get-help/'],
    '971': ['Oregon Food Bank', 'https://www.oregonfoodbank.org/get-help/'],
    '972': ['Oregon Food Bank', 'https://www.oregonfoodbank.org/get-help/'],
    // NEVADA - Las Vegas
    '889': ['Three Square Food Bank', 'https://www.threesquare.org/get-help'],
    '890': ['Three Square Food Bank', 'https://www.threesquare.org/get-help'],
    '891': ['Three Square Food Bank', 'https://www.threesquare.org/get-help']
  };
  const STATE = {
    // Format: [startZip, endZip, name, text, url]
    AL: ['Alabama Food Bank Association', 'https://www.alfoodbanks.org/'],
    AK: ['Food Bank of Alaska', 'https://www.foodbankofalaska.org/get-help/'],
    AZ: ['Arizona Food Bank Network', 'https://www.azfoodbanks.org/'],
    AR: ['Arkansas Foodbank', 'https://arkansasfoodbank.org/get-help/'],
    CA: ['California Association of Food Banks', 'https://www.cafoodbanks.org/'],
    CO: ['Hunger Free Colorado', 'https://www.hungerfreecolorado.org/get-help/'],
    CT: ['Connecticut Foodshare', 'https://www.ctfoodshare.org/get-help/'],
    DE: ['Food Bank of Delaware', 'https://www.fbd.org/get-help/'],
    DC: ['Capital Area Food Bank', 'https://www.capitalareafoodbank.org/get-help/'],
    FL: ['Feeding Florida', 'https://feedingflorida.org/find-food/'],
    GA: ['Georgia Food Bank Association', 'https://www.gafoodbank.org/'],
    HI: ['Hawaii Foodbank', 'https://hawaiifoodbank.org/get-help/'],
    ID: ['Idaho Foodbank', 'https://idahofoodbank.org/get-help/'],
    IL: ['Feeding Illinois', 'https://feedingillinois.org/'],
    IN: ['Feeding Indiana', 'https://feedingindiana.org/'],
    IA: ['Food Bank of Iowa', 'https://www.foodbankiowa.org/get-help/'],
    KS: ['Kansas Food Bank', 'https://www.kansasfoodbank.org/get-help/'],
    KY: ['Feeding Kentucky', 'https://feedingky.org/'],
    LA: ['Feeding Louisiana', 'https://feedinglouisiana.org/'],
    ME: ['Good Shepherd Food Bank', 'https://www.gsfb.org/get-help/'],
    MD: ['Maryland Food Bank', 'https://mdfoodbank.org/get-help/'],
    MA: ['The Greater Boston Food Bank', 'https://www.gbfb.org/get-help/'],
    MI: ['Feeding Michigan', 'https://feedingmichigan.org/'],
    MN: ['Hunger Solutions Minnesota', 'https://www.hungersolutions.org/find-help/'],
    MS: ['Mississippi Food Network', 'https://www.msfoodnet.org/get-help/'],
    MO: ['Feeding Missouri', 'https://feedingmissouri.org/'],
    MT: ['Montana Food Bank Network', 'https://mfbn.org/get-help/'],
    NE: ['Food Bank for the Heartland', 'https://foodbankheartland.org/get-help/'],
    NV: ['Food Bank of Northern Nevada', 'https://fbnn.org/get-help/'],
    NH: ['New Hampshire Food Bank', 'https://www.nhfoodbank.org/get-help/'],
    NJ: ['Community FoodBank of New Jersey', 'https://cfbnj.org/get-help/'],
    NM: ['Roadrunner Food Bank', 'https://www.rrfb.org/find-help/'],
    NY: ['Feeding New York State', 'https://www.feedingnys.org/'],
    NC: ['Feeding the Carolinas', 'https://www.feedingthecarolinas.org/'],
    ND: ['Great Plains Food Bank', 'https://www.greatplainsfoodbank.org/get-help/'],
    OH: ['Ohio Association of Foodbanks', 'https://ohiofoodbanks.org/'],
    OK: ['Regional Food Bank of Oklahoma', 'https://www.regionalfoodbank.org/get-help/'],
    OR: ['Oregon Food Bank', 'https://www.oregonfoodbank.org/get-help/'],
    PA: ['Feeding Pennsylvania', 'https://feedingpa.org/'],
    PR: ['Banco de Alimentos de Puerto Rico', 'https://www.bancodealimentospr.org/'],
    RI: ['Rhode Island Community Food Bank', 'https://rifoodbank.org/get-help/'],
    SC: ['Feeding South Carolina', 'https://feedingsc.org/'],
    SD: ['Feeding South Dakota', 'https://feedingsouthdakota.org/get-help/'],
    TN: ['Feeding Tennessee', 'https://www.feedingtennessee.org/'],
    TX: ['Feeding Texas', 'https://www.feedingtexas.org/get-help/'],
    UT: ['Utah Food Bank', 'https://www.utahfoodbank.org/get-help/'],
    VT: ['Vermont Foodbank', 'https://www.vtfoodbank.org/give-help/'],
    VA: ['Federation of Virginia Food Banks', 'https://vafoodbanks.org/'],
    WA: ['Northwest Harvest', 'https://www.northwestharvest.org/get-help/'],
    WV: ['Mountaineer Food Bank', 'https://mountaineerfoodbank.org/find-food/'],
    WI: ['Feeding Wisconsin', 'https://feedingwi.org/'],
    WY: ['Food Bank of Wyoming', 'https://wyomingfoodbank.org/get-help/']
  };
  const state = (zip) => { if (!/^\d{5}$/.test(zip)) return null; const p = parseInt(zip.slice(0, 3), 10), r = RANGES.find((x) => p >= x[0] && p <= x[1]); return r ? r[2] : null; };
  const help = (zip) => { const st = state(zip), h = METRO[zip.slice(0, 3)] || STATE[st]; return st && h ? { name: h[0], url: h[1], state: st } : null; };
  return { state, help };
})();
