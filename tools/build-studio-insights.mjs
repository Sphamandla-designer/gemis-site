// The studio's Insights page and its articles, from studio/src/insights.json.
// Called by tools/build-studio.mjs; the shells are studio/src/insights.html and article.html.
const BASE = 'https://sphamandla-designer.github.io/gemis-site/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pretty = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const KICK = 'font-size:13px;font-weight:600;letter-spacing:0.04em;color:#b34e00;text-transform:uppercase';
export const articleFile = (a) => `insight-${a.slug}.html`;

const card = (a, level = 'h3') => `      <a class="in-card" href="${articleFile(a)}">
        <div class="img"><img src="${esc(a.image)}" alt="" loading="lazy" decoding="async"></div>
        <div class="in-meta">${esc(a.tag)} · <time datetime="${a.date}">${pretty(a.date)}</time> · ${esc(a.read)}</div>
        <${level}>${esc(a.title)}</${level}>
        <p>${esc(a.standfirst)}</p>
        <span class="in-go"><span>Read the article</span><span aria-hidden="true">→</span></span>
      </a>`;

const ad = (v) => `      <article class="in-ad">
        <video controls playsinline preload="none" poster="assets/ads/${esc(v.stem)}.jpg" aria-label="${esc(v.title)}: a GEMIS Studio advert for the Product Teardown">
          <source src="assets/ads/${esc(v.stem)}.mp4" type="video/mp4">
        </video>
        <div>
          <div class="in-meta">Advert · ${esc(v.length)} · ${esc(v.format)}</div>
          <h3>${esc(v.title)}</h3>
          <p>${esc(v.line)}</p>
          <details><summary>Transcript</summary><p>${esc(v.transcript)}</p></details>
          <a class="in-go" href="assets/ads/${esc(v.stem)}.mp4" download><span>Download the MP4</span><span aria-hidden="true">↓</span></a>
        </div>
      </article>`;

/** The Insights page: a head, the two tabs, and a panel for each. */
export function renderInsights(d) {
  return `<section id="insights" data-screen-label="Insights" style="position:relative;overflow:hidden;background:#eef0f3;color:#16161a;padding:160px 32px 120px">
  <div data-m="head" style="position:relative;display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:end">
    <div>
      <div style="${KICK}">Insights</div>
      <h1 style="margin:20px 0 0;font-size:clamp(44px,4.5vw,80px);line-height:1;letter-spacing:-0.045em;font-weight:600;color:#16161a">Notes &amp; films<br>from <span style="color:#ff1f7a">the studio</span></h1>
    </div>
    <p style="margin:0;font-size:clamp(20px,1.6vw,26px);line-height:1.25;letter-spacing:-0.02em;font-weight:500;max-width:400px;color:#16161a;justify-self:end;border-left:1px solid #dcdee3;padding-left:32px">What we have learned making software easier to use, and the short films we make about it.</p>
  </div>
  <div class="in-tabs" role="tablist" aria-label="Insights">
    <button class="in-tab" role="tab" id="tab-articles" aria-controls="articles" aria-selected="true">Articles <span>${String(d.articles.length).padStart(2, '0')}</span></button>
    <button class="in-tab" role="tab" id="tab-ads" aria-controls="ads" aria-selected="false">Ad videos <span>${String(d.ads.length).padStart(2, '0')}</span></button>
  </div>
  <div class="in-panel" id="articles" role="tabpanel" aria-labelledby="tab-articles">
    <h2>Articles</h2>
    <div class="in-grid">
${d.articles.map((a) => card(a)).join('\n')}
    </div>
  </div>
  <div class="in-panel" id="ads" role="tabpanel" aria-labelledby="tab-ads">
    <h2>Ad videos</h2>
    <p style="margin:0 0 36px;max-width:62ch;font-size:17px;line-height:1.5;color:#3a3b41">Two short films for the Product Teardown, made for social: vertical, captioned and under 30 seconds. The phone screens are the WasteMart driver-app prototype with sample data.</p>
    <div class="in-ads">
${d.ads.map(ad).join('\n')}
    </div>
  </div>
</section>`;
}

export const insightsMeta = () => ({ title: 'Insights — GEMIS® Studio', desc: 'Articles and short films from GEMIS® Studio: what a product teardown finds, the signs an interface is costing you, and what a developer handoff should contain.' });
export const articleMeta = (a) => ({ title: `${a.title} — GEMIS® Studio`, desc: a.description });

/** One article page. */
export function renderArticle(a, all) {
  const body = a.sections.map((s) => `      <h2>${esc(s.h)}</h2>\n${s.paras.map((p) => `      <p>${esc(p)}</p>`).join('\n')}${s.list ? `\n      <ul>\n${s.list.map((x) => `        <li><span>${esc(x)}</span></li>`).join('\n')}\n      </ul>` : ''}`).join('\n');
  const more = all.filter((o) => o.slug !== a.slug);
  const url = `${BASE}studio/${articleFile(a)}`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#article', headline: a.title, description: a.description, datePublished: a.date, dateModified: a.date, inLanguage: 'en-ZA',
      image: `${BASE}studio/${a.image}`, mainEntityOfPage: url, author: { '@id': `${BASE}studio/#studio` }, publisher: { '@id': `${BASE}studio/#studio` } },
    { '@type': 'BreadcrumbList', itemListElement: [['GEMIS Studio', `${BASE}studio/`], ['Insights', `${BASE}studio/insights.html`], [a.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'Organization', '@id': `${BASE}studio/#studio`, name: 'GEMIS Studio', url: `${BASE}studio/` },
  ] };
  return `<section id="article" data-screen-label="Article" style="position:relative;overflow:hidden;background:#eef0f3;color:#16161a;padding:150px 32px 100px">
  <nav aria-label="Breadcrumb" style="font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#5a5b63;display:flex;gap:12px;flex-wrap:wrap"><a href="index.html" style="color:#5a5b63">Studio</a><span aria-hidden="true">/</span><a href="insights.html" style="color:#5a5b63">Insights</a><span aria-hidden="true">/</span><span style="color:#16161a">${esc(a.tag)}</span></nav>
  <div class="art" style="margin-top:40px">
    <div class="art-side">
      <div style="${KICK}">${esc(a.tag)}</div>
      <h1 style="margin:20px 0 0;font-size:clamp(36px,3.8vw,64px);line-height:1;letter-spacing:-0.045em;font-weight:600;color:#16161a">${esc(a.title)}</h1>
      <p style="margin:26px 0 0;font-size:clamp(18px,1.5vw,22px);line-height:1.4;letter-spacing:-0.01em;color:#16161a;max-width:36ch">${esc(a.standfirst)}</p>
      <p class="in-meta" style="margin:26px 0 0"><time datetime="${a.date}">${pretty(a.date)}</time> · ${esc(a.read)} · GEMIS Studio</p>
    </div>
    <div>
      <div style="aspect-ratio:16/10;overflow:hidden;border-radius:6px;background:#dcdee3;margin-bottom:44px"><img src="${esc(a.image)}" alt="${esc(a.imageAlt)}" decoding="async" style="display:block;width:100%;height:100%;object-fit:cover"></div>
      <div class="art-body">
${body}
      </div>
      <a class="in-go" href="${esc(a.related.href)}" style="margin-top:36px;max-width:460px;color:#16161a"><span>${esc(a.related.label)}</span><span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<section data-screen-label="Next step" style="background:#16161a;color:#f5f6f8;padding:100px 32px">
  <div data-m="head" style="display:grid;grid-template-columns:1fr auto;gap:32px;align-items:center">
    <div>
      <div style="font-size:13px;font-weight:600;letter-spacing:0.04em;color:#ff7a12;text-transform:uppercase">Next step</div>
      <p style="margin:16px 0 0;font-size:clamp(26px,2.6vw,42px);line-height:1.08;letter-spacing:-0.035em;font-weight:600;max-width:22ch">Find out what is wrong, ranked. Five days, R6,500 excl. VAT.</p>
    </div>
    <div style="display:flex;gap:24px;flex-wrap:wrap">
      <a href="contact.html#teardown" style="font-family:'JetBrains Mono',monospace;font-size:13px;display:flex;justify-content:space-between;gap:48px;border-bottom:2px solid #ff7a12;padding-bottom:10px;min-width:230px;color:#f5f6f8"><span style="text-transform:uppercase">Book a teardown</span><span aria-hidden="true">→</span></a>
      <a href="insights.html" style="font-family:'JetBrains Mono',monospace;font-size:13px;display:flex;justify-content:space-between;gap:48px;border-bottom:2px solid #ff7a12;padding-bottom:10px;min-width:230px;color:#f5f6f8"><span style="text-transform:uppercase">All insights</span><span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<section data-screen-label="More articles" style="background:#f5f6f8;color:#16161a;padding:100px 32px">
  <div style="${KICK};margin-bottom:28px">Keep reading</div>
  <div class="in-grid">
${more.map((o) => card(o, 'h2')).join('\n')}
  </div>
</section>
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}
