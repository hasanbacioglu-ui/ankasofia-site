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
netlify.toml
```

## Yerelde Çalıştırma

Herhangi bir statik sunucu yeterlidir:

```bash
npx serve .
# veya
python -m http.server 8000
```

## Netlify ile Yayınlama

1. Netlify panelinde **Add new site → Import an existing project** seçin.
2. GitHub hesabını bağlayıp `hasanbacioglu-ui/ankasofia-site` reposunu seçin.
3. Build ayarları `netlify.toml` dosyasından otomatik okunur
   (build command boş, publish dizini `.`).
4. **Site configuration → Domain management** altında `ankasofia.com.tr`
   ve `www.ankasofia.com.tr` alan adlarını ekleyin.
5. Alan adı sağlayıcınızda DNS kayıtlarını Netlify'nin verdiği şekilde
   tanımlayın (`A` kaydı → `75.2.60.5` veya `CNAME` → `<site>.netlify.app`).
6. HTTPS sertifikası Netlify tarafından otomatik üretilir (Let's Encrypt).

Sonrasında `main` dalına yapılan her push otomatik olarak yayına alınır.
