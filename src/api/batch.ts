import { Request, Response } from 'express';
import { combineSeed, createSeededRNG, randomInt, calculateLikes } from '../utils/seed';

export interface Track {
  id: string;
  index: number;
  titleIndex: number;
  artistIndex: number;
  albumIndex: number;
  genreIndex: number;
  reviewTemplateIndex: number;
  likes: number;
}

function generateTrack(
  userSeed: string | number,
  page: number,
  index: number,
  likesParam: number
): Track {
  const titleSeed = combineSeed(userSeed, page, index, 1000);
  const artistSeed = combineSeed(userSeed, page, index, 2000);
  const albumSeed = combineSeed(userSeed, page, index, 3000);
  const genreSeed = combineSeed(userSeed, page, index, 4000);
  const reviewSeed = combineSeed(userSeed, page, index, 5000);
  
  const titleRng = createSeededRNG(titleSeed);
  const artistRng = createSeededRNG(artistSeed);
  const albumRng = createSeededRNG(albumSeed);
  const genreRng = createSeededRNG(genreSeed);
  const reviewRng = createSeededRNG(reviewSeed);

  const titleIndex = randomInt(titleRng, 0, 39);
  const artistIndex = randomInt(artistRng, 0, 39);
  const albumIndex = randomInt(albumRng, 0, 39);
  const genreIndex = randomInt(genreRng, 0, 17);
  const reviewTemplateIndex = randomInt(reviewRng, 0, 9);
  
  const likes = calculateLikes(userSeed, index, likesParam);
  
  const id = `${userSeed}-${page}-${index}`;
  
  return {
    id,
    index,
    titleIndex,
    artistIndex,
    albumIndex,
    genreIndex,
    reviewTemplateIndex,
    likes
  };
}

export function handleBatch(req: Request, res: Response) {
  try {
    const seed = req.query.seed as string || '0';
    const page = parseInt(req.query.page as string) || 0;
    const perPage = parseInt(req.query.perPage as string) || 20;
    const likes = parseFloat(req.query.likes as string) || 5;
    
    if (page < 0) {
      return res.status(400).json({ error: 'Page must be non-negative' });
    }
    
    if (perPage < 1 || perPage > 100) {
      return res.status(400).json({ error: 'perPage must be between 1 and 100' });
    }
    
    if (likes < 0 || likes > 10) {
      return res.status(400).json({ error: 'likes must be between 0 and 10' });
    }
    
    const tracks: Track[] = [];
    for (let i = 0; i < perPage; i++) {
      tracks.push(generateTrack(seed, page, i, likes));
    }
    
    res.json({
      tracks,
      page,
      perPage,
      seed,
      likes
    });
  } catch (error) {
    console.error('Error in /api/batch:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
