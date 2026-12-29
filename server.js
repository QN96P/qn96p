import express from 'express';
import { fileURLToPath } from 'node:url';
import { homePage, notFoundPage } from './src/page.js';

const app = express();
app.disable('x-powered-by');
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url)), { maxAge: '1d' }));

app.get('/', (req, res) => res.send(homePage('vi')));
app.get('/en', (req, res) => res.send(homePage('en')));
app.use((req, res) => res.status(404).send(notFoundPage()));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Web đang chạy ở http://localhost:${port}`));
