/**
 * FinMango Research Dashboard Logic
 * Freshness checks, provenance, methodology figures, downloads, sharing and the
 * embed builder. The map, chart and rankings are drawn by js/barometer.js.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    const APP_STATE = {
        currentIndicator: 'financial_anxiety',
        currentState: null  // US-XX of the state on show
    };

    // --- DOM Elements ---
    const els = {
        lastUpdated: document.getElementById('last-updated-date'),
        liveIndicator: document.getElementById('live-indicator'),
        staleDataBanner: document.getElementById('stale-data-banner'),
        downloadCsv: document.getElementById('download-csv'),
        downloadJson: document.getElementById('download-json'),
        copyCitation: document.getElementById('copy-citation'),
        // Share / embed (all optional — guarded at every use site)
        shareCopyLink: document.getElementById('share-copy-link'),
        shareDownloadCard: document.getElementById('share-download-card'),
        shareX: document.getElementById('share-x'),
        shareLinkedin: document.getElementById('share-linkedin'),
        embedBtn: document.getElementById('embed-widget'),
        embedModal: document.getElementById('embed-modal'),
        embedClose: document.getElementById('embed-close'),
        embedScope: document.getElementById('embed-scope'),
        embedIndicator: document.getElementById('embed-indicator'),
        embedTheme: document.getElementById('embed-theme'),
        embedPreview: document.getElementById('embed-preview'),
        embedCode: document.getElementById('embed-code'),
        embedCopy: document.getElementById('embed-copy'),
        embedOpen: document.getElementById('embed-open')
    };

    const INDICATOR_META = [
        { key: 'financial_anxiety', label: 'Financial Anxiety' },
        { key: 'food_insecurity', label: 'Food Insecurity' },
        { key: 'housing_stress', label: 'Housing Stress' },
        { key: 'affordability', label: 'Affordability' }
    ];

    // --- Initialization ---
    function init() {
        // Check if data is loaded
        if (typeof DASHBOARD_DATA === 'undefined') {
            console.error('DASHBOARD_DATA not loaded');
            return;
        }

        // Initialize each component independently so a single failure
        // (e.g. missing metadata) doesn't take down the whole dashboard.
        const steps = [
            ['updateHeader', updateHeader],
            ['setupEventListeners', setupEventListeners],
            ['initEmbedBuilder', initEmbedBuilder],
            ['renderProvenance', renderProvenance],
            ['renderMethodologyStats', renderMethodologyStats]
        ];

        for (const [name, fn] of steps) {
            try {
                fn();
            } catch (err) {
                console.error(`[init] ${name} failed:`, err);
            }
        }

        console.log('Dashboard initialized successfully');
    }

    // --- Data & Helpers ---
    function formatValue(val) {
        // Indicators publish null when no value could be computed or carried
        // forward. Rendering that as "NaN" or crashing the card is worse than
        // saying nothing is available.
        if (typeof val !== 'number' || !isFinite(val)) return '--';
        return val.toFixed(1);
    }

    // Severity bands, the same four on the map legend, the cards and in the
    // methodology: < 90 Low, 90-120 Moderate, 120-150 Elevated, > 150 High.
    // Used for the bars on the downloadable image. Keep in sync with .lvl in
    // css/pages.css, js/fm-scores.js and barometer-embed.html.
    function getColorForValue(value) {
        if (value < 90) return '#7FB58A';
        if (value < 120) return '#FADCAF';
        if (value < 150) return '#F39B3C';
        return '#A3441A';
    }

    // --- Provenance: what this reading actually used ---
    //
    // The methodology section lists the sources the Barometer is *designed*
    // around. This renders what each source actually returned for the current
    // reading, straight out of meta.data_sources, so a fallback or a carried
    // forward value is visible on the page rather than only in the JSON.
    function renderProvenance() {
        const host = document.getElementById('provenance-table');
        if (!host) return;

        const sources = DASHBOARD_DATA.meta?.data_sources;
        if (!sources) {
            host.innerHTML = '<p>Provenance metadata is unavailable for this reading.</p>';
            return;
        }

        const LABELS = {
            unemployment: 'Unemployment rate',
            housing_prices: 'House price index',
            poverty: 'Poverty rate',
            rent_burden: 'Rent burden',
            fair_market_rent: 'Fair market rent (published $ figure)',
            housing_wage: 'Housing wage (published figure)',
            jchs_calibration: 'Housing cost burden calibration',
            trends: 'Search trends'
        };

        // Anything that is not a clean primary read gets flagged, so a reader
        // scanning the table sees degraded inputs without parsing the text.
        function statusOf(value) {
            const v = String(value).toLowerCase();
            // Check the failure strings before the generic ones: a dead
            // integration reported "NOT WORKING" was falling through every
            // branch and rendering as a green "Primary source".
            if (v.includes('not working')) return ['estimated', 'Not working'];
            // A term omitted from the composite is missing, not measured.
            if (v.includes('omitted') || v.startsWith('unavailable')) return ['estimated', 'Term omitted'];
            if (v.includes('no api key')) return ['unused', 'No API key'];
            if (v.includes('not applied') || v.includes('withheld')) return ['carried', 'Published, not applied'];
            if (v.includes('not loaded') || v.includes('not used') || v.includes('not fetched')) return ['unused', 'Not used'];
            if (v.includes('estimated')) return ['estimated', 'Estimated'];
            if (v.includes('carried forward for all')) return ['carried', 'Held (all states)'];
            if (v.includes('carried forward')) return ['carried', 'Carried forward'];
            if (v.includes('fallback')) return ['fallback', 'Fallback source'];
            return ['live', 'Primary source'];
        }

        const rows = Object.entries(sources).map(([key, value]) => {
            const [cls, label] = statusOf(value);
            const name = LABELS[key] || key.replace(/_/g, ' ');
            return `<tr>
                <td><strong>${name}</strong></td>
                <td>${String(value)}</td>
                <td><span class="prov-badge prov-${cls}">${label}</span></td>
            </tr>`;
        }).join('');

        host.innerHTML = `<table class="data-dictionary">
            <thead><tr><th>Input</th><th>What answered for this reading</th><th>Status</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>`;

        renderIndexTerms();
        renderTrendsCoverage();
        renderPartialWarning();
    }

    // Which source actually fed each *term of the index*, counted across the
    // 51 states from their own metrics. This can differ from the run-level
    // table above: the published fair-market-rent dollar figure may come from
    // one source while the FMR term inside Housing Stress was scored from
    // another, and a reader deciding whether to cite the index needs the
    // latter.
    function renderIndexTerms() {
        const host = document.getElementById('provenance-terms');
        if (!host) return;

        const states = Object.values(DASHBOARD_DATA.states || {});
        if (states.length === 0) { host.innerHTML = ''; return; }

        const SOURCE_NAMES = {
            census_acs: 'Census ACS B25071 (live)',
            census_acs_carried_forward: 'Census ACS B25071 (carried forward)',
            jchs_calibrated: 'Harvard JCHS 2025 calibration (fallback)',
            hud_fmr: 'HUD FMR API (live)',
            hud_fmr_carried_forward: 'HUD FMR API (carried forward)',
            jchs_2025: 'Harvard JCHS 2025 median rent vs a $1,200 national median (fallback)',
            tier_estimate: 'Hand-assigned tier estimate',
            default: 'No source — term scored 0'
        };
        const describe = key => SOURCE_NAMES[key] || (key ? String(key).replace(/_/g, ' ') : 'not recorded');

        function tally(pick) {
            const counts = {};
            states.forEach(st => {
                const k = pick(st.metrics || {});
                const key = (k === null || k === undefined || k === '') ? 'default' : String(k);
                counts[key] = (counts[key] || 0) + 1;
            });
            return Object.entries(counts).sort((a, b) => b[1] - a[1]);
        }

        function statusFor(key) {
            const k = String(key).toLowerCase();
            if (k === 'default') return ['estimated', 'Term omitted'];
            if (k.includes('tier')) return ['estimated', 'Estimated'];
            if (k.includes('carried')) return ['carried', 'Carried forward'];
            if (k.includes('jchs') || k.includes('fallback') || k.includes('nlihc')) return ['fallback', 'Fallback source'];
            return ['live', 'Primary source'];
        }

        function rowsFor(label, entries, formatter) {
            return entries.map(([key, n], i) => {
                const [cls, status] = statusFor(key);
                return `<tr>
                    ${i === 0 ? `<td rowspan="${entries.length}"><strong>${label}</strong></td>` : ''}
                    <td>${formatter ? formatter(key) : describe(key)} · ${n} state${n === 1 ? '' : 's'}</td>
                    <td><span class="prov-badge prov-${cls}">${status}</span></td>
                </tr>`;
            }).join('');
        }

        const periods = tally(m => m.unemployment_period);
        const rows =
            rowsFor('Unemployment term (Financial Anxiety)', periods,
                key => key === 'default' ? 'No period recorded' : `BLS LAUS, reference month ${key}`) +
            rowsFor('Rent-burden term (Housing Stress)', tally(m => m.rent_burden_source)) +
            rowsFor('Fair-market-rent term (Housing Stress)', tally(m => m.fmr_score_source)) +
            rowsFor('House-price term (Housing Stress)', tally(m => m.housing_price_change_source),
                key => key === 'default' ? 'No source — term omitted' : String(key).replace(/_/g, ' '));

        host.innerHTML = `<p class="provenance-note" style="margin-top:1.25rem">
                <strong>Which source fed each term of the index,</strong> counted state by state from the
                published metrics. A published dollar figure above and the term the index was actually
                scored from can come from different sources; this table is the one that describes the
                numbers on the map.</p>
            <table class="data-dictionary">
                <thead><tr><th>Index term</th><th>Source used</th><th>Status</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>`;
    }

    // --- Methodology figures that depend on the data ----------------------
    //
    // The "Scaling & Regional Adjustment" section quantifies how much the
    // hand-assigned multipliers move the rankings. Those figures drift as the
    // government inputs change, and a hardcoded "Mississippi moves 24 places"
    // was already three places out of date. Recompute them from the published
    // file so the page describes the reading it is showing; the static text
    // stays as the no-JS fallback.
    function renderMethodologyStats() {
        const states = Object.values(DASHBOARD_DATA.states || {});
        if (states.length === 0) return;

        const set = (name, text) => {
            document.querySelectorAll(`[data-stat="${name}"]`).forEach(el => { el.textContent = text; });
        };
        const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;

        // Rank churn from removing the multiplier (Financial Anxiety, the
        // indicator the methodology text quotes).
        const withMult = states
            .map(st => ({ st, value: num(st.financial_anxiety?.value), mult: num(st.metrics?.regional_stress_multiplier) }))
            .filter(r => r.value !== null && r.mult);
        if (withMult.length > 2) {
            const byAdj = [...withMult].sort((a, b) => b.value - a.value);
            const byRaw = [...withMult].sort((a, b) => (b.value / b.mult) - (a.value / a.mult));
            const rankAdj = new Map(byAdj.map((r, i) => [r.st.abbr, i + 1]));
            const rankRaw = new Map(byRaw.map((r, i) => [r.st.abbr, i + 1]));
            let changed = 0, biggest = null;
            withMult.forEach(r => {
                const move = Math.abs(rankAdj.get(r.st.abbr) - rankRaw.get(r.st.abbr));
                if (move > 0) changed++;
                if (!biggest || move > biggest.move) biggest = { name: r.st.name, move };
            });
            set('ranks-changed', String(changed));
            if (biggest) {
                set('biggest-mover', biggest.move === 0
                    ? 'No state would move'
                    : `${biggest.name} would move ${biggest.move} place${biggest.move === 1 ? '' : 's'}`);
            }

            const mults = withMult.map(r => r.mult);
            set('mult-span', String(Math.round((Math.max(...mults) - Math.min(...mults)) * 120)));
        }

        // Spread of the actual unemployment inputs, on the index's own scale
        // (18 points per percentage point).
        const unemp = states.map(st => num(st.metrics?.unemployment_rate)).filter(v => v !== null);
        if (unemp.length > 1) {
            set('unemp-span', String(Math.round((Math.max(...unemp) - Math.min(...unemp)) * 18)));
        }

        // Affordability's correlation with Housing Stress.
        const pairs = states
            .map(st => [num(st.housing_stress?.value), num(st.affordability?.value)])
            .filter(([h, a]) => h !== null && a !== null);
        if (pairs.length > 2) {
            const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
            const hs = pairs.map(p => p[0]), as = pairs.map(p => p[1]);
            const mh = mean(hs), ma = mean(as);
            let cov = 0, vh = 0, va = 0;
            pairs.forEach(([h, a]) => { cov += (h - mh) * (a - ma); vh += (h - mh) ** 2; va += (a - ma) ** 2; });
            if (vh > 0 && va > 0) set('afford-r', (cov / Math.sqrt(vh * va)).toFixed(2));
        }

        // Average size of the house-price term (change % x 2).
        const hpi = states.map(st => num(st.metrics?.housing_price_change)).filter(v => v !== null);
        if (hpi.length > 0) {
            set('hpi-term', String(Math.round(hpi.reduce((a, b) => a + b * 2, 0) / hpi.length)));
        }

        // Tier estimates actually used in this reading.
        const scored = DASHBOARD_DATA.meta?.tier_estimates?.states_scored;
        if (scored && typeof scored === 'object') {
            const rb = num(scored.rent_burden) || 0, fm = num(scored.fmr_score) || 0;
            const plural = n => `${n} state${n === 1 ? '' : 's'}`;
            set('tier-count', (rb === 0 && fm === 0)
                ? 'In the current reading, no state is scored from a tier.'
                : `In the current reading, ${plural(rb)} take the rent-burden term and ${plural(fm)} take the fair-market-rent term from a tier.`);
        }
    }

    // A state whose composite lost a term is not comparable with states that
    // still have all four, so it gets said out loud rather than left to be
    // inferred from a field in the JSON.
    function renderPartialWarning() {
        const el = document.getElementById('provenance-partial');
        if (!el) return;

        const partial = Object.values(DASHBOARD_DATA.states || {})
            .filter(st => st.housing_stress && st.housing_stress.partial)
            .map(st => st.abbr);

        if (partial.length === 0) {
            el.style.display = 'none';
            return;
        }

        el.style.display = 'block';
        el.innerHTML = `<strong>Incomplete indices:</strong> Housing Stress for
            ${partial.length} state${partial.length === 1 ? '' : 's'}
            (${partial.join(', ')}) is missing its house-price term, which could not be
            sourced or carried forward. Those scores omit a component the other states
            include, so they are not directly comparable and will read lower than they
            should. They are flagged <code>partial</code> in the data.`;
    }

    // Coverage of the rotating Health Trends fetch. The boost only reaches the
    // published index once all 51 states have a current reading, so readers
    // need to know which state the rotation is in.
    function renderTrendsCoverage() {
        const el = document.getElementById('provenance-trends');
        if (!el) return;

        const coverage = DASHBOARD_DATA.meta?.trends_coverage;
        if (!coverage) {
            el.textContent = '';
            return;
        }

        const entries = Object.entries(coverage);
        const complete = entries.filter(([, c]) => c.complete).length;
        const lowest = Math.min(...entries.map(([, c]) => c.states_covered));
        const highest = Math.max(...entries.map(([, c]) => c.states_covered));
        const total = entries[0]?.[1]?.states_total || 51;

        if (complete === entries.length) {
            el.innerHTML = `<strong>Search trends coverage:</strong> all ${total} states current across
                all four indicators, so the volatility boost is included in the published index.`;
            return;
        }

        // A rotation still working its way round and one that is returning
        // nothing both sit at low coverage; only the first is progress.
        const run = DASHBOARD_DATA.meta?.trends_run;
        if (run && run.attempted === false) {
            el.innerHTML = `<strong>Search trends not configured:</strong> no Health Trends API key is
                set for the pipeline, so no search data was requested. The volatility boost is withheld
                and the indices shown are built from the official government series alone.`;
            return;
        }
        if (run && run.state_requests > 0 && run.state_readings === 0) {
            const since = DASHBOARD_DATA.meta?.trends_cache?.last_successful_fetch;
            el.innerHTML = `<strong>Search trends unavailable:</strong> the Health Trends API returned no
                data for any state in the latest run${since ? `, and none since ${since}` : ''}. The
                volatility boost is withheld entirely, so the indices shown are built from the official
                government series alone. Nothing is estimated to cover the gap.`;
            return;
        }

        const span = lowest === highest ? `${lowest}` : `${lowest}\u2013${highest}`;
        el.innerHTML = `<strong>Search trends coverage:</strong> ${span} of ${total} states have a
            current reading. The Health Trends quota is too small to poll every state daily, so the
            fetch rotates and completes roughly weekly. Until coverage is complete the volatility
            boost is <strong>published but not added to the index</strong>, so no state is ranked
            higher simply because the rotation reached it first.`;
    }

    // --- Data Freshness Check ---
    //
    // Two different clocks, previously conflated into one:
    //
    //   meta.generated  — when this file was last written. The daily workflow
    //                     restamps it on every run, so it says nothing about
    //                     whether new data actually arrived.
    //   meta.data_age   — how old the oldest measurement any published index
    //                     still depends on actually is.
    //
    // Keying the badge off meta.generated meant the STALE warning could never
    // fire while the workflow was healthy: unemployment was carried forward for
    // 23 consecutive days behind a green LIVE badge. The measurement clock is
    // the one that matters to a reader, so it drives the badge; the file clock
    // is only a backstop for a pipeline that has stopped running entirely.
    function checkDataFreshness() {
        const fileAgeHours = DASHBOARD_DATA.meta?.generated
            ? (Date.now() - new Date(DASHBOARD_DATA.meta.generated).getTime()) / 3600000
            : null;

        const dataAge = DASHBOARD_DATA.meta?.data_age;
        const dataAgeDays = typeof dataAge?.age_days === 'number' ? dataAge.age_days : null;

        if (fileAgeHours === null && dataAgeDays === null) {
            console.warn('[Freshness] No freshness metadata in DASHBOARD_DATA.meta');
            return;
        }

        console.log(`[Freshness] File age: ${fileAgeHours === null ? 'unknown' : fileAgeHours.toFixed(1) + 'h'}; ` +
            `oldest measurement: ${dataAgeDays === null ? 'unknown' : dataAgeDays + 'd'}`);

        // The pipeline itself has stopped: nothing is being refreshed at all.
        if (fileAgeHours !== null && fileAgeHours > 72) {
            const dateStr = new Date(DASHBOARD_DATA.meta.generated)
                .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
            showBanner(`The data pipeline has not run since ${dateStr}. These figures may be well out of date.`);
            setBadge('Updates paused');
            return;
        }

        // The pipeline is running, but the measurements behind it are not moving.
        // 14 days is the threshold: the fastest-moving input (BLS LAUS) is
        // monthly, so a fortnight without a fresh read means a release was
        // likely missed rather than merely not due yet.
        if (dataAgeDays !== null && dataAgeDays >= 14) {
            showBanner(`Underlying data has not refreshed since ${dataAge.oldest_observation} ` +
                `(${dataAgeDays} days). The ${labelForSource(dataAge.oldest_source)} figures are being ` +
                `held at their last published values, not re-measured.`);
            setBadge(`Data is ${dataAgeDays} days old`);
            return;
        }

        if (dataAgeDays !== null && dataAgeDays >= 2) {
            setBadge(`Held for ${dataAgeDays} days`);
            return;
        }

        if (fileAgeHours !== null && fileAgeHours > 26) {
            setBadge('Update overdue');
        }
    }

    function labelForSource(key) {
        const LABELS = {
            unemployment: 'unemployment',
            housing_prices: 'house price',
            rent_burden: 'rent burden',
            fair_market_rent: 'fair market rent',
            financial_anxiety: 'Financial Anxiety',
            food_insecurity: 'Food Insecurity',
            housing_stress: 'Housing Stress',
            affordability: 'Affordability'
        };
        return LABELS[key] || String(key).replace(/_/g, ' ');
    }

    function showBanner(text) {
        if (!els.staleDataBanner) return;
        els.staleDataBanner.textContent = text;
        els.staleDataBanner.style.display = 'block';
        console.error(`[Freshness] ${text}`);
    }

    function setBadge(text) {
        if (!els.liveIndicator) return;
        els.liveIndicator.textContent = text;
        els.liveIndicator.hidden = false;
    }

    // --- Header & Top Stats ---
    function updateHeader() {
        if (!DASHBOARD_DATA.meta) return;
        const date = new Date(DASHBOARD_DATA.meta.generated);
        els.lastUpdated.textContent = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        checkDataFreshness();
    }

    // --- Shareable State Permalinks ---------------------------------------
    // The chosen state is reflected in the URL as ?state=OH so a view can be
    // linked, bookmarked and cited. replaceState (not pushState) keeps the
    // back button behaving exactly as it did before this existed.

    function shortStateCode(stateCode) {
        return String(stateCode || '').replace(/^US-/, '');
    }

    function syncStateUrl(stateCode) {
        if (!window.history || !window.history.replaceState) return;
        const url = new URL(window.location.href);
        if (stateCode) {
            url.searchParams.set('state', shortStateCode(stateCode));
            url.searchParams.delete('score'); // only used to arrive on a score
        } else {
            url.searchParams.delete('state');
        }
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }

    function normalizeStateCode(raw) {
        if (!raw) return null;
        let code = String(raw).trim().toUpperCase();
        if (!code) return null;
        if (code.indexOf('US-') !== 0) code = 'US-' + code;
        return DASHBOARD_DATA.states && DASHBOARD_DATA.states[code] ? code : null;
    }

    function stateShareUrl(stateCode) {
        const url = new URL(window.location.href);
        url.hash = '';
        url.search = '';
        url.searchParams.set('state', shortStateCode(stateCode));
        return url.toString();
    }

    // Called by js/barometer.js whenever the state or the score on show changes.
    function show(stateCode, indicator, updateUrl) {
        const code = normalizeStateCode(stateCode);
        if (!code) return;
        APP_STATE.currentState = code;
        APP_STATE.currentIndicator = indicator;
        if (updateUrl) syncStateUrl(code);
        updateShareLinks(code);
    }
    window.FMBarometer = { show, normalizeStateCode };

    function updateShareLinks(stateCode) {
        const data = DASHBOARD_DATA.states[stateCode];
        if (!data) return;

        const url = stateShareUrl(stateCode);
        const indicator = APP_STATE.currentIndicator;
        const label = (INDICATOR_META.find(i => i.key === indicator) || {}).label || 'Financial stress';
        const value = formatValue(data[indicator]?.value);
        const text = `${data.name}: ${label} index ${value} on the FinMango Financial Health Barometer.`;

        if (els.shareX) {
            els.shareX.href = 'https://x.com/intent/post?text=' +
                encodeURIComponent(text) + '&url=' + encodeURIComponent(url);
        }
        if (els.shareLinkedin) {
            els.shareLinkedin.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' +
                encodeURIComponent(url);
        }
    }

    // --- Branded Share Card ------------------------------------------------
    // Renders a 1200x630 PNG of a state's four indicators, with the FinMango
    // wordmark and the source URL burned in, so the numbers stay attributed
    // wherever the image ends up.

    const SHARE_CARD = { w: 1200, h: 630, pad: 72 };

    function formatAsOfDate(iso) {
        const parts = String(iso || '').slice(0, 10).split('-');
        if (parts.length !== 3) return iso || '';
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[parseInt(parts[1], 10) - 1] || ''} ${parseInt(parts[2], 10)}, ${parts[0]}`;
    }

    function loadLogo() {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);   // fall back to a text wordmark
            img.src = 'images/brand/finmango.svg';
        });
    }

    async function renderShareCard(stateCode) {
        const data = DASHBOARD_DATA.states[stateCode];
        if (!data) return null;

        const { w, h, pad } = SHARE_CARD;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        // Web fonts must be resolved before the first fillText or the canvas
        // silently falls back to a system face.
        if (document.fonts && document.fonts.ready) {
            try { await document.fonts.ready; } catch (e) { /* non-fatal */ }
        }
        const face = "'Schibsted Grotesk', system-ui, sans-serif";

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#F39B3C';
        ctx.fillRect(0, 0, w, 18);

        ctx.fillStyle = '#1E1B16';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `700 26px ${face}`;
        ctx.fillText('Financial Health Barometer', pad, pad + 34);

        // State name: shrink to fit rather than overflow (e.g. District of Columbia)
        let nameSize = 92;
        ctx.font = `900 ${nameSize}px ${face}`;
        while (ctx.measureText(data.name).width > w - pad * 2 && nameSize > 40) {
            nameSize -= 4;
            ctx.font = `900 ${nameSize}px ${face}`;
        }
        ctx.fillText(data.name, pad - 4, pad + 128);

        // 2x2 indicator grid
        const colW = (w - pad * 2) / 2;
        const rowTop = pad + 184;
        const rowH = 132;

        INDICATOR_META.forEach((ind, i) => {
            const d = data[ind.key];
            if (!d || typeof d.value !== 'number') return;
            const x = pad + (i % 2) * colW;
            const y = rowTop + Math.floor(i / 2) * rowH;

            ctx.fillStyle = '#1E1B16';
            ctx.font = `600 23px ${face}`;
            ctx.fillText(ind.label, x, y);
            ctx.font = `900 62px ${face}`;
            ctx.fillText(d.value.toFixed(1), x - 2, y + 62);
            const valueWidth = ctx.measureText(d.value.toFixed(1)).width;
            ctx.font = `500 20px ${face}`;
            if (d.rank) ctx.fillText(`${window.FMScores ? FMScores.band(d.value) + ', ' : ''}#${1 + Object.values(DASHBOARD_DATA.states).filter((s) => s[ind.key] && s[ind.key].value > d.value).length} of 51`, x + valueWidth + 16, y + 60);

            // Bar on the same 0-200 scale as the dashboard
            const barW = colW - 60;
            ctx.fillStyle = '#E4E4E4';
            ctx.fillRect(x, y + 80, barW, 12);
            ctx.fillStyle = getColorForValue(d.value);
            ctx.fillRect(x, y + 80, barW * Math.max(0.02, Math.min(1, d.value / 200)), 12);
        });

        // Footer rule
        const footY = h - pad - 42;
        ctx.fillStyle = '#1E1B16';
        ctx.fillRect(pad, footY - 26, w - pad * 2, 2);

        // Wordmark
        const logo = await loadLogo();
        if (logo && logo.width) {
            const logoH = 58;
            const logoW = (logo.width / logo.height) * logoH;
            ctx.drawImage(logo, pad, footY - 6, logoW, logoH);
        } else {
            ctx.fillStyle = '#1E1B16';
            ctx.font = `900 34px ${face}`;
            ctx.fillText('FinMango', pad, footY + 26);
        }

        // Source line
        ctx.fillStyle = '#1E1B16';
        ctx.font = `500 19px ${face}`;
        ctx.textAlign = 'right';
        ctx.fillText(`finmango.org/barometer, updated ${formatAsOfDate(DASHBOARD_DATA.as_of)}`,
            w - pad, footY + 26);
        ctx.textAlign = 'left';

        return canvas;
    }

    async function downloadShareCard(stateCode) {
        const canvas = await renderShareCard(stateCode);
        if (!canvas) return;
        const name = DASHBOARD_DATA.states[stateCode].name
            .toLowerCase().replace(/[^a-z0-9]+/g, '-');
        await new Promise(resolve => {
            canvas.toBlob(blob => {
                if (!blob) return resolve();
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `finmango-barometer-${name}-${DASHBOARD_DATA.as_of}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                resolve();
            }, 'image/png');
        });
    }

    // --- Embed Snippet Builder ---------------------------------------------

    function initEmbedBuilder() {
        if (!els.embedModal || !els.embedScope) return;

        const states = Object.entries(DASHBOARD_DATA.states || {})
            .map(([code, s]) => ({ code, name: s.name }))
            .sort((a, b) => a.name.localeCompare(b.name));

        els.embedScope.innerHTML = '<option value="">United States (national)</option>' +
            states.map(s => `<option value="${shortStateCode(s.code)}">${s.name}</option>`).join('');

        [els.embedScope, els.embedIndicator, els.embedTheme].forEach(sel => {
            if (sel) sel.addEventListener('change', updateEmbedSnippet);
        });
    }

    function embedSrc() {
        const params = new URLSearchParams();
        const scope = els.embedScope ? els.embedScope.value : '';
        const indicator = els.embedIndicator ? els.embedIndicator.value : 'all';
        const theme = els.embedTheme ? els.embedTheme.value : 'light';
        if (scope) params.set('state', scope);
        if (indicator && indicator !== 'all') params.set('indicator', indicator);
        if (theme === 'dark') params.set('theme', 'dark');
        const query = params.toString();
        return 'https://finmango.org/barometer-embed' + (query ? '?' + query : '');
    }

    function updateEmbedSnippet() {
        if (!els.embedCode) return;
        const src = embedSrc();
        const single = els.embedIndicator && els.embedIndicator.value !== 'all';
        const height = single ? 250 : 320;
        const scopeSelect = els.embedScope;
        const scopeName = scopeSelect && scopeSelect.value
            ? scopeSelect.options[scopeSelect.selectedIndex].text
            : 'United States';

        els.embedCode.value =
            `<iframe src="${src}"\n` +
            `        title="FinMango Financial Health Barometer — ${scopeName}"\n` +
            `        width="100%" height="${height}" loading="lazy"\n` +
            `        style="border:0;max-width:560px"></iframe>`;

        if (els.embedPreview) {
            // Preview from the local copy so it works before deploy too.
            els.embedPreview.src = src.replace('https://finmango.org/barometer-embed',
                'barometer-embed.html');
            els.embedPreview.height = height;
        }
        if (els.embedOpen) {
            els.embedOpen.href = src.replace('https://finmango.org/barometer-embed',
                'barometer-embed.html');
        }
    }

    function openEmbedModal() {
        if (!els.embedModal) return;
        // Show first, then point the preview at its src — the iframe has to be
        // laid out before it will load.
        els.embedModal.classList.add('open');
        updateEmbedSnippet();
    }

    function closeEmbedModal() {
        if (!els.embedModal) return;
        els.embedModal.classList.remove('open');
        if (els.embedPreview) els.embedPreview.src = 'about:blank';
    }

    // --- Small feedback helper for copy actions ---
    function flashButtonLabel(btn, message) {
        if (!btn) return;
        const target = btn.querySelector('.tool-label') || btn;
        const original = target.textContent;
        target.textContent = message;
        setTimeout(() => { target.textContent = original; }, 1600);
    }

    function copyText(text, btn, message) {
        const done = () => flashButtonLabel(btn, message);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
        document.body.removeChild(ta);
        done();
    }

    function setupEventListeners() {
        // Tools (with null checks for optional elements)
        // Download CSV
        if (els.downloadCsv) {
            els.downloadCsv.addEventListener('click', () => {
                // Generate CSV from DASHBOARD_DATA
                // The methodology tells researchers to model on the raw inputs,
                // not the composites, and to divide the regional multiplier
                // back out. Export everything that takes: each index with its
                // rank, change and clamp flag, every underlying metric with its
                // source, and the multiplier.
                const headers = [
                    'State', 'Abbr', 'As Of',
                    'Financial Anxiety Index', 'Financial Anxiety Rank', 'Financial Anxiety Change (%)', 'Financial Anxiety Change Basis', 'Financial Anxiety Clamped',
                    'Food Insecurity Index', 'Food Insecurity Rank', 'Food Insecurity Clamped',
                    'Housing Stress Index', 'Housing Stress Rank', 'Housing Stress Change (%)', 'Housing Stress Change Basis', 'Housing Stress Clamped', 'Housing Stress Partial',
                    'Affordability Index', 'Affordability Rank', 'Affordability Clamped',
                    'Unemployment Rate (%)', 'Unemployment Reference Month',
                    'Poverty Rate (%)',
                    'Rent Burden (%)', 'Rent Burden Source',
                    'Fair Market Rent 2BR ($)', 'Fair Market Rent Source', 'FMR Term Source',
                    'House Price Change YoY (%)', 'House Price Source',
                    'Regional Multiplier'
                ];
                const csvNum = (v, digits) => (typeof v === 'number' && isFinite(v))
                    ? (digits === undefined ? String(v) : v.toFixed(digits)) : '';
                const csvStr = v => (v === null || v === undefined) ? '' : `"${String(v).replace(/"/g, '""')}"`;
                const csvFlag = v => v ? 'yes' : 'no';
                let csvContent = headers.join(',') + '\n';

                Object.values(DASHBOARD_DATA.states).forEach(state => {
                    const m = state.metrics || {};
                    const fa = state.financial_anxiety || {}, fi = state.food_insecurity || {};
                    const hs = state.housing_stress || {}, af = state.affordability || {};
                    const row = [
                        csvStr(state.name), csvStr(state.abbr), csvStr(DASHBOARD_DATA.as_of),
                        csvNum(fa.value, 1), csvNum(fa.rank), csvNum(fa.change, 1), csvStr(fa.change_basis), csvFlag(fa.clamped),
                        csvNum(fi.value, 1), csvNum(fi.rank), csvFlag(fi.clamped),
                        csvNum(hs.value, 1), csvNum(hs.rank), csvNum(hs.change, 1), csvStr(hs.change_basis), csvFlag(hs.clamped), csvFlag(hs.partial),
                        csvNum(af.value, 1), csvNum(af.rank), csvFlag(af.clamped),
                        csvNum(m.unemployment_rate, 1), csvStr(m.unemployment_period),
                        csvNum(m.poverty_rate, 1),
                        csvNum(m.rent_burden_pct, 1), csvStr(m.rent_burden_source || state.rent_burden?.source),
                        // fair_market_rent_2br is HUD-only now, so fall back to the
                        // top-level resolved figure rather than exporting a blank
                        // column whenever HUD has not answered.
                        csvNum(m.fair_market_rent_2br ?? state.fmr_2br?.value),
                        csvStr(m.fair_market_rent_source || state.fmr_2br?.source),
                        csvStr(m.fmr_score_source),
                        csvNum(m.housing_price_change, 2), csvStr(m.housing_price_change_source),
                        csvNum(m.regional_stress_multiplier)
                    ];
                    csvContent += row.join(',') + '\n';
                });

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', `finmango-barometer-data-${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            });
        }

        // Download JSON
        if (els.downloadJson) {
            els.downloadJson.addEventListener('click', () => {
                const jsonStr = JSON.stringify(DASHBOARD_DATA, null, 2);
                const blob = new Blob([jsonStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);

                const link = document.createElement('a');
                link.href = url;
                link.download = `finmango-barometer-data-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url); // Clean up
            });
        }

        // Copy Citation
        if (els.copyCitation) {
            els.copyCitation.addEventListener('click', () => {
                // Same text as the "Cite This Data" block, with the data date the
                // reader is looking at. (This used to copy a 2024 citation to a
                // URL that no longer exists.)
                const asOf = DASHBOARD_DATA.as_of || new Date().toISOString().slice(0, 10);
                const year = asOf.slice(0, 4);
                const citation = `FinMango Research Team. (${year}). Financial Health Barometer: US Economic Stress Indicators [Data set, reading of ${asOf}]. FinMango. https://finmango.org/barometer`;
                copyText(citation, els.copyCitation, 'Citation copied');
            });
        }

        // --- Share: state permalink + branded image ---
        if (els.shareCopyLink) {
            els.shareCopyLink.addEventListener('click', () => {
                if (!APP_STATE.currentState) return;
                copyText(stateShareUrl(APP_STATE.currentState), els.shareCopyLink, 'Link copied');
            });
        }

        if (els.shareDownloadCard) {
            els.shareDownloadCard.addEventListener('click', async () => {
                if (!APP_STATE.currentState) return;
                const btn = els.shareDownloadCard;
                const original = btn.textContent;
                btn.disabled = true;
                btn.textContent = 'Rendering…';
                try {
                    await downloadShareCard(APP_STATE.currentState);
                } catch (err) {
                    console.error('[share] card render failed:', err);
                } finally {
                    btn.disabled = false;
                    btn.textContent = original;
                }
            });
        }

        // --- Embed builder ---
        if (els.embedBtn) els.embedBtn.addEventListener('click', openEmbedModal);
        if (els.embedClose) els.embedClose.addEventListener('click', closeEmbedModal);
        if (els.embedModal) {
            els.embedModal.addEventListener('click', (e) => {
                if (e.target === els.embedModal) closeEmbedModal();
            });
        }
        if (els.embedCopy) {
            els.embedCopy.addEventListener('click', () => {
                copyText(els.embedCode.value, els.embedCopy, 'Copied');
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && els.embedModal && els.embedModal.classList.contains('open')) closeEmbedModal();
        });
    }

    // Run
    init();
});
