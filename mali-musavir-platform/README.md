# Mali Müşavir Platformu

Türkiye'deki mali müşavirlere yönelik ücretsiz, Node.js tabanlı web platformu.

## Özellikler

- **Mevzuat Güncellemeleri**: Güncel vergi ve mali mevzuat haberleri
- **Vergi Takvimi**: Beyanname ve ödeme tarihlerini takip edin
- **Hesaplama Araçları**:
  - KDV Hesaplama
  - Gelir Vergisi Hesaplama
  - SGK Prim Hesaplama

## Teknolojiler

- **Backend**: Node.js + Express.js
- **View Engine**: EJS
- **Styling**: TailwindCSS (CDN)
- **Icons**: FontAwesome
- **Veri Saklama**: JSON dosyaları

## Kurulum

```bash
cd mali-musavir-platform
npm install
npm start
```

## Kullanım

Sunucu başladıktan sonra:
- Ana Sayfa: http://localhost:3001/
- Mevzuat: http://localhost:3001/mevzuat
- Vergi Takvimi: http://localhost:3001/vergi-takvimi
- Araçlar: http://localhost:3001/araclar

## API Endpoints

### Mevzuat
- `GET /api/mevzuat` - Tüm mevzuat kayıtları
- `GET /api/mevzuat/:id` - Tekil mevzuat kaydı
- `POST /api/mevzuat` - Yeni mevzuat ekle

### Vergi Takvimi
- `GET /api/vergi-takvimi` - Tüm takvim kayıtları
- `POST /api/vergi-takvimi` - Yeni takvim ekle

### Hesaplama Araçları
- `POST /api/hesapla/kdv` - KDV hesapla
- `POST /api/hesapla/gelir-vergisi` - Gelir vergisi hesapla
- `POST /api/hesapla/sgk-prim` - SGK prim hesapla

## Proje Yapısı

```
mali-musavir-platform/
├── server.js          # Ana Express uygulaması
├── package.json       # NPM bağımlılıkları
├── views/             # EJS şablonları
│   ├── index.ejs      # Ana sayfa
│   ├── mevzuat.ejs    # Mevzuat sayfası
│   ├── vergi-takvimi.ejs
│   └── araclar.ejs    # Hesaplama araçları
├── public/            # Statik dosyalar
└── data/              # JSON veri dosyaları
    ├── mevzuat.json
    └── vergi-takvimi.json
```

## Lisans

MIT - Türkiye'deki tüm mali müşavirlere ücretsiz sunulmaktadır.
