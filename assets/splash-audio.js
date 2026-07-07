/**
 * What An Adventure Games — Splash Screen Audio Synthesizer
 * 
 * Procedural audio engine using the Web Audio API.
 * Synthesizes:
 *  - Organic wind whooshes for the compass needle spin
 *  - Magical high-frequency chime pings for the sparkles
 *  - Warm string synthesizer swells
 *  - Steel-string acoustic guitar arpeggios (G - C - G/B - D progression)
 *  - Playful wooden ocarina melody (E5 -> D5 -> G5)
 *  - White-noise transition high-pass sweep
 */

class SplashAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.feedbackGain = null;
    this.delayFilter = null;
    this.isMuted = false;
    this.hasPlayed = false;
  }

  init() {
    if (this.ctx) return;
    
    // Create Audio Context
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    // Create Master Gain Node
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 1;
    this.masterGain.connect(this.ctx.destination);
    
    // Setup Global Ambient Delay/Reverb Effect
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.35; // 350ms delay time
    
    this.feedbackGain = this.ctx.createGain();
    this.feedbackGain.gain.value = 0.35; // 35% feedback
    
    this.delayFilter = this.ctx.createBiquadFilter();
    this.delayFilter.type = 'lowpass';
    this.delayFilter.frequency.value = 1600; // Warm, non-harsh echoes
    
    // Connect Delay Loop
    this.delayNode.connect(this.delayFilter);
    this.delayFilter.connect(this.feedbackGain);
    this.feedbackGain.connect(this.delayNode);
    
    // Connect Delay to master gain
    this.delayNode.connect(this.masterGain);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      // Smooth volume fade for mute/unmute to prevent audio clicks
      const targetVolume = this.isMuted ? 0 : 1;
      this.masterGain.gain.setTargetAtTime(targetVolume, this.ctx.currentTime, 0.08);
    }
    return this.isMuted;
  }

  playSequence() {
    if (this.hasPlayed) return;
    this.init();
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this.runAudioTimeline();
      });
    } else {
      this.runAudioTimeline();
    }
  }

  runAudioTimeline() {
    this.hasPlayed = true;
    const now = this.ctx.currentTime;

    // 1. Wind Whoosh (0.0s - 1.4s)
    this.synthesizeWind(now, 1.4);

    // 2. String Synthesizer Swell (1.2s - 4.2s)
    // Plays a warm G major triad (G3, D4, B4)
    this.synthesizeStringSwell(now + 1.2, 3.0, [196.00, 293.66, 493.88]);

    // 3. Sparkle Chime Pings (1.2s - 1.8s)
    // Synchronized with the CSS sparkle particle delays
    const sparkleTimes = [1.2, 1.4, 1.3, 1.5, 1.6, 1.7];
    const sparkleFreqs = [2400, 2800, 2600, 3100, 2900, 3400];
    sparkleTimes.forEach((delay, idx) => {
      this.playChimePing(now + delay, sparkleFreqs[idx]);
    });

    // 4. Acoustic Guitar Arpeggiated Chords (1.5s - 4.2s)
    // Tempo: 110 BPM (approx 545ms per beat). Progression: G - C - G/B - D
    
    // G Major Chord (starts at 1.5s)
    this.playGuitarPluck(now + 1.5, 196.00, 0.22); // G3
    this.playGuitarPluck(now + 1.65, 246.94, 0.20); // B3
    this.playGuitarPluck(now + 1.8, 293.66, 0.18); // D4
    this.playGuitarPluck(now + 1.95, 392.00, 0.18); // G4

    // C Major Chord (starts at 2.2s)
    this.playGuitarPluck(now + 2.2, 130.81, 0.22); // C3 (root)
    this.playGuitarPluck(now + 2.35, 196.00, 0.20); // G3
    this.playGuitarPluck(now + 2.5, 261.63, 0.18); // C4
    this.playGuitarPluck(now + 2.65, 329.63, 0.18); // E4

    // G/B Chord (starts at 2.9s)
    this.playGuitarPluck(now + 2.9, 123.47, 0.22); // B2 (bass)
    this.playGuitarPluck(now + 3.05, 196.00, 0.20); // G3
    this.playGuitarPluck(now + 3.2, 246.94, 0.18); // B3
    this.playGuitarPluck(now + 3.35, 293.66, 0.18); // D4

    // D Major Chord (starts at 3.6s)
    this.playGuitarPluck(now + 3.6, 146.83, 0.22); // D3 (root)
    this.playGuitarPluck(now + 3.75, 220.00, 0.20); // A3
    this.playGuitarPluck(now + 3.9, 293.66, 0.18); // D4
    this.playGuitarPluck(now + 4.05, 369.99, 0.18); // F#4

    // 5. Wooden Ocarina Lead Melody (2.5s - 4.3s)
    // Melody: E5 (2.5s) -> D5 (2.8s) -> G5 (3.1s, resolves and sustains)
    this.playOcarinaNote(now + 2.5, 0.35, 659.25, 0.18); // E5
    this.playOcarinaNote(now + 2.8, 0.35, 587.33, 0.16); // D5
    this.playOcarinaNote(now + 3.1, 1.20, 783.99, 0.18); // G5 (resolves to root)

    // 6. Transition High-Pass Sweep (4.2s - 5.0s)
    this.playTransitionSweep(now + 4.2, 0.8);
  }

  synthesizeWind(startTime, duration) {
    // Generate organic brown noise for deeper whip whoosh texture
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Integrate white noise to create brown noise spectrum (softer high end)
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 4.0; // Amortize attenuation
    }
    
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const windGain = this.ctx.createGain();
    const bandpassFilter = this.ctx.createBiquadFilter();
    
    bandpassFilter.type = 'bandpass';
    bandpassFilter.Q.value = 2.5; // Moderate resonance for clean wind tone
    
    // Whoosh acceleration pitch/frequency sweep
    bandpassFilter.frequency.setValueAtTime(180, startTime);
    bandpassFilter.frequency.exponentialRampToValueAtTime(750, startTime + 0.6);
    bandpassFilter.frequency.exponentialRampToValueAtTime(140, startTime + duration);
    
    // Whoosh volume envelope
    windGain.gain.setValueAtTime(0, startTime);
    windGain.gain.linearRampToValueAtTime(0.55, startTime + 0.6); // Accel peak
    windGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    
    noiseNode.connect(bandpassFilter);
    bandpassFilter.connect(windGain);
    windGain.connect(this.masterGain);
    
    noiseNode.start(startTime);
    noiseNode.stop(startTime + duration);
  }

  synthesizeStringSwell(startTime, duration, freqs) {
    const swellGain = this.ctx.createGain();
    swellGain.gain.setValueAtTime(0, startTime);
    swellGain.gain.linearRampToValueAtTime(0.08, startTime + duration * 0.5); // Peak swell at 3.0s
    swellGain.gain.linearRampToValueAtTime(0, startTime + duration); // Soft decay
    swellGain.connect(this.masterGain);
    
    freqs.forEach(freq => {
      // Create detuned sawtooth pair to synthesize rich chorus/strings effect
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lowpassFilter = this.ctx.createBiquadFilter();
      
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq - 1.2, startTime);
      
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq + 1.2, startTime);
      
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.setValueAtTime(180, startTime);
      lowpassFilter.frequency.exponentialRampToValueAtTime(950, startTime + duration * 0.5);
      lowpassFilter.frequency.exponentialRampToValueAtTime(120, startTime + duration);
      
      osc1.connect(lowpassFilter);
      osc2.connect(lowpassFilter);
      lowpassFilter.connect(swellGain);
      
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration);
      osc2.stop(startTime + duration);
    });
  }

  playChimePing(time, freq) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.5, time); // Pure chime third/fifth overtone
    
    chimeGain.gain.setValueAtTime(0, time);
    chimeGain.gain.linearRampToValueAtTime(0.12, time + 0.005); // Snap pluck
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);
    
    osc1.connect(chimeGain);
    osc2.connect(chimeGain);
    chimeGain.connect(this.masterGain);
    if (this.delayNode) chimeGain.connect(this.delayNode); // Magical chime echoes
    
    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.3);
    osc2.stop(time + 0.3);
  }

  playGuitarPluck(time, freq, volume) {
    const osc = this.ctx.createOscillator();
    const harmonicOsc = this.ctx.createOscillator();
    const pluckGain = this.ctx.createGain();
    const lowpassFilter = this.ctx.createBiquadFilter();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    
    // High overtone to represent bright steel string ring
    harmonicOsc.type = 'sine';
    harmonicOsc.frequency.setValueAtTime(freq * 2.003, time); // Octave + detune
    
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(2600, time);
    lowpassFilter.frequency.exponentialRampToValueAtTime(320, time + 1.2); // Tone warms up as it decays
    
    pluckGain.gain.setValueAtTime(0, time);
    pluckGain.gain.linearRampToValueAtTime(volume, time + 0.012); // Fast pluck attack
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, time + 1.8); // Long decay
    
    osc.connect(lowpassFilter);
    harmonicOsc.connect(lowpassFilter);
    lowpassFilter.connect(pluckGain);
    pluckGain.connect(this.masterGain);
    if (this.delayNode) pluckGain.connect(this.delayNode); // Send to reverb delay
    
    osc.start(time);
    harmonicOsc.start(time);
    osc.stop(time + 1.9);
    harmonicOsc.stop(time + 1.9);
  }

  playOcarinaNote(time, duration, freq, volume) {
    const osc = this.ctx.createOscillator();
    const lowpassFilter = this.ctx.createBiquadFilter();
    const noteGain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    
    // Add natural 5.2Hz ocarina vibrato
    const vibratoOsc = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    vibratoOsc.frequency.setValueAtTime(5.2, time);
    vibratoGain.gain.setValueAtTime(freq * 0.006, time); // Gentle pitch wobble
    
    vibratoOsc.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);
    
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(freq * 1.35, time); // Removes higher triangle harmonics for pure tone
    
    noteGain.gain.setValueAtTime(0, time);
    noteGain.gain.linearRampToValueAtTime(volume, time + 0.07); // Smooth flute-like attack
    noteGain.gain.setValueAtTime(volume, time + duration - 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    
    osc.connect(lowpassFilter);
    lowpassFilter.connect(noteGain);
    noteGain.connect(this.masterGain);
    if (this.delayNode) noteGain.connect(this.delayNode);
    
    vibratoOsc.start(time);
    osc.start(time);
    vibratoOsc.stop(time + duration);
    osc.stop(time + duration);
  }

  playTransitionSweep(time, duration) {
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Generate white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    
    const sweepGain = this.ctx.createGain();
    const highpassFilter = this.ctx.createBiquadFilter();
    
    highpassFilter.type = 'highpass';
    highpassFilter.frequency.setValueAtTime(600, time);
    highpassFilter.frequency.exponentialRampToValueAtTime(9500, time + duration);
    
    sweepGain.gain.setValueAtTime(0, time);
    sweepGain.gain.linearRampToValueAtTime(0.035, time + 0.08); // Quiet, subtle sweep
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    
    noiseSource.connect(highpassFilter);
    highpassFilter.connect(sweepGain);
    sweepGain.connect(this.masterGain);
    
    noiseSource.start(time);
    noiseSource.stop(time + duration);
  }
}

// Instantiate globally to allow hooks from HTML5 UI
window.splashAudio = new SplashAudioEngine();
