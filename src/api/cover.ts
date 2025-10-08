import { Request, Response } from 'express';
import { generateCover } from '../generators/cover';

export async function handleCover(req: Request, res: Response) {
  try {
    const seed = req.query.seed as string || '0';
    const page = parseInt(req.query.page as string) || 0;
    const index = parseInt(req.query.index as string) || 0;
    const title = req.query.title as string || 'Unknown';
    const artist = req.query.artist as string || 'Unknown';
    
    const coverBuffer = await generateCover(seed, page, index, title, artist);
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=31536000'); 
    res.send(coverBuffer);
  } catch (error) {
    console.error('Error in /api/cover:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
