# Sunum konuşma akışı — Emre Biçer

Yaklaşık 7–9 dakikalık anlatım. Kodları satır satır okumak yerine ne amaçla kullanıldıklarını açıklayın.

1. **Giriş:** Amaç dijital kamera verisini anlık kontrol komutlarına dönüştürmek. 3B sahneler görüntü çözümlemenin uygulama alanı.
2. **İşlem sırası:** Kamera karesi OpenCV ile alınır ve hazırlanır; MediaPipe referans noktalarını üretir; Python konum ve parmak durumu hesaplar. WebSocket ile tarayıcıya iletilir.
3. **Piksel matrisi:** Derste dosyadan görüntü okuduk. Burada VideoCapture ve read ile canlı görüntü alıyoruz. shape koordinat hesapları ve boyutlandırma için kullanılır. Renkli kare NumPy dizisidir; doğrudan NumPy fonksiyonu çağırmıyoruz.
4. **Renk dönüşümü:** OpenCV BGR, model RGB bekliyor. Dersteki cvtColor fonksiyonunu aynı amaçla kullanıyoruz.
5. **Aynalama:** Derste flip ile iki yönlü çevirme (-1) var. Biz yatay ayna için 1 kullanıyoruz. El etiketleri de ayna düzeltmesiyle düzenleniyor.
6. **Boyutlandırma:** 640 pikselden geniş işlenmiş önizleme en-boy oranı korunarak küçültülür, JPEG'e kodlanır. Tespit önceden orijinal boyutta yapılır.
7. **El noktaları:** Hazır MediaPipe Hand Landmarker modelini kendimiz eğitmedik. 21 noktanın x/y değerlerini piksele dönüştürüp OpenCV çizimleriyle gösteriyoruz. Hafta 11–12 ile bağlantı kavramsaldır.
8. **Pinch:** Başparmak ucu 4 ve işaret ucu 8 arasındaki mesafe, bilek 0 ile orta parmak kökü 9 arasına bölünür. 0,28'den küçükse kavra; 0,42 ve üstüyse bırak. Arada önceki durum korunur. Bu, piksel eşikleme değildir.
9. **Konum:** Avuç merkezi 0, 5, 9, 13, 17 noktalarının ortalamasıdır. X/Y normalize edilir, Z el boyutuna dayalı yaklaşık tahmindir. Fiziksel derinlik ölçülmez.
10. **Canlı örnek:** Kamerayı başlat, elini göster, rahat konumda kalibre et. Sağ/sol ve yukarı/aşağı hareket ile X/Y; yaklaş/uzaklaş ile Z; baş ve işaret parmağını birleştirerek pinch oranını göster.
11. **Ders kapsamı:** Doğrudan kullanılanlar shape, BGR-RGB, flip ve resize. Erozyon, dilasyon, morfolojik açma/kapama, Otsu veya adaptif piksel eşikleme uygulanmadı. Üstel hareket filtresi web tarafında koordinatları yumuşatır.
12. **Sonuç:** Görüntüden çıkardığımız veriler robotik sahnede temassız etkileşim sağlıyor. Son butonla robotik laboratuvarı açıp kısa bir örnek göster, teşekkür et.

## Ders kaynakları

- Hafta_2.ipynb — görüntü okuma, shape, renk dönüşümü
- Hafta_3.ipynb — shape, renk dönüşümü, resize, flip
- Hafta_4.ipynb — erozyon ve dilasyon (karşılaştırma)
- Hafta_5_Kod_1.ipynb — morfolojik işlemler (karşılaştırma)
- Kod_1 (1).ipynb — piksel eşikleme (karşılaştırma)
- Hafta_11/Calculator_with_ANN.ipynb ve Hafta 12 CNN görselleri — kavramsal bağlam

Kaynak kod: tracking.py, main.py, gestures.py, control_link.py, server.py ve web/app.js. Ders dosyalarının tamamı depoya eklenmemiştir.

## Sunum öncesi test

- Sunucu çalışırken ana menüden Dijital Görüntü Çözümleme → Tam ekran sunum.
- Sol/sağ ok veya bölüm menüsünden 12 sayfayı kontrol et.
- Canlı uygulama sayfasında kamerayı test et. Kamera seçimi için önce ana paneli kullanabilirsin.
- Son sayfadaki robotik laboratuvar butonu tam ekrandan çıkarak sahneyi açar.
- Node.js ile: node tests/lecture.mjs (sunum geçiş ve canlı veri mantığı).
- İsteğe bağlı gerçek tarayıcı testi: Playwright ve Chromium kuruluysa tests/lecture_browser.py çalıştırılabilir; GESTURELAB_URL ve CHROMIUM_PATH ortam değişkenlerini kendi kurulumuna göre ayarla.
