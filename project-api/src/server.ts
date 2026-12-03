import { createApp } from './app.js';
import { env } from './configs/env.js';

createApp().listen(env.port, () => {
  console.log(`API chạy tại http://localhost:${env.port}/api`);
});
