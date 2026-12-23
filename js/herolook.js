// Gerçek savaşçıların görünüşü. Kaynağı doğrulanmış ayrıntılar "belge", kalanı çizerin yorumu.
// Anahtar: heroes.js'teki Türkçe ad. look kafa tarifi (js/figure.js HEADS), body/helm/pal havuz tanımının üstüne yazar.
export const HERO_LOOK = {
  // yeni düellocular. belge / anlatı: kaynakta geçen görünüş; ötekiler çizerin yorumu
  'TITUS MANLIUS': { pal: { skin: '#d09a72', hair: '#2a1a12' } }, '#GALYALI DEV': { look: 'blond', pal: { skin: '#e4b498', hair: '#c88a3a', beard: '#c88a3a' } },   // anlatı: çok renkli giysi, altın
  'SİNUHE': { look: 'wig', pal: { skin: '#a8643e' } }, '#RETENU YİĞİDİ': { look: 'darkbeard', pal: { skin: '#b87a50' } }, 'HACHİRO': { pal: { skin: '#d8a880' } },
  'MSTİSLAV': { look: 'darkbeard', pal: { skin: '#d8a484', hair: '#4a3020', beard: '#4a3020' } }, 'REDEDYA': { look: 'pehlivan', pal: { skin: '#c88e66' } },
  'ROBERT BRUCE': { pal: { skin: '#dca688' } }, 'DE BOHUN': { pal: { skin: '#e2b498' } },
  'JARNAC': { look: 'hair', pal: { skin: '#dca888', hair: '#4a3020', beard: '#4a3020' } }, 'LA CHÂTAİGNERAİE': { look: 'hair', pal: { skin: '#d8a07c', hair: '#1a1210', beard: '#1a1210' } },
  'JOHN SMİTH': { look: 'hair', pal: { skin: '#dca484', hair: '#6a4024', beard: '#6a4024' } }, 'TURBASHAW': { look: 'turban', pal: { skin: '#c8946a', beard: '#1a100c' } },   // belge: Smith'in gür sakallı 1616 portresi
  'EVAN LEWİS': { look: 'handlebar', pal: { skin: '#e2b090', hair: '#3a2416', beard: '#3a2416' } },
  'BARTHOLOMEW ROBERTS': { look: 'roberts', pal: { cloth: '#9a1424', hair: '#2a1a12' } },          // belge: kızıl yelek, kırmızı tüy, altın zincirde haç
  'KARA SAM BELLAMY': { look: 'bellamy', body: 'tunic', pal: { hair: '#14100e', cloth: '#3a2a22' } }, // belge: arkadan fiyonkla bağlı uzun siyah saç
  'KARASAKAL': { look: 'blackbeard', pal: { hair: '#0e0a0a', beard: '#0e0a0a' } },                    // belge: çok uzun siyah sakal
  'MARY READ': { look: 'tied', pal: { hair: '#5a3418' } },
  'ANNE BONNY': { look: 'tied', pal: { hair: '#b04a1c' } },
  'HONDA TADAKATSU': { look: 'antlers', body: 'armor', pal: { metal: '#1c1a22', metalD: '#0e0c12', metalL: '#5a5668', lacquer: '#17151c', lace: '#0a090c', lacquerL: '#4a4654' } }, // belge: geyik boynuzu miğfer, siyah bağlı zırh
  'TOMOE GOZEN': { look: 'longhair', pal: { hair: '#100c10' } },
  'NAKANO TAKEKO': { look: 'longhair', pal: { hair: '#120e12' } },
  'KUTULUN': { look: 'braids', pal: { hair: '#17100e' } },
  'TAKEDA SHİNGEN': { look: 'shingen' },                                                              // belge: beyaz yeleli miğfer (sonraki resimlerde)
  'TOMRİS': { look: 'queen' }, "JEANNE D'ARC": { look: 'hair' },
  'GUNNAR': { look: 'blond', pal: { hair: '#e0bc60' } },                                               // belge: sarı saç, mavi göz
  "JULIE D'AUBIGNY": { look: 'tied', pal: { hair: '#6a4020' } },
  'JACK DEMPSEY': { look: 'boxer', pal: { skin: '#e6b492', hair: '#17110f' } },                         // belge: açık ten, kısa siyah saç
  'STANLEY KETCHEL': { pal: { skin: '#e8b898', hair: '#4a2e1a' } }, 'BILL POOLE': { look: 'butcher', pal: { skin: '#e4b08e' } },
  // belge: gerçek portre, heykel ya da müzedeki eşya. gelenek: eski resimlerde ve anlatılarda böyle gösterilir. yorum: çizerin seçimi
  'SANADA YUKİMURA': { look: 'sanada', body: 'armor', pal: { lacquer: '#b01c1c', lace: '#e8c050' } },   // gelenek: kızıl zırh, geyik boynuzu
  'UESUGİ KENSHİN': { look: 'kenshin' },                                                               // gelenek: beyaz keşiş başlığı
  'ATSUMORİ': { look: 'atsumori' }, 'MUSASHİ': { look: 'musashi' },                                    // gelenek: miğferi düşen genç yüz; taranmamış saç
  'GOEMON': { look: 'goemon', pal: { cloth: '#5a2a5a' } },                                             // gelenek: kabuki sahnesindeki kabarık saç
  'SAKAMOTO RYOMA': { look: 'ryoma', body: 'gi', pal: { cloth: '#2e3a52' } }, 'HİJİKATA': { look: 'hijikata', body: 'gi', pal: { cloth: '#6fa8c4', obi: '#f0ece0' } }, // belge: fotoğraflarındaki saç
  'HATTORİ HANZO': { look: 'hanzo' },
  'MUNENORİ': { look: 'munenori' }, 'JUBEİ': { look: 'jubei' }, 'TESSHU': { look: 'tesshu' }, 'BOKUDEN': { look: 'bokuden' }, // Jubei'nin göz bandı gelenek, Tesshu'nun sakalı belge
  '#YEŞİL ÇIRAK': { look: 'banded' }, '#KIZIL KILIÇ': { look: 'redhood' },
  'SAINT-GEORGES': { pal: { skin: '#7a4a2e' } },                                                       // belge: Guadeloupe doğumlu, annesi Afrikalı köle Nanon
  'RAMSES': { look: 'ramses' }, 'PİYE': { look: 'piye' }, 'AHMOSE': { look: 'wig' }, 'WENİ': { look: 'wigband' }, 'MENNA': { look: 'wig' }, 'AMENEMHEB': { look: 'shaven' }, // belge: mavi savaş tacı, çift kobralı Kuş takkesi
  'İSKENDER BEY': { look: 'skanderbeg' }, 'VLAD': { look: 'vlad' },                                    // belge: keçi başlı miğfer (Viyana), Ambras portresi
  'TURGUT REİS': { look: 'turban', pal: { beard: '#b8b0a8' } }, 'COMMODUS': { look: 'pelt' },           // belge: Herkül kılığındaki büst
  'JACK JOHNSON': { look: 'shavenhead' }, 'JOHN L. SULLIVAN': { look: 'handlebar' }, 'JAMES J. CORBETT': { look: 'pompadour' }, 'SUGAR RAY': { look: 'sleek' }, // belge: fotoğraflarındaki saç ve bıyık
  'KOCA YUSUF': { look: 'wrestler' }, 'KURTDERELİ': { look: 'pehlivan' }, 'KÖROĞLU': { look: 'bandit' }, 'KALENDIO': { look: 'darkbeard' }, 'MOLINEAUX': { look: 'boxer' }, 'CRIBB': { look: 'pompadour' },
  'GÖTZ': { iron: true },                                                                              // belge: demir sağ el
};
export function applyLooks(POOLS) { for (const P of Object.values(POOLS)) for (const v of P.list) { const k = Object.keys(HERO_LOOK).find(n => n[0] === '#' ? v.title === n.slice(1) : v.name?.includes(n)); if (!k) continue; const h = HERO_LOOK[k]; if (h.look) v.look = h.look; if (h.body) v.body = h.body; if (h.pal) v.pal = { ...(v.pal || {}), ...h.pal }; if (h.iron) v.iron = true; v.real = k; } }
