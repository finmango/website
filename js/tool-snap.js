/* SNAP estimate, 48 states and D.C., October 2026 to September 2027.
   Source: USDA, SNAP Fiscal Year 2027 Cost-of-Living Adjustments. Update every October. */
(function () {
  const { $, usd, money, wire, picked } = FMTool;
  const upTo = (list, more) => (n) => (n <= list.length ? list[n - 1] : list[list.length - 1] + (n - list.length) * more);
  const MOST = upTo([306, 562, 808, 1023, 1217, 1463, 1616, 1841], 225), GROSS = upTo([1729, 2345, 2960, 3575, 4191], 616), NET = upTo([1330, 1804, 2277, 2750, 3224], 474);
  const STANDARD = (n) => (n <= 3 ? 217 : n === 4 ? 229 : n === 5 ? 268 : 308), SHELTER_CAP = 769, LEAST = 25;

  const T = {
    en: {
      title: 'Could you get help paying for food?', lede: 'SNAP, also called food stamps, puts grocery money on a card every month. Answer these and see about how much. Nothing you type is saved.',
      people: 'How many people buy and cook food together?', people_h: 'Count yourself.', income: 'Money coming in each month', income_h: 'Everyone’s, before taxes. Put 0 if there’s none.', job: 'Is most of it from a job?', rent: 'Rent or mortgage, plus utilities', care: 'Child care you pay for', senior: 'Is anyone 60 or older, or disabled?', baby: 'Is anyone pregnant, or under 5?', zip: 'Your ZIP code', zip_h: 'So we can point you to help nearby.', yes: 'Yes', no: 'No', fewer: 'One fewer', more: 'One more',
      start: 'Tell us what comes in each month, and your answer shows up here.', likely: 'You’d likely get about {amt} a month.', small: 'You may qualify, but it could be a small amount.', maybe: 'You might. It depends on your state.', unlikely: 'Probably not SNAP, but there’s still food help.',
      apply: 'Apply with your state', apply_n: 'It’s free. You hear back within 30 days, or within 7 if you have almost no money.', apply_b: 'Apply', why: 'Why we think so',
      why_likely: 'The federal limit for {n} is about {limit} a month before taxes. You’re under it.', why_senior: 'Homes with someone 60 or older, or disabled, are judged on what’s left after costs. You’re at about {net}, and the limit is about {limit}.', why_maybe: 'You’re over the federal limit of about {limit} a month for {n}, but many states set theirs higher.', why_unlikely: 'The federal limit for {n} is about {limit} a month before taxes, and most states stop at twice the poverty line or less.', why_small: 'You’re under the income limit for {n}, but your costs are low, so the math leaves little.',
      one: 'one person', many: '{n} people', help: 'Get free help applying', help_n: '{name} helps people near you.', help_none: 'Add your ZIP code and we’ll name someone near you.', help_b: 'Get help', wic: 'Ask about WIC too', wic_n: 'It’s extra food for pregnant women, new mothers and children under 5.', wic_b: 'See WIC',
      pantry: 'Find a food bank', pantry_n: 'Many never ask what you earn.', pantry_b: 'Find food', AK: ' Alaska’s amounts are higher than the ones we use.', HI: ' Hawaii’s amounts are higher than the ones we use.', PR: ' Puerto Rico has its own program, called NAP, with different rules.',
      know: 'Good to know.', b1: 'Bring these', b1p: 'Your ID, something with your address on it, your last few pay stubs, and your rent and utility bills.', b2: 'There are work rules', b2p: 'Many adults from 18 to 64 have to work, train or volunteer 80 hours a month to keep SNAP. Your state can tell you if that’s you.', b3: 'Some people can’t get it', b3p: 'Some college students and some immigrants aren’t covered. Others in the same home still can be, so it’s worth asking.', b4: 'How we work it out', b4p: 'We use the USDA’s amounts for October 2026 to September 2027, for the 48 states and D.C. It’s an estimate. Your state makes the decision.'
    },
    es: {
      title: '¿Podrías recibir ayuda para pagar la comida?', lede: 'SNAP, o estampillas de comida, pone dinero para el mandado en una tarjeta cada mes. Contesta y mira más o menos cuánto. No guardamos nada de lo que escribes.',
      people: '¿Cuántas personas compran y cocinan juntas?', people_h: 'Cuéntate a ti.', income: 'Dinero que entra cada mes', income_h: 'De todos, antes de impuestos. Pon 0 si no hay.', job: '¿La mayor parte viene de un trabajo?', rent: 'Renta o hipoteca, más servicios', care: 'Lo que pagas por cuidado de niños', senior: '¿Alguien tiene 60 años o más, o una discapacidad?', baby: '¿Hay alguien embarazada o menor de 5 años?', zip: 'Tu código postal', zip_h: 'Para decirte quién ayuda cerca de ti.', yes: 'Sí', no: 'No', fewer: 'Una menos', more: 'Una más',
      start: 'Dinos cuánto entra cada mes y tu respuesta aparece aquí.', likely: 'Es probable que recibas unos {amt} al mes.', small: 'Quizás califiques, pero podría ser poco.', maybe: 'Quizás. Depende de tu estado.', unlikely: 'Probablemente no SNAP, pero hay otra ayuda con comida.',
      apply: 'Solicita en tu estado', apply_n: 'Es gratis. Te responden en 30 días, o en 7 si casi no tienes dinero.', apply_b: 'Solicitar', why: 'Por qué lo pensamos',
      why_likely: 'El límite federal para {n} es de unos {limit} al mes antes de impuestos. Estás por debajo.', why_senior: 'Si alguien tiene 60 años o más, o una discapacidad, cuenta lo que queda después de los gastos. Te quedan unos {net} y el límite es de unos {limit}.', why_maybe: 'Pasas el límite federal de unos {limit} al mes para {n}, pero muchos estados tienen uno más alto.', why_unlikely: 'El límite federal para {n} es de unos {limit} al mes antes de impuestos, y la mayoría de los estados no pasa del doble de la línea de pobreza.', why_small: 'Estás por debajo del límite para {n}, pero tus gastos son bajos, así que el cálculo deja poco.',
      one: 'una persona', many: '{n} personas', help: 'Recibe ayuda gratis para solicitar', help_n: '{name} ayuda a personas cerca de ti.', help_none: 'Escribe tu código postal y te decimos quién ayuda cerca de ti.', help_b: 'Pedir ayuda', wic: 'Pregunta también por WIC', wic_n: 'Es comida extra para embarazadas, madres recientes y niños menores de 5.', wic_b: 'Ver WIC',
      pantry: 'Busca un banco de comida', pantry_n: 'Muchos nunca preguntan cuánto ganas.', pantry_b: 'Buscar comida', AK: ' En Alaska las cantidades son más altas que las que usamos.', HI: ' En Hawái las cantidades son más altas que las que usamos.', PR: ' Puerto Rico tiene su propio programa, el PAN, con otras reglas.',
      know: 'Bueno saberlo.', b1: 'Lleva esto', b1p: 'Tu identificación, algo con tu dirección, tus últimos talones de pago, y tus recibos de renta y servicios.', b2: 'Hay reglas de trabajo', b2p: 'Muchos adultos de 18 a 64 años tienen que trabajar, capacitarse o ser voluntarios 80 horas al mes para conservar SNAP. Tu estado te dice si es tu caso.', b3: 'Algunas personas no pueden recibirlo', b3p: 'Algunos estudiantes universitarios y algunos inmigrantes no están cubiertos. Otras personas del mismo hogar sí pueden estarlo, así que vale la pena preguntar.', b4: 'Cómo lo calculamos', b4p: 'Usamos las cantidades del USDA de octubre de 2026 a septiembre de 2027, para los 48 estados y D.C. Es un estimado. Tu estado toma la decisión.'
    }
  };
  let lang = /^es/i.test(navigator.language || '') ? 'es' : 'en';

  function work(n, income, job, rent, care, senior) {
    const after = Math.max(0, income - (job ? income * 0.2 : 0) - STANDARD(n) - care);
    const shelter = Math.max(0, rent - after / 2), net = Math.max(0, after - (senior ? shelter : Math.min(shelter, SHELTER_CAP)));
    let amount = Math.round(MOST(n) - net * 0.3); if (n <= 2) amount = Math.max(LEAST, amount);
    // Homes with someone 60+ or disabled skip the gross test. Most states that raise the gross limit stop at 200% of the poverty line.
    const under = senior ? net <= NET(n) : income <= GROSS(n) && net <= NET(n);
    const kind = under ? (amount < LEAST ? 'small' : 'likely') : income <= GROSS(n) * 200 / 130 ? 'maybe' : 'unlikely';
    return { kind, amount, net };
  }
  window.FMSnap = work;

  function draw() {
    const t = T[lang], n = Number($('people').value), income = money('income'), zip = $('zip').value.replace(/\D/g, '').slice(0, 5), local = FMLocal.help(zip), st = FMLocal.state(zip);
    const senior = picked('senior') === 'yes', baby = picked('baby') === 'yes', who = n === 1 ? t.one : t.many.replace('{n}', n);
    if ($('zip').value !== zip) $('zip').value = zip;
    const out = income === null ? null : work(n, income, picked('job') === 'yes', money('rent') || 0, money('care') || 0, senior), kind = out ? out.kind : 'start';
    $('verdict').textContent = t[kind].replace('{amt}', out ? usd(out.amount) : '');
    const useNet = out && senior && kind !== 'unlikely' && kind !== 'maybe';
    const why = out ? (useNet ? t.why_senior : t['why_' + kind]).replace('{n}', who).replace('{limit}', usd(useNet ? NET(n) : GROSS(n))).replace('{net}', usd(out.net)) + (t[st] || '') : '';
    const row = (cls, h, p, b, url) => '<div class="check act ' + cls + '"><div><h2>' + h + '</h2><p>' + p + '</p></div>' + (b ? '<a class="btn" href="' + url + '" target="_blank" rel="noopener noreferrer">' + b + '</a>' : '') + '</div>';
    const help = row('soft', t.help, local ? t.help_n.replace('{name}', local.name) : t.help_none, local && t.help_b, local && local.url);
    const pantry = row(kind === 'unlikely' ? 'yes' : '', t.pantry, t.pantry_n, t.pantry_b, 'https://www.feedingamerica.org/find-your-local-foodbank');
    $('rows').innerHTML = (kind === 'unlikely' ? pantry : row('yes', t.apply, t.apply_n, t.apply_b, 'https://www.fns.usda.gov/snap/state-directory'))
      + (out ? row('', t.why, why) : '') + (kind === 'unlikely' ? '' : help) + (baby ? row('no', t.wic, t.wic_n, t.wic_b, 'https://www.fns.usda.gov/wic') : '') + (kind === 'unlikely' ? '' : pantry);
  }
  function speak() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T[lang][el.dataset.t]; });
    document.querySelectorAll('[data-label]').forEach((el) => el.setAttribute('aria-label', T[lang][el.dataset.label]));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    draw();
  }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { lang = b.dataset.lang; speak(); }));
  // Every other language goes through Google Translate, loaded only when someone asks for it
  $('more-lang').addEventListener('click', () => {
    if (window.googleTranslateElementInit) return;
    lang = 'en'; speak(); $('google_translate_element').hidden = false;
    window.googleTranslateElementInit = () => new google.translate.TranslateElement({ pageLanguage: 'en' }, 'google_translate_element');
    const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'; document.body.append(s);
  });
  wire(document.querySelector('.form'), draw);
  speak();
})();
