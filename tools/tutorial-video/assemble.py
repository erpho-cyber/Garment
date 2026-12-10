"""Turn rec/timeline.json + raw webm scenes + Hindi clips into one MP4 (+ .srt)."""
import json, os, subprocess, sys
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT_MP4 = sys.argv[1]
OUT_SRT = os.path.splitext(OUT_MP4)[0] + '.srt'
timeline = json.load(open(os.path.join(HERE, 'work', 'rec', 'timeline.json'), encoding='utf8'))
files = json.load(open(os.path.join(HERE, 'work', 'audio', 'files.json'), encoding='utf8'))
durs = json.load(open(os.path.join(HERE, 'work', 'audio', 'durations.json'), encoding='utf8'))
work = os.path.join(HERE, 'work', 'rec', 'parts')
os.makedirs(work, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf8', errors='replace')
    if r.returncode:
        print(r.stderr[-2500:]); sys.exit(1)

def ts(sec):
    ms = int(round(sec * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

parts, srt, offset, n = [], [], 0.0, 1
for sc in timeline:
    start = max(0.0, sc.get('start', 0) - 0.2)
    dur = sc['end'] - start + 0.4
    part = os.path.join(work, sc['id'] + '.mp4')
    cmd = [FF, '-y', '-loglevel', 'error', '-ss', f'{start:.3f}', '-t', f'{dur:.3f}', '-i', sc['video']]
    chains, labels = [], []
    for i, seg in enumerate(sc['segs']):
        cmd += ['-i', files[seg['text']]]
        delay = max(0, int((seg['t'] - start) * 1000))
        chains.append(f'[{i + 1}:a]aresample=48000,adelay={delay}|{delay}[a{i}]')
        labels.append(f'[a{i}]')
        srt.append(f"{n}\n{ts(offset + seg['t'] - start)} --> {ts(offset + seg['t'] - start + durs[seg['text']])}\n{seg['text']}\n")
        n += 1
    if labels:
        fc = ';'.join(chains) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0,apad[aout]"
    else:
        fc = 'anullsrc=r=48000:cl=stereo[aout]'
    cmd += ['-filter_complex', fc, '-map', '0:v', '-map', '[aout]', '-t', f'{dur:.3f}',
            '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
            '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', part]
    run(cmd)
    parts.append(part)
    offset += dur
    print(f'{sc["id"]}: {dur:6.1f}s  ({len(sc["segs"])} lines)')

lst = os.path.join(work, 'list.txt')
with open(lst, 'w', encoding='utf8') as f:
    f.writelines(f"file '{p.replace(os.sep, '/')}'\n" for p in parts)
run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
     '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
     '-movflags', '+faststart', OUT_MP4])
open(OUT_SRT, 'w', encoding='utf8').write('\n'.join(srt))
print(f'\nTOTAL {offset / 60:.1f} min -> {OUT_MP4}')
