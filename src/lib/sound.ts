// Soundtrack & slide transition audio controller
class SoundEngine {
  private audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  public enabled = false;
  private targetVolume = 0.55;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      const el = new Audio("/audio/theme.aac");
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      this.audio = el;
    }
    return this.audio;
  }

  private fadeTo(target: number, durationMs = 700, onDone?: () => void) {
    const audio = this.audio;
    if (!audio || typeof window === "undefined") return;

    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const startVol = audio.volume;
    const steps = 20;
    const stepMs = Math.max(16, durationMs / steps);
    let currentStep = 0;

    this.fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * ratio));
      if (ratio >= 1) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        onDone?.();
      }
    }, stepMs);
  }

  /** Call inside a click handler (e.g. Unwrap button) to unlock & start soundtrack */
  public startMusic() {
    const audio = this.ensureAudio();
    if (!audio) return;
    this.enabled = true;
    audio.muted = false;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise
        .then(() => {
          this.fadeTo(this.targetVolume, 900);
        })
        .catch(() => {
          // Browser blocked autoplay; user can unmute with top-right speaker icon
          this.enabled = false;
        });
    }
  }

  public stopMusic() {
    if (!this.audio) return;
    this.enabled = false;
    this.fadeTo(0, 450, () => {
      if (this.audio) {
        this.audio.pause();
        this.audio.currentTime = 0;
      }
    });
  }

  public toggle(): boolean {
    const audio = this.ensureAudio();
    if (!audio) return false;

    if (this.enabled) {
      this.enabled = false;
      this.fadeTo(0, 300, () => {
        audio.pause();
      });
    } else {
      this.enabled = true;
      audio.muted = false;
      audio
        .play()
        .then(() => this.fadeTo(this.targetVolume, 450))
        .catch(() => {
          this.enabled = false;
        });
    }
    return this.enabled;
  }

  public playSlideTransition(_stepIndex: number) {
    // Keep the soundtrack clean without synthetic beeps over the song
    void _stepIndex;
  }
}

export const soundEngine = new SoundEngine();
