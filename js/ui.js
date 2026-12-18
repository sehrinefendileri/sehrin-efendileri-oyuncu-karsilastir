import { CONFIG } from './config.js';
import { Utils } from './utils.js';
import { getOutcome, getDisplayValues } from './comparison.js';

const byId = id => document.getElementById(id);
function element(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

export const RenderService = {
    drawCards(data) {
        const { winnerKey } = getOutcome(data);
        for (const key of ['p1', 'p2']) {
            const player = data[key];
            byId(key === 'p1' ? 'card-1' : 'card-2').classList.toggle('is-winner', key === winnerKey);
            Utils.renderNick(byId(`${key}-nick`), player.nick);
            byId(`${key}-badges`).replaceChildren(
                ...data.cats[key].map(stat => element('span', 'badge', CONFIG.BADGES[stat]))
            );
            const rows = CONFIG.STAT_KEYS.map(stat => {
                const result = data.res[stat];
                const color = result === key ? 'stat-win' : result === 'tie' ? 'stat-tie' : 'stat-lose';
                const row = element('div', 'stat-row', '');
                const value = element('span', color, getDisplayValues(data, stat)[key]);
                value.id = `${key}-stat-${stat}`;
                row.append(element('b', '', CONFIG.NAMES[stat]), value);
                return row;
            });
            byId(`${key}-stats`).replaceChildren(...rows);
        }
    },
    drawWinnerPanel(data) {
        const outcome = getOutcome(data);
        const { winnerKey, winnerNick, score, summary } = outcome;
        byId('winner-panel').style.display = 'block';
        byId('winner-title').textContent = winnerKey ? '🏆 KAZANAN' : 'BERABERE';
        if (winnerKey) {
            Utils.renderNick(byId('winner-name'), winnerNick);
        } else {
            byId('winner-name').textContent = 'Her iki oyuncu eşit puanda';
        }
        byId('winner-score-txt').textContent = score;
        byId('winner-summary').textContent = summary;
        const checklist = byId('winner-checklist');
        checklist.replaceChildren(...CONFIG.STAT_KEYS.map(stat => {
            const result = data.res[stat];
            const tie = result === 'tie';
            const won = winnerKey && result === winnerKey;
            const status = tie ? '＝' : winnerKey ? (won ? '✓' : '✕') : (result === 'p1' ? '1.' : '2.');
            const color = tie ? 'text-tie' : winnerKey ? (won ? 'text-win' : 'text-lose') : '';
            return element('div', `check-item ${color}`, `${status} ${CONFIG.NAMES[stat]}`);
        }));
    }
};
