import express from 'express';
import cors from 'cors';
import { handleBatch } from './api/batch';
import { handleCover } from './api/cover';
import { handlePreview } from './api/preview';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/batch', handleBatch);
app.get('/api/cover', handleCover);
app.get('/api/preview', handlePreview);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    message: 'Music Showcase API is running'
  });
});

app.listen(PORT, () => {
  console.log(`🎵 Music Showcase Server running on http://localhost:${PORT}`);
  console.log(`📍 Localization handled on frontend`);
});
