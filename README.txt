ETKİLEŞİMLİ PDF KİTAP EDİTÖRÜ - BAŞLANGIÇ SÜRÜMÜ

1) ZIP dosyasını bilgisayarınıza çıkarın.
2) index.html dosyasını açın. PDF.js CDN üzerinden geldiği için internet bağlantısı gerekir.
   Bazı tarayıcılarda yerel dosyadan PDF açma kısıtlaması olabilir. Böyle olursa klasörü
   VS Code Live Server veya Python yerel sunucusu ile açın:
       python -m http.server 8000
   Ardından tarayıcıda http://localhost:8000 adresine gidin.
3) PDF seç düğmesiyle PDF'nizi yükleyin.
4) Alan türünü seçin. Video/ses/etkinlik/web alanları için URL girin.
5) PDF sayfasında fareyle sürükleyerek dikdörtgen alan çizin.
6) Alanları JSON kaydet düğmesiyle kaydedin.
7) Öğrenci görünümü düğmesine basıp alanlara çift tıklayarak deneyin.

ÖNEMLİ:
- Bu bir başlangıç prototipidir. PDF'nin kendisini değiştirmez.
- PDF dosyası ve etkilesimler.json dosyası birlikte saklanmalıdır.
- Büyütme, tarayıcı görüntüleyicisindeki sayfayı CSS ile yakınlaştırır; gerçek bir PDF
  kırpma penceresi / ayrı yakınlaştırılmış sayfa paneli değildir.
- Ses bağlantısı doğrudan tarayıcının oynatabildiği bir ses dosyasına (ör. MP3) işaret etmelidir.
- Etkinlik bağlantısı bir web sayfası veya çevrimiçi test URL'si olabilir.
- Bu prototipte tek HTML dosyasına PDF gömme / tek dosyalık dışa aktarma henüz yoktur.
- İnternette yayınlarken HTTPS kullanın ve yalnızca kullanım hakkınız olan PDF/video/sesleri ekleyin.
