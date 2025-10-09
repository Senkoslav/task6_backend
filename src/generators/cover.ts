import sharp from 'sharp';
import type { PRNG } from 'seedrandom';
import { combineSeed, createSeededRNG, randomInt } from '../utils/seed';

const COVER_SIZE = 400;

function randomColor(rng: PRNG): { r: number; g: number; b: number } {
  return {
    r: randomInt(rng, 0, 255),
    g: randomInt(rng, 0, 255),
    b: randomInt(rng, 0, 255)
  };
}

export async function generateCover(
  userSeed: string | number,
  page: number,
  index: number,
  title: string,
  artist: string
): Promise<Buffer> {
  const coverSeed = combineSeed(userSeed, page, index, 200000);
  const rng = createSeededRNG(coverSeed);
  
  const color1 = randomColor(rng);
  const color2 = randomColor(rng);
  
  const svg = `
    <svg width="${COVER_SIZE}" height="${COVER_SIZE}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgb(${color1.r},${color1.g},${color1.b});stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgb(${color2.r},${color2.g},${color2.b});stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background gradient -->
      <rect width="${COVER_SIZE}" height="${COVER_SIZE}" fill="url(#grad)" />
      
      <!-- Geometric shapes -->
      ${Array.from({ length: randomInt(rng, 3, 8) }).map(() => {
        const shapeColor = randomColor(rng);
        const x = randomInt(rng, 0, COVER_SIZE);
        const y = randomInt(rng, 0, COVER_SIZE);
        const size = randomInt(rng, 30, 100);
        const shapeType = randomInt(rng, 0, 2);
        
        if (shapeType === 0) {
          return `<circle cx="${x}" cy="${y}" r="${size}" fill="rgb(${shapeColor.r},${shapeColor.g},${shapeColor.b})" opacity="0.3" />`;
        } else if (shapeType === 1) {
          return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="rgb(${shapeColor.r},${shapeColor.g},${shapeColor.b})" opacity="0.3" />`;
        } else {
          return `<polygon points="${x},${y} ${x + size},${y} ${x + size/2},${y + size}" fill="rgb(${shapeColor.r},${shapeColor.g},${shapeColor.b})" opacity="0.3" />`;
        }
      }).join('\n')}
      
      <!-- Text overlay -->
      <rect x="0" y="${COVER_SIZE - 120}" width="${COVER_SIZE}" height="120" fill="rgba(0,0,0,0.4)" />
      
      <!-- Title -->
      <text x="${COVER_SIZE / 2}" y="${COVER_SIZE - 80}" 
            font-family="Arial, sans-serif" font-size="28" font-weight="bold" 
            fill="white" text-anchor="middle" dominant-baseline="middle">
        ${title.length > 20 ? title.substring(0, 20) + '...' : title}
      </text>
      
      <!-- Artist -->
      <text x="${COVER_SIZE / 2}" y="${COVER_SIZE - 45}" 
            font-family="Arial, sans-serif" font-size="20" 
            fill="white" text-anchor="middle" dominant-baseline="middle">
        ${artist.length > 25 ? artist.substring(0, 25) + '...' : artist}
      </text>
    </svg>
  `;
  
  return sharp(Buffer.from(svg))
    .png()
    .toBuffer();
}
