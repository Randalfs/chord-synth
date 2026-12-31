# Chord Synth

A chord synth and loop station that runs in your browser. Press one key to play a full chord, record loops on five tracks (including drums), and layer them into a song. No install, no account.

**Try it: https://randalfs.github.io/chord-synth/**

Never made music? [Your first song in 3 minutes](https://randalfs.github.io/chord-synth/guide/) shows you how, in five steps with pictures.

![Chord Synth](docs/screenshot.png)

## What you can do

- **Play chords with one key.** Seven pads (or the `A S D F G H J` keys) play chords that always sound good together in the key you pick.
- **Layer loops.** Record on up to five tracks at once: pads, arpeggio, bass, melody and drums. Each track remembers its own sound and loop, and you can keep editing while everything plays. Every track has its own Rec, Fill, Mute and Clear next to the synth; Fill writes a part that fits the song.
- **Make a song for you.** One button builds a full song. Pick one of 80 styles in eight kinds (pop, indie, beats, dance, techno, rave, world and calm), each with its own drums, bass lines, chords and speed, or let it surprise you, then make it busier, calmer, brighter or softer.
- **Real instruments.** Piano, guitars, basses, strings, brass, sax, flute, harp, marimba and more, plus seven recorded drum kits, next to the synths. Each new song gets its own band and its own rhythm.
- **Add your voice.** Press Vocals and sing, hum or rap over your loops. It gets tuned to the song's key, then you pick a sound: clean, deep, radio, auto-tune, choir, dreamy, robot or chopped. It plays with the loop and comes along in every download, the full song and the video. No beat yet? Sing first: the app finds your speed and key and writes songs around you, in any of the 80 styles.
- **Turn it into a whole song.** Full song writes an intro, verses, choruses, breaks and an ending that suit the style, shows them as a map you can tap, and puts your best line in the big parts.
- **Hum a tune.** Hum, sing or whistle a melody and it becomes notes on a track, fitted to your song. Start from the tune alone and one button adds chords, bass and drums that follow it.
- **Undo and redo** (`Ctrl/Cmd + Z`) for almost everything.
- **Export audio.** Download the whole song as a `.wav`, or each track separately as a `.zip`.
- **Save and share.** Save songs and your own sounds in the browser, back them up to a file, or copy a share link.
- **Piano keyboard support.** Plug in a MIDI keyboard (Chrome or Edge) and play the pads with the white keys.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `A S D F G H J` | Play the seven pads |
| `Z` / `X` | Lower / raise the pitch |
| `R` | Record |
| `Space` | Play / stop loops |
| `1` to `5` | Pick a track |
| `Ctrl/Cmd + Z` | Undo (add `Shift` to redo) |

## Run it yourself

It is a single `index.html` with no dependencies and no build step. Download it and open it in a browser, or serve the folder with any static server.

Saved songs, sounds and voice recordings live in your browser's own storage, so they stay on the device you used. Nothing is uploaded. Song files carry the recordings inside them; share links carry only the beat.

## License

[MIT](LICENSE). The recorded instruments are free recordings (CC0), listed in [samples/README.md](samples/README.md).
