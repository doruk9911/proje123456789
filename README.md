# BlokBilim · Basınç Adası

8. sınıf Fen Bilimleri için bloklu (piksel) bir macera oyunu. Öğrenci soru-cevap yapmaz:
deneyerek, yanılarak ve gözlemleyerek oynar, oynadıkça konuyu keşfeder.
Dünyalar: **1. Ünite: Mevsimler ve İklim** ve **3. Ünite: Basınç**. Haritadan ünite seçilir.

## 1. Ünite: Mevsimler ve İklim (🌦️ İklim Vadisi)

| # | Bölüm | Konu | Oyunda ne yapılıyor? | Ne keşfediliyor? |
|---|-------|------|----------------------|------------------|
| 1 | ☀️ Güneş Atölyesi | Işınların geliş açısı | Güneş panelinin eğimi 4 farklı gün için ayarlanır (yaz, kış, ilkbahar, Güney Yarım Küre). | Dik gelen ışık küçük alanı çok ısıtır; kışın eğik ışık yayılır. |
| 2 | 🌍 Yörünge Yolculuğu | Eksen eğikliği ve mevsimler | Dünya yörüngede gezdirilir, görevlere göre doğru konum bulunur. Gündüz süreleri canlı görülür. | Mevsimlerin sebebi eğik eksendir; yarım küreler zıt mevsim yaşar; ekinoks. |
| 3 | 🌾 İklim Çiftliği | İklimi etkileyen faktörler | Enlem, yükselti ve kıyı/iç kesim ayarlanıp muz, portakal, patates, buğday yetiştirilir. | Enlem arttıkça ve yükseldikçe sıcaklık düşer (≈6,5°C/1000 m); denizden uzakta yaz-kış farkı artar. |

## 3. Ünite: Basınç (🏝️ Basınç Adası)

| # | Bölüm | Konu | Oyunda ne yapılıyor? | Ne keşfediliyor? |
|---|-------|------|----------------------|------------------|
| 1 | ❄️ Karlı Geçit | Katı basıncı | Ayakkabı ve yük seçip karın üstünden sandık taşınır, basınç fazlaysa karakter kara saplanır. | Yüzey büyürse basınç azalır, kuvvet artarsa basınç artar (P = F/A). |
| 2 | 🧊 Buz Kırıcı | Katı basıncı | Alet seçilir, güç göstergesi zamanlanarak buz kırılır. Enerji sınırlıdır. | Sivri uç (küçük yüzey) az kuvvetle büyük basınç yapar. |
| 3 | 🌊 Baraj Ustası | Sıvı basıncı | Sınırlı blokla baraj duvarı örülür, su doldurulur, zayıf sıra patlar. | Basınç derinlikle ve yoğunlukla artar, kabın şekline bağlı değildir. |
| 4 | 🤿 Derin Dalış | Sıvı basıncı | Su, yağ ve şurup göllerinde dalarak hazine toplanır. Giysi 60 kPa'ya dayanır. | Yoğun sıvıda aynı derinlikte basınç fazladır, basınç her yönden etki eder. |
| 5 | 🎈 Zirve Balonları | Açık hava basıncı | Balon şişirilip teleferikle farklı yüksekliklere gönderilir. Torricelli barometresi izlenir. | Yükseldikçe hava basıncı azalır, balon şişer. İnerken büzülür. |

- Oyuncu girişte **rumuz** ve karakter rengi seçer.
- Her bölüm 0–1000 puan ve 1–3 yıldız verir. En iyi skor saklanır, bölümler sırayla açılır.
- Bitirilen her bölüm bir **Keşif Kartı** kazandırır (Keşif Defteri).
- **Liderlik tablosu**: Site Netlify'da yayınlanınca herkesin skoru ortak tabloda görünür.
  Başka bir yerde ya da bilgisayardan doğrudan açılınca o cihazdaki oyuncuları gösterir.

## Dosya yapısı

```
public/                 ← yayınlanan site (derleme gerekmez)
  index.html
  css/style.css
  js/engine.js          ← çizim, ses, giriş, oyun döngüsü
  js/main.js            ← giriş, harita, puanlar, kartlar, liderlik
  js/levels/*.js        ← her bölüm ayrı dosya (gunes, yorunge, iklim: 1. ünite; kar, buz, baraj, dalis, balon: 3. ünite)
netlify/functions/scores.mjs   ← ortak liderlik tablosu (Netlify Blobs)
netlify.toml
package.json
```

## Bilgisayarda deneme

Herhangi bir basit sunucu yeterli:

```bash
python3 -m http.server 8000 --directory public
```

Sonra tarayıcıda `http://localhost:8000` açılır. `public/index.html` dosyasına çift tıklamak da çalışır.

## GitHub + Netlify ile yayınlama

1. GitHub'da yeni bir depo aç (ör. `blokbilim`) ve bu klasörü gönder:
   ```bash
   git remote add origin https://github.com/KULLANICI_ADIN/blokbilim.git
   ```
   ```bash
   git push -u origin main
   ```
2. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** → depoyu seç.
3. Ayarlar `netlify.toml` dosyasından otomatik okunur (yayın klasörü: `public`). **Deploy**'a bas.
4. Birkaç dakika sonra site `https://...netlify.app` adresinde yayında. GitHub'a her gönderimde kendiliğinden güncellenir.

Liderlik tablosu Netlify Functions ve Netlify Blobs kullanır. Ücretsiz planda çalışır, ek ayar gerekmez.

## Yeni bölüm / ünite eklemek

Her bölüm `js/levels/` altında `G.LEVELS.push({...})` ile kendini kaydeder
(`id, unit, no, title, topic, emoji, tile, desc, card, create()`; `unit` yazılmazsa 3 sayılır). Yeni bir dosya ekleyip
`index.html` içine `<script>` satırını koymak yeterli. Yeni bir ünite için `main.js` içindeki `UNITS` listesinde ilgili ünitenin `on: true` ve `world` alanları doldurulur. Diğer üniteler haritada "Yakında" olarak duruyor.
