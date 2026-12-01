const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', project: 'Accommodation in Boac, Marinduque' });
});

app.get('/api/hotels', (req, res) => {
  res.sendFile(path.join(__dirname, 'data', 'hotels.json'));
});

app.listen(PORT, HOST, () => {
  console.log(`Accommodation site running at http://${HOST}:${PORT}`);
});
