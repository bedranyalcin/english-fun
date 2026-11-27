# Eylül'ün İngilizce Macerası (PWA)

Theme-2 Word List-1'deki 60 kelimeyi (Renkler, Okul Eşyaları, Sayılar 1-20) oyunla ezberletir.
Derleme/kurulum yok: düz HTML + JS. İnternetsiz de çalışır (PWA).

## Yapı
- `js/words.js`  → **kelime listesi** (yeni tema eklemek için buraya satır ekleyin) ve seviyeler
- `js/art.js`    → emojisi olmayan nesnelerin SVG çizimleri
- `js/store.js`  → ilerleme kaydı (localStorage), ses efektleri, İngilizce sesli okuma
- `js/games.js`  → 6 etkinlik: Tanış, Eşleştir, Dinle & Bul, Harf Avı, Balon Patlat, Mini Sınav (+ Sınav Provası)
- `js/app.js`    → ekranlar, günün tekrarı, rozetler, ayarlar
- `sw.js`        → çevrimdışı önbellek (dosya değişince `VERSION` değerini artırın)

## Bilgisayarda deneme
`index.html` çift tıklayarak da açılır; PWA/çevrimdışı özelliği için bir web sunucusu gerekir:
```powershell
cd D:\GITHUB\EYLUL\ENG\app
npx serve .        # Node varsa
```

## Telefona yayınlama (GitHub Pages)
1. `app` klasörünün içeriğini bir GitHub deposuna koyun (kökte `index.html` olacak şekilde).
2. Depo → Settings → Pages → Branch: `main` / root.
3. Çıkan `https://kullanici.github.io/depo/` adresini telefonda açın.
   - Android Chrome: ⋮ → "Ana ekrana ekle" / "Uygulamayı yükle"
   - iPhone Safari: Paylaş → "Ana Ekrana Ekle"
