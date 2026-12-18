# Gizlilik Politikası — SiberCTF Akademisi
Son güncelleme: 17 Aralık 2026

**Özet:** SiberCTF Akademisi hiçbir kişisel veriyi toplamaz, saklamaz, işlemez veya üçüncü taraflarla paylaşmaz.

## 1. Toplanan veri
Geliştirici hiçbir veri toplamaz. Reklam, analitik, çerez izleme veya hata raporlama servisi yoktur. Uygulama içi "hesaplar" yalnızca cihazdaki yerel profillerdir. İsteğe bağlı bulut eşitleme için bkz. Bölüm 5.

## 2. Cihazda saklanan veriler
Kod adı (takma ad), XP/puan, rozetler, çözülen görevler, notlar ve ayarlar yalnızca uygulamanın yerel deposunda tutulur. Bu veriler cihazdan çıkmaz. Uygulama içi **Ayarlar → Sıfırla** ile tamamen silinir; uygulamayı kaldırmak da verileri siler.

## 3. İzinler
| İzin | Amaç | Zorunlu mu |
|---|---|---|
| INTERNET | Kullanıcı isterse görev paketi indirmek veya kendi Firebase veritabanını eşitlemek | Hayır — varsayılan kapalı |
| VIBRATE | Dokunsal geri bildirim | Hayır — ayardan kapatılır |
| POST_NOTIFICATIONS | Günlük çalışma hatırlatması | Hayır — opt-in |

Dosya kaydetme/yükleme, Android'in dosya seçicisi (SAF) ile kullanıcının seçtiği konumda yapılır; uygulama arka planda dosya taramaz. Galeri'ye sertifika kaydı MediaStore ile yapılır.

## 4. Çocuklar
Uygulama eğitim amaçlıdır; reklam, uygulama içi satın alma ve kullanıcı üretimi içerik barındırmaz. 13 yaş altından bilerek veri toplanmaz (zaten hiçbir veri toplanmaz).

## 5. İsteğe bağlı bulut eşitleme
Kullanıcı kendi Firebase Realtime Database adresini bağlarsa kod adı ve ilerleme verisi yalnızca o veritabanına aktarılır (varsayılan kapalı, yalnızca `*.firebaseio.com` / `*.firebasedatabase.app` HTTPS adresleri kabul edilir). Geliştirici bu verilere erişmez.

## 6. Üçüncü taraf hizmetler
Uygulama herhangi bir üçüncü taraf SDK'sı kullanmaz. MITRE ATT&CK, Sigma, Sysmon gibi adlar yalnızca eğitim içeriğinde anılır.

## 7. Değişiklikler
Politika güncellenirse bu sayfa yenilenir ve uygulama içi sürüm bilgisi güncellenir.

## 8. İletişim
esepekarga@gmail.com
