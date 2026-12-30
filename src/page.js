import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { contact, socials, stats, statsDate, services, projects, videos } from './content.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ui = {
  vi: {
    title: 'Tạ Quân (QN96P) | Hiệu ứng TikTok, template CapCut, video AI',
    desc: 'Tạ Quân làm hiệu ứng TikTok, template CapCut và video AI cho thương hiệu và cá nhân.',
    nav: [['dich-vu', 'Dịch vụ'], ['du-an', 'Dự án'], ['video', 'Video mẫu'], ['lien-he', 'Liên hệ']],
    skip: 'Đến nội dung chính', menu: 'Menu', other: 'English', otherShort: 'EN',
    role: 'Tạ Quân, nhà sáng tạo hiệu ứng và video AI',
    h1: ['Làm hiệu ứng', 'để mọi người', 'cùng chơi'],
    lead: 'Mình làm hiệu ứng TikTok, template CapCut và video AI cho thương hiệu và cá nhân.',
    work: 'Xem dự án', hire: 'Gửi email đặt làm', island: 'Khám phá đảo QN96P',
    portrait: 'Chân dung Tạ Quân',
    statsNote: `Tổng số liệu TikTok Effect House, ghi nhận ngày ${statsDate}.`,
    tools: 'Công cụ mình dùng',
    proofTitle: 'Nhà sáng tạo hàng đầu của Effect House',
    proofText: 'Danh hiệu TikTok ghi trên hồ sơ @qn96p, cùng huy hiệu Diamond trong Effect House.',
    proofLink: 'Xem hồ sơ trên TikTok',
    proofNote: 'Ảnh chụp màn hình tháng 12/2026. Bấm vào ảnh để xem lớn.',
    proofAlt: ['Bảng tổng quan Effect House: 6.360.019.818 lượt xem, 323.416.190 lượt dùng thử, 21.820.375 bài đăng, 426.052.655 lượt thích, 24.143.171 lượt chia sẻ', 'Huy hiệu Diamond trong Effect House', 'Hồ sơ TikTok @qn96p ghi Nhà sáng tạo hàng đầu của Effect House, 839,4 nghìn người theo dõi'],
    servicesTitle: 'Mình nhận làm',
    projectsTitle: 'Dự án gần đây',
    projectsLead: 'Đã hợp tác với nhiều nhãn hàng trong và ngoài nước.',
    videos: 'video', try: 'Mở hiệu ứng',
    videosTitle: 'Video mẫu', videosLead: 'Bấm vào để xem trên TikTok.',
    contactTitle: 'Bạn đang có ý tưởng gì?',
    contactLead: 'Gửi email kèm ý tưởng và ngày cần nhận. Cần trao đổi nhanh thì nhắn Zalo hoặc gọi điện.',
    zalo: 'Nhắn Zalo', call: 'Gọi', subject: 'Đặt làm hiệu ứng / video',
    notFound: 'Không tìm thấy trang này.', home: 'Về trang chủ',
  },
  en: {
    title: 'Ta Quan (QN96P) | TikTok effects, CapCut templates, AI video',
    desc: 'Ta Quan creates TikTok effects, CapCut templates and AI video for brands and individuals.',
    nav: [['dich-vu', 'Services'], ['du-an', 'Projects'], ['video', 'Samples'], ['lien-he', 'Contact']],
    skip: 'Skip to content', menu: 'Menu', other: 'Tiếng Việt', otherShort: 'VI',
    role: 'Ta Quan, effect and AI video creator',
    h1: ['Effects that', 'people want', 'to play'],
    lead: 'I make TikTok effects, CapCut templates and AI video for brands and individuals.',
    work: 'See projects', hire: 'Email me a brief', island: 'Explore QN96P Island',
    portrait: 'Portrait of Ta Quan',
    statsNote: `TikTok Effect House totals as of ${statsDate}.`,
    tools: 'Tools I use',
    proofTitle: 'A top Effect House creator',
    proofText: 'TikTok shows this title on the @qn96p profile, alongside a Diamond badge in Effect House.',
    proofLink: 'View the TikTok profile',
    proofNote: 'Screenshots taken in December 2026. Select an image to enlarge it.',
    proofAlt: ['Effect House overview: 6,360,019,818 views, 323,416,190 tries, 21,820,375 posts, 426,052,655 likes, 24,143,171 shares', 'Diamond badge in Effect House', 'TikTok profile @qn96p labelled top Effect House creator, 839.4K followers'],
    servicesTitle: 'What I make',
    projectsTitle: 'Recent projects',
    projectsLead: 'I have worked with brands in Vietnam and abroad.',
    videos: 'videos', try: 'Open effect',
    videosTitle: 'Video samples', videosLead: 'Select one to watch it on TikTok.',
    contactTitle: 'What do you have in mind?',
    contactLead: 'Email your idea and deadline. For a quick chat, message me on Zalo or call.',
    zalo: 'Message on Zalo', call: 'Call', subject: 'Effect / video enquiry',
    notFound: 'This page does not exist.', home: 'Back to home',
  },
};

// Vòng chữ Q lấy từ logo, đặt sau lưng chân dung.
const ringQ = `<svg class="ring" viewBox="0 0 400 420" aria-hidden="true">
  <circle cx="200" cy="200" r="178" fill="none" stroke="var(--cyan)" stroke-width="10"/>
  <path d="M62 215a138 138 0 1 0 250-92 150 150 0 0 1-250 92Z" fill="var(--blue)" opacity=".55"/>
  <path d="M292 340l52 62h42l-62-88z" fill="var(--cyan)"/>
</svg>`;

const external = 'target="_blank" rel="noopener"';

function cover(v, lang) {
  const file = ['jpg', 'webp', 'png'].map((ext) => `${v.cover}.${ext}`)
    .find((f) => existsSync(fileURLToPath(new URL(`../public/images/covers/${f}`, import.meta.url))));
  return file
    ? `<img src="/images/covers/${file}?v=${Math.round(statSync(new URL(`../public/images/covers/${file}`, import.meta.url)).mtimeMs)}" alt="" loading="lazy" width="540" height="960">`
    : `<span class="placeholder"><span>${esc(v.title[lang])}</span></span>`;
}

// Ảnh chụp làm bằng chứng cho số liệu, nằm trong public/images/proof/.
const shot = (name, alt, width, height) =>
  `<a class="shot shot-${name}" href="/images/proof/${name}.webp" ${external}><img src="/images/proof/${name}.webp" alt="${esc(alt)}" loading="lazy" width="${width}" height="${height}"></a>`;

function layout(lang, body) {
  const t = ui[lang];
  const home = lang === 'vi' ? '/' : '/en';
  const otherHome = lang === 'vi' ? '/en' : '/';
  const links = t.nav.map(([id, label]) => `<a href="${home}#${id}">${label}</a>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<link rel="alternate" hreflang="vi" href="/">
<link rel="alternate" hreflang="en" href="/en">
<link rel="icon" href="/images/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Oswald:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="wrap top">
  <a class="brand" href="${home}"><img src="/images/logo.png" alt="" width="40" height="40">QN96P</a>
  <nav class="desktop" aria-label="${t.menu}">${links}</nav>
  <div class="tools-top">
    <a class="lang" href="${otherHome}" hreflang="${lang === 'vi' ? 'en' : 'vi'}" aria-label="${t.other}">${t.otherShort}</a>
    <details class="mobile"><summary>${t.menu}</summary><nav aria-label="${t.menu}">${links}</nav></details>
  </div>
</header>
<main id="main">${body}</main>
<footer class="wrap foot">
  <span>Tạ Quân (QN96P)</span>
  <span class="socials">${socials.map((s) => `<a href="${s.url}" ${external}>${s.name}</a>`).join('')}</span>
</footer>
<script src="/js/menu.js" defer></script>
</body>
</html>`;
}

export function homePage(lang) {
  const t = ui[lang];
  const mail = `mailto:${contact.email}?subject=${encodeURIComponent(t.subject)}`;
  return layout(lang, `
<section class="wrap hero">
  <div class="hero-text">
    <p class="role">${t.role}</p>
    <h1>${t.h1[0]}<br>${t.h1[1]}<br><span>${t.h1[2]}</span></h1>
    <p class="lead">${t.lead}</p>
    <div class="actions">
      <a class="btn solid" href="${mail}">${t.hire}</a>
      <a class="btn" href="#du-an">${t.work}</a>
      <a class="btn" href="/dao/">${t.island}</a>
    </div>
  </div>
  <div class="stage">
    ${ringQ}
    <img class="portrait" src="/images/chan-dung.webp" alt="${t.portrait}" width="960" height="1050" fetchpriority="high">
    ${services.map((s, i) => `<a class="chip chip-${i + 1}" href="#dich-vu">${esc(s.name[lang])}</a>`).join('')}
  </div>
</section>

<section class="wrap">
  <dl class="stats">${stats.map((s) => `<div><dt>${s.label[lang]}</dt><dd>${s.value[lang]}</dd></div>`).join('')}</dl>
  <p class="note">${t.statsNote}</p>
  <p class="toolline"><span>${t.tools}</span><b>TikTok Effect House</b><b>CapCut</b><b>Seedance</b><b>Runway</b></p>
</section>

<section class="wrap block" id="xac-thuc">
  <h2>${t.proofTitle}</h2>
  <div class="proof">
    ${shot('tong-quan', t.proofAlt[0], 951, 305)}
    ${shot('huy-hieu', t.proofAlt[1], 217, 216)}
    ${shot('ho-so', t.proofAlt[2], 621, 430)}
    <div class="proof-text">
      <p>${t.proofText}</p>
      <a class="btn" href="${socials[0].url}" ${external}>${t.proofLink}</a>
    </div>
  </div>
  <p class="note">${t.proofNote}</p>
</section>

<section class="wrap block" id="dich-vu">
  <h2>${t.servicesTitle}</h2>
  <div class="services">${services.map((s) => `<article><h3>${esc(s.name[lang])}</h3><p>${esc(s.text[lang])}</p></article>`).join('')}</div>
</section>

<section class="wrap block" id="du-an">
  <h2>${t.projectsTitle}</h2>
  <p class="sub">${t.projectsLead}</p>
  <div class="projects">${projects.map((p) => `
    <article>
      <h3>${esc(p.brand)}</h3>
      <p class="campaign">${esc(p.name)}</p>
      <p>${esc(p.text[lang])}</p>
      <ul>${p.effects.map((e) => `<li><a href="${e.url}" ${external}><span>${esc(e.title)}<small>${e.videos} ${t.videos}</small></span><em>${t.try}</em></a></li>`).join('')}</ul>
    </article>`).join('')}
  </div>
</section>

<section class="wrap block" id="video">
  <h2>${t.videosTitle}</h2>
  <p class="sub">${t.videosLead}</p>
  <div class="videos">${videos.map((v) => `
    <a href="${v.url}" ${external}>
      <span class="frame">${cover(v, lang)}</span>
      <strong>${esc(v.title[lang])}</strong>
      ${v.views ? `<small>${v.views[lang]}</small>` : ''}
    </a>`).join('')}
  </div>
</section>

<section class="contact" id="lien-he">
  <div class="wrap">
    <h2>${t.contactTitle}</h2>
    <p class="sub">${t.contactLead}</p>
    <a class="btn solid big" href="${mail}">${contact.email}</a>
    <div class="actions">
      <a class="btn" href="${contact.zalo}" ${external}>${t.zalo}</a>
      <a class="btn" href="tel:${contact.phoneIntl}">${t.call} ${contact.phone}</a>
    </div>
  </div>
</section>`);
}

export function notFoundPage() {
  const t = ui.vi;
  return layout('vi', `<section class="wrap block"><h1>404</h1><p class="sub">${t.notFound}</p><a class="btn" href="/">${t.home}</a></section>`);
}
