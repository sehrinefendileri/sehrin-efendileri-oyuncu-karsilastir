export const CONFIG = {
    SUPABASE_URL: "https://ksevvntxdkuexulklmph.supabase.co",
    SUPABASE_KEY: "sb_publishable_9iHDw5_WEWyNnCz_wXIMuA_VPt36UTL",
    
    SERVER_NAME: 'ŞEHRİN EFENDİLERİ',
    SERVER_ADDRESS: '95.173.173.81',
    SCORE_LABEL: 'KARŞILAŞTIRMA SKORU · 1. OYUNCU / 2. OYUNCU',
    BACKGROUND_URL: new URL('../banner.jpg', import.meta.url).href,
    BACKGROUND_DARKNESS: 0.58,
    BACKGROUND_BLUR: 3,

    STAT_KEYS: ['kd', 'kills', 'dmg', 'hs', 'deaths'],
    WEIGHTS: { kd: 1, kills: 1, dmg: 1, hs: 1, deaths: 1 }, 
    INVERSE: { deaths: true },
    
    NAMES: { kd: "K/D Oranı", kills: "Öldürme", dmg: "Toplam Hasar", hs: "HS Oranı", deaths: "Ölüm" },
    BADGES: { kd: "K/D LİDERİ", kills: "SKOR LİDERİ", dmg: "HASAR KRALI", hs: "HS USTASI", deaths: "HAYATTA KALMA USTASI" },
    
    FORMAT: {
        kd: (v) => v.toFixed(2),
        kills: (v) => Math.floor(v).toLocaleString('tr-TR'),
        dmg: (v) => Math.floor(v).toLocaleString('tr-TR'),
        hs: (v) => `%${Math.floor(v)}`,
        deaths: (v) => Math.floor(v).toLocaleString('tr-TR')
    }
};
