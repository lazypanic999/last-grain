<h1 align="center">LAST GRAIN</h1>
<p align="center"><b>The Hourglass of Ares</b><br>
A pixel-art duel through twelve ages. Every round a new warrior, a new weapon, and a reason to fight.</p>

<p align="center"><img src="docs/media/hero.gif" alt="LAST GRAIN gameplay: Colosseum, Kyoto, Las Vegas and Olympus" width="720"></p>

<p align="center">
  <img alt="Realms" src="https://img.shields.io/badge/realms-12-c8a040">
  <img alt="Warriors" src="https://img.shields.io/badge/warrior%20types-76-b02a22">
  <img alt="Duels" src="https://img.shields.io/badge/story%20duels-49-2a5a8a">
  <img alt="Languages" src="https://img.shields.io/badge/language-EN%20%7C%20TR-3a6a3a">
  <img alt="No build step" src="https://img.shields.io/badge/build-none%2C%20vanilla%20JS-555">
</p>

> Ares, god of war, was bored. Mortal wars were short, and the best warriors died young.
> So he had an hourglass cast from blood-soaked sand, and every grain was a warrior's soul, caught at the moment of death.
>
> You are one of those grains. In every duel your soul enters another warrior's body. Each of them has a debt, an oath or someone to save, and they left that fight unfinished. **Now you finish it for them.**

*Türkçe açıklama: [README.tr.md](README.tr.md). The game switches between English and Turkish with **G** on the title screen.*

<table>
<tr>
<td><img src="docs/media/motive.png" alt="Every body has a reason to fight"></td>
<td><img src="docs/media/cards.png" alt="Life cards: born, died, cause of death"></td>
</tr>
<tr>
<td align="center"><sub>Before every duel: why your body has to fight, and why your rival does</sub></td>
<td align="center"><sub>Life cards: when and where they were born, when and how they died</sub></td>
</tr>
</table>

### Twelve realms, twenty-five centuries

<table>
<tr>
<td><img src="docs/media/rome.png" alt="Colosseum"><br><sub><b>Colosseum</b>, Rome AD 80</sub></td>
<td><img src="docs/media/japan.png" alt="Kyoto"><br><sub><b>Samurai</b>, Kyoto 1600</sub></td>
<td><img src="docs/media/north.png" alt="Fjord"><br><sub><b>North</b>, fjord AD 870</sub></td>
</tr>
<tr>
<td><img src="docs/media/boxing.png" alt="Las Vegas"><br><sub><b>Boxing</b>, Las Vegas 1985</sub></td>
<td><img src="docs/media/ottoman.png" alt="Edirne"><br><sub><b>Janissary</b>, Edirne 1450</sub></td>
<td><img src="docs/media/olympus.png" alt="Olympus"><br><sub><b>Olympus</b>, outside of time</sub></td>
</tr>
</table>

### Every realm ends its own way

<table>
<tr>
<td><img src="docs/media/rome-finisher.png" alt="Iugula"><br><sub>The emperor turns his thumb down</sub></td>
<td><img src="docs/media/japan-finisher.png" alt="Kaishaku"><br><sub>Kaishaku: an honorable end</sub></td>
<td><img src="docs/media/north-finisher.png" alt="Valhalla"><br><sub>Valhalla</sub></td>
</tr>
</table>

## Play

No build step. ES modules and audio files need a local server:

```bash
python3 -m http.server 8765
# then open http://localhost:8765
```

| Key | Action |
|---|---|
| A / D | Move |
| J | Light attack (chain with J on the green window after a hit) |
| K | Heavy attack |
| I | Special move |
| L (hold) | Block. Tap L just before a hit to parry |
| Space | Evade |
| U | Realm action (grab, hook, bow, lance...) |
| Esc / H | Pause / move list |
| G | Language (title screen) |
| M | Sound on/off |

Arrow keys and Z / X / B / C / V also work.

## Modes

- **Story: The Hourglass of Ares.** 49 duels across 12 realms. Before every duel you read why your body and your rival have to fight, and see their life cards: when and where they were born, and when and how they died. Ends with a duel against Zeus.
- **Quick match.** Pick a realm. Every round brings two new warriors from that culture.
- **Training.** A fixed target, input history and a timing meter.

## Realms (in story order)

| # | Realm | Era | Warriors |
|---|---|---|---|
| 1 | Bandits | Back alley, 1890s | street toughs, dock porters, pickpockets, the gang boss |
| 2 | Colosseum | Rome, AD 80 | murmillo, thraex, secutor, hoplomachus, retiarius |
| 3 | Greece | Attica shore, 480 BC | hoplite, Spartan, peltast, kopis fighter |
| 4 | Egypt | Nile temple, 1200 BC | medjay, temple guard, axeman, Nubian archer, charioteer |
| 5 | North | Fjord, AD 870 | shieldman, berserker, huscarl, spearman, shieldmaiden, jarl |
| 6 | Boxing | Las Vegas, 1985 | heavyweight, out-boxer, southpaw, Detroit worker, world champion |
| 7 | Samurai | Kyoto, 1600 | samurai, ronin, sohei monk, ashigaru, odachi master |
| 8 | Mongol | Steppe, 1220 | keshig, mergen archer, lancer, maceman, noyan |
| 9 | Janissary | Edirne, 1450 | janissary, akinji, sipahi, deli, agha |
| 10 | Teutonic | Marienburg, 1410 | Teutonic and Polish knights, mace brother, poleaxe footman |
| 11 | Tourney | Tourney ground, 1350 | jousting knights: lance pass, then a duel on foot |
| 12 | Olympus | Outside of time | Heracles, Achilles, Perseus, Theseus vs Hephaestus, Poseidon, Athena, Hades, Ares and Zeus |

## Combat

- **Weapon-family fighting styles.** Spear and shield, two-handed spear, polearm, short sword, curved sword, khopesh, mace and hammer, nodachi and the thunderbolt each have their own stance, guard, three light attacks and a heavy attack. Each culture adds its own posture and tempo, and every attack has high and low variants, so the same button never looks the same twice.
- **Timing over spam.** Light attacks chain only inside a timing window after contact. Pressing early breaks the chain, repeating the same move weakens it, and stamina runs out.
- **Weight.** Heavier weapons hit with longer hit-stop, stronger screen shake and blunt impact effects.
- **Gore and the battlefield.** Arms can be severed mid-fight and the fighter continues one-handed. Braziers tip over and set fighters on fire, ice is slippery, lightning strikes, and every realm has its own finishers, from seppuku to a knockout count.
- **Live crowds.** Every spectator has their own body, clothes and era-appropriate hat. They follow the fight with their heads, chat with neighbours, clap, and jump up a moment after a big hit.

## Built with these open-source projects

| Project | What it does here |
|---|---|
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT) | All pixel effects in `vendor/pixelfx/`: fire, braziers, candles, impacts, sparks, ground slams, weather (snow, rain, cherry blossoms, fireflies), birds, burning status. `fx/` holds god-rays and aurora adapted from pixelfx. |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (MIT) | Every sound in `sfx/` was generated with earshot: blades, shields, cuts, crowds, ambience, drums, the ring bell, flash bulbs, the voice of Olympus. |
| [m4bwav/sfxwright](https://github.com/m4bwav/sfxwright) (MIT) | Layering, trimming, looping, levelling and checking of every sound. `sfx/sounds.json` is the sfxwright list, and `ship` reports **CLEAR**. |
| [nexu-io/opengame](https://github.com/nexu-io/opengame) (Apache-2.0) | Game-feel rules (trauma-based shake, per-actor hit-stop, input buffering, live tuning via `tuning.json`) and the `window.__omGame` test contract: `getState`, `runSelfTests`, `sendAction`, `tuning`. |

Sound credits are in [sfx/CREDITS-sounds.md](sfx/CREDITS-sounds.md), pixelfx licence notes in [vendor/pixelfx/NOTICE.md](vendor/pixelfx/NOTICE.md).

## Development

- `js/main.js`: renderer, rig, combat, AI, finishers, realms and the game loop.
- `js/styles.js`: weapon-family fighting styles and culture stances.
- `js/legends.js`: warrior pools per realm, weapons, head looks, story, motives and life cards.
- `js/lang.js`: English translations. Source text is Turkish, English is the default.
- `js/<realm>.js`: realm modules (alley, hellas, egypt, steppe, ottoman, tilt, boxing, olympus).
- `bash tools/setup.sh` clones the toolchain repos into `tools/` and installs earshot.
- Self tests: open the game and run `__omGame.runSelfTests()` in the console; every entry should pass.

See [AGENTS.md](AGENTS.md) for the full guide used by coding agents.
