# Arena — 2D pixel art 1v1 düello

Tarayıcıda çalışan, yapay zekâya karşı 1v1 silah dövüşü prototipi. İlk bölüm: Kolezyum (Murmillo vs Thraex).

- Tek dosya: `index.html` (bağımlılık yok, tarayıcıda aç)
- Karakterler şimdilik kodla çizilen iskelet + pixel fırça; ileride sprite sheet ile değiştirilecek
- Kan, kıvılcım, toz parçacıkları; kumda kalıcı kan lekeleri; hitstop, ekran sarsıntısı, KO slow-motion
- Sesler WebAudio ile kod içinde üretiliyor

## Kontroller
A/D hareket · J hafif · K ağır · L kalkan (basılı) · Space geri kaçış · Enter başla · R yeniden · M ses

## Yol haritası
1. Kolezyum (gladyatör) — prototip ✅ (gün batımı, parallax kamera, davullar)
2. Kuzey (viking, kar) 3. Turnuva (atlı mızrak) 4. Sokak (haydut yumruk kavgası)
5. pixelfx efektleri, earshot/sfxwright sesleri, gerçek sprite'lar
