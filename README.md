# AnkaSofia — Tanıtım Sitesi

`ankasofia.com.tr` için hazırlanan statik tanıtım sitesi. Yapay zekâ destekli
kod editörü **AnkaSofia IDE** ürün sayfasıdır: hero, özellikler, indirme
kartları, SSS ve footer bölümlerinden oluşur.

## Teknoloji

Derleme gerektirmez — saf HTML + CSS + JS.

```
index.html
assets/
  css/styles.css
  js/main.js
  img/logo.svg
  img/sofia.webp
```

## Yerelde Çalıştırma

Herhangi bir statik sunucu yeterlidir:

```bash
npx serve .
# veya
python -m http.server 8000
```

## Natro ile Yayınlama

Site derleme gerektirmez; dosyalar olduğu gibi yüklenir.

1. GitHub'dan güncel kodu indirin (Code → Download ZIP) ya da hazır
   `ankasofia-site.zip` paketini kullanın.
2. Natro panelinde ilgili hosting hesabının **Dosya Yöneticisi**'ni açın
   (veya FTP ile bağlanın).
3. `public_html` (bazı paketlerde `httpdocs`) dizinine dosyaları
   çıkartın: `index.html` kökte olacak şekilde.
4. `ankasofia.com.tr` alan adı bu hosting hesabına bağlıysa site hemen
   yayına girer. SSL için Natro panelinden ücretsiz Let's Encrypt
   sertifikası etkinleştirilebilir.

Güncelleme akışı: GitHub'da değişiklik → ZIP indir → `public_html`
üzerine yaz.
