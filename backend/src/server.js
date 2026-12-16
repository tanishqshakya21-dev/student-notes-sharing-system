const app = require('./app');
const db = require('./config/db');
const { PORT } = require('./config/env');

db.query('SELECT 1').then(() => {
  app.listen(PORT, () => console.log(`Student Notes Sharing System running at http://localhost:${PORT}`));
}).catch((e) => {
  console.error('Cannot connect to MySQL:', e.message, '\nCheck backend/.env and run: npm run db:init');
  process.exit(1);
});
