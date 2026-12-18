const nickFitCleanup = new WeakMap();

function fitNick(element, identity, label) {
    const availableWidth = element.clientWidth;

    if (!availableWidth) return;

    const baseSize = parseFloat(getComputedStyle(element).fontSize);

    if (!Number.isFinite(baseSize) || baseSize <= 0) return;

    const minSize = Math.min(16, baseSize);

    identity.style.fontSize = '';
    identity.style.display = 'inline-block';
    identity.style.whiteSpace = 'nowrap';
    identity.style.width = 'max-content';
    label.style.whiteSpace = 'nowrap';

    let size = baseSize;

    while (
        size > minSize &&
        identity.getBoundingClientRect().width > availableWidth
    ) {
        size = Math.max(minSize, size - 1);
        identity.style.fontSize = `${size}px`;
    }

    identity.style.display = '';
    identity.style.whiteSpace = '';
    identity.style.width = '';
    label.style.whiteSpace = '';

    identity.style.fontSize = size < baseSize ? `${size}px` : '';
}

export const Utils = {
    showError(msg) {
        const el = document.getElementById('error-message');
        el.textContent = msg;
        el.style.display = msg ? 'block' : 'none';
    },

    setLoading(loading) {
        const btn = document.getElementById('search-btn');
        btn.disabled = loading;
        btn.textContent = loading ? 'KARŞILAŞTIRILIYOR...' : 'KARŞILAŞTIR';
    },

    splitNick(nick) {
        const text = String(nick ?? '');
        const match = text.match(/^(\|\s*EFEND[İI]\s*\|)\s*/i);

        return match
            ? {
                clan: match[1],
                name: text.slice(match[0].length)
            }
            : {
                clan: '',
                name: text
            };
    },

    renderNick(element, nick) {
        const previousCleanup = nickFitCleanup.get(element);

        if (previousCleanup) {
            previousCleanup();
        }

        const { clan, name } = Utils.splitNick(nick);

        const identity = document.createElement('span');
        identity.className = 'nick-identity';

        if (clan) {
            const tag = document.createElement('span');
            tag.className = 'clan-tag';
            tag.textContent = clan;

            identity.append(tag);

            if (name) {
                identity.append(document.createTextNode(' '));
            }
        }

        const label = document.createElement('span');
        label.className = 'nick-text';
        label.textContent = name;

        identity.append(label);
        element.replaceChildren(identity);

        let frame = null;
        let lastWidth = 0;
        let lastBaseSize = 0;
        let observer = null;

        function cleanup() {
            if (frame !== null) {
                cancelAnimationFrame(frame);
                frame = null;
            }

            if (observer) {
                observer.disconnect();
            }

            window.removeEventListener('resize', scheduleFit);
            nickFitCleanup.delete(element);
        }

        function scheduleFit() {
            if (frame !== null) return;

            frame = requestAnimationFrame(() => {
                frame = null;

                if (!element.contains(identity)) {
                    cleanup();
                    return;
                }

                const width = element.clientWidth;
                const baseSize = parseFloat(
                    getComputedStyle(element).fontSize
                );

                if (!width) {
                    lastWidth = 0;
                    return;
                }

                if (
                    width === lastWidth &&
                    baseSize === lastBaseSize
                ) {
                    return;
                }

                lastWidth = width;
                lastBaseSize = baseSize;

                fitNick(element, identity, label);
            });
        }

        if (typeof ResizeObserver === 'function') {
            observer = new ResizeObserver(scheduleFit);
            observer.observe(element);
        }

        window.addEventListener('resize', scheduleFit);

        nickFitCleanup.set(element, cleanup);

        scheduleFit();
    },

    safeFilename(nick) {
        return String(nick ?? '')
            .replace(/\|/g, '')
            .trim()
            .replace(/[<>:"/\\?*\u0000-\u001f]/g, '_')
            .replace(/\s+/g, '_')
            .replace(/[. ]+$/g, '')
            .slice(0, 90) || 'Oyuncu';
    }
};