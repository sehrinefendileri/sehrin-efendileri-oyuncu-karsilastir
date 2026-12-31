# Şehrin Efendileri – Oyuncu Karşılaştırma

Şehrin Efendileri CS 1.6 sunucusundaki oyuncuların performanslarını karşılaştırmak için geliştirilmiş web uygulaması.

## Özellikler

- Beş farklı istatistik üzerinden oyuncu karşılaştırma
- Performans değerlendirmesi ve rozetler
- Yüksek çözünürlüklü PNG olarak sonuç indirme
- Karşılaştırma bağlantısı paylaşma
- Mobil ve masaüstü uyumlu tasarım

## Canlı Uygulama

[Oyuncu Karşılaştırma](https://sehrinefendileri.github.io/sehrin-efendileri-oyuncu-karsilastir/)

## Teknolojiler

HTML, CSS, JavaScript, Supabase ve GitHub Pages.

## Kullanım

Arşivi açıp index.html ile aynı dizinde terminali çalıştırın.

```sh
npx serve .
```

Terminalde gösterilen yerel adresi açın. JavaScript modülleri için HTTP, oyuncu sorguları için internet bağlantısı gerekir. GitHub Pages için index.html, banner.jpg, css, js ve vendor klasörlerini aynı dizin yapısıyla yayınlayın. Derleme gerekmez.

- İki nick girip Enter'a basın. Çift ok oyuncuların sırasını değiştirir. Çarpı alanları temizler.
- Son sekiz eşleşme ve favoriler tarayıcıda saklanır. İstatistikler her karşılaştırmada yeniden alınır.
- Bağlantı p1 ve p2 parametrelerini taşır. Yerel test adresleri kendi bilgisayarınızda çalışır. Paylaşmak için canlı sayfadaki bağlantıyı kullanın.
- PNG o andaki sonucu kaydeder. Telefonun paylaşım menüsü destekleniyorsa Paylaş düğmesi görünür.
- Beş kategorinin her biri bir puandır. Ölüm sayısında düşük değer kazanır. Eşitlik puan kazandırmaz. Eksik istatistik varsa sonuç üretilmez.
