import {defineConfig,devices} from '@playwright/test';

const origin='http://127.0.0.1:4173';
const path=process.env.BASE_PATH || '/';
const baseURL=new URL(path.endsWith('/') ? path : path+'/',origin).href;
const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

export default defineConfig({
 testDir:'./e2e',
 workers:1,
 // Multi-step mobile WebKit scenarios can take over 30 s on a hosted runner.
 timeout:60_000,
 use:{baseURL,timezoneId:'UTC',acceptDownloads:true,actionTimeout:12_000,navigationTimeout:15_000,trace:'retain-on-failure'},
 projects:[
  {name:'mobile-chromium',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',browserName:'chromium',
    ...(executablePath ? {launchOptions:{executablePath}} : {})}},
  {name:'mobile-webkit',use:{...devices['iPhone 13'],browserName:'webkit'}},
 ],
 webServer:{command:'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort',
   url:baseURL,reuseExistingServer:!process.env.CI},
 reporter:'list',
});
