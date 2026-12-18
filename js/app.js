import { Utils } from './utils.js';
import { DataService } from './database.js';
import { AnalysisService } from './comparison.js';
import { RenderService } from './ui.js';
import { copyShareLink, comparisonUrl } from './share.js';
import { downloadImage } from './export.js';
import { CONFIG } from './config.js';

let current = null;
let loading = false;
let exporting = false;
const byId = id => document.getElementById(id);

async function start() {
    if (loading || exporting) return;
    const n1 = byId('p1-input').value.trim();
    const n2 = byId('p2-input').value.trim();
    if (!n1 || !n2) {
        Utils.showError('Lütfen her iki oyuncunun da nickini girin.');
        return;
    }
    loading = true;
    current = null;
    Utils.showError('');
    Utils.setLoading(true);
    byId('comparison-wrapper').style.display = 'none';
    try {
        const raw = await DataService.fetchPlayers(n1, n2);
        if (String(raw.p1.nick).trim() === String(raw.p2.nick).trim()) {
            throw new Error('Aynı oyuncuyu kendisiyle karşılaştıramazsınız. Lütfen farklı iki oyuncu seçin.');
        }
        const analysis = AnalysisService.calculate(raw.p1, raw.p2);
        if (['p1', 'p2'].some(key => CONFIG.STAT_KEYS.some(stat => !Number.isFinite(analysis[key][stat])))) {
            throw new Error('Oyuncu istatistiklerinde geçersiz veri bulundu.');
        }
        RenderService.drawCards(analysis);
        RenderService.drawWinnerPanel(analysis);
        current = { analysis, n1, n2 };
        window.history.replaceState(null, '', comparisonUrl(n1, n2));
        byId('comparison-wrapper').style.display = 'flex';
    } catch (err) {
        Utils.showError(err.message || 'Karşılaştırma yapılamadı.');
    } finally {
        loading = false;
        Utils.setLoading(false);
    }
}

async function exportCurrent() {
    if (!current || loading || exporting) return;
    exporting = true;
    const button = byId('download-btn');
    button.disabled = true;
    byId('search-btn').disabled = true;
    button.textContent = 'HAZIRLANIYOR...';
    Utils.showError('');
    try {
        await downloadImage(current.analysis);
    } catch (error) {
        console.error(error);
        Utils.showError('Görsel oluşturulamadı.');
    } finally {
        exporting = false;
        button.disabled = false;
        byId('search-btn').disabled = false;
        button.textContent = 'SONUCU İNDİR';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.style.setProperty('--background-darkness', String(CONFIG.BACKGROUND_DARKNESS));
    document.documentElement.style.setProperty('--background-blur', `${CONFIG.BACKGROUND_BLUR}px`);
    byId('server-info').textContent = `${CONFIG.SERVER_NAME} · ${CONFIG.SERVER_ADDRESS}`;
    byId('score-label').textContent = CONFIG.SCORE_LABEL;
    byId('search-form').addEventListener('submit', event => {
        event.preventDefault();
        start();
    });
    byId('download-btn').addEventListener('click', exportCurrent);
    byId('share-btn').addEventListener('click', async () => {
        if (!current) return;
        try {
            await copyShareLink(current.n1, current.n2);
        } catch {
            Utils.showError('Bağlantı kopyalanamadı.');
        }
    });

    const params = new URLSearchParams(window.location.search);
    const p1 = params.get('p1');
    const p2 = params.get('p2');
    byId('p1-input').value = '';
    byId('p2-input').value = '';
    if (p1 && p2) {
        byId('p1-input').value = p1.trim();
        byId('p2-input').value = p2.trim();
        start();
    }
});
