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
  .hhdl5yd1loaw {
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #fafafa;
    color: #333;
    min-height: 100vh;
  }

  .o90som6vcu6g {
    background: #fff;
    border-bottom: 1px solid #eee;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .krcs6azswa0g {
    max-width: 700px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .s0kl86z1tcce {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1a1a1a;
    text-decoration: none;
  }

  .dphuft7mupus {
    display: flex;
    gap: 1.5rem;
  }

  .dphuft7mupus a {
    color: #666;
    text-decoration: none;
    font-size: 0.9rem;
    transition: color 0.3s;
  }

  .dphuft7mupus a:hover {
    color: #1a1a1a;
  }

  .x6fhhwc854yt {
    max-width: 700px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  .laly1hrpctva {
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #eee;
  }

  .vdibl080j8d9 {
    display: inline-block;
    background: #f0f0f0;
    color: #666;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 1rem;
  }

  .x6fhhwc854yt h1 {
    font-size: 2.5rem;
    line-height: 1.2;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 400;
  }

  .y6syxkaykijk {
    font-size: 1.25rem;
    color: #666;
    line-height: 1.6;
    font-style: italic;
  }

  .riy86dov7hnb {
    width: 100%;
    margin: 2rem 0;
    border-radius: 8px;
  }

  .fk4eyvudc80w {
    font-size: 1.125rem;
    line-height: 1.9;
    color: #444;
  }

  .fk4eyvudc80w h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin: 3rem 0 1.5rem;
    font-weight: 400;
  }

  .fk4eyvudc80w h3 {
    font-size: 1.375rem;
    color: #1a1a1a;
    margin: 2.5rem 0 1rem;
    font-weight: 600;
  }

  .fk4eyvudc80w p {
    margin-bottom: 1.75rem;
  }

  .fk4eyvudc80w a {
    color: #0066cc;
    text-decoration: underline;
  }

  .fk4eyvudc80w blockquote {
    border-left: 3px solid #ddd;
    padding-left: 1.5rem;
    margin: 2rem 0;
    font-style: italic;
    color: #666;
  }

  .fk4eyvudc80w ul, .fk4eyvudc80w ol {
    margin: 1.5rem 0;
    padding-left: 1.5rem;
  }

  .fk4eyvudc80w li {
    margin-bottom: 0.75rem;
  }

  .fk4eyvudc80w img {
    max-width: 100%;
    border-radius: 8px;
    margin: 2rem 0;
  }

  .fxbycl809h8p {
    margin: 3rem 0;
    padding: 2rem;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  }

  .fxbycl809h8p h2 {
    font-size: 1.5rem;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
  }

  .gxzv9o27jkza {
    color: #555;
    line-height: 1.8;
  }

  .fxbycl809h8p img {
    width: 100%;
    border-radius: 8px;
    margin-top: 1.5rem;
  }

  .nnltuhmaicnd {
    display: inline-block;
    background: #1a1a1a;
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    text-decoration: none;
    margin-top: 1rem;
    transition: background 0.3s;
  }

  .nnltuhmaicnd:hover {
    background: #333;
  }

  .dc5mcyadpnag {
    background: #fff;
    border-top: 1px solid #eee;
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 0.875rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .a06n8nxu90ie {
    margin: 3rem 0;
  }

  .a06n8nxu90ie h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .tsxeoxqu0c3h {
    padding: 1.5rem 0;
    border-bottom: 1px solid #eee;
  }

  .rwb87dpuifnq {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .b8viz7j01ayt {
    color: #555;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .x6fhhwc854yt h1 { font-size: 1.75rem; }
    .fk4eyvudc80w { font-size: 1rem; }
    .dphuft7mupus { display: none; }
  }
`

export default function BlogTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="hhdl5yd1loaw">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="o90som6vcu6g">
        <div className="krcs6azswa0g">
          <a href="/" className="s0kl86z1tcce">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '32px'}} /> : siteName}
          </a>
          <nav className="dphuft7mupus">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <article className="x6fhhwc854yt">
        <header className="laly1hrpctva">
          {page.hero_badge && <span className="vdibl080j8d9">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p className="y6syxkaykijk">{page.hero_subtitle}</p>}
        </header>

        {page.hero_image?.url && (
          <img src={page.hero_image.url} alt={getMediaAlt(page.hero_image, page.title)} className="riy86dov7hnb" />
        )}

        {page.content && (
          <div className="fk4eyvudc80w" dangerouslySetInnerHTML={{ __html: page.content }} />
        )}

        {page.sections?.map((section, index) => (
          <div key={section.id || index} className="fxbycl809h8p">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="gxzv9o27jkza" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.image?.url && <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="nnltuhmaicnd">{section.cta_text}</a>
            )}
          </div>
        ))}

        {page.cta_text && page.cta_link && (
          <div style={{textAlign: 'center', marginTop: '3rem'}}>
            <a href={page.cta_link} className="nnltuhmaicnd">{page.cta_text}</a>
          </div>
        )}
        {page.FAQ && page.FAQ.length > 0 && (
          <div className="a06n8nxu90ie">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="tsxeoxqu0c3h">
                <div className="rwb87dpuifnq">{item.question}</div>
                <div className="b8viz7j01ayt">{item.answer}</div>
              </div>
            ))}
          </div>
        )}
      </article>

      <footer className="dc5mcyadpnag">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}`}
      </footer>
    </div>
  )
}
