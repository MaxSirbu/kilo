let context: AudioContext | undefined;

/** Two short notes, made here so there is no sound file to load. */
export function chime() {
  try {
    context ??= new AudioContext();
    const start = context.currentTime + 0.02;
    for (const [at, pitch] of [
      [0, 880],
      [0.18, 1175],
    ] as const) {
      const note = context.createOscillator();
      const volume = context.createGain();
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0, start + at);
      volume.gain.linearRampToValueAtTime(0.35, start + at + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.001, start + at + 0.32);
      note.connect(volume).connect(context.destination);
      note.start(start + at);
      note.stop(start + at + 0.34);
    }
  } catch {
    // Without sound the rest still ends on the screen.
  }
}
