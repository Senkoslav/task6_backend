import { Request, Response } from 'express';
import { generateAudioPreview } from '../generators/music';

export function handlePreview(req: Request, res: Response) {
  try {
    const seed = req.query.seed as string || '0';
    const page = parseInt(req.query.page as string) || 0;
    const index = parseInt(req.query.index as string) || 0;
    
    const audioBuffer = generateAudioPreview(seed, page, index);
    const fileSize = audioBuffer.length;
    
    const range = req.headers.range;
    
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = (end - start) + 1;
      
      res.status(206); 
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', chunkSize.toString());
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      
      res.send(audioBuffer.slice(start, end + 1));
    } else {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', fileSize.toString());
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      res.send(audioBuffer);
    }
  } catch (error) {
    console.error('Error in /api/preview:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
