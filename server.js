const express = require('express');
const cors = require('cors');
const { execFile } = require('child_process');
const app = express();
app.use(cors());

app.get('/api/analyze', (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'Missing url' });
  execFile('yt-dlp', ['--dump-json', '--no-playlist', url], (err, stdout) => {
    if (err) return res.status(500).json({ error: 'yt-dlp failed' });
    try {
      const info = JSON.parse(stdout);
      const dur = Math.max(20, info.duration || 60);
      const seg = Math.floor(dur / 4);
      const clips = [0, 1, 2, 3].map(i => ({
        id: i + 1,
        title: `#${i + 1} Viral Moment`,
        category: ['Hook', 'Climax', 'Plot Twist', 'Finale'][i],
        score: 96 - i * 3,
        start: i * seg,
        end: Math.min(dur, (i + 1) * seg),
        hook: (info.title || 'VIRAL CLIP').slice(0, 28).toUpperCase(),
        captions: [{ start: 0.2, end: 4.0, text: info.title || 'Viral highlight!' }],
        sfx: [{ time: 0.3, type: 'whoosh', label: 'Intro Whoosh' }]
      }));
      res.json({ clips });
    } catch (e) {
      res.status(500).json({ error: 'Parse error' });
    }
  });
});

app.listen(process.env.PORT || 3000, () => console.log('ViralClip backend ready'));
