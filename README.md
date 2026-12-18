# Şehrin Efendileri – Oyuncu Karşılaştırma (v3)

Yerel çalışma: proje klasöründe `npx --yes serve . -l 8002` çalıştırıp http://localhost:8002 adresini açın. Mevcut V2 sunucusu çalışıyorsa önce Ctrl+C ile durdurun veya farklı port kullanın.

## Mimari
- index.html: sayfa iskeleti
- css/style.css: genel tasarım
- css/responsive.css: masaüstü ve mobil yerleşim
- js/config.js: yapılandırma, sunucu bilgisi ve PNG arka plan ayarları
- js/database.js: oyuncu RPC sorguları
- js/comparison.js: hesaplama, sonuç özeti ve ayırt edilebilir sayı gösterimi
- js/ui.js: güvenli DOM üretimi
- js/export.js: ekran çözünürlüğünden bağımsız, banner arka planlı, 2400 px genişlikte PNG
- js/share.js: ortak URL üretimi ve kopyalama
- js/utils.js: yardımcılar
- js/app.js: uygulama akışı

## V3 değişiklikleri
- Banner daha hafif karartma (%58) ve bulanıklaştırmayla hem sitede hem PNG'de görünür. CSS ve PNG ayarları aynı değerlerle başlar.
- Sunucu adı ve IP yalnızca üst başlıkta görüntülenir. Sonuç açıklaması tek panelde kalır.
- Başarılı karşılaştırmanın oyuncuları URL'de tutulur. Yenileme ve paylaşılan URL aynı aramaları tekrar çalıştırır. Veriler güncel Supabase verileridir.
- Kazanan kartı yeşil çerçeveyle vurgulanır. Beraberlikte iki kartın çerçevesi eşittir.
- RPC'nin döndürdüğü aynı nicke sahip iki kayıt, aynı oyuncu kabul edilerek uyarı gösterilir.
- Görünen yuvarlatılmış değerler aynı, ham değerler farklıysa ek ondalık basamaklar gösterilir. Puanlama değişmez.
- PNG ve web arayüzü aynı istatistik adlarını ve oyuncu nicklerinin gerçek yazılışını kullanır.
- Supabase bağlantısı, search_player RPC ve eşit ağırlıklı beş kategorili hesaplama korunmuştur. RLS ve RPC SQL'i bu projede bulunmadığından ayrıca değerlendirilmelidir.
