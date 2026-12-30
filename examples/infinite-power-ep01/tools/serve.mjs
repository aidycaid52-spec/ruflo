import { serve } from './server.mjs'; const s = await serve(+(process.env.PORT || 8080)); console.log(`Preview: http://127.0.0.1:${s.address().port}/`);
