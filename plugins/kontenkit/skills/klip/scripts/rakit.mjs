#!/usr/bin/env node
// Assemble AI video clips (Wan local or Veo/Kling downloads) into a finished 9:16 short:
// cover-fit to 1080x1920, transitions, optional slow push-in, a style grade, word-chunk captions
// (from the story file or a voice .srt), watermark, synthesized SFX bed, optional voice-over.
// Usage: node rakit.mjs story.json [--out name.mp4] [--hp]
//   --hp also writes a 720p copy (<out>-hp.mp4) small enough to send to a phone.
// Story format: see ../references/story.md
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2);
const storyPath = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--out');
if (!storyPath) { console.error('Usage: node rakit.mjs story.json [--out name.mp4] [--hp]'); process.exit(1); }
const S = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
const DIR = path.dirname(path.resolve(storyPath));
const rel = (p) => path.resolve(DIR, p);
const outArg = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : null;
const OUT = path.resolve(outArg || rel(S.out || path.basename(storyPath, '.json') + '.mp4'));

const STYLES = {
  // warm ink-cartoon look: lifted brown blacks, soft bloom, light grain, yellow captions
  tinta: {
    cap: '#ffe21a', capBorder: '#170b08', shift: 2, bloom: 0.16, grain: 4, crf: 19,
    grade: "curves=r='0/0.07 1/1':g='0/0.035 1/0.97':b='0/0.03 1/0.93'",
    bed: ['wind', 'pad'], whooshCuts: true,
  },
  // cold, desaturated, lantern flicker, flash on every "hit", heavier grain, off-white captions
  horor: {
    cap: '#f2efe6', capBorder: '#07080c', shift: 3, bloom: 0.12, grain: 5, crf: 21,
    grade: "curves=r='0/0.02 0.5/0.44 1/0.95':g='0/0.03 0.5/0.48 1/0.97':b='0/0.07 0.5/0.55 1/1'",
    eq: { saturation: 0.82, gamma: 0.93, flicker: 0.035 }, flash: true,
    bed: ['drone', 'wind'], whooshCuts: false,
  },
  // bright and soft for cute animal / slice-of-life stories: lifted mids, richer colour, little grain
  lembut: {
    cap: '#ffffff', capBorder: '#4a2412', shift: 1, bloom: 0.2, grain: 2, crf: 19,
    grade: "curves=all='0/0.03 0.5/0.54 1/1':b='0/0.02 1/0.96'",
    eq: { saturation: 1.12, gamma: 1.02, flicker: 0 },
    bed: ['kotak'], whooshCuts: false,
  },
};
const ST = { ...STYLES[S.style || 'tinta'], ...(S.styleOverride || {}) };
if (!STYLES[S.style || 'tinta']) throw new Error(`Unknown style "${S.style}". Use: ${Object.keys(STYLES).join(', ')}`);

const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const X = S.transition ?? 0.25;
const shots = S.shots.map((s) => {
  const file = rel(s.clip);
  if (!fs.existsSync(file)) throw new Error('Clip not found: ' + file);
  const from = s.from || 0;
  const dur = s.dur ?? probe(file) - from;
  return { ...s, file, from, dur };
});
const starts = []; let acc = 0;
for (const s of shots) { starts.push(acc); acc += s.dur - X; }
let TOTAL = acc + X;
const voice = S.voice ? rel(S.voice) : null;
if (voice) TOTAL = Math.max(TOTAL, probe(voice));

// Captions: explicit [start, end, text] list, or the cues of an .srt (from the voice skill).
const srtTime = (t) => { const [h, m, s] = t.replace(',', '.').split(':').map(Number); return h * 3600 + m * 60 + s; };
let caps = S.caps || [];
if (S.srt) {
  caps = fs.readFileSync(rel(S.srt), 'utf8').split(/\r?\n\r?\n/).map((b) => b.trim().split(/\r?\n/)).filter((l) => l.length >= 3)
    .map((l) => { const [a, b] = l[1].split(' --> '); return [srtTime(a), srtTime(b), l.slice(2).join(' ')]; });
}

const WORK = OUT.replace(/\.mp4$/i, '') + '_rakit';
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
// ffmpeg filter paths: forward slashes, drive colon escaped.
const fpath = (p) => p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, '$1\\:');
const FONT = S.font || 'C:/Windows/Fonts/seguibl.ttf';
if (!fs.existsSync(FONT)) throw new Error(`Font ${FONT} not found; set "font" in the story to a bold .ttf`);

const hits = (S.sfx || []).filter((x) => x.type === 'hit').map((x) => x.at);
const v = [];
shots.forEach((s, i) => {
  const push = s.push ? `,zoompan=z='1+${s.push}*on/${Math.round(s.dur * 30)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30` : '';
  v.push(`[${i}:v]trim=${s.from}:${s.from + s.dur},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920${push},setsar=1,format=yuv420p,settb=AVTB[s${i}]`);
});
let last = 's0';
for (let i = 1; i < shots.length; i++) {
  v.push(`[${last}][s${i}]xfade=transition=${shots[i - 1].to || 'fade'}:duration=${X}:offset=${starts[i].toFixed(3)}[x${i}]`);
  last = `x${i}`;
}
if (TOTAL > acc + X) v.push(`[${last}]tpad=stop_mode=clone:stop_duration=${(TOTAL - acc - X).toFixed(3)}[xp]`), (last = 'xp');

const capFilters = caps.map(([a, b, t], i) => {
  const tf = path.join(WORK, `cap${i}.txt`);
  fs.writeFileSync(tf, t);
  return `drawtext=fontfile='${fpath(FONT)}':textfile='${fpath(tf)}':expansion=none:fontsize=${S.capSize || 90}:fontcolor=${ST.cap}:borderw=9:bordercolor=${ST.capBorder}` +
    `:x=(w-text_w)/2:y=${S.capY || 1500}:enable='between(t,${a},${b})':alpha='min(1,(t-${a})/0.08)'`;
});
let wm = '';
if (S.watermark !== null) {
  const wf = path.join(WORK, 'wm.txt');
  fs.writeFileSync(wf, S.watermark || '@seremdikit');
  wm = `drawtext=fontfile='${fpath(FONT)}':textfile='${fpath(wf)}':expansion=none:fontsize=34:fontcolor=white@0.55:x=w-text_w-40:y=90`;
}
let eq = '';
if (ST.eq) {
  // flicker always; a dark blink then a white flash on every hit (jumpscare)
  const flash = !ST.flash ? '' : hits.map((h) => `-0.18*between(t,${h},${h + 0.05})+0.25*between(t,${h + 0.05},${h + 0.12})`).join('');
  eq = `eq=saturation=${ST.eq.saturation}:gamma=${ST.eq.gamma}:brightness='${ST.eq.flicker}*sin(t*31)*sin(t*7.3)${flash}':eval=frame,`;
}
v.push(`[${last}]format=gbrp,unsharp=5:5:0.8:5:5:0,rgbashift=rh=${ST.shift}:bh=-${ST.shift},split[ga][gb]`,
  '[gb]gblur=sigma=22[gbl]',
  `[ga][gbl]blend=all_mode=screen:all_opacity=${ST.bloom}[gc]`,
  `[gc]${ST.grade},${eq}vignette=angle=PI/5,format=yuv420p,noise=c0s=${ST.grain}:c0f=t` +
  [...capFilters, wm].filter(Boolean).map((f) => ',' + f).join('') +
  `,fade=t=in:d=0.3,fade=t=out:st=${(TOTAL - 0.4).toFixed(2)}:d=0.4[v]`);

// ---- audio: everything synthesized, so no sound files are needed ----
const T = TOTAL.toFixed(3);
const firstHit = hits.length ? Math.min(...hits) : null;
// semitone offset of note floor(t*rate) mod steps.length, as an ffmpeg expression
const arp = (steps, rate) => steps.map((st, k) => (st ? `${st}*eq(mod(floor(t*${rate}),${steps.length}),${k})` : '')).filter(Boolean).join('+');
const BED = {
  wind: `anoisesrc=color=pink:amplitude=0.14:d=${T},highpass=f=150,lowpass=f=850,tremolo=f=0.25:d=0.6`,
  pad: `aevalsrc='0.11*sin(2*PI*73.42*t)+0.07*sin(2*PI*110*t)+0.045*sin(2*PI*146.83*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.03*sin(2*PI*174.61*t)':s=44100:d=${T},afade=t=in:d=1.2,afade=t=out:st=${(TOTAL - 1.2).toFixed(2)}:d=1.2`,
  // the drone drops out just before the first hit so the jumpscare lands
  drone: `aevalsrc='(0.16*sin(2*PI*55*t)*(0.65+0.35*sin(2*PI*0.11*t))+0.10*sin(2*PI*58.27*t)+0.05*sin(2*PI*110.9*t))${firstHit !== null ? `*(1-0.85*between(t,${firstHit - 0.45},${firstHit}))` : ''}':s=44100:d=${T}`,
  // music box: bright pentatonic arpeggio, 3 notes per second
  kotak: `aevalsrc='0.07*(sin(2*PI*523.25*pow(2,(${arp([0, 4, 7, 12, 9, 7, 4, 2], 3)})/12)*t)+0.3*sin(4*PI*523.25*pow(2,(${arp([0, 4, 7, 12, 9, 7, 4, 2], 3)})/12)*t))*exp(-5*mod(t,1/3))+0.05*sin(2*PI*130.81*t)*(0.7+0.3*sin(2*PI*0.25*t))':s=44100:d=${T},afade=t=in:d=0.6,afade=t=out:st=${(TOTAL - 1.2).toFixed(2)}:d=1.2`,
  // sad: slow minor arpeggio over a low A-minor pad
  sedih: `aevalsrc='0.08*sin(2*PI*220*pow(2,(${arp([0, 3, 7, 12, 10, 7, 3, 7], 1.5)})/12)*t)*exp(-2.2*mod(t,1/1.5))+0.045*(sin(2*PI*110*t)+sin(2*PI*130.81*t)+0.7*sin(2*PI*164.81*t))*(0.75+0.25*sin(2*PI*0.15*t))':s=44100:d=${T},afade=t=in:d=1.5,afade=t=out:st=${(TOTAL - 1.5).toFixed(2)}:d=1.5`,
  rumble: `anoisesrc=color=brown:amplitude=0.07:d=${T},lowpass=f=300`,
};
const SFX = {
  whoosh: () => ['anoisesrc=color=pink:amplitude=0.6:d=0.55,bandpass=f=1400:width_type=h:w=1800,afade=t=in:d=0.35,afade=t=out:st=0.35:d=0.2'],
  drum: () => ["aevalsrc='0.9*sin(2*PI*(62*t-9*t*t))*exp(-4.5*t)+0.25*sin(2*PI*124*t)*exp(-9*t)':s=44100:d=1.6"],
  sword: () => ["aevalsrc='0.22*(sin(2*PI*2960*t)+sin(2*PI*4210*t)+0.7*sin(2*PI*5580*t))*(1-exp(-60*t))*exp(-2.6*t)':s=44100:d=2",
    'anoisesrc=color=white:amplitude=0.3:d=0.28,highpass=f=3000,afade=t=in:d=0.2,afade=t=out:st=0.2:d=0.08'],
  step: () => ["aevalsrc='0.7*sin(2*PI*85*t)*exp(-30*t)+0.15*sin(2*PI*170*t)*exp(-45*t)':s=44100:d=0.4"],
  heartbeat: (d = 3) => [`aevalsrc='0.9*sin(2*PI*48*t)*(exp(-25*mod(t,0.7))+0.7*exp(-25*mod(t+0.5,0.7)))':s=44100:d=${d}`],
  creak: () => ["aevalsrc='0.35*sin(2*PI*(180*t+40*sin(2*PI*3*t)))*sin(2*PI*23*t)*(1-exp(-8*t))*exp(-1.5*t)':s=44100:d=1.8"],
  whisper: (d = 2.5) => [`anoisesrc=color=pink:amplitude=0.3:d=${d},bandpass=f=2500:width_type=h:w=1500,tremolo=f=7:d=0.8,afade=t=in:d=0.5,afade=t=out:st=${Math.max(0, d - 1)}:d=1`],
  hit: () => ["aevalsrc='0.9*sin(2*PI*(70*t-12*t*t))*exp(-2.5*t)':s=44100:d=1.6", 'anoisesrc=color=white:amplitude=0.45:d=0.6,highpass=f=900,afade=t=out:st=0:d=0.6'],
  sting: () => ["aevalsrc='0.22*(sin(2*PI*1180*t)+sin(2*PI*1243*t)+sin(2*PI*1667*t))*(1-exp(-12*t))*exp(-1.2*t)':s=44100:d=2.5"],
  thunder: () => ['anoisesrc=color=brown:amplitude=0.95:d=3,lowpass=f=180,afade=t=in:d=0.05,afade=t=out:st=0.3:d=2.7'],
  pop: () => ["aevalsrc='0.8*sin(2*PI*(400*t+3000*t*t))*exp(-40*t)':s=44100:d=0.2"],
  boing: () => ["aevalsrc='0.55*sin(2*PI*200*t+6.6*sin(2*PI*12*t)*exp(-3*t))*exp(-3*t)':s=44100:d=0.9"],
  ding: () => ["aevalsrc='0.35*(sin(2*PI*1568*t)+0.5*sin(2*PI*3136*t))*exp(-3*t)':s=44100:d=1.5"],
  sparkle: () => ["aevalsrc='0.2*sin(2*PI*2637*t)*exp(-10*t)+0.2*sin(2*PI*3136*t)*exp(-10*(t-0.12))*gte(t,0.12)+0.2*sin(2*PI*3951*t)*exp(-10*(t-0.24))*gte(t,0.24)':s=44100:d=1.3"],
  knock: () => ["aevalsrc='0.9*sin(2*PI*90*t)*(exp(-40*t)+exp(-40*(t-0.35))*gte(t,0.35)+exp(-40*(t-0.7))*gte(t,0.7))':s=44100:d=1.2"],
};
const bedGain = voice ? 0.5 : 1;
const A = [];
for (const b of S.bed || ST.bed) {
  if (!BED[b]) throw new Error(`Unknown bed "${b}". Use: ${Object.keys(BED).join(', ')}`);
  A.push([BED[b], 0, bedGain]);
  if (b === 'drone') A.push([BED.rumble, 0, bedGain]);
}
const sfx = [...(S.sfx || [])];
if (S.whooshCuts ?? ST.whooshCuts) for (let i = 1; i < shots.length; i++) sfx.push({ type: 'whoosh', at: starts[i] - 0.3, gain: 0.9 });
for (const x of sfx) {
  if (!SFX[x.type]) throw new Error(`Unknown sfx "${x.type}". Use: ${Object.keys(SFX).join(', ')}`);
  for (const src of SFX[x.type](x.dur)) A.push([src, x.at * 1000, x.gain ?? 0.9]);
}
const a = A.map(([src, ms, g], i) => `${src},aformat=sample_rates=44100:channel_layouts=stereo,adelay=${Math.max(0, Math.round(ms))}:all=1,volume=${g}[a${i}]`);
const inputs = shots.map((s) => ['-i', s.file]).flat();
let mixIn = A.map((_, i) => `[a${i}]`).join('');
if (voice) {
  inputs.push('-i', voice);
  a.push(`[${shots.length}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${S.voiceGain ?? 1.4}[vo]`);
  mixIn += '[vo]';
}
const n = A.length + (voice ? 1 : 0);
a.push(`${mixIn}amix=inputs=${n}:normalize=0:duration=longest,atrim=0:${T},afade=t=out:st=${(TOTAL - 0.4).toFixed(2)}:d=0.4,alimiter=limit=0.9[aout]`);

const t0 = Date.now();
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', [...v, ...a].join(';'), '-map', '[v]', '-map', '[aout]',
  '-c:v', 'libx264', '-crf', String(ST.crf), '-tune', 'grain', '-preset', 'medium', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
fs.rmSync(WORK, { recursive: true, force: true });
console.log(`${OUT}  ${TOTAL.toFixed(2)}s  ${(fs.statSync(OUT).size / 2 ** 20).toFixed(1)} MB  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
if (argv.includes('--hp')) {
  const hp = OUT.replace(/\.mp4$/i, '-hp.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', OUT, '-vf', 'scale=720:1280', '-c:v', 'libx264', '-crf', '23', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', hp], { stdio: 'inherit' });
  console.log(`${hp}  ${(fs.statSync(hp).size / 2 ** 20).toFixed(1)} MB`);
}
