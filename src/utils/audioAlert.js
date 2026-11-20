// Synthesizer Web Audio API sound alerts for Indian Railways ITMS
class AudioAlertService {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = false; // default muted to prevent surprise sound
  }

  init() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
  }

  toggleSound(enabled) {
    this.soundEnabled = enabled !== undefined ? enabled : !this.soundEnabled;
    if (this.soundEnabled) {
      this.init();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      this.playBeep(880, 0.1, 'sine');
    }
    return this.soundEnabled;
  }

  playBeep(freq = 600, duration = 0.15, type = 'sine') {
    if (!this.soundEnabled) return;
    try {
      this.init();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // Audio autoplay policy handled silently
    }
  }

  playCriticalAlert() {
    if (!this.soundEnabled) return;
    this.playBeep(920, 0.12, 'square');
    setTimeout(() => this.playBeep(1150, 0.15, 'sawtooth'), 140);
  }

  playWarningBeep() {
    if (!this.soundEnabled) return;
    this.playBeep(700, 0.12, 'sine');
  }
}

export const audioAlert = new AudioAlertService();
