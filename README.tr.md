<h1 align="center">LAST GRAIN</h1>
<p align="center"><b>On altı diyarda geçen pixel art silah düellosu: antik Mısır'dan 3077'deki bir yörünge istasyonuna.</b><br>
Flamma, Tomoe Gozen, Jeanne d'Arc ya da Karasakal olarak dövüş. Tarayıcıda çalışır, kurulum yok.</p>

<p align="center"><img src="docs/media/hero.gif" alt="Kolezyum, Kyoto, neon çatı, fiyort ve Plazma Dojosu'nda dövüşler" width="720"></p>

<p align="center">
  <img alt="16 diyar" src="https://img.shields.io/badge/diyar-16-c8a040">
  <img alt="127 savaşçı" src="https://img.shields.io/badge/sava%C5%9F%C3%A7%C4%B1-127-b02a22">
  <img alt="22 tarihi düello" src="https://img.shields.io/badge/tarihi%20d%C3%BCello-22-2a5a8a">
  <img alt="Türkçe ve İngilizce" src="https://img.shields.io/badge/dil-TR%20%7C%20EN-3a6a3a">
  <img alt="Derleme adımı yok" src="https://img.shields.io/badge/derleme-yok%2C%20saf%20JS-555">
</p>

> Yıl 3077. Dünyanın üstünde **ARES** adlı bir istasyon dönüyor. İçindeki makine, tarihin büyük savaşçılarını kayıtlardan yeniden kuruyor. Milyarlarca insan her gece onları izliyor.
>
> Sen o makineye bağlanmış gerçek bir insansın. Ustan **Varro**, oradan aklı yerinde dönen tek şampiyon, ama bir kolunu içeride bıraktı. İleride sistemin kendi şampiyonu **Severus** bekliyor.

*English: [README.md](README.md)*

<img src="docs/media/title.png" alt="Arkasında canlı dövüş olan ana menü">

## Oynamak için

Derleme adımı yok ama yerel bir sunucu gerekir (ES modülleri `file://` ile açılmaz).

- **Windows:** `BASLAT.bat` dosyasına çift tıkla. Sunucuyu başlatır ve tarayıcıyı açar. Python ya da Node.js kurulu olmalı.
- **Diğer sistemler:**

```bash
python3 -m http.server 8765
# sonra http://localhost:8765
```

Oyun İngilizce ve Kolay zorlukta açılır. Türkçe için **Options > Settings > Language**. Zorluk, müzik sesi ve Bushido da aynı ekranda.

## Gerçek insanlar, gerçek sözler

Savaşçıların çoğu tarihten ya da efsanelerden. Dövüşten önce yüzünü, hayatını, nasıl öldüğünü ve söylediği ya da hakkında yazılmış bir sözü görürsün. Her sözün kaynağı yazar. Şüpheli olanlar *rivayet* diye işaretlidir, kaynağı bulunamayan savaşçının sözü yoktur.

<table>
<tr>
<td><img src="docs/media/flamma.png" alt="Flamma sayfası"><br><sub><b>Flamma</b>, onu yalnız mezar taşından tanıyoruz</sub></td>
<td><img src="docs/media/yukimura.png" alt="Sanada Yukimura sayfası"><br><sub><b>Sanada Yukimura</b>, sözü rivayet olarak işaretli</sub></td>
</tr>
</table>

## Modlar

| Mod | Ne var |
|---|---|
| **Ölüm Yolu** | On beş rakip, tek can. Canın sonraki dövüşe taşınır, her zafer bir nimet verir, bazılarının bedeli vardır. Yol ayrımında güvenli rakibi ya da ödül koruyan bir diyar efendisini seçersin. |
| **Kariyer** | Kendi savaşçını yarat, on altı diyarın her birinde üç dövüş yap. Seviye atla, eşya al, yendiğin ustalardan dövüş okulu öğren, kampta kararlar ver. Kimi bağışlayıp kimi öldürdüğün hikâyeyi, son dövüşü ve üç sondan hangisini göreceğini değiştirir. |
| **Tarihi Düellolar** | Mısır'da Sinuhe'den 1909'daki Ketchel ve Jack Johnson maçına yirmi iki düello. Tarafını seç, o düellonun özel kuralıyla dövüş, sonra gerçekte ne olduğunu oku. Biri, Athena ile Ares, efsanedir. |
| **Hızlı Maç** | Diyar seç. Her raunt iki yeni savaşçı gelir. |
| **İki Kişilik** | Tek klavyede ya da kollarla karşılıklı dövüş. |
| **Antrenman** | Hamleleri ve zincirleri rahatça dene. |
| **Bugün** | Herkese aynı üç rakiple günün düellosu ve üç günlük yemin. Tutulan yemin kan mührü kazandırır, mühürle Ölüm Yolu'na bir nimetle başlarsın. |
| **Savaşçılar Salonu** | Yendiğin herkes, diyar diyar. Bağışladığın rakip yoldaşın olarak ya da intikam için geri dönebilir. |

Ayarlardaki **Bushido** her temiz vuruşu öldürücü yapar.

<img src="docs/media/duels.png" alt="Tarihi Düellolar listesi">

## Diyarlar

<table>
<tr>
<td><img src="docs/media/rome.png" alt="Kolezyum"><br><sub><b>Kolezyum</b>, Roma MS 80</sub></td>
<td><img src="docs/media/japan.png" alt="Samuray"><br><sub><b>Samuray</b>, Kyoto 1600</sub></td>
<td><img src="docs/media/north.png" alt="Kuzey"><br><sub><b>Kuzey</b>, fiyort MS 870</sub></td>
</tr>
<tr>
<td><img src="docs/media/egypt.png" alt="Mısır"><br><sub><b>Mısır</b>, Nil tapınağı MÖ 1200</sub></td>
<td><img src="docs/media/ottoman.png" alt="Yeniçeri"><br><sub><b>Yeniçeri</b>, surlarda mehter</sub></td>
<td><img src="docs/media/pirate.png" alt="Korsan Güvertesi"><br><sub><b>Korsan Güvertesi</b>, Karayipler 1715</sub></td>
</tr>
<tr>
<td><img src="docs/media/cyber.png" alt="Neon Çatı"><br><sub><b>Neon Çatı</b>, Neo İstanbul 2077</sub></td>
<td><img src="docs/media/plasma.png" alt="Plazma Dojosu"><br><sub><b>Plazma Dojosu</b>, yörünge istasyonu 3077</sub></td>
<td><img src="docs/media/mercy.png" alt="İnfaz ya da bağışla"><br><sub>Yenilen rakip bekliyor: infaz et ya da bağışla</sub></td>
</tr>
</table>

| Diyar | Kimlerle karşılaşırsın | Farkı ne |
|---|---|---|
| Haydutlar | Kasap Bill Poole, Tom Cribb, Koca Yusuf | Kılıç yok: tutuş, şişe, sopa, sandık |
| Kolezyum | Flamma, Spartaküs, Commodus | Coşturulacak bir tribün |
| Yunan | Leonidas, Büyük İskender, Dioksippos | Mızraklar ve kalkan duvarı |
| Mısır | II. Ramses, Sinuhe, Ebana oğlu Ahmose | Kalkanı çengelle aç, kum yavaşlatır |
| Korsan Güvertesi | Karasakal, Anne Bonny, Mary Read | Güverte dalgayla sallanır |
| Kuzey | Egil Skallagrimsson, Harald Hardrada, Freydis | Kaygan buz, tipi |
| Boks | Jack Johnson, Joe Louis, Sugar Ray Robinson | Eldiven, ipler ve nakavt sayımı |
| Samuray | Miyamoto Musashi, Tomoe Gozen, Uesugi Kenshin | Savuşturma süresi yarı yarıya |
| Moğol | Cengiz Han, Kutulun, Tomris | Uzaktan ok |
| Bambu Gecesi | Hattori Hanzo, Nakano Takeko, İshikawa Goemon | Bambuların arasında gece dövüşü |
| Yeniçeri | Kazıklı Voyvoda Vlad, İskender Bey, Köroğlu | Mehterin vuruşuna denk gelen isabet daha sert |
| Neon Çatı | Julie d'Aubigny, Chevalier d'Éon, Fiore dei Liberi | Islak çatı ve enerji kılıçları |
| Töton | Jan Žižka, Kara Zawisza, Götz von Berlichingen | Zırh aralıkları, yıldırım |
| Turnuva | William Marshal, Jeanne d'Arc, Robert Bruce | Önce at üstünde mızrak, sonra yaya kılıç |
| Plazma Dojosu | Yagyu Jubei, Tsukahara Bokuden, Yagyu Munenori | Plazma her kesiği dağlar |
| Olimpos | Herakles, Akhilleus, Athena, Ares, Zeus | Tanrılar ve makinenin çekirdeği |

## Dövüş

- **Tuşa abanmak değil, zamanlama.** Ayağının altındaki çizgi yeşilken ikinci vuruşu bas, zincir kurulur. Erken basarsan kopar. Aynı hamleyi tekrarlamak onu zayıflatır, nefesin de biter.
- **Mesafe önemli.** Her silahın en sert vurduğu bir mesafe var. Boşa savurursan silahın ağırlığı seni öne sürükler ve açık kalırsın.
- **Her silahın huyu başka.** Balta kalkanı çengelleyip açar, eğri kılıcın açtığı yara kanamaya devam eder, kısa kılıç yakında güçlüdür.
- **Yaralar dövüşü değiştirir.** Yaralı bacak yavaşlatır, yaralı kol vuruşu zayıflatır, kafa yarası nefesini keser. Uzuvlar kopabilir ve dövüş onlarsız sürer.
- **Arenayı kullan.** Mangalı tekmele, kum at, silahını fırlat, yerde ne varsa al. Hava dövüşün ortasında değişebilir.
- **İnfaz et ya da bağışla.** Yenilen rakip diz çöker ve son sözünü söyler. Kararı sen verirsin, oyun unutmaz.
- **Dövüşü izleyen müzik.** Her diyarın kendi ezgisi var, can azaldıkça sertleşir ve son darbede kapanır.

<table>
<tr>
<td><img src="docs/media/japan-finisher.png" alt="Kaishaku"><br><sub>Kaishaku</sub></td>
<td><img src="docs/media/north-finisher.png" alt="Valhalla"><br><sub>Valhalla</sub></td>
</tr>
</table>

## Kontroller

| Tuş | Hareket | Kol (PS5) |
|---|---|---|
| A / D | Yürü | Sol çubuk |
| W / S | Zıpla / eğil | Çarpı / çubuk aşağı |
| J | Hafif saldırı | Kare |
| K | Ağır saldırı | R2 |
| I | Özel hareket | Üçgen |
| L (basılı) | Kalkan; vuruştan hemen önce basarsan savuşturur | L2 |
| Boşluk | Kaçış | Daire |
| U | Diyar tekniği (tutuş, çengel, yay...) | L1 |
| O | Silahını fırlat | R1 |
| L + O | Tekme | |
| S + O | Kum at | |
| T | Meydan oku | |
| Esc | Duraklat (orada H hamle listesini açar) | Options |
| F / M | Tam ekran / ses | |

Tek kişilikte yön tuşları ve Z X B C V de çalışır. Menülerde klavye, fare ya da kol kullanılır.

**İki kişilik.** 1. oyuncu yukarıdaki tuşları kullanır. 2. oyuncu yön tuşları ve Numpad ile oynar: 1 hafif, 2 ağır, 3 kalkan, 4 özel, 5 teknik, 6 fırlat, 0 kaçış (ya da aynı sırayla M , . N H ' /). İki kol varsa her oyuncuya biri düşer.

**DualSense.** Chrome ya da Edge'de Ayarlar'daki *PS5 Tetik* kolu WebHID ile bağlar, kalkan ve ağır saldırı tetiklerde direnç yapar.

## Kullanılan projeler

| Proje | Burada ne yapıyor |
|---|---|
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT) | Ateş, darbe, hava ve diğer piksel efektler |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (MIT) | Ses efektlerinin çoğunu üretti |
| [m4bwav/sfxwright](https://github.com/m4bwav/sfxwright) (MIT) | Sesleri katmanladı, döngüye aldı, seviyeledi ve denetledi |
| [nexu-io/opengame](https://github.com/nexu-io/opengame) (Apache-2.0) | Oyun hissi kuralları ve oyun içi test sözleşmesi |
| [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0 içerik) | Piksel portrelerin altındaki kafa biçimleri |
| MuseScore_General SoundFont (MIT) | Diyar müziklerinin çalgıları |
| Cinzel, EB Garamond, Literata, Roboto Serif, Yuji Boku (OFL 1.1) | Piksel harflerin kaynağı |

Ayrıntılar: [ses kaynakları](sfx/CREDITS-sounds.md), [pixelfx bildirimi](vendor/pixelfx/NOTICE.md), [yazı tipleri](vendor/fonts/README.md), [portreler](vendor/faces/README.md), [müzik](vendor/score/README.md).

## Geliştirme

Saf JavaScript ve tek canvas. Kaynak metinler Türkçe, İngilizceleri `js/lang.js` içinde ve yeni özelliklerin kendi dosyalarında.

| Dosya | İçinde ne var |
|---|---|
| `js/main.js` | Oyun döngüsü, dövüşçüler, dövüş, yapay zekâ, menüler |
| `js/legends.js`, `js/heroes.js`, `js/duels.js` | Savaşçı havuzları, hayatlar ve sözler, tarihi düellolar ve okullar |
| `js/career.js`, `js/conscience.js`, `js/events.js` | Kariyer, bağışla ya da öldür hikâyesi, kamp olayları |
| `js/gauntlet.js`, `js/hall.js`, `js/oath.js` | Ölüm Yolu ve günün düellosu, Savaşçılar Salonu, yeminler |
| `js/motion.js`, `js/body.js`, `js/weight.js`, `js/brutal.js` | Hareket, beden fiziği, silah ağırlığı, vuruşlar |
| `js/scenery.js`, `js/figure.js`, `js/flesh.js`, `js/portrait.js` | Diyarlar, dövüşçüler, portreler |
| `js/score.js`, `js/audio.js` | Müzik ve ses |
| `tuning.json` | Canlı ayar değerleri |

- `bash tools/setup.sh` araç repolarını `tools/` altına indirir.
- Tarayıcı konsolunda `__omGame.runSelfTests()` çalıştır, hepsi geçmeli.
- Kodun tam rehberi: [AGENTS.md](AGENTS.md).
