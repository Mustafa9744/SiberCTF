package com.siberctf.akademi

import android.Manifest
import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.JsPromptResult
import android.webkit.JsResult
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private lateinit var root: FrameLayout
    lateinit var webView: WebView; private set
    private val io = Executors.newSingleThreadExecutor()
    private var pendingExport: String? = null
    private var openCb: String? = null
    private var insets = intArrayOf(0, 0, 0, 0)
    private var imeHeight = 0

    private val createDoc = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        val c = pendingExport; pendingExport = null
        if (uri == null || c == null) { toast("Kayıt iptal edildi."); return@registerForActivityResult }
        try {
            contentResolver.openOutputStream(uri, "wt")!!.use { it.write(c.toByteArray(Charsets.UTF_8)) }
            toast("Dosya kaydedildi.")
        } catch (e: Exception) { toast("Kaydedilemedi: " + e.message) }
    }

    private val notifPerm = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (!granted) toast("Bildirim izni verilmedi; hatırlatma gösterilemez.")
    }

    private val openDoc = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val cb = openCb; openCb = null
        if (uri == null || cb == null) return@registerForActivityResult
        try {
            val b = contentResolver.openInputStream(uri)!!.use { it.readBytes() }
            if (b.size > 4_000_000) throw Exception("Dosya 4MB sınırını aşıyor")
            eval("window.$cb(true," + JSONObject.quote(String(b, Charsets.UTF_8)) + ")")
        } catch (e: Exception) {
            eval("window.$cb(false," + JSONObject.quote(e.message ?: "okunamadı") + ")")
        }
    }

    fun eval(js: String) = runOnUiThread { webView.evaluateJavascript(js, null) }
    fun toast(m: String) = eval("window.SCT&&SCT.toast(" + JSONObject.quote(m) + ",'📱')")
    private fun safe(n: String) = n.replace(Regex("[^A-Za-z0-9._-]"), "_").take(80).ifBlank { "siberctf" }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        if (Build.VERSION.SDK_INT >= 28) window.attributes = window.attributes.apply {
            layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = false; isAppearanceLightNavigationBars = false
        }

        root = FrameLayout(this); webView = WebView(this)
        root.addView(webView, FrameLayout.LayoutParams(-1, -1)); setContentView(root)

        ViewCompat.setOnApplyWindowInsetsListener(root) { _, i ->
            val b = i.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = i.getInsets(WindowInsetsCompat.Type.ime()).bottom
            imeHeight = ime
            insets = intArrayOf(b.top, b.right, if (ime > 0) 0 else b.bottom, b.left)
            pushInsets(); i
        }

        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()

        webView.settings.apply {
            javaScriptEnabled = true; domStorageEnabled = true; databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false; useWideViewPort = true; loadWithOverviewMode = true
            textZoom = 100; cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false; allowContentAccess = false
            setSupportZoom(false); builtInZoomControls = false; displayZoomControls = false
            setSupportMultipleWindows(false); javaScriptCanOpenWindowsAutomatically = false
            setGeolocationEnabled(false); mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }
        webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
        webView.setBackgroundColor(0xFF04070C.toInt())
        webView.overScrollMode = WebView.OVER_SCROLL_NEVER
        webView.addJavascriptInterface(Bridge(), "SiberBridge")
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true)

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(r.url)
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest) = true
            override fun onPageFinished(v: WebView, url: String) { pushInsets() }
            override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean {
                (v.parent as? ViewGroup)?.removeView(v); v.destroy(); recreate(); return true
            }
        }

        // KRİTİK: varsayılan WebChromeClient JS alert/confirm/prompt'u İPTAL eder.
        webView.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(v: WebView?, u: String?, m: String?, r: JsResult): Boolean {
                if (isFinishing) { r.cancel(); return true }
                AlertDialog.Builder(this@MainActivity).setMessage(m ?: "").setCancelable(false)
                    .setPositiveButton(R.string.ok) { _, _ -> r.confirm() }
                    .setOnCancelListener { r.cancel() }.show(); return true
            }
            override fun onJsConfirm(v: WebView?, u: String?, m: String?, r: JsResult): Boolean {
                if (isFinishing) { r.cancel(); return true }
                AlertDialog.Builder(this@MainActivity).setMessage(m ?: "").setCancelable(false)
                    .setPositiveButton(R.string.yes) { _, _ -> r.confirm() }
                    .setNegativeButton(R.string.no) { _, _ -> r.cancel() }
                    .setOnCancelListener { r.cancel() }.show(); return true
            }
            override fun onJsPrompt(v: WebView?, u: String?, m: String?, d: String?, r: JsPromptResult): Boolean {
                if (isFinishing) { r.cancel(); return true }
                val e = EditText(this@MainActivity).apply { setText(d ?: ""); setSelection(text.length); setPadding(56, 36, 56, 36) }
                AlertDialog.Builder(this@MainActivity).setMessage(m ?: "").setView(e).setCancelable(false)
                    .setPositiveButton(R.string.ok) { _, _ -> r.confirm(e.text.toString()) }
                    .setNegativeButton(R.string.cancel) { _, _ -> r.cancel() }
                    .setOnCancelListener { r.cancel() }.show(); return true
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript("(function(){try{return window.SCT_back?window.SCT_back():false}catch(e){return false}})()") {
                    if (it != "true") moveTaskToBack(true)
                }
            }
        })

        if (savedInstanceState == null) webView.loadUrl(URL_START) else webView.restoreState(savedInstanceState)
    }

    private fun pushInsets() {
        if (!::webView.isInitialized) return
        eval("window.__insets&&window.__insets(${insets[0]},${insets[1]},${insets[2]},${insets[3]},$imeHeight)")
    }

    inner class Bridge {
        @JavascriptInterface fun exportSave(name: String, json: String) = runOnUiThread {
            pendingExport = json; createDoc.launch(safe(name))
        }
        @JavascriptInterface fun importSave() = runOnUiThread {
            openCb = "__saveImport"; openDoc.launch(arrayOf("application/json", "text/plain", "*/*"))
        }
        @JavascriptInterface fun saveText(name: String, content: String) {
            try {
                val n = safe(name)
                if (Build.VERSION.SDK_INT >= 29) {
                    val v = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, n)
                        put(MediaStore.Downloads.MIME_TYPE, if (n.endsWith(".md")) "text/markdown" else "text/plain")
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                        put(MediaStore.Downloads.IS_PENDING, 1)
                    }
                    val u = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v)!!
                    contentResolver.openOutputStream(u)!!.use { it.write(content.toByteArray(Charsets.UTF_8)) }
                    v.clear(); v.put(MediaStore.Downloads.IS_PENDING, 0); contentResolver.update(u, v, null, null)
                    toast("Kaydedildi: İndirilenler/$n")
                } else {
                    val f = File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), n)
                    f.writeText(content); toast("Kaydedildi: " + f.absolutePath)
                }
            } catch (e: Exception) { toast("Kaydedilemedi: " + e.message) }
        }
        @JavascriptInterface fun saveImage(name: String, dataUrl: String) {
            try {
                val b = Base64.decode(dataUrl.substringAfter("base64,", ""), Base64.DEFAULT); val n = safe(name)
                if (Build.VERSION.SDK_INT >= 29) {
                    val v = ContentValues().apply {
                        put(MediaStore.Images.Media.DISPLAY_NAME, n); put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                        put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/SiberCTF")
                        put(MediaStore.Images.Media.IS_PENDING, 1)
                    }
                    val u = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v)!!
                    contentResolver.openOutputStream(u)!!.use { it.write(b) }
                    v.clear(); v.put(MediaStore.Images.Media.IS_PENDING, 0); contentResolver.update(u, v, null, null)
                    toast("Görsel Galeri'ye kaydedildi.")
                } else {
                    val f = File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), n); f.writeBytes(b)
                    toast("Kaydedildi: " + f.absolutePath)
                }
            } catch (e: Exception) { toast("Görsel kaydedilemedi: " + e.message) }
        }
        @JavascriptInterface fun shareText(text: String) = runOnUiThread {
            try {
                startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text)
                }, getString(R.string.share_via)))
            } catch (e: Exception) { toast("Paylaşım açılamadı.") }
        }
        @JavascriptInterface fun shareImage(name: String, dataUrl: String) = runOnUiThread {
            try {
                val b = Base64.decode(dataUrl.substringAfter("base64,", ""), Base64.DEFAULT)
                val d = File(cacheDir, "shared").apply { mkdirs() }
                val f = File(d, safe(name)); f.writeBytes(b)
                val u = FileProvider.getUriForFile(this@MainActivity, "$packageName.fileprovider", f)
                startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                    type = "image/png"; putExtra(Intent.EXTRA_STREAM, u)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }, getString(R.string.share_via)))
            } catch (e: Exception) { toast("Paylaşılamadı: " + e.message) }
        }
        @JavascriptInterface fun download(url: String, cb: String) {
            val c = cb.replace(Regex("[^A-Za-z0-9_]"), "")
            if (!url.startsWith("https://")) { toast("Yalnızca HTTPS desteklenir."); return }
            io.execute {
                var conn: HttpURLConnection? = null
                try {
                    conn = URL(url).openConnection() as HttpURLConnection
                    conn.connectTimeout = 12000; conn.readTimeout = 20000
                    if (conn.responseCode != 200) throw Exception("HTTP " + conn.responseCode)
                    val b = conn.inputStream.use { it.readBytes() }
                    if (b.size > 2_000_000) throw Exception("2MB sınırı aşıldı")
                    eval("window.$c(true," + JSONObject.quote(String(b, Charsets.UTF_8)) + ")")
                } catch (e: Exception) {
                    eval("window.$c(false," + JSONObject.quote(e.message ?: "hata") + ")")
                } finally { conn?.disconnect() }
            }
        }
        @JavascriptInterface fun setKeepAwake(on: Boolean) = runOnUiThread {
            if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        @JavascriptInterface fun readClipboard(): String = try {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager
            cm.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(this@MainActivity)?.toString() ?: ""
        } catch (e: Exception) { "" }

        @JavascriptInterface fun importPackFile() = runOnUiThread {
            openCb = "__packCb"
            openDoc.launch(arrayOf("application/json", "text/plain", "*/*"))
        }
        @JavascriptInterface fun setHaptics(on: Boolean) {
            getSharedPreferences("siberctf_prefs", MODE_PRIVATE).edit().putBoolean("haptics", on).apply()
        }
        @JavascriptInterface fun setOnlineEnabled(on: Boolean) {
            getSharedPreferences("siberctf_prefs", MODE_PRIVATE).edit().putBoolean("online", on).apply()
        }
        @JavascriptInterface fun setReminder(on: Boolean, hour: Int) {
            getSharedPreferences("siberctf_prefs", MODE_PRIVATE).edit().putBoolean("reminder", on).putInt("reminder_hour", hour).apply()
            runOnUiThread {
                if (on) {
                    if (Build.VERSION.SDK_INT >= 33 &&
                        ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                    ) notifPerm.launch(Manifest.permission.POST_NOTIFICATIONS)
                    ReminderWorker.schedule(applicationContext, hour)
                    toast("Hatırlatma kuruldu (${hour.coerceIn(0, 23)}:00)")
                } else {
                    ReminderWorker.cancel(applicationContext)
                    toast("Hatırlatma kapatıldı.")
                }
            }
        }
        @JavascriptInterface fun vibrate(ms: Int) {
            if (!getSharedPreferences("siberctf_prefs", MODE_PRIVATE).getBoolean("haptics", true)) return
            try {
                val vib: Vibrator? = if (Build.VERSION.SDK_INT >= 31) {
                    (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
                } else @Suppress("DEPRECATION") getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                vib?.vibrate(VibrationEffect.createOneShot(ms.coerceIn(1, 300).toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
            } catch (_: Exception) {}
        }
        @JavascriptInterface fun openUrl(url: String) = runOnUiThread {
            if (!url.startsWith("https://")) { toast("Yalnızca HTTPS adresleri açılır."); return@runOnUiThread }
            try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (_: Exception) { toast("Tarayıcı bulunamadı.") }
        }
        @JavascriptInterface fun rateApp() = runOnUiThread {
            val pkg = packageName.removeSuffix(".debug")
            try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$pkg"))) }
            catch (_: Exception) {
                try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=$pkg"))) }
                catch (_: Exception) { toast("Mağaza açılamadı.") }
            }
        }
        @JavascriptInterface fun feedback(email: String, subject: String, body: String) = runOnUiThread {
            try {
                val i = Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:$email")).apply {
                    putExtra(Intent.EXTRA_SUBJECT, subject); putExtra(Intent.EXTRA_TEXT, body)
                }
                startActivity(i)
            } catch (_: Exception) { toast("E-posta uygulaması bulunamadı.") }
        }
        @JavascriptInterface fun cloudReq(url: String, method: String, body: String, cb: String) {
            val callback = cb.replace(Regex("[^A-Za-z0-9_]"), "")
            val host = try { URL(url).host.lowercase() } catch (e: Exception) { "" }
            if (!url.startsWith("https://") || !(host.endsWith(".firebaseio.com") || host.endsWith(".firebasedatabase.app"))) {
                eval("window.$callback(false," + JSONObject.quote("Yalnızca Firebase (HTTPS) bulut adresleri desteklenir.") + ")")
                return
            }
            io.execute {
                var conn: HttpURLConnection? = null
                try {
                    conn = URL(url).openConnection() as HttpURLConnection
                    conn.requestMethod = if (method in listOf("GET", "PUT", "POST", "PATCH")) method else "GET"
                    conn.connectTimeout = 10000; conn.readTimeout = 15000
                    conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                    if (body.isNotEmpty() && conn.requestMethod != "GET") {
                        conn.doOutput = true
                        conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                    }
                    val code = conn.responseCode
                    val stream = if (code in 200..299) conn.inputStream else conn.errorStream
                    val txt = stream?.use { String(it.readBytes(), Charsets.UTF_8) } ?: ""
                    if (code !in 200..299) throw Exception("HTTP $code: " + txt.take(120))
                    eval("window.$callback(true," + JSONObject.quote(txt) + ")")
                } catch (e: Exception) {
                    eval("window.$callback(false," + JSONObject.quote(e.message ?: "bağlantı hatası") + ")")
                } finally { conn?.disconnect() }
            }
        }

        @JavascriptInterface fun deviceInfo(): String = JSONObject().apply {
            put("app", BuildConfig.VERSION_NAME + " (" + BuildConfig.VERSION_CODE + ")")
            put("device", Build.MANUFACTURER + " " + Build.MODEL)
            put("android", Build.VERSION.RELEASE + " / API " + Build.VERSION.SDK_INT)
            put("webview", try { WebView.getCurrentWebViewPackage()?.versionName ?: "?" } catch (e: Exception) { "?" })
        }.toString()
    }

    override fun onSaveInstanceState(o: Bundle) { super.onSaveInstanceState(o); webView.saveState(o) }
    override fun onPause() { webView.onPause(); webView.pauseTimers(); super.onPause() }
    override fun onResume() { super.onResume(); webView.resumeTimers(); webView.onResume(); pushInsets() }
    override fun onDestroy() { io.shutdownNow(); webView.destroy(); super.onDestroy() }

    companion object { const val URL_START = "https://appassets.androidplatform.net/assets/index.html" }
}
