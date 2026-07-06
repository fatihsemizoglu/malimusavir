import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

// Data files
const DATA_DIR = join(__dirname, 'data');
const MEVZUAT_FILE = join(DATA_DIR, 'mevzuat.json');
const VERGI_TAKVIMI_FILE = join(DATA_DIR, 'vergi-takvimi.json');

// Initialize data files
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(MEVZUAT_FILE)) {
    const initialMevzuat = [
        { id: 1, baslik: "2024 Yılı Gelir Vergisi Tarifesi", tarih: "2024-01-01", kategori: "Gelir Vergisi", ozet: "2024 yılı gelir vergisi dilimleri ve oranları belirlendi." },
        { id: 2, baslik: "KDV Oranları Güncellemesi", tarih: "2024-01-15", kategori: "KDV", ozet: "Bazı mal ve hizmetlerde KDV oranları değiştirildi." },
        { id: 3, baslik: "Muhtasar Beyanname Düzenlemesi", tarih: "2024-02-01", kategori: "Muhtasar", ozet: "Muhtasar beyanname verme süreleri uzatıldı." },
        { id: 4, baslik: "Geçici Vergi Ödeme Tarihleri", tarih: "2024-02-15", kategori: "Geçici Vergi", ozet: "2024 yılı geçici vergi ödeme tarihleri açıklandı." },
        { id: 5, baslik: "SGK Prim Oranları Güncellemesi", tarih: "2024-03-01", kategori: "SGK", ozet: "2024 yılı SGK prim oranları ve tavan tutarları belirlendi." }
    ];
    fs.writeFileSync(MEVZUAT_FILE, JSON.stringify(initialMevzuat, null, 2));
}

if (!fs.existsSync(VERGI_TAKVIMI_FILE)) {
    const initialTakvim = [
        { id: 1, ay: "Ocak", yil: 2024, aciklama: "Geçici Vergi 4. Dönem Beyanı", sonTarih: "2024-01-31" },
        { id: 2, ay: "Şubat", yil: 2024, aciklama: "KDV Beyannamesi (Aralık Dönemi)", sonTarih: "2024-02-26" },
        { id: 3, ay: "Mart", yil: 2024, aciklama: "Muhtasar Beyanname (Şubat Dönemi)", sonTarih: "2024-03-26" },
        { id: 4, ay: "Nisan", yil: 2024, aciklama: "Gelir Vergisi Beyannamesi", sonTarih: "2024-04-30" },
        { id: 5, ay: "Mayıs", yil: 2024, aciklama: "Kurumlar Vergisi Beyannamesi", sonTarih: "2024-05-31" },
        { id: 6, ay: "Temmuz", yil: 2024, aciklama: "Geçici Vergi 2. Dönem Beyanı", sonTarih: "2024-07-31" }
    ];
    fs.writeFileSync(VERGI_TAKVIMI_FILE, JSON.stringify(initialTakvim, null, 2));
}

// Helper functions
function readJSON(file) {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Routes - Pages
app.get('/', (req, res) => {
    const mevzuat = readJSON(MEVZUAT_FILE).slice(0, 3);
    const takvim = readJSON(VERGI_TAKVIMI_FILE).slice(0, 4);
    res.render('index', { 
        title: 'Mali Müşavir Platformu',
        mevzuat,
        takvim,
        currentYear: new Date().getFullYear()
    });
});

app.get('/mevzuat', (req, res) => {
    const allMevzuat = readJSON(MEVZUAT_FILE);
    const kategori = req.query.kategori;
    const filtered = kategori ? allMevzuat.filter(m => m.kategori === kategori) : allMevzuat;
    const kategoriler = [...new Set(allMevzuat.map(m => m.kategori))];
    res.render('mevzuat', { 
        title: 'Mevzuat Güncellemeleri',
        mevzuat: filtered,
        kategoriler,
        selectedKategori: kategori,
        currentYear: new Date().getFullYear()
    });
});

app.get('/vergi-takvimi', (req, res) => {
    const allTakvim = readJSON(VERGI_TAKVIMI_FILE);
    const ay = req.query.ay;
    const filtered = ay ? allTakvim.filter(t => t.ay === ay) : allTakvim;
    const aylar = [...new Set(allTakvim.map(t => t.ay))];
    res.render('vergi-takvimi', { 
        title: 'Vergi Takvimi',
        takvim: filtered,
        aylar,
        selectedAy: ay,
        currentYear: new Date().getFullYear()
    });
});

app.get('/araclar', (req, res) => {
    res.render('araclar', { 
        title: 'Hesaplama Araçları',
        currentYear: new Date().getFullYear()
    });
});

// API Routes
app.get('/api/mevzuat', (req, res) => {
    const data = readJSON(MEVZUAT_FILE);
    res.json({ success: true, data });
});

app.get('/api/mevzuat/:id', (req, res) => {
    const data = readJSON(MEVZUAT_FILE);
    const item = data.find(m => m.id === parseInt(req.params.id));
    if (item) {
        res.json({ success: true, data: item });
    } else {
        res.status(404).json({ success: false, message: 'Mevzuat bulunamadı' });
    }
});

app.post('/api/mevzuat', (req, res) => {
    const data = readJSON(MEVZUAT_FILE);
    const newItem = {
        id: Math.max(...data.map(m => m.id), 0) + 1,
        baslik: req.body.baslik,
        tarih: req.body.tarih || new Date().toISOString().split('T')[0],
        kategori: req.body.kategori,
        ozet: req.body.ozet
    };
    data.unshift(newItem);
    writeJSON(MEVZUAT_FILE, data);
    res.json({ success: true, data: newItem });
});

app.get('/api/vergi-takvimi', (req, res) => {
    const data = readJSON(VERGI_TAKVIMI_FILE);
    res.json({ success: true, data });
});

app.post('/api/vergi-takvimi', (req, res) => {
    const data = readJSON(VERGI_TAKVIMI_FILE);
    const newItem = {
        id: Math.max(...data.map(t => t.id), 0) + 1,
        ay: req.body.ay,
        yil: req.body.yil || new Date().getFullYear(),
        aciklama: req.body.aciklama,
        sonTarih: req.body.sonTarih
    };
    data.push(newItem);
    writeJSON(VERGI_TAKVIMI_FILE, data);
    res.json({ success: true, data: newItem });
});

// Hesaplama API'leri
app.post('/api/hesapla/kdv', (req, res) => {
    const { tutar, kdvOrani } = req.body;
    const kdvTutari = parseFloat(tutar) * (parseFloat(kdvOrani) / 100);
    const toplam = parseFloat(tutar) + kdvTutari;
    res.json({
        success: true,
        data: {
            netTutar: parseFloat(tutar),
            kdvOrani: parseFloat(kdvOrani),
            kdvTutari: kdvTutari.toFixed(2),
            toplamTutar: toplam.toFixed(2)
        }
    });
});

app.post('/api/hesapla/gelir-vergisi', (req, res) => {
    const { gelir } = req.body;
    const gelirNum = parseFloat(gelir);
    let vergi = 0;
    let kalan = gelirNum;
    
    // 2024 Gelir Vergisi Tarifesi (örnek)
    const tarifeler = [
        { limit: 110000, oran: 15 },
        { limit: 230000, oran: 20 },
        { limit: 870000, oran: 27 },
        { limit: 3000000, oran: 35 },
        { limit: Infinity, oran: 40 }
    ];
    
    let oncekiLimit = 0;
    for (const tarife of tarifeler) {
        if (kalan <= 0) break;
        const dilimTutar = Math.min(kalan, tarife.limit - oncekiLimit);
        vergi += dilimTutar * (tarife.oran / 100);
        kalan -= dilimTutar;
        oncekiLimit = tarife.limit;
    }
    
    res.json({
        success: true,
        data: {
            gelir: gelirNum,
            hesaplananVergi: vergi.toFixed(2),
            netGelir: (gelirNum - vergi).toFixed(2)
        }
    });
});

app.post('/api/hesapla/sgk-prim', (req, res) => {
    const { brutMaas } = req.body;
    const brut = parseFloat(brutMaas);
    
    // 2024 SGK Oranları (örnek)
    const sigortaliPayi = brut * 0.14; // %14
    const isverenPayi = brut * 0.205; // %20.5
    const issizlikSigortasi = brut * 0.01; // %1
    
    res.json({
        success: true,
        data: {
            brutMaas: brut,
            sigortaliPayi: sigortaliPayi.toFixed(2),
            isverenPayi: isverenPayi.toFixed(2),
            issizlikSigortasi: issizlikSigortasi.toFixed(2),
            toplamMaaliyet: (brut + isverenPayi).toFixed(2),
            netMaas: (brut - sigortaliPayi - issizlikSigortasi).toFixed(2)
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Mali Müşavir Platformu çalışıyor: http://localhost:${PORT}`);
    console.log('Sayfalar:');
    console.log('  - Ana Sayfa: http://localhost:' + PORT + '/');
    console.log('  - Mevzuat: http://localhost:' + PORT + '/mevzuat');
    console.log('  - Vergi Takvimi: http://localhost:' + PORT + '/vergi-takvimi');
    console.log('  - Araçlar: http://localhost:' + PORT + '/araclar');
    console.log('\nAPI Endpoints:');
    console.log('  - GET /api/mevzuat');
    console.log('  - POST /api/mevzuat');
    console.log('  - GET /api/vergi-takvimi');
    console.log('  - POST /api/hesapla/kdv');
    console.log('  - POST /api/hesapla/gelir-vergisi');
    console.log('  - POST /api/hesapla/sgk-prim');
});
