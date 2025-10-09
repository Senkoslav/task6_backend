import type { PRNG } from 'seedrandom';
import { combineSeed, createSeededRNG, randomInt } from '../utils/seed';

const SAMPLE_RATE = 44100;
const DURATION = 5; 
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;

function generateMelody(rng: PRNG, samples: number): Float32Array {
  const melody = new Float32Array(samples);
  
  const notes = [
    261.63,
    293.66, 
    329.63, 
    349.23, 
    392.00, 
    440.00, 
    493.88, 
    523.25  
  ];
  
  const melodyNotes = [
    notes[randomInt(rng, 0, notes.length - 1)],
    notes[randomInt(rng, 0, notes.length - 1)],
    notes[randomInt(rng, 0, notes.length - 1)],
    notes[randomInt(rng, 0, notes.length - 1)]
  ];
  
  const noteDuration = samples / 4;
  
  for (let i = 0; i < samples; i++) {
    const noteIndex = Math.floor(i / noteDuration);
    const frequency = melodyNotes[noteIndex];
    const t = i / SAMPLE_RATE;
    
    const noteProgress = (i % noteDuration) / noteDuration;
    let envelope = 1.0;
    if (noteProgress < 0.1) {
      envelope = noteProgress / 0.1;
    } else if (noteProgress > 0.8) {
      envelope = (1.0 - noteProgress) / 0.2; 
    }
    
    melody[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
  }
  
  return melody;
}

function generateBass(rng: PRNG, samples: number): Float32Array {
  const bass = new Float32Array(samples);
  
  const bassNotes = [
    130.81,
    146.83, 
    164.81,
    174.61  
  ];
  
  const bassPattern = [
    bassNotes[randomInt(rng, 0, bassNotes.length - 1)],
    bassNotes[randomInt(rng, 0, bassNotes.length - 1)]
  ];
  
  const noteDuration = samples / 2;
  
  for (let i = 0; i < samples; i++) {
    const noteIndex = Math.floor(i / noteDuration);
    const frequency = bassPattern[noteIndex];
    const t = i / SAMPLE_RATE;
    
    bass[i] = Math.sin(2 * Math.PI * frequency * t) * 0.2;
  }
  
  return bass;
}

function generatePercussion(rng: PRNG, samples: number): Float32Array {
  const percussion = new Float32Array(samples);
  const beatInterval = SAMPLE_RATE / 2;
  
  for (let i = 0; i < samples; i++) {
    if (i % beatInterval < 1000) {
      
      const decay = Math.exp(-i % beatInterval / 200);
      percussion[i] = (rng() - 0.5) * decay * 0.3;
    }
  }
  
  return percussion;
}

function mixTracks(...tracks: Float32Array[]): Float32Array {
  const samples = tracks[0].length;
  const mixed = new Float32Array(samples);
  
  for (let i = 0; i < samples; i++) {
    let sum = 0;
    for (const track of tracks) {
      sum += track[i];
    }
    mixed[i] = Math.max(-1, Math.min(1, sum / tracks.length));
  }
  
  return mixed;
}

function floatTo16BitPCM(float32Array: Float32Array): Int16Array {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return int16Array;
}

function createWavHeader(dataSize: number): Buffer {
  const header = Buffer.alloc(44);
  
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);

  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); 
  header.writeUInt16LE(CHANNELS, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * CHANNELS * BITS_PER_SAMPLE / 8, 28); 
  header.writeUInt16LE(CHANNELS * BITS_PER_SAMPLE / 8, 32); 
  header.writeUInt16LE(BITS_PER_SAMPLE, 34);
  
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  
  return header;
}

export function generateAudioPreview(
  userSeed: string | number,
  page: number,
  index: number
): Buffer {
  const audioSeed = combineSeed(userSeed, page, index, 100000);
  const rng = createSeededRNG(audioSeed);
  
  const samples = SAMPLE_RATE * DURATION;
  
  const melody = generateMelody(rng, samples);
  const bass = generateBass(rng, samples);
  const percussion = generatePercussion(rng, samples);
  
  const mixed = mixTracks(melody, bass, percussion);
  
  const pcm = floatTo16BitPCM(mixed);
  
  const dataSize = pcm.length * 2;
  const header = createWavHeader(dataSize);
  const data = Buffer.from(pcm.buffer);
  
  return Buffer.concat([header, data]);
}
