<h1 align="center">LAST GRAIN</h1>
<p align="center"><b>A pixel-art weapon duel across sixteen realms, from ancient Egypt to an orbital station in 3077.</b><br>
Fight as Flamma, Tomoe Gozen, Joan of Arc or Blackbeard. Runs in the browser, no install.</p>

<p align="center"><img src="docs/media/hero.gif" alt="Fights in the Colosseum, Kyoto, a neon rooftop, a fjord and the Plasma Dojo" width="720"></p>

<p align="center">
  <img alt="16 realms" src="https://img.shields.io/badge/realms-16-c8a040">
  <img alt="127 fighters" src="https://img.shields.io/badge/fighters-127-b02a22">
  <img alt="22 historic duels" src="https://img.shields.io/badge/historic%20duels-22-2a5a8a">
  <img alt="English and Turkish" src="https://img.shields.io/badge/language-EN%20%7C%20TR-3a6a3a">
  <img alt="No build step" src="https://img.shields.io/badge/build-none%2C%20vanilla%20JS-555">
</p>

> The year is 3077. Above the Earth turns a station called **ARES**, and inside it a machine rebuilds the great warriors of history from their records. Billions watch them fight every night.
>
> You are a real person plugged into that machine. Your trainer **Varro** is the only champion who came back with his mind intact, and he left an arm in there. Somewhere ahead waits **Severus**, the system's own champion.

*Türkçe: [README.tr.md](README.tr.md)*

<img src="docs/media/title.png" alt="Main menu with a live fight behind it">

## Play

There is no build step, but the game needs a local server (ES modules do not load from `file://`).

- **Windows:** double-click `BASLAT.bat`. It starts a server and opens the browser. It needs Python or Node.js.
- **Anywhere else:**

```bash
python3 -m http.server 8765
# then open http://localhost:8765
```

The game starts in English on Easy. Difficulty, language, music volume and Bushido are under **Options > Settings**.

## Real people, real words

Most fighters are people from history or legend. Before a fight you see their face, their life, how they died, and something they said or something written about them. Every quote carries its source. Doubtful ones are marked *disputed*, and a fighter without a sourced quote simply has none.

<table>
<tr>
<td><img src="docs/media/flamma.png" alt="Flamma page"><br><sub><b>Flamma</b>, known only from his tombstone</sub></td>
<td><img src="docs/media/yukimura.png" alt="Sanada Yukimura page"><br><sub><b>Sanada Yukimura</b>, with a quote marked disputed</sub></td>
</tr>
</table>

## Modes

| Mode | What it is |
|---|---|
| **The Gauntlet** | Fifteen rivals, one life. Your health carries over, and every win offers a boon, some with a price. At a fork in the road you can take the safe rival, or a realm master who guards a prize. |
| **Career** | Create your own fighter and fight three bouts in each of the sixteen realms. Level up, buy gear, learn fighting schools from the masters you beat, and make choices in camp between fights. Whom you spare and whom you kill changes the story, the last fight and which of three endings you get. |
| **Historic Duels** | Twenty-two duels, from Sinuhe in Egypt to Ketchel against Jack Johnson in 1909. Pick a side, play by that duel's special rule, then read what really happened. One of them, Athena against Ares, is myth. |
| **Quick Match** | Pick a realm. Every round brings two new warriors. |
| **Two Players** | Local versus on one keyboard or with controllers. |
| **Practice** | Try moves and chains freely. |
| **Today** | A daily duel against three rivals, the same for everyone, and three daily oaths. Kept oaths earn blood seals, which start a Gauntlet run with a boon. |
| **Hall of Warriors** | Everyone you beat, realm by realm. A rival you spared can come back as a companion, or come back for revenge. |

**Bushido**, in Settings, makes every clean hit lethal.

<img src="docs/media/duels.png" alt="Historic Duels list">

## Realms

<table>
<tr>
<td><img src="docs/media/rome.png" alt="Colosseum"><br><sub><b>Colosseum</b>, Rome AD 80</sub></td>
<td><img src="docs/media/japan.png" alt="Samurai"><br><sub><b>Samurai</b>, Kyoto 1600</sub></td>
<td><img src="docs/media/north.png" alt="North"><br><sub><b>North</b>, fjord AD 870</sub></td>
</tr>
<tr>
<td><img src="docs/media/egypt.png" alt="Egypt"><br><sub><b>Egypt</b>, Nile temple 1200 BC</sub></td>
<td><img src="docs/media/ottoman.png" alt="Janissary"><br><sub><b>Janissary</b>, on the walls</sub></td>
<td><img src="docs/media/pirate.png" alt="Pirate Deck"><br><sub><b>Pirate Deck</b>, the Caribbean 1715</sub></td>
</tr>
<tr>
<td><img src="docs/media/cyber.png" alt="Neon Rooftop"><br><sub><b>Neon Rooftop</b>, Neo Istanbul 2077</sub></td>
<td><img src="docs/media/plasma.png" alt="Plasma Dojo"><br><sub><b>Plasma Dojo</b>, orbital station 3077</sub></td>
<td><img src="docs/media/mercy.png" alt="Execute or spare"><br><sub>The beaten rival waits: execute or spare</sub></td>
</tr>
</table>

| Realm | Who you meet there | What is different |
|---|---|---|
| Bandits | Bill the Butcher Poole, Tom Cribb, Yusuf Ismail | No blades: grabs, bottles, clubs and crates |
| Colosseum | Flamma, Spartacus, Commodus | A crowd to win over |
| Greece | Leonidas, Alexander the Great, Dioxippus | Spears and the shield wall |
| Egypt | Ramesses II, Sinuhe, Ahmose son of Ebana | Hook the shield away; sand slows you |
| Pirate Deck | Blackbeard, Anne Bonny, Mary Read | The deck rolls with the waves |
| North | Egil Skallagrimsson, Harald Hardrada, Freydis | Slippery ice, blizzards |
| Boxing | Jack Johnson, Joe Louis, Sugar Ray Robinson | Gloves, ropes and a knockout count |
| Samurai | Miyamoto Musashi, Tomoe Gozen, Uesugi Kenshin | The parry window is half as long |
| Mongol | Genghis Khan, Khutulun, Tomyris | Bows at long range |
| Bamboo Night | Hattori Hanzo, Nakano Takeko, Ishikawa Goemon | A night fight among the bamboo |
| Janissary | Vlad the Impaler, Skanderbeg, Koroglu | Hits on the beat of the mehter drums land harder |
| Neon Rooftop | Julie d'Aubigny, Chevalier d'Eon, Fiore dei Liberi | A wet roof and energy blades |
| Teutonic | Jan Zizka, Zawisza the Black, Gotz von Berlichingen | Armor gaps, lightning |
| Tourney | William Marshal, Joan of Arc, Robert the Bruce | A lance pass on horseback, then swords on foot |
| Plasma Dojo | Yagyu Jubei, Tsukahara Bokuden, Yagyu Munenori | Plasma cauterizes every cut |
| Olympus | Heracles, Achilles, Athena, Ares, Zeus | The gods, and the machine's core |

## Combat

- **Timing over mashing.** Chain a second attack while the line under your feet is green. Press too early and the chain breaks. Repeating a move weakens it, and stamina runs out.
- **Distance matters.** Each weapon has a range where it bites hardest. Swing at nothing and its weight carries you forward, open to a counter.
- **Weapons behave differently.** Axes hook shields open, curved blades keep wounds bleeding, and short swords are at their best up close.
- **Wounds change the fight.** A hurt leg slows you, a hurt arm weakens your strikes, a hurt head costs you breath. Limbs can come off, and fighters go on without them.
- **Use the arena.** Kick a brazier over, throw sand, throw your weapon, pick up whatever is lying on the ground. Weather can turn mid-fight.
- **Execute or spare.** The beaten rival kneels and has a last word. You decide, and the game remembers.
- **Music that follows the fight.** Each realm has its own melody, which grows fiercer as health drops and closes on the final blow.

<table>
<tr>
<td><img src="docs/media/japan-finisher.png" alt="Kaishaku"><br><sub>Kaishaku</sub></td>
<td><img src="docs/media/north-finisher.png" alt="Valhalla"><br><sub>Valhalla</sub></td>
</tr>
</table>

## Controls

| Key | Action | Controller (PS5) |
|---|---|---|
| A / D | Move | Left stick |
| W / S | Jump / crouch | Cross / stick down |
| J | Light attack | Square |
| K | Heavy attack | R2 |
| I | Special move | Triangle |
| L (hold) | Block; tap just before a hit to parry | L2 |
| Space | Evade | Circle |
| U | Realm technique (grab, hook, bow...) | L1 |
| O | Throw your weapon | R1 |
| L + O | Kick | |
| S + O | Throw sand | |
| T | Taunt | |
| Esc | Pause (H there opens the move list) | Options |
| F / M | Fullscreen / sound | |

In single player the arrow keys and Z X B C V also work. Menus take the keyboard, the mouse or a controller.

**Two players.** Player 1 uses the keys above. Player 2 uses the arrow keys with Numpad 1 light, 2 heavy, 3 block, 4 special, 5 technique, 6 throw, 0 evade (or M , . N H ' / in the same order). Two controllers give one to each player.

**DualSense.** In Chrome or Edge, *PS5 Triggers* in Settings connects the controller over WebHID, so block and heavy attack push back on the triggers.

## Built with

| Project | What it does here |
|---|---|
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT) | Fire, impacts, weather and other pixel effects |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (MIT) | Generated most sound effects |
| [m4bwav/sfxwright](https://github.com/m4bwav/sfxwright) (MIT) | Layered, looped, levelled and checked the sounds |
| [nexu-io/opengame](https://github.com/nexu-io/opengame) (Apache-2.0) | Game-feel rules and the in-game test contract |
| [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0 assets) | Head shapes behind the pixel portraits |
| MuseScore_General SoundFont (MIT) | Instruments for the realm music |
| Cinzel, EB Garamond, Literata, Roboto Serif, Yuji Boku (OFL 1.1) | Sources of the pixel lettering |

Details: [sound credits](sfx/CREDITS-sounds.md), [pixelfx notice](vendor/pixelfx/NOTICE.md), [fonts](vendor/fonts/README.md), [portraits](vendor/faces/README.md), [music](vendor/score/README.md).

## Development

Vanilla JavaScript and one canvas. Source text is Turkish, with English translations in `js/lang.js` and next to the newer features.

| File | Contents |
|---|---|
| `js/main.js` | Game loop, fighters, combat, AI, menus |
| `js/legends.js`, `js/heroes.js`, `js/duels.js` | Fighter pools, lives and quotes, historic duels and schools |
| `js/career.js`, `js/conscience.js`, `js/events.js` | Career, spare-or-kill story, camp events |
| `js/gauntlet.js`, `js/hall.js`, `js/oath.js` | Gauntlet and daily duel, Hall of Warriors, oaths |
| `js/motion.js`, `js/body.js`, `js/weight.js`, `js/brutal.js` | Movement, body physics, weapon weight, hits |
| `js/scenery.js`, `js/figure.js`, `js/flesh.js`, `js/portrait.js` | Realms, fighters and portraits |
| `js/score.js`, `js/audio.js` | Music and sound |
| `tuning.json` | Live tuning values |

- `bash tools/setup.sh` clones the toolchain into `tools/`.
- Run `__omGame.runSelfTests()` in the browser console. Every entry should pass.
- [AGENTS.md](AGENTS.md) is the full guide to the code (in Turkish).
