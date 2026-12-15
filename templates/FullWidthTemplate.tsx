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
  .eai0cvprf443 {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0a0a0a;
    color: #fff;
    min-height: 100vh;
  }

  .yvm3cosudu26 {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    padding: 1.5rem 3rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 100;
    background: rgba(10, 10, 10, 0.9);
    backdrop-filter: blur(20px);
  }

  .ckrxk431y02c {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    text-decoration: none;
  }

  .f2isl6jrnqp9 {
    display: flex;
    gap: 2.5rem;
    align-items: center;
  }

  .f2isl6jrnqp9 a {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.3s;
  }

  .f2isl6jrnqp9 a:hover {
    color: #fff;
  }

  .tw4hht3yxpso {
    min-height: 100vh;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  .dkpeffpobdqu {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  .alooxbv0jffk {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.7) 50%, rgba(10,10,10,0.3) 100%);
  }

  .a7u069ieitfw {
    position: relative;
    padding: 0 3rem;
    max-width: 50%;
  }

  .pn1b7jr8a6e9 {
    display: inline-block;
    background: linear-gradient(135deg, #ff6b6b, #ff8e53);
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.5rem;
  }

  .tw4hht3yxpso h1 {
    font-size: 4.5rem;
    font-weight: 700;
    line-height: 1.05;
    margin-bottom: 1.5rem;
    letter-spacing: -0.03em;
  }

  .tw4hht3yxpso p {
    font-size: 1.25rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.7;
    margin-bottom: 2.5rem;
    max-width: 500px;
  }

  .ug981wf6ffwx {
    display: inline-block;
    background: #fff;
    color: #0a0a0a;
    padding: 1rem 2.5rem;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, box-shadow 0.3s;
  }

  .ug981wf6ffwx:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255,255,255,0.2);
  }

  .stm0wf0v9au3 {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: #fff;
    margin-left: 1rem;
  }

  .stm0wf0v9au3:hover {
    background: rgba(255,255,255,0.1);
    box-shadow: none;
  }

  .mv7wl8o51yqe {
    min-height: 100vh;
    display: flex;
    position: relative;
  }

  .mv7wl8o51yqe:nth-child(even) {
    flex-direction: row-reverse;
  }

  .rppoz8j2d3qo {
    width: 50%;
    background-size: cover;
    background-position: center;
  }

  .pxh7ug3ilfo3 {
    width: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem 5rem;
    background: #0a0a0a;
  }

  .mv7wl8o51yqe:nth-child(even) .pxh7ug3ilfo3 {
    background: #111;
  }

  .mv7wl8o51yqe h2 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
  }

  .wvwnmacfngy6 {
    font-size: 1.125rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.8;
  }

  .mv7wl8o51yqe .ug981wf6ffwx {
    margin-top: 2.5rem;
    align-self: flex-start;
  }

  .pn5cgjlmt3c5 {
    padding: 6rem 3rem;
    max-width: 900px;
    margin: 0 auto;
  }

  .pn5cgjlmt3c5 h2 {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  .zydu1mgz3gq5 {
    font-size: 1.125rem;
    line-height: 1.9;
    color: rgba(255,255,255,0.8);
  }

  .zydu1mgz3gq5 h2, .zydu1mgz3gq5 h3 {
    color: #fff;
    margin: 2.5rem 0 1rem;
  }

  .zydu1mgz3gq5 p {
    margin-bottom: 1.5rem;
  }

  .zydu1mgz3gq5 a {
    color: #ff8e53;
  }

  .phambk72wk70 {
    background: #050505;
    padding: 4rem 3rem;
    text-align: center;
  }

  .o5bxzmir5x4j {
    color: rgba(255,255,255,0.4);
    font-size: 0.875rem;
  }

  .w0ec6uusfwla {
    padding: 6rem 3rem;
    background: #111;
  }

  .wvkpv761qhru {
    max-width: 900px;
    margin: 0 auto;
  }

  .w0ec6uusfwla h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 3rem;
    text-align: center;
  }

  .ie6kfn9p1t58 {
    background: #1a1a1a;
    border: 1px solid #222;
    padding: 1.5rem 2rem;
    margin-bottom: 1rem;
  }

  .rppw4srgtkxn {
    font-size: 1.125rem;
    font-weight: 600;
    color: #fff;
    margin-bottom: 0.75rem;
  }

  .f2ij5fe4qsaq {
    color: rgba(255,255,255,0.6);
    line-height: 1.7;
  }

  @media (max-width: 1024px) {
    .tw4hht3yxpso h1 { font-size: 3rem; }
    .a7u069ieitfw { max-width: 70%; }
    .mv7wl8o51yqe { flex-direction: column !important; min-height: auto; }
    .rppoz8j2d3qo { width: 100%; height: 50vh; }
    .pxh7ug3ilfo3 { width: 100%; padding: 3rem 2rem; }
    .mv7wl8o51yqe h2 { font-size: 2rem; }
  }

  @media (max-width: 768px) {
    .tw4hht3yxpso h1 { font-size: 2.25rem; }
    .a7u069ieitfw { max-width: 100%; padding: 0 1.5rem; }
    .f2isl6jrnqp9 { display: none; }
    .yvm3cosudu26 { padding: 1rem 1.5rem; }
    .stm0wf0v9au3 { margin-left: 0; margin-top: 1rem; display: block; }
  }
`

export default function FullWidthTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="eai0cvprf443">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="yvm3cosudu26">
        <a href="/" className="ckrxk431y02c">
          {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '36px'}} /> : siteName}
        </a>
        <nav className="f2isl6jrnqp9">
          <a href="/">Home</a>
          {site.pages?.map((p, i) => (
            <a key={i} href={`/${p.slug}`}>{p.title}</a>
          ))}
          {site.redirect_link && (
            <a href={site.redirect_link} className="ug981wf6ffwx" style={{padding: '0.6rem 1.5rem', fontSize: '0.85rem'}}>
              {site.register_text || 'Sign Up'}
            </a>
          )}
        </nav>
      </header>

      <section className="tw4hht3yxpso">
        {page.hero_image?.url && (
          <div className="dkpeffpobdqu" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="alooxbv0jffk" />
        <div className="a7u069ieitfw">
          {page.hero_badge && <span className="pn1b7jr8a6e9">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          <div>
            {page.cta_text && page.cta_link && (
              <a href={page.cta_link} className="ug981wf6ffwx">{page.cta_text}</a>
            )}
            {site.login_text && site.redirect_link && (
              <a href={site.redirect_link} className="ug981wf6ffwx stm0wf0v9au3">{site.login_text}</a>
            )}
          </div>
        </div>
      </section>

      {page.content && (
        <div className="pn5cgjlmt3c5">
          <div className="zydu1mgz3gq5" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="mv7wl8o51yqe">
          {section.image?.url ? (
            <div className="rppoz8j2d3qo" style={{ backgroundImage: `url(${section.image.url})` }} />
          ) : (
            <div className="rppoz8j2d3qo" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }} />
          )}
          <div className="pxh7ug3ilfo3">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="wvwnmacfngy6" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="ug981wf6ffwx">{section.cta_text}</a>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <section className="w0ec6uusfwla">
          <div className="wvkpv761qhru">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="ie6kfn9p1t58">
                <div className="rppw4srgtkxn">{item.question}</div>
                <div className="f2ij5fe4qsaq">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="phambk72wk70">
        <p className="o5bxzmir5x4j">
          {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
        </p>
      </footer>
    </div>
  )
}
