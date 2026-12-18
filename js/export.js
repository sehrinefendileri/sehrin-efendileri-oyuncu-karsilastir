import { CONFIG } from './config.js';
import { getOutcome, getDisplayValues } from './comparison.js';
import { Utils } from './utils.js';

const WIDTH = 1200;
const SCALE = 2;
const PADDING = 34;
const GAP = 76;
const CARD_WIDTH = (WIDTH - PADDING * 2 - GAP) / 2;
const BADGES_PER_ROW = 3;
const HEADER_WIDTH = 580;
const HEADER_HEIGHT = 90;
const HEADER_Y = 24;
const CLAN_FONT_RATIO = .72;
const MIN_NICK_SIZE = 17;
const FONT = '"Segoe UI", Arial, sans-serif';

const C = {
    background: '#100b15',
    header: 'rgba(27,17,30,0.94)',
    card: 'rgba(27,17,30,0.84)',
    line: '#45334f',
    border: '#7556a2',
    badge: '#34243c',
    text: '#f4f1f7',
    muted: '#c3b8ce',
    accent: '#b89aff',
    clan: '#c4a5ff',
    win: '#4ade80',
    lose: '#b7adbf',
    red: '#fda4af',
    tie: '#facc15'
};

function font(ctx, size, weight = 700) {
    ctx.font = `${weight} ${size}px ${FONT}`;
}

function text(ctx, value, x, y, color = C.text, align = 'left') {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), x, y);
}

function rounded(ctx, x, y, w, h, radius, fill, stroke = null) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = stroke;
        ctx.stroke();
    }
}

function line(ctx, x1, x2, y) {
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.stroke();
}

function wrap(ctx, value, maxWidth, firstWidth = maxWidth) {
    const characters = Array.from(String(value));
    const result = [];

    let start = 0;
    let width = firstWidth;

    while (start < characters.length) {
        let end = start;
        let lastBreak = -1;
        let current = '';

        while (end < characters.length) {
            const next = current + characters[end];

            if (ctx.measureText(next).width > width) {
                break;
            }

            current = next;

            if (/\s/u.test(characters[end])) {
                lastBreak = end + 1;
            }

            end++;
        }

        if (end === start) {
            if (!result.length && width < maxWidth) {
                result.push('');
                width = maxWidth;
                continue;
            }

            end++;
        } else if (
            end < characters.length &&
            lastBreak > start
        ) {
            end = lastBreak;
        }

        result.push(
            characters.slice(start, end).join('')
        );

        start = end;
        width = maxWidth;
    }

    return result.length ? result : [''];
}

function nameLayout(ctx, nick, width, maxSize) {
    const { clan, name } = Utils.splitNick(nick);

    const minSize = Math.min(MIN_NICK_SIZE, maxSize);

    let size = maxSize;
    let clanSize = 0;
    let clanWidth = 0;
    let nameWidth = 0;
    let gap = 0;

    function measure() {
        clanSize = size * CLAN_FONT_RATIO;

        font(ctx, clanSize, 700);
        clanWidth = clan
            ? ctx.measureText(clan).width
            : 0;

        font(ctx, size, 800);
        nameWidth = ctx.measureText(name).width;

        gap = clan && name
            ? ctx.measureText(' ').width + 2
            : 0;
    }

    measure();

    while (
        size > minSize &&
        clanWidth + gap + nameWidth > width
    ) {
        size = Math.max(minSize, size - 1);
        measure();
    }

    font(ctx, size, 800);

    const lines = clanWidth + gap + nameWidth <= width
        ? [name]
        : wrap(
            ctx,
            name,
            width,
            Math.max(0, width - clanWidth - gap)
        );

    const lineHeight = size * 1.25;

    return {
        clan,
        clanSize,
        clanWidth,
        gap,
        lines,
        size,
        lineHeight,
        height: lines.length * lineHeight
    };
}

function drawName(ctx, layout, center, y, nameHeight) {
    let cursor = y + (nameHeight - layout.height) / 2;

    layout.lines.forEach((item, index) => {
        const clan = index === 0 ? layout.clan : '';
        const clanWidth = clan ? layout.clanWidth : 0;
        const gap = clan && item ? layout.gap : 0;

        font(ctx, layout.size, 800);

        const nameWidth = ctx.measureText(item).width;
        const totalWidth = clanWidth + gap + nameWidth;

        let x = center - totalWidth / 2;

        const lineY = cursor + layout.lineHeight / 2;

        if (clan) {
            font(ctx, layout.clanSize, 700);
            text(ctx, clan, x, lineY, C.clan);

            x += clanWidth + gap;
        }

        if (item) {
            font(ctx, layout.size, 800);
            text(ctx, item, x, lineY, C.text);
        }

        cursor += layout.lineHeight;
    });
}

function drawHeader(ctx) {
    const x = (WIDTH - HEADER_WIDTH) / 2;

    rounded(
        ctx,
        x,
        HEADER_Y,
        HEADER_WIDTH,
        HEADER_HEIGHT,
        18,
        C.header,
        '#8063b1'
    );

    font(ctx, 30, 850);

    text(
        ctx,
        'OYUNCU KARŞILAŞTIRMA',
        WIDTH / 2,
        HEADER_Y + 29,
        C.text,
        'center'
    );

    font(ctx, 16, 700);

    text(
        ctx,
        `${CONFIG.SERVER_NAME} · ${CONFIG.SERVER_ADDRESS}`,
        WIDTH / 2,
        HEADER_Y + 62,
        C.clan,
        'center'
    );
}

function drawBadges(ctx, badges, x, y, rows) {
    const center = x + CARD_WIDTH / 2;

    font(ctx, 13, 750);

    const height = 26;
    const gap = 7;

    for (let i = 0; i < badges.length; i += BADGES_PER_ROW) {
        const pair = badges.slice(i, i + BADGES_PER_ROW);

        const widths = pair.map(
            label => ctx.measureText(label).width + 22
        );

        const total = widths.reduce(
            (sum, w) => sum + w,
            0
        ) + gap * (pair.length - 1);

        let offset = center - total / 2;

        const rowY = y
            + (rows - Math.ceil(badges.length / BADGES_PER_ROW))
            * (height + gap) / 2
            + i / BADGES_PER_ROW * (height + gap);

        pair.forEach((label, index) => {
            rounded(
                ctx,
                offset,
                rowY,
                widths[index],
                height,
                7,
                C.badge,
                C.line
            );

            text(
                ctx,
                label,
                offset + widths[index] / 2,
                rowY + height / 2,
                C.text,
                'center'
            );

            offset += widths[index] + gap;
        });
    }
}

function drawCard(ctx, data, key, x, y, layout, sizes, winnerKey) {
    const {
        badgeRows,
        badgeHeight,
        nameHeight,
        cardHeight,
        statsTop
    } = sizes;

    rounded(
        ctx,
        x,
        y,
        CARD_WIDTH,
        cardHeight,
        22,
        C.card,
        key === winnerKey ? C.win : C.border
    );

    drawBadges(
        ctx,
        data.cats[key].map(stat => CONFIG.BADGES[stat]),
        x,
        y + 20,
        badgeRows
    );

    drawName(
        ctx,
        layout,
        x + CARD_WIDTH / 2,
        y + 20 + badgeHeight + 9,
        nameHeight
    );

    CONFIG.STAT_KEYS.forEach((stat, index) => {
        const top = y + statsTop + index * 49;

        line(
            ctx,
            x + 22,
            x + CARD_WIDTH - 22,
            top
        );

        font(ctx, 15, 700);

        text(
            ctx,
            CONFIG.NAMES[stat],
            x + 22,
            top + 24,
            C.muted
        );

        const result = data.res[stat];

        const color = result === key
            ? C.win
            : result === 'tie'
                ? C.tie
                : C.lose;

        font(ctx, 23, 800);

        const value = getDisplayValues(data, stat)[key];

        let size = 23;

        while (
            size > 13 &&
            ctx.measureText(value).width > CARD_WIDTH - 205
        ) {
            font(ctx, --size, 800);
        }

        text(
            ctx,
            value,
            x + CARD_WIDTH - 22,
            top + 24,
            color,
            'right'
        );
    });
}

function drawBackground(ctx, image, width, height) {
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;

    if (!sourceWidth || !sourceHeight) {
        throw new Error('Arka plan görseli okunamadı.');
    }

    const overscan = CONFIG.BACKGROUND_BLUR * 3;

    const factor = Math.max(
        (width + overscan * 2) / sourceWidth,
        (height + overscan * 2) / sourceHeight
    );

    const w = sourceWidth * factor;
    const h = sourceHeight * factor;

    ctx.fillStyle = C.background;
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    ctx.filter = `blur(${CONFIG.BACKGROUND_BLUR}px)`;

    ctx.drawImage(
        image,
        (width - w) / 2,
        (height - h) / 2,
        w,
        h
    );

    ctx.restore();

    ctx.fillStyle = `rgba(0,0,0,${CONFIG.BACKGROUND_DARKNESS})`;
    ctx.fillRect(0, 0, width, height);
}

async function loadBackground() {
    const image = new Image();

    image.src = CONFIG.BACKGROUND_URL;

    await image.decode();

    return image;
}

export function createComparisonCanvas(data, background) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('Canvas kullanılamıyor.');
    }

    const outcome = getOutcome(data);

    const names = ['p1', 'p2'].map(
        key => nameLayout(
            ctx,
            data[key].nick,
            CARD_WIDTH - 44,
            30
        )
    );

    const nameHeight = Math.max(
        ...names.map(layout => layout.height),
        56
    );

    const badgeRows = Math.max(
        0,
        ...['p1', 'p2'].map(
            key => Math.ceil(
                data.cats[key].length / BADGES_PER_ROW
            )
        )
    );

    const badgeHeight = badgeRows * 33;

    const statsTop = 20
        + badgeHeight
        + 9
        + nameHeight
        + 22;

    const cardHeight = statsTop
        + CONFIG.STAT_KEYS.length * 49
        + 16;

    const cardY = HEADER_Y + HEADER_HEIGHT + 24;
    const panelY = cardY + cardHeight + 22;

    const winnerLayout = nameLayout(
        ctx,
        outcome.winnerKey
            ? outcome.winnerNick
            : 'Her iki oyuncu eşit puanda',
        WIDTH - 120,
        30
    );

    const winnerHeight = Math.max(
        36,
        winnerLayout.height
    );

    const panelHeight = 200 + winnerHeight;
    const height = Math.ceil(panelY + panelHeight + 28);

    canvas.width = WIDTH * SCALE;
    canvas.height = height * SCALE;

    ctx.scale(SCALE, SCALE);

    drawBackground(
        ctx,
        background,
        WIDTH,
        height
    );

    drawHeader(ctx);

    const sizes = {
        badgeRows,
        badgeHeight,
        nameHeight,
        cardHeight,
        statsTop
    };

    drawCard(
        ctx,
        data,
        'p1',
        PADDING,
        cardY,
        names[0],
        sizes,
        outcome.winnerKey
    );

    drawCard(
        ctx,
        data,
        'p2',
        WIDTH - PADDING - CARD_WIDTH,
        cardY,
        names[1],
        sizes,
        outcome.winnerKey
    );

    rounded(
        ctx,
        WIDTH / 2 - 28,
        cardY + cardHeight / 2 - 28,
        56,
        56,
        28,
        '#2c1c38',
        C.accent
    );

    font(ctx, 21, 900);

    text(
        ctx,
        'VS',
        WIDTH / 2,
        cardY + cardHeight / 2,
        C.text,
        'center'
    );

    rounded(
        ctx,
        PADDING,
        panelY,
        WIDTH - 2 * PADDING,
        panelHeight,
        19,
        C.card,
        C.border
    );

    font(ctx, 16, 850);

    text(
        ctx,
        outcome.winnerKey ? 'KAZANAN' : 'BERABERE',
        WIDTH / 2,
        panelY + 23,
        C.tie,
        'center'
    );

    drawName(
        ctx,
        winnerLayout,
        WIDTH / 2,
        panelY + 40,
        winnerHeight
    );

    const scoreY = panelY + 40 + winnerHeight;

    font(ctx, 13, 700);

    text(
        ctx,
        CONFIG.SCORE_LABEL,
        WIDTH / 2,
        scoreY + 20,
        C.muted,
        'center'
    );

    font(ctx, 39, 900);

    text(
        ctx,
        outcome.score,
        WIDTH / 2,
        scoreY + 58,
        C.text,
        'center'
    );

    const chipGap = 8;

    const chipWidth = (
        WIDTH - 2 * PADDING - 52 - chipGap * 4
    ) / 5;

    CONFIG.STAT_KEYS.forEach((stat, index) => {
        const result = data.res[stat];
        const isTie = result === 'tie';
        const won = outcome.winnerKey
            && result === outcome.winnerKey;

        const color = isTie
            ? C.tie
            : outcome.winnerKey
                ? (won ? C.win : C.red)
                : C.muted;

        const marker = isTie
            ? '='
            : outcome.winnerKey
                ? (won ? '✓' : '×')
                : result === 'p1'
                    ? '1.'
                    : '2.';

        const x = PADDING
            + 26
            + index * (chipWidth + chipGap);

        rounded(
            ctx,
            x,
            scoreY + 86,
            chipWidth,
            36,
            8,
            C.badge,
            C.line
        );

        font(ctx, 14, 750);

        text(
            ctx,
            `${marker} ${CONFIG.NAMES[stat]}`,
            x + chipWidth / 2,
            scoreY + 104,
            color,
            'center'
        );
    });

    font(ctx, 15, 600);

    text(
        ctx,
        outcome.summary,
        WIDTH / 2,
        scoreY + 143,
        C.muted,
        'center'
    );

    return canvas;
}

export async function downloadImage(data) {
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    const background = await loadBackground();

    const canvas = createComparisonCanvas(
        data,
        background
    );

    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(value => {
            if (value) {
                resolve(value);
            } else {
                reject(
                    new Error('PNG oluşturulamadı.')
                );
            }
        }, 'image/png');
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.download = `${Utils.safeFilename(data.p1.nick)}_VS_${Utils.safeFilename(data.p2.nick)}_Karsilastirma.png`;

    link.href = url;

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(
        () => URL.revokeObjectURL(url),
        30000
    );
}