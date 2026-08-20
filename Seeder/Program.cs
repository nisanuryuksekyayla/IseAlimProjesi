using System;
using Npgsql;

class Program
{
    static void Main(string[] args)
    {
        string connString = "Host=localhost;Port=5432;Database=IseAlimDbV2;Username=postgres;Password=123456";

        using var conn = new NpgsqlConnection(connString);
        conn.Open();
        
        string updateYazilimStajyeri = @"
            UPDATE backoffice.""Ilanlar"" 
            SET 
                ""Aciklama"" = 'Yazılım geliştirme süreçlerimizde aktif rol alacak, öğrenmeye ve kendini geliştirmeye hevesli Yazılım Mühendisliği Stajyeri arıyoruz. Bu staj programında, modern teknolojileri kullanarak geliştirdiğimiz projelerde yer alma, deneyimli mühendislerimizin rehberliğinde kod yazma ve yazılım yaşam döngüsünün tüm aşamalarını deneyimleme fırsatı bulacaksınız. Ekibimizle birlikte yenilikçi çözümler üretecek, kod kalitesine önem verecek ve teknik becerilerinizi hızla yukarı taşıyacaksınız.',
                ""Sorumluluklar"" = '• Mevcut ve yeni web projelerinin geliştirme süreçlerine destek olmak
• Yazılım ekibiyle iş birliği içinde çalışarak belirlenen modüllerin kodlamasını yapmak
• Birim testleri yazmak ve kod inceleme (code review) süreçlerine katılmak
• Hata ayıklama (debugging) ve performans iyileştirme çalışmalarına destek vermek
• Takım içi toplantılarda görev almak ve haftalık raporlamalar yapmak
• Güncel teknolojileri takip ederek projelere entegrasyonu konusunda fikirler sunmak',
                ""Gereksinimler"" = '• Üniversitelerin Bilgisayar Mühendisliği, Yazılım Mühendisliği veya ilgili bölümlerinde 3. veya 4. sınıf öğrencisi olmak
• Temel düzeyde C#, Java, Python veya JavaScript dillerinden en az birine hakim olmak
• Nesne Yönelimli Programlama (OOP) konseptlerini kavramış olmak
• Veritabanı yönetim sistemleri (SQL Server, PostgreSQL, vb.) hakkında temel bilgiye sahip olmak
• Git veya benzeri sürüm kontrol sistemlerini kullanabilmek
• Problem çözme becerisine sahip, analitik düşünebilen ve takım çalışmasına yatkın olmak
• Teknik dokümanları okuyup anlayabilecek düzeyde İngilizce bilmek',
                ""Ayricaliklar"" = '• Esnek çalışma saatleri ve hibrit çalışma imkanı (haftada 2 gün ofis, 3 gün uzaktan)
• Deneyimli mentörler eşliğinde sürekli geri bildirim ve kariyer koçluğu
• Düzenli iç eğitimler, teknik atölyeler ve online eğitim platformlarına ücretsiz erişim
• Stajyerler için özel olarak düzenlenen sosyal etkinlikler ve hackathonlar
• Başarılı bir staj döneminin ardından tam zamanlı iş teklifi fırsatı
• Yemek kartı (Ticket/Multinet) ve yol yardımı desteği
• Modern ve donanımlı bir ofis ortamında, keyifli bir çalışma atmosferi'
            WHERE ""Baslik"" ILIKE '%Stajyer%';
        ";
        
        string updateYazilimUzmani = @"
            UPDATE backoffice.""Ilanlar"" 
            SET 
                ""Aciklama"" = 'Gelişen teknoloji ekibimize katılmak üzere, yenilikçi projelere liderlik edebilecek ve mimari kararlarda söz sahibi olacak Kıdemli Uzman arıyoruz. Bu pozisyonda, iş hedeflerimize uygun yüksek performanslı çözümler geliştirecek ve dinamik bir çalışma ortamında değer yaratacaksınız.',
                ""Sorumluluklar"" = '• Kendi alanınızdaki projelere uçtan uca liderlik etmek ve stratejiler geliştirmek
• Karmaşık iş gereksinimlerini analiz ederek optimal teknik çözümler üretmek ve uygulamak
• Ekip içindeki daha az deneyimli ekip üyelerine mentörlük yapmak ve teknik gelişimlerine katkıda bulunmak
• Kalite güvence (QA) ekipleriyle yakın çalışarak projelerin zamanında ve kaliteli teslim edilmesini sağlamak
• Kurum içi best practice (en iyi uygulamalar) süreçlerini takip edip geliştirmek',
                ""Gereksinimler"" = '• Üniversitelerin ilgili lisans bölümlerinden mezun olmak
• Kendi uzmanlık alanında (Yazılım, Pazarlama, IK, vb.) en az 5 yıl kanıtlanmış profesyonel deneyim
• Analitik düşünme, karmaşık problemleri çözme ve mükemmel iletişim becerileri
• İleri düzey İngilizce (hem yazılı hem sözlü iletişimde aktif kullanabilme)
• Takım çalışmasına yatkınlık ve çapraz fonksiyonlu (cross-functional) ekiplerle uyumlu çalışabilme',
                ""Ayricaliklar"" = '• Rekabetçi maaş paketi, yıllık performans bonusu ve şirket hisse senedi opsiyonu (ESOP)
• Tamamen uzaktan (Remote) veya esnek hibrit çalışma modeli seçenekleri
• Kapsamlı özel sağlık sigortası (eş ve çocukları da kapsayan) ve tamamlayıcı sigorta
• Aylık internet, elektrik ve iletişim masrafları desteği
• Kendi seçeceğiniz donanım ekipmanı (MacBook Pro veya yüksek donanımlı Windows Laptop)
• Uluslararası ve yerel konferanslara katılım, teknik eğitim bütçesi desteği
• Spor salonu üyeliği, yemek kartı, doğum günü izni gibi çeşitli yan haklar'
            WHERE ""Baslik"" NOT ILIKE '%Stajyer%';
        ";

        using var cmd = new NpgsqlCommand(updateYazilimStajyeri, conn);
        cmd.ExecuteNonQuery();
        
        using var cmd2 = new NpgsqlCommand(updateYazilimUzmani, conn);
        cmd2.ExecuteNonQuery();
        
        Console.WriteLine("İlan detayları başarıyla güncellendi.");
    }
}
