# Google ile Giriş & Bulut Liderlik Tablosu Kurulumu

Uygulama şu an **sıfır sunucu ayarıyla** hem çoklu yerel hesap hem de **Ajan Karşılaştırma Kodu (`SCTF-...`)** ile arkadaşlarla istatistik karşılaştırmayı destekler.

İstersen 2 dakikada ücretsiz bir **Firebase Realtime Database** bağlayıp tüm kullanıcıların buluta kaydedip canlı liderlik tablosunda yarışmasını açabilirsin:

1. [Firebase Console](https://console.firebase.google.com/) adresine girip yeni bir proje aç.
2. Sol menüden **Build → Realtime Database → Create Database** (Test mode veya `siberctf_users` yoluna okuma/yazma kuralı) seç.
3. Oluşan `https://<proje-adin>-default-rtdb.firebaseio.com` adresini kopyala.
4. Uygulamada **Hesap & Google Eşitleme → Google E-postası & Bulut Eşitleme Bağla** bölümüne e-postanı ve bu URL'yi yapıştır.
5. **Buluta Kaydet / Buluttan Çek** ve **Bulut Liderlik Tablosunu Yenile** butonları anında çalışır!

*(Not: Play Store'a çıkarken yerel Google Sign-In SDK (`google-services.json`) eklemek istersen `app/build.gradle.kts` içine `com.google.gms.google-services` ve `androidx.credentials` ekleyip kendi `google-services.json` dosyanı `app/` içine koyman gerekir; şu anki sürüm `google-services.json` olmadan GitHub Actions'ta hatasız derlenmesi için bu bağımlılığı zorunlu tutmaz.)*
