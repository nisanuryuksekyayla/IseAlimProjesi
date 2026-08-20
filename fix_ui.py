import sys
import re

file_path = r'C:\Users\HP\source\repos\IseAlim.API\client\src\components\BasvuruYonetimi.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add state variables
state_vars = '''
  const [yeniSorumluluklar, setYeniSorumluluklar] = useState('');
  const [yeniGereksinimler, setYeniGereksinimler] = useState('');
  const [yeniCalismaTuru, setYeniCalismaTuru] = useState('');
  const [yeniDeneyimSeviyesi, setYeniDeneyimSeviyesi] = useState('');
  const [yeniAyricaliklar, setYeniAyricaliklar] = useState('');
  const [editSorumluluklar, setEditSorumluluklar] = useState('');
  const [editGereksinimler, setEditGereksinimler] = useState('');
  const [editCalismaTuru, setEditCalismaTuru] = useState('');
  const [editDeneyimSeviyesi, setEditDeneyimSeviyesi] = useState('');
  const [editAyricaliklar, setEditAyricaliklar] = useState('');
'''
content = content.replace("const [editResim, setEditResim] = useState('');", "const [editResim, setEditResim] = useState('');" + state_vars)

# Add outside click useEffect
outside_click = '''
  useEffect(() => {
    const disariTiklama = (e) => {
      if (acikMenuId !== null && !e.target.closest('.dropdown-container')) {
        setAcikMenuId(null);
      }
    };
    document.addEventListener('click', disariTiklama);
    return () => document.removeEventListener('click', disariTiklama);
  }, [acikMenuId]);
'''
content = content.replace("const adminVerileriYukle", outside_click + "\n  const adminVerileriYukle")

# Add payload fields to yeniIlanKaydet
yeni_ilan_payload = '''
      resimYolu: yeniResim.trim() !== '' ? yeniResim.trim() : "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80",
      sorumluluklar: yeniSorumluluklar,
      gereksinimler: yeniGereksinimler,
      calismaTuru: yeniCalismaTuru,
      deneyimSeviyesi: yeniDeneyimSeviyesi,
      ayricaliklar: yeniAyricaliklar,
'''
content = content.replace("resimYolu: yeniResim.trim() !== '' ? yeniResim.trim() : \"https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80\",", yeni_ilan_payload)

# Reset variables
reset_vars = "setYeniBaslik(''); setYeniDepartman(''); setYeniLokasyon(''); setYeniLimit(2); setYeniSonTarih(''); setYeniAciklama(''); setYeniResim(''); setYeniSorumluluklar(''); setYeniGereksinimler(''); setYeniCalismaTuru(''); setYeniDeneyimSeviyesi(''); setYeniAyricaliklar('');"
content = re.sub(r"setYeniBaslik\(''\).*?setYeniResim\(''\);", reset_vars, content)

# edit mode mapping
edit_mode_map = '''
    setEditResim(ilan.resimYolu || '');
    setEditSorumluluklar(ilan.sorumluluklar || '');
    setEditGereksinimler(ilan.gereksinimler || '');
    setEditCalismaTuru(ilan.calismaTuru || '');
    setEditDeneyimSeviyesi(ilan.deneyimSeviyesi || '');
    setEditAyricaliklar(ilan.ayricaliklar || '');
'''
content = content.replace("setEditResim(ilan.resimYolu || '');", edit_mode_map)

# Update edit payload
edit_ilan_payload = '''
      resimYolu: editResim || "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80",
      sorumluluklar: editSorumluluklar,
      gereksinimler: editGereksinimler,
      calismaTuru: editCalismaTuru,
      deneyimSeviyesi: editDeneyimSeviyesi,
      ayricaliklar: editAyricaliklar,
'''
content = content.replace('resimYolu: editResim || "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80",', edit_ilan_payload)

# Dropdown container class and fix
content = content.replace('<td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative">', '<td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative dropdown-container">')

# Onay/Reddet fix
old_buttons = '''{bekliyorMu && (
                                        <>
                                          {!limitDolu ? (
                                            <button 
                                              onClick={() => { onaylayiSor(basvuru); setAcikMenuId(null); }}
                                              className="text-left px-4 py-3 text-sm text-emerald-600 hover:bg-emerald-50 font-bold transition-colors border-t border-gray-50 flex items-center gap-2"
                                            >
                                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                              Onayla
                                            </button>
                                          ) : (
                                            <span className="block text-left px-4 py-3 text-sm text-red-400 font-bold border-t border-gray-50 bg-red-50/30">
                                              Kontenjan Dolu
                                            </span>
                                          )}
                                          
                                          <button 
                                            onClick={() => { reddediyoSor(basvuru.id, basvuru.adSoyad); setAcikMenuId(null); }}
                                            className="text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50 font-bold transition-colors border-t border-gray-50 flex items-center gap-2"
                                          >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                            Reddet
                                          </button>
                                        </>
                                      )}'''

new_buttons = '''{durumLower !== 'onaylandı' && (
                                        <>
                                          {!limitDolu ? (
                                            <button 
                                              onClick={() => { onaylayiSor(basvuru); setAcikMenuId(null); }}
                                              className="text-left px-4 py-3 text-sm text-emerald-600 hover:bg-emerald-50 font-bold transition-colors border-t border-gray-50 flex items-center gap-2"
                                            >
                                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                              Onayla
                                            </button>
                                          ) : (
                                            <span className="block text-left px-4 py-3 text-sm text-red-400 font-bold border-t border-gray-50 bg-red-50/30">
                                              Kontenjan Dolu
                                            </span>
                                          )}
                                        </>
                                      )}
                                      
                                      {durumLower !== 'reddedildi' && (
                                        <button 
                                          onClick={() => { reddediyoSor(basvuru.id, basvuru.adSoyad); setAcikMenuId(null); }}
                                          className="text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50 font-bold transition-colors border-t border-gray-50 flex items-center gap-2"
                                        >
                                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                          Reddet
                                        </button>
                                      )}'''
content = content.replace(old_buttons, new_buttons)

# Add padding to overflow div for dropdowns
content = content.replace('<div className="overflow-x-auto flex-1">', '<div className="overflow-x-auto flex-1 pb-32">')

# YENI ILAN FORMU ALANLARINI EKLE
yeni_ilan_form_ek = '''
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Çalışma Türü (Tam, Yarı, Hibrit vb.)</label><input type="text" value={yeniCalismaTuru} onChange={(e) => setYeniCalismaTuru(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Deneyim Seviyesi</label><input type="text" value={yeniDeneyimSeviyesi} onChange={(e) => setYeniDeneyimSeviyesi(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" /></div>
                    </div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Sorumluluklar</label><textarea value={yeniSorumluluklar} onChange={(e) => setYeniSorumluluklar(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Gereksinimler</label><textarea value={yeniGereksinimler} onChange={(e) => setYeniGereksinimler(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Ayrıcalıklar (Yan Haklar)</label><textarea value={yeniAyricaliklar} onChange={(e) => setYeniAyricaliklar(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>
'''
content = content.replace('<div><label className="block text-sm font-semibold text-gray-700 mb-2">İlan Açıklaması</label>', yeni_ilan_form_ek + '\n                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">İlan Açıklaması</label>')

# DUZENLEME FORMU ALANLARINI EKLE
edit_ilan_form_ek = '''
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Çalışma Türü</label>
                    <input type="text" value={editCalismaTuru} onChange={(e) => setEditCalismaTuru(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Deneyim Seviyesi</label>
                    <input type="text" value={editDeneyimSeviyesi} onChange={(e) => setEditDeneyimSeviyesi(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
                  </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Sorumluluklar</label>
                <textarea value={editSorumluluklar} onChange={(e) => setEditSorumluluklar(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Gereksinimler</label>
                <textarea value={editGereksinimler} onChange={(e) => setEditGereksinimler(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Ayrıcalıklar (Yan Haklar)</label>
                <textarea value={editAyricaliklar} onChange={(e) => setEditAyricaliklar(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
'''
content = content.replace('<div>\n                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">İlan Açıklaması</label>', edit_ilan_form_ek + '\n              <div>\n                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">İlan Açıklaması</label>')


with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done!')
