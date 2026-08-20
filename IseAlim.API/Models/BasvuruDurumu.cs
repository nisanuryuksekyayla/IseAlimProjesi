using System;
using System.ComponentModel;
using System.Runtime.Serialization;

namespace IseAlim.API.Models
{
    public enum BasvuruDurumu
    {
        [EnumMember(Value = "Bekliyor")]
        Bekliyor = 1,

        [EnumMember(Value = "Onaylandı")]
        Onaylandi = 2,

        [EnumMember(Value = "Reddedildi")]
        Reddedildi = 3,

        [EnumMember(Value = "Mülakat Planlandı")]
        MulakatPlanlandi = 4,
        
        [EnumMember(Value = "İşe Alındı")]
        IseAlindi = 5
    }
}
