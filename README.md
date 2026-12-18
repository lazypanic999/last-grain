<h1 align="center">LAST GRAIN</h1>
<p align="center"><b>Until the last grain falls</b><br>
A pixel-art duel through twelve ages. Create your fighter, rise from back-alley brawls to the Olympus Games.</p>

<p align="center"><img src="docs/media/hero.gif" alt="LAST GRAIN gameplay: Colosseum, Kyoto, Las Vegas and Olympus" width="720"></p>

<p align="center">
  <img alt="Realms" src="https://img.shields.io/badge/realms-16-c8a040">
  <img alt="Warriors" src="https://img.shields.io/badge/warrior%20types-76-b02a22">
  <img alt="Career" src="https://img.shields.io/badge/career%20fights-36-2a5a8a">
  <img alt="Languages" src="https://img.shields.io/badge/language-EN%20%7C%20TR-3a6a3a">
  <img alt="No build step" src="https://img.shields.io/badge/build-none%2C%20vanilla%20JS-555">
</p>

> Old Varro once fought in every arena in the world. He left his arm at the Olympus Games, and now he turns an hourglass with the hand he has left.
> *Every fight lasts this long,* he says. *Stay on your feet until the last grain falls.*
>
> You start as a nobody with a rusty blade and a reason: a debt, a brother to avenge, a name to make, or your freedom to buy. Somewhere ahead, a man in black armor called **Severus** is waiting.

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
| W / S | Jump / crouch (crouching J cuts low, aerial J and K come down from above) |
| J | Light attack (chain with J on the green window after a hit) |
| K | Heavy attack |
| I | Special move |
| L (hold) | Block. Tap L just before a hit to parry |
| Space | Evade |
| U | Realm action (grab, hook, bow, lance...) |
| Esc / H | Pause / move list |
| G | Language (title screen) |
| O | Throw your weapon (walk over it to pick it up) |
| T | Taunt |
| M | Sound on/off |

Arrow keys and Z / X / B / C / V also work. Every menu works with the arrow keys, the mouse or a controller.

**Two players.** Pick *Two Players* on the title screen. Player 1 uses WASD, J K L I, Space and O; player 2 uses the arrow keys with Numpad 1 2 3 4 0 (or M , . N /). With two controllers each player gets one; with one controller it goes to player 2.

**Controller (PS5 DualSense and others).** Square light, Triangle special, R2 heavy, L2 block, Cross jump, Circle evade, R1 throw, L1 realm action, Options pause. Hits, blocks, severed limbs and blade locks rumble the controller. On Chrome, *PS5 Triggers* on the title screen connects the DualSense over WebHID for adaptive triggers: L2 resists harder as your stamina drops and goes slack when your guard breaks, R2 clicks like a trigger for heavy attacks, and both triggers buzz during a blade lock.

## Modes

- **Career.** Create your own fighter: name, origin (Rome, Greece, Egypt, the North, Japan, the steppe, the Ottomans, the Germanic lands), fighting style, skin, hair, beard, colors and the reason you fight. Start in the back alleys, fight three bouts in each of twelve realms, and meet your rival Severus on the way to the Olympus Games.
  - **Progression.** Level up and spend points on Strength, Agility, Endurance and Technique, each with perks at 3, 6 and 9 (Butcher, Shield Breaker, Last Breath, Master Chain...).
  - **Gear.** Buy weapons, armor, helmets and shields from the smith with the gold you earn. Bosses drop better weapons. Every weapon brings its own fighting style.
  - **Fame and scars.** Earn nicknames from your record (Street Dog, Headhunter, Undefeated...). Losing can leave a scar on your face that stays for the whole career.
- **Two players.** Local versus on one keyboard, or with one or two controllers.
- **Bushido.** A title-screen toggle: the first clean hit wins the round.
- **Quick match.** Pick a realm. Every round brings two new warriors from that culture.
- **Training.** A fixed target, input history and a timing meter.

## Realms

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
| 13 | Pirate Deck | The Caribbean, 1715 | pirates, navy officers, boarding men, a pirate captain; the deck rolls with the waves |
| 14 | Bamboo Night | Outside Kyoto, 1580 | shinobi, kunoichi, night samurai, mountain monk, shadow master |
| 15 | Neon Rooftop | Neo Istanbul, 2077 | chrome samurai, netrunners with vibro-knives; cyber limbs come off in sparks |
| 16 | Plasma Dojo | Orbital station, 3077 | glowing plasma blades and twin-edged staves that cauterize every cut |

## Combat

- **Weapon-family fighting styles.** Spear and shield, two-handed spear, polearm, short sword, curved sword, khopesh, mace and hammer, nodachi and the thunderbolt each have their own stance, guard, three light attacks and a heavy attack. Each culture adds its own posture and tempo, and every attack has high and low variants, so the same button never looks the same twice.
- **Timing over spam.** Light attacks chain only inside a timing window after contact. Pressing early breaks the chain, repeating the same move weakens it, and stamina runs out.
- **Weight.** Heavier weapons hit with longer hit-stop, stronger screen shake and blunt impact effects.
- **Gore and the battlefield.** Hands, arms, legs and heads can come off mid-fight; a fighter keeps going one-handed or on one knee. Spears get a butt strike and a spinning sweep up close. Braziers tip over and set fighters on fire, ice is slippery, lightning strikes, and every realm has its own finishers, from seppuku to a knockout count.
- **Duel mechanics.** Blades lock when a heavy strike meets a guard: mash attack to win the push. Throw your weapon across the arena and walk over it to take it back. Taunt to rile the crowd. The final blow plays in a slow-motion kill cam before the finisher. Over 30 combos per fighter, including overhead slams, low sweeps, thrust flurries and a whirlwind.
- **Changing weather and living maps.** Rain makes the ground slippery, storms bring lightning, snow and blizzards slow your stamina, fog and sandstorms close in, and the weather can turn mid-fight. Lions pace and roar in cages at the Colosseum, a stray dog wanders the alley, wolves howl over the fjord.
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
