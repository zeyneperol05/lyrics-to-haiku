import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { browserName: 'chromium', channel: process.env.CI ? undefined : 'chrome' },
  webServer: [
    {command: 'node dist/server.js', url:'http://127.0.0.1:39170', env:{PORT:'39170',OPENAI_API_KEY:''}},
    {command:'python3 -m http.server 39171 --bind 127.0.0.1 --directory dist/client',url:'http://127.0.0.1:39171'}
  ]
});
