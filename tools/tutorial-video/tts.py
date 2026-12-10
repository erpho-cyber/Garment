"""Extract every t.say('...') line from the flow files, synthesise Hindi audio, record durations."""
import asyncio, hashlib, json, os, re, subprocess
import edge_tts, imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'work', 'audio')
os.makedirs(OUT, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
VOICE, RATE = 'hi-IN-SwaraNeural', '-3%'

def lines():
    seen = []
    for f in ('flow.mjs', 'flow2.mjs'):
        src = open(os.path.join(HERE, f), encoding='utf8').read()
        for m in re.finditer(r"t\.say\(\s*'((?:[^'\\]|\\.)*)'", src):
            s = m.group(1).replace("\\'", "'")
            if s not in seen:
                seen.append(s)
    return seen

def key(s):
    return hashlib.md5(s.encode('utf8')).hexdigest()[:12]

def duration(path):
    err = subprocess.run([FF, '-i', path], capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)

async def main():
    texts = lines()
    sem = asyncio.Semaphore(4)
    async def one(s):
        p = os.path.join(OUT, key(s) + '.mp3')
        if os.path.exists(p) and os.path.getsize(p) > 1000:
            return
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(s, VOICE, rate=RATE).save(p)
                    return
                except Exception as e:  # network hiccups
                    print('retry', attempt, e)
                    await asyncio.sleep(2)
            raise RuntimeError('TTS failed: ' + s)
    await asyncio.gather(*(one(s) for s in texts))
    durs, files = {}, {}
    for s in texts:
        p = os.path.join(OUT, key(s) + '.mp3')
        durs[s] = round(duration(p), 3)
        files[s] = p
    json.dump(durs, open(os.path.join(OUT, 'durations.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    json.dump(files, open(os.path.join(OUT, 'files.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(texts), 'lines,', round(sum(durs.values()) / 60, 1), 'min of speech')

asyncio.run(main())
