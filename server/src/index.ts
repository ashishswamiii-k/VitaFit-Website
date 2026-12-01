import 'dotenv/config';
import { createApp } from './app.js';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 5000);

const app = createApp();

app.listen(PORT, HOST, () => {
  console.log(`🌿 VitaFit 3.0 Offline API running at http://${HOST}:${PORT}`);
});
