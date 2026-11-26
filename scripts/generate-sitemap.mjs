import fs from 'fs';
const base=(process.env.VITE_SITE_URL||'https://your-domain.com').replace(/\/$/,'');
const src=fs.readFileSync('src/config/tools.ts','utf8');
const slugs=[...src.matchAll(/slug:\s*'([^']+)'/g)].map(m=>m[1]);
const urls=['','/about','/contact','/privacy','/terms',...slugs.map(s=>'/tools/'+s)];
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`<url><loc>${base}${u}</loc></url>`).join('\n')+'\n</urlset>\n');
fs.writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
console.log('sitemap:',urls.length,'urls');
