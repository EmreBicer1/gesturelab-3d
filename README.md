# GestureLab 3D · v1.0

**Kamera ile gerçek zamanlı el hareketi algılama ve 3B etkileşimli simülasyon**

Dijital Görüntü Çözümleme final projesi — Emre Biçer, Bilişim Sistemleri ve Teknolojileri, Burdur Mehmet Akif Ersoy Üniversitesi.

## Çıkış fikri ve proje amacı

GestureLab 3D, bir bomba imha uzmanının güvenli bir mesafeden el hareketleriyle robot kolunu yönlendirebilmesi fikrinden doğdu. Bu fikrin temelindeki soru şuydu: Kamera görüntüsünden algılanan el hareketleri, bir robot kolunu yönlendirmek ve kıskacını açıp kapatmak için kullanılabilir mi?

## Final prototipi

Dijital Görüntü Çözümleme dersi için ayrılan kısıtlı süre ve dersin öğrenme hedefleri doğrultusunda, fiziksel donanım geliştirmek yerine bu soruyu çalışan bir yazılım prototipiyle ele aldım. Sistem, kameradan aldığı görüntüde elin konumunu ve parmak hareketlerini algılıyor, bunları anlık kontrol verilerine dönüştürüyor ve tarayıcıdaki 3B sahneye aktarıyor. Robotik laboratuvarda el hareketleriyle sanal kolu yönlendirmek ve başparmak ile işaret parmağını kullanarak nesneleri kavramak, taşımak ve bırakmak mümkün.

Çalışmayı yalnızca bir robot kolu demosuyla sınırlamamak, ders sunumunu görsel açıdan daha anlaşılır ve ilgi çekici hâle getirmek için robotik laboratuvarı ve üç zorluk seviyeli kurgusal imha bulmacasını etkileşimli 3B sahneler olarak hazırladım. Bu simülasyonlar projenin temel kontrol fikrini gösteren eğitim araçlarıdır; asıl hedefin yerine geçmez. Canlı kamera, el iskeleti ve sayısal kontrol değerleri sayesinde izleyici, bir el hareketinin nasıl algılandığını ve ekrandaki karşılığını aynı anda görebiliyor. Finalde gösterilen sonuç, kamera tabanlı el takibinin sanal bir robot kolunu ve sahne etkileşimlerini yönlendirebildiği bir **kavram kanıtı (Proof of Concept)** niteliğindedir. Gerçek bir robot veya gerçek bir imha sistemi geliştirilmiş ya da sahada doğrulanmış değildir.

## Projeden ekran görüntüleri

Gerçek uygulamadan v1.0 final hazırlığı sırasında alınan ekran görüntüleri. Bazı görüntülerde geliştirme aşamasına ait v1.0.4 etiketi yer almaktadır. Kamera paneli, el iskeleti ve anlık kontrol verileri simülasyonlarla birlikte görünür.

![GestureLab 3D ana menüsü, canlı el takibi ve yerel rekorlar](docs/screenshots/01-ana-menu.webp)

### Dijital görüntü çözümleme

| Ders kodu ve proje kodunun karşılaştırılması | Canlı el takibi ve sayısal veriler |
|---|---|
| ![Yatay aynalama sunumu](docs/screenshots/07-dijital-goruntu-cozumleme.webp) | ![21 el noktası ve gerçek zamanlı kontrol verileri](docs/screenshots/08-el-takibi.webp) |

### Robotik laboratuvar

| Tek nesneli laboratuvar | Üç nesneli görevde kavrama |
|---|---|
| ![Robotik laboratuvar genel görünümü](docs/screenshots/02-robotik-laboratuvar.webp) | ![Robot kolunun mavi nesneyi kavraması](docs/screenshots/03-nesne-kavrama.webp) |

### Kurgusal imha görevi

| Kolay seviye | Orta seviye | Zor seviye |
|---|---|---|
| ![Kolay seviye sanal araç](docs/screenshots/04-kolay-seviye.webp) | ![Orta seviye büyüteç](docs/screenshots/05-orta-seviye.webp) | ![Zor seviye fener](docs/screenshots/06-zor-seviye.webp) |

## Simülasyonlar

- **Robotik laboratuvar:** Ters kinematikle kontrol edilen robot kolu, mavi küpü kavrayıp yeşil hedefe taşır. Görev sonucu, kıskaç mesafesi ve hareket koordinatları görüntülenir. Fareyle görüş açısı değiştirilebilir veya ön, üst, yan kamera hazır ayarları kullanılabilir. Tek nesne ve üç nesneli renk eşleme görevleri, süre takibi, puan ve sonuç ekranı bulunur.
- **İmha görevi:** Birinci şahıs bakış açısı, fareyle görüş kontrolü, üç zorluk seviyesi ve dört sanal araç. Sağ/sol el ile eşleşen siyah eldivenli sanal el ve kol, büyüteç, fener, sanal keski, işaret parmağıyla sembol seçimi, görev sonucu ve oyun sesleri bulunur. Hedef renk tamamen oyun kuralıdır. Eğitim konsolu ve renkli bağlantılar kurgusaldır; gerçek cihaz, patlayıcı veya imha yöntemlerini simüle etmez.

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
7. İlk seçimde sağ el önceliklidir; aktif el görünür kaldığı sürece kontrolü korur, kaybolursa diğer el devralabilir. El değişiminde Z referansı yenilenir. El kaybolduğunda etkileşim duraklatılır.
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
| 1 / 2 / 3 / 4 | — | Boş el / büyüteç / fener / sanal yan keski |

Robotik görevde mavi nesneye açık kıskaçla yaklaşın, “KAVRAYABİLİRSİN” mesajı gelince parmakları birleştirin, yukarı kaldırıp hedefe taşıyın ve bırakın. Üç nesne modunda her nesneyi kendi rengindeki alana yerleştirin; yerleştirilen her nesne 100 puan, bütün görevi bitirmek kalan bonus süreye göre ek puan kazandırır.

İmha görevinde Başlat düğmesini kullanın. Sanal araçlar yalnızca oyun arayüzüyle etkileşir:
- **2 — Büyüteç:** Parmağınızı birleştirip basılı tutunca merceğin içindeki sahne bölgesi yaklaşık 1,65 kat büyür; bu etki ikinci bir küçük render hedefi ile oluşturulur.
- **4 — Sanal yan keski:** El imleci bağlantı üzerinde iken pinch ile kurgusal renk seçimini yapar. Kolay seviyede tek, orta/zor seviyede birden çok etiketli oyun bağlantısını seçmek için kullanılır. Keski kolları ve ağızları aynı pinch hareketiyle açılıp kapanır.
- **3 — Fener:** Pinch basılı tutulduğu sürece el imlecinin yönündeki 3B sahneyi aydınlatır; bırakınca söner. Sanal başparmak fener düğmesine yönelir ve düğme içeri hareket eder. Yalnızca görsel bir oyun aracıdır.
- **1 — El:** Her seviyede varsayılan boş el. Pinch ile işaret parmağı uzatılır ve zor seviyedeki oyun sembollerine basılır.
- Sayaç ve gerilim sesleri Web Audio API ile özgün olarak sentezlenir. Kalan süre azaldıkça uyarı sesinin aralığı kısalır. Ayarlardan sesler kapatılabilir, ses düzeyi değiştirilebilir.
- Yanlış renk/sembol veya süre bitince görev yeniden başlatılabilir. Başarı puanı hedef sayısı × 100 + kalan saniyenin iki katıdır.

### Zorluk seviyeleri

| Seviye | Süre | Kurgusal görev |
|---|---:|---|
| Kolay | 60 sn | Mevcut eğitim konsolunda tek renk seçimi. |
| Orta | 45 sn | Endüstriyel arcade panelinde beş renkli oyun bağlantısından üç etiketli hedefi sırayla seçme. |
| Zor | 30 sn | Altı renkli oyun bağlantısından üç hedef ve iki geometrik sembol; araç değişimi. |

Zorluk görev başlamadan önce seçilir, görev sürerken kilitlenir. Zaman gerçek geçen süreye göre ilerler; el takibi kaybolduğunda etkileşim durur ama sayaç durmaz. Her yeni görev sıfırdan başlar. Araç değiştirdikten sonra pinch'i bırakıp yeniden yapın.

### Rekorlar ve teknik bilgiler

Ana menüde beş görev türü için en iyi puan, en kısa tamamlama süresi ve başarılı görev sayısı gösterilir. Veriler yalnızca kullanılan tarayıcıdaki localStorage'da tutulur; sunucuya gönderilmez. Başarısız görev rekor sayısını artırmaz. Tarayıcı verileri temizlenirse rekorlar sıfırlanır. Dijital Görüntü Çözümleme sekmesi, ders notebook’larıyla proje kodunun eşleştirildiği 12 bölümlük bir sunum ve canlı kamera verisi gösterimi içerir.

Robotik laboratuvarda kavrama, bırakma, doğru yere yerleştirme ve görev tamamlanma sesleri Web Audio ile sentezlenir. Ses ayarları iki sahne için ortaktır. Tarayıcı ses izni için menüden göreve giriş veya başlatma gibi bir kullanıcı etkileşimi gerekir.

Varsayılan hassasiyet 1× ve ilave titreşim filtresi kapalıdır; eski kontrol davranışı korunur. Ek filtre, ardışık koordinatları yumuşatabilir ancak fazla yükseltmek gecikmeyi artırabilir.

## v1.0 — Görsel düzenlemeler

Boş el varsayılan araçtır; açık beş parmak ile işaret parmağıyla basma pozu arasında geçiş yapılır. Araç kavrama parmakları kısaltılmıştır.

Her araç için ayrı, kıvrımlı parmak yüzeyleri ve eldivenli kavrama pozu. Büyüteç yakınlaşırken tutuş değişmez. Fenerde dört parmak sabit kalır, başparmak düğmeye doğru hareket eder; tüm tutuş sağ/sol ele göre aynalanır. Kompakt, sivri uçlu sanal keski. Orta ve zor panellerde etiketli dekoratif oyun bağlantıları kullanılır; bunlar gerçek cihaz bağlantılarını veya prosedürlerini temsil etmez.

## v1.0 — Final arayüzü

- Tam ekran modunda canlı kamera önizlemesi; gizle/göster düğmesi ile görüntüyü saklayabilirsiniz.
- Başarılı görevlerde kısa yeşil kenar efekti, son 10 saniyede sabit ve hafif kırmızı uyarı.
- Hassasiyet, titreşim filtresi, ses düzeyi ve ses açma/kapama tercihleri tarayıcıda saklanır; varsayılanlara döndürme desteklenir.
- Teknik bilgiler ekranı: 21 noktanın şeması, veri akışı, histerezis, normalizasyon, robotik ters kinematik ve sistem sınırları; tam ekran sunum görünümü.
- Otomatik sahne, algoritma, sunucu ve ayar kalıcılığı testleri.

## Dosya yapısı

- `main.py`: Eski OpenCV kamera penceresi, el iskeleti çizimi.
- `gestures.py`: Mesafe oranı ve histerezis algoritması.
- `control_link.py`: Normalleştirilmiş koordinat hesabı ve UDP bağlantısı.
- `tracking.py`: Tarayıcı içi kamera işçisi, algılama, kalibrasyon ve JPEG kareler.
- `server.py`: FastAPI, kamera API'leri, UDP ve WebSocket.
- `web/index.html`, `styles.css`, `app.js`: Arayüz ve canlı veri yönetimi.
- `web/lab.js`, `task.js`: Robot, ters kinematik ve taşıma görevi.
- `web/security.js`: Kurgusal süreli imha görevi, sanal araçlar, mercek render hedefi.
- `web/virtual-hand.js`: Aynalanabilen sanal kol ve el, araç tutuşu ve parmak animasyonları.
- `web/settings.js`: Tarayıcıya özgü hareket ve ses tercihleri.
- `web/tech-diagram.js`: 21 el noktasının şematik gösterimi.
- `web/lecture.js`: Dijital Görüntü Çözümleme sunumunun sayfa yönetimi ve canlı veri gösterimi.
- `docs/screenshots/`: Uygulamadan alınan gerçek ekran görüntüleri.
- `web/puzzles.js`: Üç kurgusal görev seviyesi ve sembol seçimi kuralları.
- `web/records.js`: Yerel rekor saklama ve görüntüleme.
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
| 22 Aralık 2026 | v1.0 — Final sürüm (commit bekliyor) | Üç seviye, sanal sağ/sol el ve kol, keski ve fener animasyonları, boş el ile sembol seçimi, robotik sesler, yerel rekorlar, 12 bölümlük ders sunumu, ekran görüntüleri, güncel README ve genişletilmiş testler. |

Önerilen final commit mesajı: `Finalize GestureLab 3D interface, controls and technical presentation`. GitHub geçmişi, commit kimliklerinin yetkili kaynağıdır.

## Testler ve sınırlamalar

Python algoritma testleri:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests
```

Node.js 24 veya üzeri mevcutsa (opsiyonel) sahne/görev mantığı testleri:

```powershell
node tests/scenes.mjs
```

İsteğe bağlı sunucu entegrasyon testi (sunucu kapalıyken, test ortamında ayrıca `httpx` kuruluysa): `python -m tests.server_smoke`. HTTP statik dosyaları, kamera doğrulaması, WebSocket ve UDP üzerinden el etiketi aktarımı kontrol edilir.

Sahne testleri gerçek WebGL görüntüsü yerine Three.js sahne matematiğini yapay el verileriyle kontrol eder. Robotun tek ve üç nesneli görevleri, sıfırlama, takip kaybı; büyüteç ve render hedefinin geri yüklenmesi, fener ışığı ve yönü, doğru/yanlış renk, sayaç bitişi, puan/sonuç ve ses aralığı mantığı test edilir. v1.0 ayrıca aktif elin sürekliliğini, sağ/sol sanal el aynalamasını, keski pivotunu, fener düğmesini, orta/zor görevleri, yanlış sembol seçimini ve rekorların korunmasını test eder. Fiziksel kamera, gerçek WebGL çizimi ve ses çıkışı kullanıcı bilgisayarında ayrıca doğrulanmalıdır.

Tek kameradan tahmin edilen Z değeri elin açısı ve gerçek boyutundan etkilenir. Masa ve nesne hareketleri basitleştirilmiş olup kapsamlı bir fizik motoru değildir. Kamera performansı ışığa, cihazın işlemcisine ve kameraya bağlıdır. Telefon kamerası, ayrıntılı el pozu takibi, gelişmiş fizik ve ameliyat temalı kurgusal simülasyon gelecekte geliştirilebilir.

## Gelecekteki geliştirmeler

Bir sonraki adım, el hareketiyle kontrolü kontrollü bir laboratuvar ortamında fiziksel bir eğitim robot koluyla denemek. Zararsız test nesnelerini kavrama ve taşıma görevleriyle hareket doğruluğu, tepki süresi ve el takibi kesildiğinde sistemin davranışı ölçülebilir. Bu ölçümler, prototipin donanımla çalışırken hangi yönlerinin geliştirilmesi gerektiğini gösterebilir.

Projenin çıkışındaki profesyonel saha fikri, ayrı bir mühendislik ve uzman değerlendirmesi gerektiren uzun vadeli bir vizyondur. Bu final sürümü, çalışmanın son noktası değil; güvenli robotik uygulamalarda insan-bilgisayar etkileşimini araştırmaya yönelik geliştirilebilir bir başlangıçtır. Tehlikeli ortamlardaki profesyonel uygulamalar ancak ilgili uzmanlar ve yetkili kuruluşların güvenlik değerlendirmeleri kapsamında ele alınabilir. Final prototipinin kapsamı gerçek zamanlı el takibi ve sanal kontrol gösterimiyle sınırlıdır.

## v1.0 — Ders sunumu

- Dijital Görüntü Çözümleme sekmesinde 12 bölümlük, tam ekran ve klavye destekli sunum.
- Hafta 2–3 notebook kodları ile gerçek OpenCV proje kodlarının karşılaştırılması; 21 el noktası, pinch, normalizasyon ve kalibrasyon.
- Sunum içinden mevcut kameranın canlı görüntüsü, FPS, X/Y/Z ve pinch değerleri. Morfoloji ve piksel eşikleme gibi kullanılmayan yöntemler açıkça ayrılmıştır.
- Sunum notları: [docs/SUNUM.md](docs/SUNUM.md). Ders notebook’larının tamamı depoya eklenmemiştir.
