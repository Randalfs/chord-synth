# Chord Synth

A chord synth and loop station in the browser, for people who have never made music. One key plays a whole chord, loops stack up on five tracks, one button writes a song, and you can hum a tune or sing over it.

- Live: https://randalfs.github.io/chord-synth/ . GitHub serves the `main` branch as it is, so **anything pushed to `main` is live about a minute later**.
- This repository is public. Everything in it can be read by anyone, this file included.
- No build step, no frameworks, nothing to install. The whole app is one file: `index.html`.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. If another session already uses 8000, take another number. The microphone works on localhost.

## Test it

```bash
node tests/run.mjs            # quick: before every commit
node tests/run.mjs all        # everything: before anything goes live
node tests/run.mjs hum        # one area in full
node tests/live.mjs           # after going live: is the site this version, does it work?
```

Areas: `rules` `songs` `bands` (recorded instruments, and 140 songs in a row) `layout` `hum` `guide` `vocals` `singfirst` (a voice with no beat gets three songs) `switches` (the buttons that change the music while it plays, and the locks) `voice` (how clean a voice sounds) `exports` `singers` `devices` `indie` (the indie styles, and every style after singing) `arrange` (whole songs: the parts in every style and length, how loud they are, and where a sung line ends up) `techno` (techno and rave: styles, sounds and drums, techno after singing, Clear all) `leave` (closing the app: music and mic stop, and coming back works) `timing`. Each runs in its own hidden Chrome with a pretend microphone, on its own port, so two sessions can test at the same time. Needs Node 22 and Google Chrome. Pictures and full reports land in `tests/out/`; look at the pictures.

The quick run takes 2 to 6 minutes and the full one 10 to 20, depending on how busy the computer is, so run them in the background. A part that fails is tried once more on its own. If it says "on the second try", read the first report before you blame the busy computer.

Was it already broken before you? Test an older version of the page:

```bash
git show main:index.html > tests/out/old.html
PAGE=tests/out/old.html node tests/run.mjs hum
```

The test voices are made on this computer the first time (`tests/clips/`). The singers come from the GarageBand loops on a Mac. They may not be shared, so they never go into Git; without them the vocals tests are skipped and say so.

## What is where

| Path | What it is |
| --- | --- |
| `index.html` | The whole app: styles, page and script |
| `hw/*.webp` | Pictures of the 3D synth: wide (computer) and tall (phone), light and dark |
| `samples/*.mp3` | Real sounds: the choir (`aah`, `ooh`), the instruments (`r_NAME`, all notes in one file) and the drum kits (`r_kit_NAME`). `samples/README.md` says where they come from |
| `sw.js` | Makes the app work offline. `CACHE` goes up by one at every release |
| `vendor/lame.min.js` | Makes MP3 files. Not ours, don't edit |
| `icons/`, `manifest.webmanifest` | For adding the app to a phone's home screen |
| `docs/screenshot.png` | The picture in the README |
| `guide/` | "Your first song in 3 minutes", the page for beginners. Every button it names is checked by `tests/guide.mjs`. When the app looks different: `node tests/pictures.mjs` takes all its pictures again, and the README one |
| `promo/` | Makes the upright film: `node promo/film.mjs` (needs ffmpeg). The film itself lands in `promo/out/`, outside Git |
| `tests/` | The tests; shared helpers in `tests/lib/` |
| `film2/`, `humlab/`, `drafts/`, loose films | Only on the owner's computer, ignored by Git. Old workshop files: never build the app from them, `index.html` is the only truth |

### Inside `index.html`

About 4,700 lines, many of them very long. Search for the names below; don't print the whole file. Sections start with `/* ================= name =================`.

| Area | Search for |
| --- | --- |
| Styles | `SKIN:`, `PAGE:`, `MIX-CSS-START`, `HUM-CSS-START`, `VOX-CSS-START`; phone view is `body.phone` |
| Song state | `const G =` (key, mood, speed, volume, length), `TRACKS` (five; number 4 is the drums; `auto` = the app wrote it, `lock` = it may not change), `SEL` (picked track), `clock` |
| Sound | `buildGraph` (same path for speakers and downloads), `ensure`, `voice`, `drumHit` |
| Closing the app | `function leave` (everything goes quiet, the sound is closed), `ensure` (the next tap makes a new one), `wakeUp` (replaces a sound that hangs), `away` |
| Playing and loops | `press`, `release`, `toggleRec`, `loopTick` |
| The page | `renderLanes`, `trackRow` (Rec, Fill, Mute, Clear per track), `updateUI`, `flash` |
| Real instruments | `const REAL=` (`T` where each note sits in its file, `K` the drum kits, `hit` how hard a note is played), `real(` in `PRESET_LIST` |
| Styles | `STYLES-START` (80 styles: speed, chords, sounds, drum patterns, bass lines, riffs, tune rhythm, which parts the full song has, and how a voice sounds in it), `FAMS` (the eight kinds), `styleShelf` (the rows of style buttons, used in four places) |
| Bands | `BANDS` (who plays together), `STYLE_BANDS`, `GROOVES` (rhythms), `banded`, `feel` (swing), `judgeSong` (checks a song before it is heard) |
| Techno | `TECHNO` (the techno and rave styles), `rave:1` in `BANDS` (these bands only play techno), `MADE_KITS` (its drums, made in `drumHit` and `bakedHit`), the `acid`, `hoover`, `reese`, `wall`, `donk`, `screech`, `boom` and `bell` sounds in `voice` |
| Styles after singing | `dressUp` (writes one more song in the style you tap), `kindOf` (which voice sound and tune go with it), `atSpeed` (the speed of the style, without stretching the voice too far) |
| Switches and locks | `const SW=`, `SWITCH` (the six buttons), `swSend` and `swLand` (a change waits for the bar), `swChords` and `swFeel` (which chords and swing are really playing), `swDrop`, `swLock`, `swAround` (a new song around locked parts) |
| Song writing | `GENRES`, `DRUM_RECIPES`, `ROLES`, `GEN`, `makeSong`, `fillTrack`, `makeSeedSong` (a song from a name) |
| Full song, MP3, cover | `FORMS` (fits the parts of a style into the length you asked for), `const ARR=` (`plan` = the parts, `chords`, `part`, `drums`, `render` = the sound), `G.form` (which style's parts) and `G.shape` (another shape picked by hand), `fxRiser` and friends (sweeps, hits), `const GS=` (your song in another style), `_song` (its window) |
| The voice in a full song | `const VOCALSONG=` (cuts a sung take into lines, finds the hook, decides where each line goes, finds chords that suit it), `whole` in `VOICES` (sings it: harmonies, echoes, chopped bits) |
| Downloads, video, ringtone | `renderMix`, `_vid`, `ringtone:` |
| Saving | `snapshot`, `sanitize`, `loadSong`, `libRead`, `encodeSong` (share links) |
| Undo | `commit`, `restoreDoc` |
| The 3D synth | `const HW=`, `HWG` (where each control sits on the picture) |
| Hum | `HUM-ENGINE-START` (recording in, notes out), `_hum` (its window), `fitChords` and `compose` (chords, bass and drums that follow the tune) |
| Microphone | `MIC-START`, shared by Hum and Vocals |
| Vocals | `VOX-ENGINE-START` (`tidy` cleans a recording, `SOUNDS` and `RIG` are the sounds, `make` puts it all together), `VOICES` (its window and playback) |
| Sing first | `sing first:` in `VOICES`: `around` (recording in), `onto` (finds the beat), `compose` and `answer` (the three songs); `pulse` and `tight` in the vocals engine find the speed and put the voice on the beat |

### Easy to get wrong

- **Old songs must keep opening.** `SEED_GENRES` is frozen: the same name must always give the same song, and old share links must still work. `node tests/run.mjs songs` checks it. If it fails, fix the app, not the test.
- `HUM_F` and `VOX_F` also run on their own thread, where there is no page. Inside them: no `document`, no `G`, no `TRACKS`.
- Something new that belongs to a song has to survive undo (`commit`), saving (`snapshot` and `sanitize`) and every download (`renderMix`, the full song, the video).
- Whatever comes from a link, a file or storage goes through `sanitize` first.
- iPhones only allow sound after a tap, and older ones miss newer browser features. Add a fallback, like the one for `roundRect`.
- The controls on the synth are pinned to a picture. Moving one means making new pictures, so add new buttons around the synth, not on it.
- Share links carry only the beat. Voice recordings stay in the browser and in downloads.

## Rules for every session

**Your own copy, your own branch**

1. One session, one branch, one folder. Never work in a folder another session is using. No copy yet? `git worktree add .claude/worktrees/NAME -b NAME`, then work only in there.
2. Before the first edit, see what the others are on: `git worktree list`, then for each copy `git -C PATH status --short` and `git -C PATH diff --name-only main`. Say which files you will change. If somebody already changed one of them, stop and ask the owner.
3. **Only one session at a time may change `index.html`.** The whole app is in there, so two sessions would undo each other's work. Everyone else stays in their own files.
4. Never reformat or tidy `index.html`, not even a little. Change only the lines you need.
5. Stay in the files of your task. Found a bug somewhere else? Write it down for the owner, don't fix it on the side.

**Before you say it's done**

6. Run `node tests/run.mjs`. New behaviour gets its own check in `tests/`.
7. Look at it yourself: computer and phone (390 and 320 wide), light and dark. Nothing may stick out, and nobody should have to scroll back and forth to use it.
8. Report to the owner in a few plain sentences: what changed, what you checked, and what you did not. Tests can't judge how it sounds, and nothing here runs on a real iPhone or in Safari or Firefox.

**How it should feel**

9. Plain, short words. No music or computer jargon, and no artist names.
10. Don't move or restyle what is already on the page unless that is the task.

**Safe with Git**

11. Commit small and often on your own branch. Commits use the private GitHub address, not a personal one; `git config user.email` must end in `@users.noreply.github.com`.
12. Never commit passwords, keys, personal details, recordings, films, or anything over 1 MB. `node tests/run.mjs rules` checks this.
13. Ask the owner first, every time, before you push, post or publish anything, download or install something, or delete something you didn't make.
14. Only stop programs you started yourself, by their own number. No `killall` or `pkill`: other sessions have servers, browsers and renders running.
15. Never force-push, never rewrite old commits.
16. Text for X: no link in the post itself, it goes in the first reply. The owner posts it.

## Going live

Only after the owner says yes, and one session at a time.

1. `git fetch`, then merge `origin/main` into your branch.
2. If the app changed, raise `CACHE` in `sw.js` by one.
3. `node tests/run.mjs all`. Everything has to pass.
4. Merge your branch into `main` and `git push origin main`.
5. `node tests/live.mjs`. If the live site is broken, `git revert` the change, push that, and tell the owner.
