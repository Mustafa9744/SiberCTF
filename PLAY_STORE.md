# Google Play Store Yayınlama Rehberi — SiberCTF Akademisi v1.0.0

## 1. Uygulamada Hazır Olan Teknik Gereksinimler
- `targetSdk 36`, `compileSdk 36`, `minSdk 26`
- Edge-to-edge, çentik ve klavye inset yönetimi (`WindowCompat`)
- Predictive back (`enableOnBackInvokedCallback="true"`)
- `dataExtractionRules`, `fullBackupContent`, `localeConfig` (TR/EN) manifeste bağlı
- R8 küçültme + `proguard-rules.pro` (`@JavascriptInterface` korumalı)
- İlk açılışta zorunlu Etik Kullanım Sözleşmesi + uygulama içi Gizlilik Politikası
- GitHub Actions ile hem `Debug APK` hem `Release AAB` (`.aab`) otomatik derleme

## 2. Upload Keystore Oluşturma (Tek Seferlik)
Bilgisayarında (veya terminalde) şu komutu çalıştırıp `upload-keystore.jks` üret:
```bash
keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```
Ardından GitHub deponda **Settings → Secrets and variables → Actions** altına 4 secret ekle:
1. `KEYSTORE_BASE64`: `base64 -w 0 upload-keystore.jks` çıktısı (Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload-keystore.jks"))`)
2. `KEYSTORE_PASSWORD`: Keystore şifren
3. `KEY_ALIAS`: `upload`
4. `KEY_PASSWORD`: Anahtar şifren

Actions çalıştığında **SiberCTF-v1.0.0-playstore-aab** olarak imzalı `.aab` dosyasın otomatik üretilir!

## 3. Ücretsiz Gizlilik Politikası URL'si (GitHub Pages)
Projedeki `docs/privacy-policy.html` dosyası hazırdır.
1. GitHub deponda **Settings → Pages** menüsüne gir.
2. Source: **Deploy from a branch** → Branch: `main`, Folder: `/docs` seç ve kaydet.
3. 1 dakika sonra oluşan `https://<kullanici-adin>.github.io/<depo-adin>/privacy-policy.html` adresini Play Console'a yapıştır.

## 4. Play Console Formları (Red Yememek İçin)
- **Uygulama Adı:** SiberCTF Akademisi — Siber Güvenlik Eğitimi
- **Kısa Açıklama:** 45 bölüm ve 474 simülasyon göreviyle çevrimdışı Türkçe siber güvenlik akademisi.
- **Kategori:** Eğitim (Education)
- **Data Safety:** Varsayılan olarak veri toplanmaz. Ancak uygulamada kullanıcının kendi Firebase adresine isteğe bağlı bulut eşitleme olduğu için formu doldururken bu özelliği (kod adı + ilerleme, kullanıcı başlatır, isteğe bağlı) dürüstçe belirt. "Hiç veri göndermiyor" beyanı bu özellikle çelişebilir; emin değilsen özelliği Play sürümünde kapat.
- **Content Rating (IARC):** Reference / Educational. "Saldırı aracı mı?" sorularına **Hayır — tamamen yerel eğitim simülasyonu** olarak işaretle.
- **Mağaza Metni Kuralı:** Başlık ve açıklamada "hack", "hacking", "exploit", "saldırı aracı" yerine **"siber güvenlik eğitimi", "simülasyon", "CTF akademisi", "savunma ve analiz"** ifadelerini kullan.
- **Kişisel Geliştirici Hesabı Kuralı:** Yeni kişisel hesaplarda üretime geçmeden önce **Kapalı Test (Closed Testing)** kanalında en az **12 test kullanıcısının 14 gün boyunca** opt-in kalması gerekir.
