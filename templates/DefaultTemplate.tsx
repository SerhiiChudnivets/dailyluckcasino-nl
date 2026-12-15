import React from 'react'

interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
}

interface ContentSection {
  id?: number
  heading?: string
  text?: string
  image?: MediaFile
  cta_text?: string
  cta_link?: string
  layout?: string
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seo_description?: string
  html_head?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  hero_image?: MediaFile
  cta_text?: string
  cta_link?: string
  sections?: ContentSection[]
  template?: string
  faq_title?: string
  FAQ?: { id?: number; question: string; answer: string }[]
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  accent_color?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: MediaFile
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: any[]
  footer_menu?: any[]
}

const getMediaAlt = (media?: MediaFile | null, fallback = '') => {
  if (!media) return fallback
  return media.alt || media.alternativeText || media.name || fallback
}

const styles = `
  .ppkiebqqsv21 {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #1a1a2e;
    color: #f5f5f5;
    min-height: 100vh;
  }

  .r4cmens64qkj {
    background: rgba(26, 26, 46, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #2a2a4a;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .cw2flswl87jj {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .q92pqderhl8w {
    font-size: 1.5rem;
    font-weight: 700;
    color: #ffd700;
    text-decoration: none;
  }

  .omxzxb7qsjgn {
    display: flex;
    gap: 1.5rem;
  }

  .omxzxb7qsjgn a {
    color: #a0a0a0;
    text-decoration: none;
    transition: color 0.3s;
  }

  .omxzxb7qsjgn a:hover {
    color: #ffd700;
  }

  .e5ux2u72v8zk {
    padding: 4rem 1rem;
    text-align: center;
    background: linear-gradient(180deg, #2a2a4a 0%, #1a1a2e 100%);
    position: relative;
  }

  .mswtl1j5joyw {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    opacity: 0.2;
  }

  .ojkmo1n0qoug {
    position: relative;
    max-width: 800px;
    margin: 0 auto;
  }

  .e5ux2u72v8zk h1 {
    font-size: 3rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .e5ux2u72v8zk p {
    font-size: 1.25rem;
    color: #a0a0a0;
    margin-bottom: 2rem;
  }

  .qshdas54985m {
    display: inline-block;
    background: #ffd700;
    color: #1a1a2e;
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, opacity 0.3s;
  }

  .qshdas54985m:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }

  .vcrob60parbt {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .vcrob60parbt h1, .vcrob60parbt h2, .vcrob60parbt h3 {
    color: #ffd700;
    margin: 2rem 0 1rem;
  }

  .vcrob60parbt p {
    color: #c0c0c0;
    line-height: 1.8;
    margin-bottom: 1.5rem;
  }

  .vcrob60parbt a {
    color: #ffd700;
  }

  .krcd5vomr87x {
    padding: 3rem 1rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .vpjxpyiv3bwf {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
    align-items: center;
  }

  .vpjxpyiv3bwf.xn65qpmfafr8 {
    direction: rtl;
  }

  .vpjxpyiv3bwf.xn65qpmfafr8 > * {
    direction: ltr;
  }

  .krcd5vomr87x h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .krcd5vomr87x p {
    color: #a0a0a0;
    line-height: 1.8;
  }

  .krcd5vomr87x img {
    width: 100%;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
  }

  .pmkwkozwwb0r {
    background: #0f0f1a;
    border-top: 1px solid #2a2a4a;
    padding: 2rem 1rem;
    text-align: center;
    color: #606060;
  }

  .n3icnu4lmnuc {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .n3icnu4lmnuc h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 2rem;
    text-align: center;
  }

  .yjl21qzefl41 {
    background: #1e1e3a;
    border: 1px solid #2a2a4a;
    border-radius: 8px;
    margin-bottom: 1rem;
    padding: 1.25rem 1.5rem;
  }

  .z2h133kh3pqq {
    font-size: 1.125rem;
    font-weight: 600;
    color: #ffd700;
    margin-bottom: 0.75rem;
  }

  .td8tm5i4v06k {
    color: #a0a0a0;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .e5ux2u72v8zk h1 { font-size: 2rem; }
    .vpjxpyiv3bwf { grid-template-columns: 1fr; }
    .omxzxb7qsjgn { display: none; }
  }
`

export default function DefaultTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="ppkiebqqsv21">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="r4cmens64qkj">
        <div className="cw2flswl87jj">
          <a href="/" className="q92pqderhl8w">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '40px'}} /> : siteName}
          </a>
          <nav className="omxzxb7qsjgn">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <section className="e5ux2u72v8zk">
        {page.hero_image?.url && (
          <div className="mswtl1j5joyw" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="ojkmo1n0qoug">
          {page.hero_badge && <span style={{background: 'rgba(255,215,0,0.2)', color: '#ffd700', padding: '0.25rem 1rem', borderRadius: '20px', fontSize: '0.875rem'}}>{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          {page.cta_text && page.cta_link && (
            <a href={page.cta_link} className="qshdas54985m">{page.cta_text}</a>
          )}
        </div>
      </section>

      {page.content && (
        <div className="vcrob60parbt" dangerouslySetInnerHTML={{ __html: page.content }} />
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="krcd5vomr87x">
          <div className={`vpjxpyiv3bwf ${section.layout === 'text-right' ? 'xn65qpmfafr8' : ''}`}>
            <div>
              {section.heading && <h2>{section.heading}</h2>}
              {section.text && <div dangerouslySetInnerHTML={{ __html: section.text }} />}
              {section.cta_text && section.cta_link && (
                <a href={section.cta_link} className="qshdas54985m" style={{marginTop: '1rem'}}>{section.cta_text}</a>
              )}
            </div>
            {section.image?.url && (
              <div>
                <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />
              </div>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <div className="n3icnu4lmnuc">
          {page.faq_title && <h2>{page.faq_title}</h2>}
          {page.FAQ.map((item, index) => (
            <div key={item.id || index} className="yjl21qzefl41">
              <div className="z2h133kh3pqq">{item.question}</div>
              <div className="td8tm5i4v06k">{item.answer}</div>
            </div>
          ))}
        </div>
      )}

      <footer className="pmkwkozwwb0r">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
      </footer>
    </div>
  )
}
