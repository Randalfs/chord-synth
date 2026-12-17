# Chord Synth

A chord synth and loop station that runs in your browser. Press one key to play a full chord, record loops on five tracks (including drums), and layer them into a song. No install, no account.

**Try it: https://randalfs.github.io/chord-synth/**

![Chord Synth](docs/screenshot.png)

## What you can do

- **Play chords with one key.** Seven pads (or the `A S D F G H J` keys) play chords that always sound good together in the key you pick.
- **Layer loops.** Record on up to five tracks at once: pads, arpeggio, bass, melody and drums. Each track remembers its own sound and loop, and you can keep editing while everything plays.
- **Make a song for you.** One button builds a full song. Pick a style (Lo-fi chill, Epic movie, Dreamy space, Happy pop, Dark & moody, Dance floor, Piano ballad, Hopeful sunrise) or let it surprise you, then make it busier, calmer, brighter or softer.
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

Saved songs and sounds live in your browser's local storage, so they stay on the device you used.

## License

[MIT](LICENSE)
