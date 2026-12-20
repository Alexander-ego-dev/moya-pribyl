import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({base:process.env.BASE_PATH || '/',plugins:[react(),tailwind(),VitePWA({registerType:'prompt',includeAssets:['apple-touch-icon-v2.png','icon-192-v2.png'],manifest:{name:'M&M',short_name:'M&M',lang:'ru',description:'Личный учёт доходов, расходов и целей',theme_color:'#151019',background_color:'#151019',display:'standalone',start_url:'.',scope:'.',icons:[{src:'icon-192-v2.png',sizes:'192x192',type:'image/png'},{src:'icon-512-v2.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icon-maskable-v2.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},workbox:{globPatterns:['**/*.{js,css,html,png,svg,webp,woff,webmanifest}'],maximumFileSizeToCacheInBytes:3000000}})]});

