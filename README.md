# SIBER//CTF Akademisi v1.0.0 — Play Store Sürümü

Tamamen Türkçe, hikâyeli, **çevrimdışı** siber güvenlik eğitim oyunu. 45 bölüm, 474 görev, 100+ simüle araç, gerçek hash/RSA/MD5-uzatma hesapları, Sigma/YARA kural yazımı, mor takım tatbikatı.

## Öne çıkanlar
- **Play Store hazırlığı:** targetSdk 36, edge-to-edge + çentik/klavye inset yönetimi, SplashScreen API, predictive back, monochrome (temalı) ikon, App Bundle, R8 küçültme, yedekleme kuralları, dil yapılandırması.
- **Etik açılış sözleşmesi** + uygulama içi Gizlilik Politikası ve Kullanım Koşulları.
- **Native köprü:** SAF ile dosyaya yedek/paket kaydı ve dosyadan yükleme, MediaStore kayıt, FileProvider ile sertifika paylaşımı, mağaza puanlama, geri bildirim e-postası, titreşim, ekranı açık tutma.
- **Opt-in günlük hatırlatma** (WorkManager + bildirim izni, seri kırılmasın diye).
- **Kapsam:** Linux/CTF temellerinden Active Directory, bulut, DevSecOps, SOC/IR mülakatlarına ve sertifika yollarına (Security+, CySA+, AWS, CKS...) kadar 45 bölüm; 20 aşamalı Bandit tarzı komut maratonu.
- **Shell:** `&&`, `||`, `;` zincirleme ve `|` boru hattı desteklenir.
- **Güvenlik:** WebView'de katı Content-Security-Policy, köprü yalnızca yerel içerikten erişilir, bulut istekleri yalnızca Firebase alan adlarına gider.
- **UX:** görev HUD'u (metodoloji fazları + süre + zincir), akademi araması (Ctrl+/), rütbe merdiveni, yer imleri, Markdown Notlar+, grafikli Karargah Raporu, tanılama paneli, terminal yazı boyutu / pano yapıştır / geçmiş arama.
- **Erişilebilirlik:** klavye ile tüm kontroller, aria etiketleri, yüksek kontrast teması, hareket azaltma, özel kaydırma çubukları.

## Debug APK (hızlı test)
1. Depoyu GitHub'a yükle → **Actions → APK ve AAB Uret** → Artifacts → `SiberCTF-debug-apk`.
2. Veya Android Studio: **Open** → Gradle sync → **Build APK(s)**.
   - Wrapper jar eksikse boş bir projeden `gradle/wrapper/gradle-wrapper.jar`, `gradlew`, `gradlew.bat` kopyala.

## Release AAB (Play Console)
