
# GestureLab 3D

## Projenin Amacı

GestureLab 3D, kamera aracılığıyla gerçek zamanlı el hareketlerini
algılayarak üç boyutlu sanal robotların kontrol edilmesini sağlayan
bir görüntü çözümleme ve simülasyon projesidir.

Proje, Dijital Görüntü Çözümleme dersi kapsamında geliştirilmektedir.

## Kullanılan Teknolojiler

- Python 3.12
- OpenCV
- MediaPipe Hand Landmarker
- NumPy
- FastAPI
- Uvicorn
- WebSocket
- UDP
- Three.js
- HTML, CSS ve JavaScript
- Git ve GitHub

## Mevcut Özellikler

### Görüntü İşleme ve El Takibi

- Gerçek zamanlı kamera görüntüsü
- İki ele kadar el iskeleti tespiti
- Her el için 21 referans noktasının algılanması
- BGR-RGB renk uzayı dönüşümü
- Öklid mesafesi hesaplama
- El boyutuna göre mesafe normalizasyonu
- Histerezis tabanlı kavrama algoritması
- Sağ ve sol el ayrımı

### Robotik Kontrol ve 3D Simülasyon

- Three.js ile geliştirilen özgün 3D robot kolu
- Gerçek zamanlı X, Y ve Z ekseni kontrolü
- Ters kinematik ile robot eklemlerinin hesaplanması
- Hareketli robot kıskacı
- Derinlik kalibrasyonu
- Sağ el öncelikli, sol el alternatifli kontrol
- El algılanmadığında hareketin duraklatılması
- Anlık koordinat ve kontrol durumu paneli
- Fare ile 3D kamera kontrolü

## Sistem Mimarisi

Kamera
→ OpenCV
→ MediaPipe
→ Hareket Analizi
→ UDP
→ FastAPI / WebSocket
→ Three.js
→ 3D Robot Kontrolü

## El Hareketleri ve Kontroller

| Hareket | Robotun Tepkisi |
|---|---|
| Eli sağa veya sola hareket ettirme | Yatay hareket |
| Eli yukarı veya aşağı hareket ettirme | Yükseklik kontrolü |
| Eli kameraya yaklaştırma veya uzaklaştırma | Yaklaşık derinlik kontrolü |
| Baş ve işaret parmağını birleştirme | Kıskacı kapatma |
| Parmakları ayırma | Kıskacı açma |
| Eli kamera görüntüsünden çıkarma | Hareketi duraklatma |
| R tuşu | Derinlik kalibrasyonu |
| Q veya ESC | Kamera uygulamasını kapatma |

Z ekseni, elin görüntü üzerindeki referans büyüklüğüne göre
tahmin edilmektedir. Gerçek derinlik sensörü kullanılmamaktadır.

## Kurulum ve Çalıştırma

Python 3.12, Git, kamera ve WebGL destekli bir tarayıcı gereklidir.

1. Repoyu klonlayın:

```powershell
git clone https://github.com/EmreBicer1/gesturelab-3d.git
cd gesturelab-3d
```

2. Sanal ortam oluşturun:

```powershell
py -3.12 -m venv .venv
```

3. Gerekli kütüphaneleri yükleyin:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

4. Model dosyasını indirin:

```powershell
mkdir models
curl.exe -L --fail -o models/hand_landmarker.task "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
```

5. Birinci terminalde sunucuyu çalıştırın:

```powershell
.\.venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000
```

6. İkinci terminalde kamera uygulamasını çalıştırın:

```powershell
.\.venv\Scripts\python.exe main.py
```

7. Tarayıcıda aşağıdaki adresi açın:

http://127.0.0.1:8000

Not: Mevcut sürümde Three.js CDN üzerinden
yüklendiği için internet bağlantısı gereklidir.

## Geliştirme Süreci

### 19 Aralık 2026 - El Algılama Altyapısı

- Proje altyapısı oluşturuldu.
- Kamera erişimi sağlandı.
- Gerçek zamanlı el takibi geliştirildi.
- Parmak mesafesi ve normalizasyon algoritmaları oluşturuldu.
- KAVRA ve BIRAK komutları tanımlandı.
- Histerezis algoritması eklendi.

### 20 Aralık 2026 - 3D Robot ve Gerçek Zamanlı Kontrol

- FastAPI sunucusu oluşturuldu.
- UDP ve WebSocket veri aktarımı geliştirildi.
- Three.js ile özgün robot kolu oluşturuldu.
- Ters kinematik algoritması eklendi.
- Kamera koordinatları 3D ortam koordinatlarına dönüştürüldü.
- Robot kıskacı el hareketleriyle kontrol edildi.
- Derinlik kalibrasyonu eklendi.
- Sağ ve sol el kontrolü iyileştirildi.
- Gerçek zamanlı kontrol paneli oluşturuldu.

## Planlanan Geliştirmeler

- Nesne kavrama ve taşıma simülasyonu
- Görev ve başarı sistemi
- Kamera görüntüsünün kontrol paneline entegrasyonu
- Hareket hassasiyeti ve filtreleme ayarları
- Farklı simülasyon senaryoları
- Performans testleri

## Geliştirici

Emre Biçer

Bilişim Sistemleri ve Teknolojileri

Burdur Mehmet Akif Ersoy Üniversitesi
