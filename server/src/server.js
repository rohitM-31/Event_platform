import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';

await connectDB(config.mongoUri);

createApp().listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`);
});
