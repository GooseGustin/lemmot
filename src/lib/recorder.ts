/** Microphone capture with a live level meter, used by lessons, Speak and the studio. */
export interface Recording {
  blob: Blob;
  buffer: AudioBuffer;
  peaks: number[];
  durationSec: number;
}

export class Recorder {
  private stream?: MediaStream;
  private rec?: MediaRecorder;
  private chunks: Blob[] = [];
  private ac?: AudioContext;
  private raf = 0;

  /** onLevel receives 0..1 about 30 times a second while recording. */
  async start(onLevel?: (level: number) => void): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    this.ac = new AudioContext();
    const src = this.ac.createMediaStreamSource(this.stream);
    const an = this.ac.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const data = new Float32Array(an.fftSize);
    const tick = () => {
      an.getFloatTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += v * v;
      onLevel?.(Math.min(1, Math.sqrt(sum / data.length) * 6));
      this.raf = requestAnimationFrame(tick);
    };
    tick();
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start();
  }

  async stop(): Promise<Recording> {
    cancelAnimationFrame(this.raf);
    const rec = this.rec!;
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    rec.stop();
    await done;
    this.stream?.getTracks().forEach((t) => t.stop());
    const blob = new Blob(this.chunks, { type: rec.mimeType });
    const buffer = await this.ac!.decodeAudioData(await blob.arrayBuffer());
    void this.ac!.close();
    return { blob, buffer, peaks: peaks(buffer.getChannelData(0), 40), durationSec: buffer.duration };
  }
}

/** Downsample to n bars (0..1) for waveform display. */
export function peaks(samples: Float32Array, n: number): number[] {
  const size = Math.max(1, Math.floor(samples.length / n));
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (let j = i * size; j < Math.min(samples.length, (i + 1) * size); j++) m = Math.max(m, Math.abs(samples[j]));
    out.push(m);
  }
  const max = Math.max(...out, 1e-6);
  return out.map((v) => v / max);
}

/** Archive master: mono PCM WAV, 24-bit by default (docs/content-inventory.md §4.3). */
export function encodeWav(samples: Float32Array, sampleRate: number, bits: 16 | 24 = 24): Blob {
  const bytes = bits / 8;
  const data = samples.length * bytes;
  const buf = new ArrayBuffer(44 + data);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + data, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * bytes, true);
  v.setUint16(32, bytes, true); v.setUint16(34, bits, true); str(36, 'data'); v.setUint32(40, data, true);
  let o = 44;
  for (const s of samples) {
    const x = Math.max(-1, Math.min(1, s));
    if (bits === 16) { v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
    else {
      const n = Math.round(x < 0 ? x * 0x800000 : x * 0x7fffff);
      v.setUint8(o, n & 0xff); v.setUint8(o + 1, (n >> 8) & 0xff); v.setUint8(o + 2, (n >> 16) & 0xff); o += 3;
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

/** Trim leading/trailing silence below threshold, keeping a short pad. */
export function trimSilence(samples: Float32Array, sampleRate: number, threshold = 0.02, padSec = 0.12): Float32Array {
  let a = 0, b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < threshold) a++;
  while (b > a && Math.abs(samples[b]) < threshold) b--;
  const pad = Math.round(padSec * sampleRate);
  return samples.slice(Math.max(0, a - pad), Math.min(samples.length, b + pad));
}
