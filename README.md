# LAST GRAIN: The Hourglass of Ares

A 2D pixel-art, one-on-one weapon duel game that runs in the browser. You fight an AI opponent across twelve realms and twenty-five centuries, from a back alley to a Roman arena to Olympus itself.

Ares, god of war, has trapped the souls of warriors at the moment of their death inside an hourglass of blood-soaked sand. You are one of those grains. In every duel your soul enters a different warrior's body. Each of them has a debt, an oath or someone to save, and they left that fight unfinished. Now you finish it for them.

*Türkçe açıklama: [README.tr.md](README.tr.md). The game itself switches between English and Turkish with **G** on the title screen.*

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
