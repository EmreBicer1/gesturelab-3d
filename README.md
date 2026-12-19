
# GestureLab 3D

## Projenin Amacı

GestureLab 3D, kamera aracılığıyla gerçek zamanlı el hareketlerini
algılayarak üç boyutlu sanal robotların kontrol edilmesini hedefleyen
bir görüntü çözümleme ve simülasyon projesidir.

Proje, Dijital Görüntü Çözümleme dersi kapsamında geliştirilmektedir.

## Kullanılan Teknolojiler

- Python 3.12
- OpenCV
- MediaPipe
- NumPy
- Git ve GitHub

## Mevcut Özellikler

- Gerçek zamanlı kamera görüntüsü
- İki ele kadar el iskeleti tespiti
- Her el için 21 referans noktasının algılanması
- BGR-RGB renk uzayı dönüşümü
- Öklid mesafesi hesaplama
- El boyutuna göre mesafe normalizasyonu
- KAVRA ve BIRAK komutlarının üretilmesi
- Histerezis tabanlı komut kararlılığı

## Kurulum

Python 3.12 gereklidir.

1. Repoyu bilgisayarınıza klonlayın.
2. Python sanal ortamı oluşturun.
3. requirements.txt dosyasındaki kütüphaneleri yükleyin.
4. MediaPipe Hand Landmarker modelini indirin.
5. Modeli models/hand_landmarker.task konumuna yerleştirin.
6. main.py dosyasını çalıştırın.

Model bağlantısı:
https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

## Geliştirme Süreci

### 19 Aralık 2026 - İlk Geliştirme Aşaması

- Proje altyapısı oluşturuldu.
- Kamera erişimi sağlandı.
- Gerçek zamanlı el takibi geliştirildi.
- Parmak mesafesi ve normalizasyon algoritmaları oluşturuldu.
- İlk robot kontrol komutları tanımlandı.

## Planlanan Geliştirmeler

- Üç boyutlu robot kolu
- Gerçek zamanlı robot kontrolü
- Nesne kavrama ve taşıma simülasyonu
- Kullanıcı kontrol paneli
- Kalibrasyon ve hassasiyet ayarları

## Geliştirici

Emre Biçer, 
Bilişim Sistemleri ve Teknolojileri, 
Burdur Mehmet Akif Ersoy Üniversitesi
