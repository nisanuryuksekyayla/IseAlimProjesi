namespace IseAlim.API.Constants
{
    public static class AppConstants
    {
        public static class BasvuruDurumlari
        {
            public const string Bekliyor = "Bekliyor";
            public const string Degerlendirmede = "Değerlendirmede";
            public const string MulakatPlanlandi = "Mülakat Planlandı";
            public const string Onaylandi = "Onaylandı";
            public const string Reddedildi = "Reddedildi";
        }

        public static class Rol
        {
            public const string Yonetici = "Yonetici";
            public const string Aday = "Aday";
        }

        public static class ErrorMessages
        {
            public const string GecersizEposta = "Geçerli bir e-posta adresi girmelisiniz.";
            public const string ZorunluAlan = "Bu alan zorunludur.";
            public const string KullaniciBulunamadi = "Kullanıcı bulunamadı.";
        }
    }
}
