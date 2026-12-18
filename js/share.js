export function comparisonUrl(n1, n2) {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set('p1', n1);
    url.searchParams.set('p2', n2);
    return url.href;
}

export async function copyShareLink(n1, n2) {
    await navigator.clipboard.writeText(comparisonUrl(n1, n2));
    alert('Karşılaştırma bağlantısı kopyalandı!');
}
