# Hindi tutorial video

Records the end-to-end tutorial (Masters → Buyer Order → … → Cutting Issue)
with a Hindi voiceover, using the real app on a **throwaway local database**.
It never touches the live Azure site or your normal local database.

| File | What it does |
|---|---|
| `flow.mjs`, `flow2.mjs` | The 21 scenes. Each `t.say('…Hindi…', action)` is one spoken line plus what happens on screen while it is spoken. Edit the words or steps here. |
| `engine.mjs` | Cursor, subtitle bar, typing speed, waits for each voice clip to finish. |
| `run.mjs` | Runs the scenes. `--record` records video; without it, it runs fast and saves screenshots to `work/dev/` for checking. |
| `tts.py` | Makes the Hindi voice clips (Microsoft Edge voice `hi-IN-SwaraNeural`). |
| `assemble.py` | Joins video + voice into one MP4, plus a Hindi `.srt` subtitle file. |
| `tut-server.sh` | Starts the API on port 4100 against a separate database. |

## Remaking the video

Needs: Python with `pip install edge-tts imageio-ffmpeg`, and internet for the voice.

```bash
# 1. API on a brand-new database (pick a new name each time), and the client on 5176
bash tools/tutorial-video/tut-server.sh si_tutorial_NEW fresh
cd client && VITE_API_TARGET=http://localhost:4100 npx vite --port 5176 --strictPort

# 2. Check the steps still work (fast, no video). Needs yet another fresh DB after.
node tools/tutorial-video/run.mjs

# 3. Voice, then record (on a fresh DB), then assemble
python tools/tutorial-video/tts.py
node tools/tutorial-video/run.mjs --record
python tools/tutorial-video/assemble.py docs/Tutorial-Hindi-End-to-End.mp4
```

The flow creates real documents, so every full run needs a new, empty
database - step 1 with a new name.
