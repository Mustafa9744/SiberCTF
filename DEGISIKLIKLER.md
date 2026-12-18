# Değişiklik Günlüğü (inceleme turu)

## Düzeltilen hatalar
- **mega_ctfs.js** sözdizimi hatası: `\n` kaçışları gerçek satır sonuna dönüşmüştü → dosya hiç yüklenmiyor, Bölüm 42–45 (DevSecOps, 20 aşamalı maraton, iki mülakat labı) ve ilgili rozetler eksikti. Düzeltildi (17 satır).
- **pro.js** sözdizimi hatası (eksik `}`): Komut Paleti (Ctrl+K) ve onunla aynı dosyadaki tüm modül yüklenmiyordu. Düzeltildi.
- **Shell:** `&&`, `||`, `;` zincirleme çalışmıyordu (maraton Seviye 1, 2, 5 çözülemiyordu). Eklendi; 20/20 seviye otomatik testte çözülüyor.
- **Günlük hatırlatma** sadece ayar kaydedip "kuruldu" diyordu, hiç bildirim yoktu ve POST_NOTIFICATIONS izni eksikti. WorkManager ile gerçek bildirim eklendi (izin isteği dahil).
- README / PLAY_STORE / PRIVACY: sürüm, bölüm sayıları ve "bulut yok" ifadeleri gerçeğe uyduruldu.

## Güvenlik
- index.html'e katı CSP; inline script/onclick kaldırıldı (early.js, patch2.js).
- `cloudReq` köprüsü yalnızca `*.firebaseio.com` / `*.firebasedatabase.app` adreslerine izin veriyor.

## Doğrulama
- Tüm JS dosyaları `node --check` temiz; 474 görevin hepsinin kurulumu hatasız, bayrak/ID çakışması yok.
- DERLENMEDİ: Android tarafı (Kotlin/Gradle) bu ortamda derlenemedi; GitHub Actions'ta ilk derlemeyi kontrol et.
