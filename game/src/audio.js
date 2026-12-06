// Every sound the game makes, from one oscillator: no audio files, no network, nothing to
// load. The context is created on the first user gesture, so the game stays silent until played.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = false;
      }
    }
    return context || null;
  }

  /** One short tone: frequency in Hz, length in seconds, quiet sine or triangle wave. */
  function tone(frequency, seconds, type, when, volume) {
    const audio = ensure();
    if (audio === null) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, audio.currentTime + when);
    gain.gain.linearRampToValueAtTime(volume || 0.08, audio.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(audio.currentTime + when);
    oscillator.stop(audio.currentTime + when + seconds + 0.05);
  }

  return {
    unlock() {
      tone(150, 0.18, 'triangle', 0, 0.12);
      tone(520, 0.09, 'sine', 0.14, 0.08);
    },
    click() {
      tone(660, 0.06, 'sine', 0, 0.05);
    },
    pickup() {
      tone(523, 0.1, 'sine', 0, 0.08);
      tone(784, 0.14, 'sine', 0.09, 0.08);
    },
    light() {
      tone(392, 0.12, 'sine', 0, 0.07);
      tone(523, 0.12, 'sine', 0.1, 0.07);
      tone(659, 0.2, 'sine', 0.2, 0.07);
    },
    ending() {
      [523, 659, 784, 1047].forEach((frequency, index) => tone(frequency, 0.28, 'sine', index * 0.16, 0.08));
    },
    purr() {
      tone(98, 0.25, 'triangle', 0, 0.06);
      tone(98, 0.25, 'triangle', 0.28, 0.05);
    },
  };
}
