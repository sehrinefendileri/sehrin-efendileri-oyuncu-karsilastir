import { CONFIG } from './config.js';

export const AnalysisService = {
    calculate: (raw1, raw2) => {
        const parse = (p) => ({
            nick: p.nick,
            kd: Number(p.total_kills) / (Number(p.total_deaths) || 1),
            kills: Number(p.total_kills),
            dmg: Number(p.total_damage || 0),
            hs: Number(p.hs_percent || 0),
            deaths: Number(p.total_deaths),
            globalRank: null, weeklyRank: null, countryRank: null, playTime: null, accuracy: null
        });

        const p1 = parse(raw1), p2 = parse(raw2);
        let s1 = 0, s2 = 0;
        const res = {}, cats = { p1: [], p2: [], ties: [] };

        CONFIG.STAT_KEYS.forEach(key => {
            const v1 = p1[key], v2 = p2[key], pts = CONFIG.WEIGHTS[key];
            if (v1 === v2) {
                cats.ties.push(key); res[key] = 'tie';
            } else {
                const p1Wins = CONFIG.INVERSE[key] ? (v1 < v2) : (v1 > v2);
                if (p1Wins) { s1 += pts; cats.p1.push(key); res[key] = 'p1'; }
                else { s2 += pts; cats.p2.push(key); res[key] = 'p2'; }
            }
        });

        return { p1, p2, scores: { p1: s1, p2: s2 }, res, cats };
    }
};

export function getOutcome(data) {
    const { scores, cats } = data;
    const winnerKey = scores.p1 === scores.p2 ? null : scores.p1 > scores.p2 ? 'p1' : 'p2';
    const wonCount = winnerKey ? cats[winnerKey].length : 0;
    const suffixes = { 1: "1'inde", 2: "2'sinde", 3: "3'ünde", 4: "4'ünde", 5: "5'inde" };
    return {
        winnerKey,
        winnerNick: winnerKey ? String(data[winnerKey].nick) : '',
        score: `${scores.p1} - ${scores.p2}`,
        summary: winnerKey
            ? `${CONFIG.STAT_KEYS.length} istatistiğin ${suffixes[wonCount] || wonCount} rakibinden üstün performans gösterdi.`
            : "İki oyuncu da aynı karşılaştırma skoruna ulaştı."
    };
}

export function getDisplayValues(data, stat) {
    const values = [data.p1[stat], data.p2[stat]];
    const base = values.map(CONFIG.FORMAT[stat]);
    if (values[0] === values[1] || base[0] !== base[1]) {
        return { p1: base[0], p2: base[1] };
    }
    // Preserve exact calculation and reveal the precision required to distinguish the two numbers.
    const start = stat === 'kd' ? 3 : 1;
    for (let decimals = start; decimals <= 12; decimals++) {
        const formatted = values.map(value => {
            if (stat === 'kd') return value.toFixed(decimals);
            if (stat === 'hs') return '%' + value.toFixed(decimals);
            return value.toLocaleString('tr-TR', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
        });
        if (formatted[0] !== formatted[1]) {
            return { p1: formatted[0], p2: formatted[1] };
        }
    }
    return { p1: (stat === 'hs' ? '%' : '') + String(values[0]), p2: (stat === 'hs' ? '%' : '') + String(values[1]) };
}
