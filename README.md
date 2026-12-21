# GestureLab 3D

**Kamera ile gerçek zamanlı el hareketi algılama ve 3B etkileşimli simülasyon**

Dijital Görüntü Çözümleme final projesi — Emre Biçer, Bilişim Sistemleri ve Teknolojileri, Burdur Mehmet Akif Ersoy Üniversitesi.

## Projenin amacı

GestureLab 3D, laptop kamerasından alınan görüntüleri işleyerek elin konumunu ve parmak hareketlerini algılar. Bu verileri gerçek zamanlı olarak bir web arayüzüne iletir ve üç boyutlu sanal ortamlarda robotik kontrol ile etkileşimli görevler oluşturur. Amaç fiziksel bir robot kullanmadan görüntü çözümleme, insan-bilgisayar etkileşimi ve 3B simülasyon tekniklerini bir araya getirmektir.

## Simülasyonlar

- **Robotik laboratuvar:** Ters kinematikle kontrol edilen robot kolu, mavi küpü kavrayıp yeşil hedefe taşır. Görev sonucu, kıskaç mesafesi ve hareket koordinatları görüntülenir. Fareyle görüş açısı değiştirilebilir veya ön, üst, yan kamera hazır ayarları kullanılabilir. Tek nesne ve üç nesneli renk eşleme görevleri, süre takibi, puan ve sonuç ekranı bulunur.
- **İmha görevi:** Birinci şahıs bakış açısı, fareyle görüş kontrolü, üç sanal araç ve 60 saniyelik renk bulmacası. Büyüteç, fener, sanal keski, görev sonucu ve oyun sesleri bulunur. Hedef renk tamamen oyun kuralıdır. Eğitim konsolu ve renkli bağlantılar kurgusaldır; gerçek cihaz, patlayıcı veya imha yöntemlerini simüle etmez.

Her iki sahne özgün parametrik Three.js geometrileriyle oluşturulmuştur. Ana menüdeki sahne kartları gerçek 3B sahnelerden aynı renderer ile bir kez üretilir. İmha görevindeki eğitim maketinin yüzey çizgileri yalnızca dekoratiftir; gerçek devre şeması içermez.

## Kullanılan teknolojiler

Python 3.12, OpenCV, MediaPipe Hand Landmarker, NumPy, FastAPI, Uvicorn, UDP, WebSocket, Three.js 0.180.0, HTML/CSS/JavaScript, Git/GitHub.

### Görüntü çözümleme yöntemleri

1. OpenCV ile görüntüyü yakalama, yatay aynalama ve BGR → RGB dönüşümü.
2. MediaPipe modeli ile her elin 21 referans noktasını tespit etme ve çizme.
3. Avuç merkezi (0, 5, 9, 13, 17 indeksleri) üzerinden X/Y konumunu hesaplama ve [-1, +1] aralığına dönüştürme.
4. Baş ve işaret parmağı uçları arasındaki Öklid mesafesini elin referans boyutuna bölme.
5. Kavrama için 0.28, bırakma için 0.42 eşik değerleriyle histerezis uygulayarak komut titremesini azaltma.
6. Kalibrasyondaki el boyutuna göre **yaklaşık** Z hareketini hesaplama. Tek kamera gerçek derinliği ölçmez.
7. Sağ el önceliği ve sağ el bulunmadığında sol el kontrolü. El kaybolduğunda hareket duraklatılır.
8. Ayarlanabilir hareket hassasiyeti ve isteğe bağlı üstel yumuşatma filtresi; ham koordinatlar, pinch oranı, algılanan el noktası sayısı ve FPS değerleri arayüzde gösterilir.
9. Robot kolunun eklem açılarını kosinüs teoremiyle (ters kinematik) hesaplama; hedef konum ve kıskaç hareketini yumuşatma.

## Sistem mimarisi

```
Web arayüzü ── Kamera başlat/durdur/kalibre et ── FastAPI
                                                │
Laptop kamerası → OpenCV → MediaPipe → tracking.py
                                      │
                                      ├─ JPEG kareleri → Canlı kamera paneli
                                      └─ X/Y/Z + kavrama → WebSocket → Three.js
                                                                      ├─ Robotik laboratuvar
                                                                      └─ İmha görevi

Alternatif tanılama: main.py → UDP :8765 → FastAPI → WebSocket
```

Kamera yalnızca kullanıcı başlattığında açılır. Varsayılan sunucu 127.0.0.1 üzerinde yerel çalışır; görüntüler diske kaydedilmez. Tarayıcıya işlenmiş JPEG görüntüleri gönderilir. İşiniz bittiğinde **Durdur** düğmesine basın veya sunucuyu Ctrl+C ile kapatın; yalnızca sekmeyi kapatmak kamerayı otomatik durdurmaz.

## Windows kurulum ve çalıştırma

Python 3.12, Git, kamera ve WebGL destekli bir tarayıcı gereklidir.

1. Repoyu klonlayın:

```powershell
git clone https://github.com/EmreBicer1/gesturelab-3d.git
cd gesturelab-3d
```

2. Sanal ortamı hazırlayın:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

3. MediaPipe modelini indirin:

```powershell
mkdir models
curl.exe -L --fail -o models/hand_landmarker.task "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
```

4. Proje klasöründe **PowerShell** ile başlatın:

```powershell
.\server.cmd
```

CMD kullanıyorsanız `server` yazabilirsiniz. İlgili komut dosyası doğrudan projenin sanal ortamını kullanır.

5. Tarayıcıda [http://127.0.0.1:8000](http://127.0.0.1:8000) adresini açın ve **Kamerayı başlat** düğmesine basın. Kamera seçicisinde varsayılan Kamera 1, OpenCV indeks 0 değeridir; farklı bağlı kameralar için Kamera 2–4 seçeneklerini deneyebilirsiniz (aygıt isimleri veya kullanılabilirliği otomatik taranmaz). Kamera açıkken elinizi rahat bir konumda tutup **Derinliği kalibre et** düğmesine basın. Ana menüden bir simülasyon seçin.

Model ve Python bağımlılıkları kurulduktan sonra Three.js yerel dosyalardan yüklendiği için normal çalışmada internet bağlantısı gerekmez. Three.js ve OrbitControls'ın MIT lisansı `web/vendor/three/LICENSE` dosyasında bulunmaktadır.

**Alternatif kamera yöntemi:** Sunucu çalışırken, ikinci terminalde `.\camera.cmd` (CMD: `camera`) ile eski OpenCV görüntü penceresini açabilirsiniz. Arayüz harici UDP verisini kullanır; canlı tarayıcı önizlemesi bu modda yoktur. Tarayıcı içi kamera ile eski kamera uygulamasını aynı anda çalıştırmayın. Eski pencerede R kalibrasyon, Q/Esc çıkış içindir.

## Kontroller

| Kontrol | Robotik laboratuvar | İmha görevi |
|---|---|---|
| Elin yatay/dikey hareketi | Kıskaç X/Y konumu | El imleci |
| Kameraya yaklaşma / uzaklaşma | Yaklaşık Z kontrolü | Sanal aracın görsel derinliği |
| Baş + işaret parmağını birleştir | Kavrama | Seçili sanal araçla etkileşim |
| Parmakları ayır | Bırakma | Sonraki etkileşime hazırlanma |
| Fare | Yörünge kamerası ve yakınlaşma | Sahneye tıklayıp görüşü döndürme; Esc serbest bırakır; R görüşü sıfırlar |
| 1 / 2 / 3 | — | Büyüteç / sanal yan keski / fener |

Robotik görevde mavi nesneye açık kıskaçla yaklaşın, “KAVRAYABİLİRSİN” mesajı gelince parmakları birleştirin, yukarı kaldırıp hedefe taşıyın ve bırakın. Üç nesne modunda her nesneyi kendi rengindeki alana yerleştirin; yerleştirilen her nesne 100 puan, bütün görevi bitirmek kalan bonus süreye göre ek puan kazandırır.

İmha görevinde Başlat düğmesini kullanın. Sanal araçlar yalnızca oyun arayüzüyle etkileşir:
- **1 — Büyüteç:** Parmağınızı birleştirip basılı tutunca merceğin içindeki sahne bölgesi yaklaşık 1,65 kat büyür; bu etki ikinci bir küçük render hedefi ile oluşturulur.
- **2 — Sanal yan keski:** El imleci bağlantı üzerinde iken pinch ile kurgusal renk seçimini yapar. Doğru seçim görevi tamamlar.
- **3 — Fener:** Pinch basılı tutulduğu sürece el imlecinin yönündeki 3B sahneyi aydınlatır; bırakınca söner. Yalnızca görsel bir oyun aracıdır.
- Sayaç ve gerilim sesleri Web Audio API ile özgün olarak sentezlenir. Kalan süre azaldıkça uyarı sesinin aralığı kısalır. Ayarlardan sesler kapatılabilir, ses düzeyi değiştirilebilir.
- Yanlış renk veya süre bitince görev yeniden başlatılabilir. Başarı puanı 100 + kalan saniyenin iki katıdır.

Varsayılan hassasiyet 1× ve ilave titreşim filtresi kapalıdır; eski kontrol davranışı korunur. Ek filtre, ardışık koordinatları yumuşatabilir ancak fazla yükseltmek gecikmeyi artırabilir.

## Dosya yapısı

- `main.py`: Eski OpenCV kamera penceresi, el iskeleti çizimi.
- `gestures.py`: Mesafe oranı ve histerezis algoritması.
- `control_link.py`: Normalleştirilmiş koordinat hesabı ve UDP bağlantısı.
- `tracking.py`: Tarayıcı içi kamera işçisi, algılama, kalibrasyon ve JPEG kareler.
- `server.py`: FastAPI, kamera API'leri, UDP ve WebSocket.
- `web/index.html`, `styles.css`, `app.js`: Arayüz ve canlı veri yönetimi.
- `web/lab.js`, `task.js`: Robot, ters kinematik ve taşıma görevi.
- `web/security.js`: Kurgusal süreli imha görevi, sanal araçlar, mercek render hedefi.
- `web/sound.js`: Web Audio ile sentezlenen özgün müzik, süreye bağlı uyarı ve sonuç sesleri.
- `web/vendor/three/`: Yerel Three.js bağımlılığı ve lisansı.
- `tests/`: Algoritma ve 3B görev mantığı için otomatik kontroller.

## Geliştirme süreci ve commit'ler

| Tarih | Commit | Geliştirme |
|---|---|---|
| 19 Aralık 2026 | `8118b49` — Initial commit | GitHub repo, README, Python .gitignore altyapısı. |
| 19 Aralık 2026 | `5e4425e` — Implement real-time hand tracking and gesture recognition | Kamera, 21 el noktası, kavrama ve bırakma, normalizasyon ve histerezis. |
| 20 Aralık 2026 | `eaaacb1` — Implement gesture-controlled 3D robotic arm and live data link | UDP, FastAPI, WebSocket, 3B robot kolu, ters kinematik, kalibrasyon, el önceliği. |
| 21 Aralık 2026 | v0.3 geliştirmesi — commit oluşturulduğunda GitHub geçmişinde görülebilir | Nesne taşıma görevi ve başlatma kısayolları, entegre canlı kamera, yeni arayüz, geliştirilmiş 3B laboratuvar, ikinci kurgusal görev, yerel 3B bağımlılıkları, testler. |
| 21 Aralık 2026 | v0.4 geliştirmesi — commit oluşturulduğunda GitHub geçmişinde görülebilir | Simülasyon menüsü, üç nesneli laboratuvar, puan/süre, araçlar ve büyüteç, işaretleme, sesler, hareket ayarları, kamera seçimi, genişletilmiş testler. |
| 21 Aralık 2026 | v0.4.1 — arayüz ve sahne iyileştirmesi | Kamera görüntüsünün temizlenmesi, İmha görevi adlandırması, etiketsiz renk bağlantıları, fener, görüş sıfırlama ve zaman çubuğu. |

## Testler ve sınırlamalar

Python algoritma testleri:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests
```

Node.js 24 veya üzeri mevcutsa (opsiyonel) sahne/görev mantığı testleri:

```powershell
node tests/scenes.mjs
```

Sahne testleri gerçek WebGL görüntüsü yerine Three.js sahne matematiğini yapay el verileriyle kontrol eder. Robotun tek ve üç nesneli görevleri, sıfırlama, takip kaybı; büyüteç ve render hedefinin geri yüklenmesi, fener ışığı ve yönü, doğru/yanlış renk, sayaç bitişi, puan/sonuç ve ses aralığı mantığı test edilir. Fiziksel kamera, gerçek WebGL çizimi ve ses çıkışı kullanıcı bilgisayarında ayrıca doğrulanmalıdır.

Tek kameradan tahmin edilen Z değeri elin açısı ve gerçek boyutundan etkilenir. Masa ve nesne hareketleri basitleştirilmiş olup kapsamlı bir fizik motoru değildir. Kamera performansı ışığa, cihazın işlemcisine ve kameraya bağlıdır. Telefon kamerası, ayrı el kalibrasyonları, gelişmiş fizik ve ameliyat temalı kurgusal simülasyon gelecekte geliştirilebilir.
