import { CONFIG } from './config.js';

const supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);

export const DataService = {
    fetchPlayers: async (n1, n2) => {
        const [res1, res2] = await Promise.all([
            supabaseClient.rpc('search_player', { search_input: n1 }),
            supabaseClient.rpc('search_player', { search_input: n2 })
        ]);

        if (res1.error || res2.error) throw new Error("Veritabanı bağlantı hatası.");
        if (!res1.data || res1.data.length === 0) throw new Error(`1. Oyuncu (${n1}) bulunamadı.`);
        if (!res2.data || res2.data.length === 0) throw new Error(`2. Oyuncu (${n2}) bulunamadı.`);

        return { p1: res1.data[0], p2: res2.data[0] };
    }
};
