import { readFileSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const { fa, en, profile, skills, stats, workTags, ratings, earlierTools } = JSON.parse(read('content.json'));
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const iconPaths = {
  menu: 'M4 6h16M4 12h16M4 18h16', close: 'M6 6l12 12M18 6 6 18',
  down: 'm6 9 6 6 6-6', pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 10h.01',
  cap: 'm2 9 10-5 10 5-10 5-10-5Zm4 2v5q6 5 12 0v-5m4-2v7',
  server: 'M4 4h16v6H4zm0 10h16v6H4zm4-7h.01m0 10h.01',
  database: 'M4 6c0-4 16-4 16 0S4 10 4 6Zm0 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
  layers: 'm2 8 10-5 10 5-10 5-10-5Zm1 5 9 5 9-5M3 18l9 5 9-5',
  shield: 'M12 22c5-3 8-7 8-12V5l-8-3-8 3v5c0 5 3 9 8 12Z',
  monitor: 'M3 4h18v13H3zm9 13v4m-4 0h8', terminal: 'm4 6 5 5-5 5m8 1h8',
  check: 'm4 12 5 5L20 6', compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-6-4-2 6-6 2 2-6 6-2Z',
  briefcase: 'M3 7h18v13H3zm5 0V4h8v3M3 12h18',
  mail: 'M3 5h18v14H3zm0 1 9 7 9-7', phone: 'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 3-5 2-8 1A17 17 0 0 1 4 9C3 6 3 3 5 3Z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-5 6-5 14 0 20 5-6 5-14 0-20Z',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h.01',
  copy: 'M8 8h12v13H8zM16 5V3H4v13h1',
  code: 'm7 6-5 6 5 6m10-12 5 6-5 6m-4-15-2 18',
};

const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
const tags = (items) => `<ul class="tags" dir="ltr">${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
const external = (url, label, className = '') => `<a class="${className}" href="${escape(url)}" target="_blank" rel="noopener">${escape(label)}</a>`;
const sections = ['home', 'about', 'skills', 'experience', 'education', 'projects', 'contact'];

function render(lang, dictionary) {
  const persian = lang === 'fa';
  const t = (key) => {
    if (!Object.hasOwn(dictionary, key)) throw new Error(`Missing ${lang} string ${key}`);
    const value = dictionary[key];
    if (!persian) return escape(value);
    return value.split(/([#.]?[a-zA-Z][a-zA-Z0-9.#-]*(?:[ &/|-]+[#.]?[a-zA-Z][a-zA-Z0-9.#-]*)*)/g)
      .map((part, index) => index % 2 ? `<bdi dir="ltr">${escape(part)}</bdi>` : escape(part)).join('');
  };
  const attr = (key) => escape(dictionary[key]);
  const nav = () => sections.map((id) => `<li><a href="#${id}" data-section="${id}"${id === 'home' ? ' aria-current="location"' : ''}>${t('nav.' + id)}</a></li>`).join('');
  const head = (id, index, label, title, description) => `<header class="section-head">
        <p class="index" lang="en" dir="ltr">${index} / ${label}</p>
        <h2 id="${id}-title">${t(title)}</h2>
        ${description ? `<p class="section-lead">${t(description)}</p>` : ''}
      </header>`;
  const bullets = (type, count) => `<ul class="bullets">${Array.from({ length: count }, (_, i) =>
    `<li>${t('experience.refhub.' + type + (i + 1))}</li>`).join('')}</ul>`;
  const contactRow = (symbol, key, value, href) => {
    const body = `${icon(symbol)}<span><span class="contact-label">${t('contact.' + key)}</span><strong>${value}</strong></span>`;
    return href ? `<a class="contact-row" href="${escape(href)}">${body}</a>` : `<div class="contact-row">${body}</div>`;
  };
  const alternate = persian ? 'resume-en.html' : 'index.html';
  const langLink = `<a class="language" data-language-switch href="${alternate}" lang="${persian ? 'en' : 'fa'}" aria-label="${persian ? 'Switch to English' : 'تغییر زبان به فارسی'}">${icon('globe')} <span>${persian ? 'EN' : 'FA'}</span></a>`;
  return `<!doctype html>
<html lang="${lang}" dir="${persian ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${attr('meta.description')}">
  <meta name="theme-color" content="#060406">
  <meta name="color-scheme" content="dark">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23261119'/%3E%3Ctext x='32' y='42' text-anchor='middle' fill='%23ff8093' font-family='monospace' font-size='29'%3EMK%3C/text%3E%3C/svg%3E">
  <title>${attr('meta.title')}</title>
  <link rel="alternate" hreflang="${persian ? 'en' : 'fa'}" href="${alternate}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Vazirmatn:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
  <script type="module" src="script.js"></script>
</head>
<body>
  <!-- Generated from content.json by build.mjs. -->
  <a class="skip-link" href="#main">${t('a11y.skip')}</a>
  <header class="hud">
    <div class="hud-inner">
      <span class="progress" aria-hidden="true"></span>
      <a class="brand" href="#home" aria-label="${attr('brand.full')}">
        <span class="brand-mark" lang="en" dir="ltr">${t('brand.mark')}</span>
        <span class="brand-name">${t('brand.short')}</span>
      </a>
      <nav class="desktop-nav" aria-label="${attr('a11y.mainNav')}"><ul>${nav()}</ul></nav>
      <div class="hud-actions">
        ${langLink}
        <button id="menu-toggle" class="menu-toggle" type="button" aria-label="${attr('a11y.openMenu')}" aria-controls="mobile-menu" aria-expanded="false" hidden>${icon('menu')}</button>
      </div>
    </div>
  </header>
  <dialog id="mobile-menu" class="mobile-menu" aria-label="${attr('a11y.mainNav')}">
    <form method="dialog"><button class="menu-close" type="submit" aria-label="${attr('a11y.closeMenu')}">${icon('close')}</button></form>
    <nav aria-label="${attr('a11y.mainNav')}"><ul>${nav()}</ul></nav>
  </dialog>
  <main id="main">
    <section id="home" class="hero" aria-label="${attr('a11y.intro')}">
      <div class="atmosphere" aria-hidden="true">
        <div class="mist"></div>
        <canvas id="city"></canvas>
        <svg class="waterlines" viewBox="0 0 1440 240" preserveAspectRatio="none" fill="none"><path d="M0 24h1440M0 31h1440M0 45h1440M0 66h1440M0 97h1440M0 142h1440M0 205h1440" stroke="#fd4b65" stroke-opacity=".16"/></svg>
        <div class="city-scrim"></div>
      </div>
      <div class="shell hero-shell">
        <div class="hero-copy">
          <p class="index" lang="en" dir="ltr">00 / HELLO, WORLD_</p>
          <h1>${t('brand.full')}</h1>
          <p class="hero-role">${t('hero.eyebrow')}</p>
          <p class="hero-lead">${t('hero.tagline')}</p>
          <div class="hero-meta">
            <span>${icon('pin')}${t('hero.location')}</span>
            <span>${icon('cap')}${t('hero.studying')}</span>
          </div>
          <div class="hero-actions">
            <a class="button button-primary" href="#projects">${t('nav.projects')}</a>
            <a class="button button-outline" href="#contact">${t('hero.ctaPrimary')}</a>
            <button type="button" data-print class="button button-text" hidden>${icon('print')}${t('hero.resume')}</button>
          </div>
        </div>
        <a class="scroll-cue" href="#about" aria-label="${attr('a11y.scrollDown')}">${icon('down')}</a>
        <div class="hero-rail" aria-hidden="true" dir="ltr"><span>C# / ASP.NET CORE</span><span class="rail-line"></span><span>TEHRAN, IR</span></div>
      </div>
    </section>
    <section id="about" class="section shell" aria-labelledby="about-title">
      <div class="about-grid">
        <div class="about-copy">
          ${head('about', '01', 'THE ARCHITECT', 'about.heading')}
          ${[1, 2, 3].map((i) => `<p>${t('about.p' + i)}</p>`).join('')}
          <dl class="stats">${stats.map((value, i) => `<div><dt>${t('about.stat' + (i + 1) + 'Label')}</dt><dd dir="ltr">${value}</dd></div>`).join('')}</dl>
        </div>
        <picture class="about-visual card">
          <source media="(prefers-reduced-motion: reduce), print" srcset="${profile.codingStill}">
          <img src="${profile.codingAnimation}" alt="${attr('about.visualAlt')}" width="432" height="432" loading="lazy">
        </picture>
      </div>
    </section>
    <section id="skills" class="section shell" aria-labelledby="skills-title">
      ${head('skills', '02', 'TECHNICAL ARSENAL', 'skills.heading', 'skills.description')}
      <div class="skills-grid">${skills.map(({icon: symbol, label, items}) => `<article class="card skill-card" data-spotlight><h3>${icon(symbol)}${t(label)}</h3>${tags(items)}</article>`).join('')}</div>
      ${persian ? '' : `<details class="disclosure card"><summary>${t('skills.ratings')}</summary><div class="rating-grid">${Object.entries(ratings).map(([label, values]) => `<div><h3>${label}</h3><dl>${Object.entries(values).map(([skill, value]) => `<div><dt>${escape(skill)}</dt><dd>${value}%</dd></div>`).join('')}</dl></div>`).join('')}<div><h3>Tools &amp; Technologies</h3>${tags(earlierTools)}</div></div></details>`}
    </section>
    <section id="experience" class="section shell" aria-labelledby="experience-title">
      ${head('experience', '03', 'MISSION LOG', 'experience.heading', 'experience.description')}
      <ol class="timeline work-timeline">
        <li class="timeline-item">
          <article class="card timeline-card" data-spotlight>
            <header><div><h3>${t('experience.emrc.role')}</h3>${external(profile.emrc, dictionary['experience.emrc.company'], 'text-link')}</div><span class="date"><i class="status-dot" aria-hidden="true"></i>${t('experience.emrc.duration')}</span></header>
            <p>${t('experience.emrc.summary')}</p>
            ${tags(['Frontend', 'Backend', 'SQL Server'])}
          </article>
        </li>
        <li class="timeline-item">
          <article class="card timeline-card" data-spotlight>
            <header><div><h3>${t('experience.refhub.role')}</h3>${external(profile.refhub, 'RefHub', 'text-link')}</div><span class="date">${t('experience.refhub.duration')}</span></header>
            <p>${t('experience.refhub.summary')}</p>
            ${tags(workTags)}
            <details class="disclosure"><summary>${t('work.details')}</summary>
              <div class="work-details">
                <div><h4>${t('experience.responsibilities')}</h4>${bullets('bullet', 12)}</div>
                <div><h4>${t('experience.engineering')}</h4>${bullets('engineering', 5)}
                <h4>${t('experience.projects')}</h4>${bullets('project', 5)}</div>
              </div>
            </details>
          </article>
        </li>
      </ol>
    </section>
    <section id="education" class="section education shell" aria-labelledby="education-title">
      ${head('education', '03', 'EDUCATION', 'education.heading')}
      <ol class="timeline edu-grid">
        <li class="timeline-item"><article class="card edu-card" data-spotlight>${icon('cap')}<div><h3>${t('education.degree')}</h3><p>${t('education.school')}</p><span class="date">${t('education.schoolDate')}</span></div></article></li>
        <li class="timeline-item"><article class="card edu-card" data-spotlight>${icon('briefcase')}<div><h3>${t('education.cert')}</h3><p><bdi>${profile.schoolCertificate}</bdi></p><span class="date">${t('education.certDate')}</span></div></article></li>
      </ol>
    </section>
    <section id="projects" class="section shell" aria-labelledby="projects-title">
      ${head('projects', '04', 'DEPLOYED SYSTEMS', 'projects.heading')}
      <div class="project-grid">
        <article class="card project-card" data-spotlight><div class="project-art project-art-refhub" aria-hidden="true">${icon('database')}</div>
          <div class="project-body"><h3><bdi>RefHub</bdi></h3><p>${t('projects.refhub')}</p>
          ${tags(['ASP.NET Core', 'Web API', 'SQL Server', 'Docker'])}${external(profile.refhub, dictionary['projects.live'], 'button button-outline')}</div>
        </article>
        <article class="card project-card" data-spotlight><div class="project-art project-art-portfolio" aria-hidden="true">${icon('code')}</div>
          <div class="project-body"><h3>${t('projects.portfolioTitle')}</h3><p>${t('projects.portfolio')}</p>
          ${tags(['HTML', 'CSS', 'JavaScript', 'Canvas'])}<div class="project-actions">${external(profile.site, dictionary['projects.live'], 'button button-outline')}${external(profile.source, dictionary['projects.source'], 'button button-text')}</div></div>
        </article>
      </div>
      <p class="more-code">${t('experience.moreCode')} ${external(profile.socials.GitHub, dictionary['hero.ctaSecondary'], 'text-link')}</p>
    </section>
    <section id="contact" class="section shell" aria-labelledby="contact-title">
      <div class="card contact-card">
        <div>${head('contact', '05', 'OPEN CHANNEL', 'contact.heading', 'contact.lead')}
          <p class="contact-label">${t('contact.elsewhere')}</p>
          <ul class="socials" dir="ltr">${Object.entries(profile.socials).map(([name, url]) => `<li>${external(url, name)}</li>`).join('')}</ul>
        </div>
        <div>
          <div class="email-row">
            ${contactRow('mail', 'email', `<bdi id="email-address" dir="ltr">${profile.email}</bdi>`, 'mailto:' + profile.email)}
            <button id="copy-email" type="button" class="button button-outline copy-button" aria-label="${attr('contact.copy')}" title="${attr('contact.copy')}" data-success="${attr('contact.copied')}" data-error="${attr('contact.copyError')}" hidden>${icon('copy')}</button>
          </div>
          ${contactRow('phone', 'phone', `<bdi dir="ltr">${t('contact.phoneValue')}</bdi>`, 'tel:' + profile.phone)}
          ${contactRow('pin', 'location', t('hero.location'))}
          ${contactRow('globe', 'website', '<bdi>mehdikh-hub.github.io</bdi>', profile.site)}
          <div class="toast" id="copy-status" role="status"></div>
        </div>
      </div>
      ${persian ? '' : `<details class="disclosure card archive"><summary>${t('archive.heading')}</summary><p>${t('archive.note')}</p><p>${t('archive.bio')}</p><p>${t('archive.work')}</p><p>${t('archive.address')} · ${t('archive.copyright')}</p></details>`}
    </section>
  </main>
  <footer class="footer"><div class="shell"><span>${t('brand.full')}</span><span>${t('footer.rights')}</span><a href="#home">${t('nav.home')}</a></div></footer>
</body>
</html>
`;
}

for (const [file, language, dictionary] of [['index.html', 'fa', fa], ['resume-en.html', 'en', en]]) {
  writeFileSync(new URL(file, import.meta.url), render(language, dictionary).replace(/^[\t ]+$/gm, ""));
}
