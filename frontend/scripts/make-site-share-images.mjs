// Regenerate the three site-wide share cards after a brand or domain change.
// npm install --no-save --package-lock=false sharp
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const logo=Buffer.from(await readFile(new URL('../public/favicon.svg',import.meta.url))).toString('base64');
const copy={
  fr:{area:'MONTRÉAL ET LE QUÉBEC',title:['Cherchez un bien.','Publiez le vôtre.'],text:['Une plateforme pour les propriétaires','et les courtiers.'],cta:'Découvrir la plateforme'},
  en:{area:'MONTRÉAL AND QUÉBEC',title:['Find a property.','List yours.'],text:['A platform for property owners','and brokers.'],cta:'Discover the platform'},
  zh:{area:'蒙特利尔及魁北克',title:['寻找理想房源。','发布您的物业。'],text:['面向房东和经纪人的','房源发布平台。'],cta:'了解平台'},
};
const font="Arial, 'Microsoft YaHei', 'SimHei', sans-serif";
for(const [lang,c] of Object.entries(copy)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#f5f6f0"/>
    <circle cx="1180" cy="170" r="143" fill="none" stroke="#f4d7b4" stroke-width="2"/>
    <image href="data:image/svg+xml;base64,${logo}" x="56" y="38" width="72" height="72"/>
    <g font-family="${font}" fill="#123f3e">
      <text x="150" y="87" font-size="39" font-weight="700">Maison à vendre QC</text>
      <path d="M56 134H1144" stroke="#c6d6cc" stroke-width="2"/>
      <text x="57" y="182" font-size="22" letter-spacing="2" fill="#507264">${c.area}</text>
      ${c.title.map((line,i)=>`<text x="52" y="${278+i*86}" font-size="72" font-family="${lang==='zh'?font:'Georgia, serif'}">${line}</text>`).join('')}
      ${c.text.map((line,i)=>`<text x="57" y="${430+i*38}" font-size="27" fill="#506d60">${line}</text>`).join('')}
      ${['Français','English','中文'].map((label,i)=>`<rect x="858" y="${212+i*76}" width="286" height="54" rx="27" fill="#e6eee6"/><text x="1001" y="${248+i*76}" text-anchor="middle" font-size="29">${label}</text>`).join('')}
      <rect y="510" width="1200" height="120" fill="#123f3e"/>
      <text x="56" y="582" font-size="36" font-weight="700" fill="#fff">maisonavendreqc.ca/${lang}/</text>
      <text x="1144" y="580" text-anchor="end" font-size="26" fill="#fff">${c.cta}</text>
    </g>
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(`../public/social/og-${lang}.png`,import.meta.url)));
}
console.log('Updated French, English and Chinese site share cards.');
