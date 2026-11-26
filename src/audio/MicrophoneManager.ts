export type MicErrorKind = 'denied' | 'none' | 'unsupported' | 'unknown';
export class MicError extends Error {
  constructor(public kind: MicErrorKind, message: string) { super(message); }
}

/** Microphone → smoothed loudness (0..1). Knows nothing about Phaser or React. */
export class MicrophoneManager {
  sensitivity = 1;            // multiplier; raise it if the bird doesn't climb enough
  private readonly noiseGate = 0.01;
  private readonly gain = 10; // maps typical loud-singing RMS (~0.1) to ~1
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private buf = new Float32Array(1024);
  private smoothed = 0;
  private last = performance.now();

  get active() { return !!this.stream; }

  async start(): Promise<void> {
    this.stop();
    if (!navigator.mediaDevices?.getUserMedia) throw new MicError('unsupported', 'This browser cannot access a microphone (HTTPS or localhost is required).');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
    } catch (e) {
      const n = (e as DOMException).name;
      if (n === 'NotAllowedError' || n === 'SecurityError') throw new MicError('denied', 'Microphone access was blocked. Allow it in your browser’s address bar, then try again.');
      if (n === 'NotFoundError' || n === 'OverconstrainedError') throw new MicError('none', 'No microphone found. Plug one in and try again.');
      throw new MicError('unknown', 'Could not start the microphone. Is another app using it?');
    }
    this.ctx = new AudioContext();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0;
    this.ctx.createMediaStreamSource(this.stream).connect(this.analyser); // not routed to speakers
    await this.ctx.resume();
  }

  private rms(): number {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0;
    for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
    return Math.sqrt(s / this.buf.length);
  }

  /** Normalised, gated, smoothed volume 0..1 (fast attack, slower release). */
  getVolume(): number {
    const now = performance.now();
    const dt = Math.min(now - this.last, 100);
    this.last = now;
    const target = Math.min(1, Math.max(0, (this.rms() - this.noiseGate) * this.gain * this.sensitivity));
    const tau = target > this.smoothed ? 50 : 150;
    this.smoothed += (target - this.smoothed) * (1 - Math.exp(-dt / tau));
    return this.smoothed;
  }

  stop() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close().catch(() => {});
    this.stream = null; this.ctx = null; this.analyser = null; this.smoothed = 0;
  }
}
