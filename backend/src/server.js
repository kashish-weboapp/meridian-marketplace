import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = process.env.PORT || 5000;
try {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  await connectDatabase();
  app.listen(port, () => console.log(`Meridian API listening on port ${port}`));
} catch (error) {
  console.error('Unable to start API:', error.message);
  process.exit(1);
}
