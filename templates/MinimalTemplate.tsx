import React, { useEffect, useState } from 'react'
import Head from 'next/head'
import { renderSeoMarkup } from './seoMarkup'

/**
 * Внутрішні посилання в контенті (поле content з Постмаксу) → просте <a href="/шлях/">текст</a>.
 * Внутрішнє = відносний шлях ("/games/", "#anchor") або повний URL на домен сайту
 * ("https://site.com/games/" → "/games/"). Прибираються target, rel, class та інші атрибути.
 * Посилання на інші сайти лишаються без змін.
 */
function cleanInternalLinks(html: string, siteUrl?: string): string {
  if (!html || !/<a\b/i.test(html)) return html
  const host = String(siteUrl || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase()

  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!hrefMatch) return tag
    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()

    let path: string | null = null
    if (/^\/(?!\/)/.test(href) || href.startsWith('#')) {
      path = href
    } else if (host) {
      const abs = href.match(/^(?:https?:)?\/\/([^/?#]+)(.*)$/i)
      const linkHost = abs ? abs[1].toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '') : ''
      if (abs && linkHost === host) path = abs[2] || '/'
    }
    if (path === null) return tag // посилання на інший сайт — без змін
    if (!path.startsWith('/') && !path.startsWith('#')) path = `/${path}`
    return `<a href="${path.replace(/"/g, '&quot;')}">`
  })
}

/**
 * Ділить HTML-контент (поле content з Постмаксу) на <section> по H2:
 * кожен H2 верхнього рівня + усе до наступного H2 → <section>. Контент до першого H2 лишається як є.
 * H2, вкладені в інші блоки, не чіпаються. <section> без стилів — візуально нічого не змінюється.
 */
const H2_SECTION_VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

function wrapH2Sections(html: string): string {
  if (!html || !/<h2[\s>]/i.test(html)) return html

  // Позиції H2, що стоять на верхньому рівні контенту (глибина вкладеності 0)
  const splitPoints: number[] = []
  const tagRegex = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let match: RegExpExecArray | null

  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('<!--')) continue
    const isClosing = match[1] === '/'
    const tag = match[2].toLowerCase()
    const selfClosing = match[3] === '/' || H2_SECTION_VOID_TAGS.has(tag)

    if (isClosing) {
      depth = Math.max(0, depth - 1)
    } else {
      if (tag === 'h2' && depth === 0) splitPoints.push(match.index)
      if (!selfClosing) depth += 1
    }
  }

  if (splitPoints.length === 0) return html

  let result = html.slice(0, splitPoints[0])
  splitPoints.forEach((start, i) => {
    const end = i + 1 < splitPoints.length ? splitPoints[i + 1] : html.length
    result += `<section>${html.slice(start, end)}</section>`
  })
  return result
}


interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
  formats?: any
}

interface MenuItem {
  id?: number
  label: string
  url?: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: MenuItem[]
}

interface FooterImage {
  id?: number
  link?: string
  alt?: string
  image_alt?: string
  image?: string | MediaFile | MediaFile[] | null
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seoTitle?: string
  seo_description?: string
  seoDescription?: string
  html_head?: string
  htmlHead?: string
  htmlhead?: string
  hero_title?: string
  heroTitle?: string
  hero_subtitle?: string
  heroSubtitle?: string
  hero_badge?: string
  heroBadge?: string
  heroImage?: string | MediaFile | MediaFile[] | null
  hero_image?: string | MediaFile | MediaFile[] | null
  cta_text?: string
  ctaText?: string
  cta_link?: string
  login_text?: string
  register_text?: string
  redirect_link?: string
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  cta_background?: string
  tagline?: string
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  popup_logo?: any
  popup_text?: string
  popupText?: string
  get_bonus_btn_text?: string
  logo?: any
  [key: string]: any
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: any
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  hero_title?: string
  heroTitle?: string
  hero_subtitle?: string
  heroSubtitle?: string
  hero_badge?: string
  cta_text?: string
  tagline?: string
  content?: string
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  cta_background?: string
  main_background_img?: any
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  popup_logo?: any
  popup_text?: string
  popupText?: string
  get_bonus_btn_text?: string
  html_head?: string
  htmlHead?: string
  htmlhead?: string
  seo_title?: string
  seoTitle?: string
  seo_description?: string
  seoDescription?: string
  [key: string]: any
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; }

  body {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--background);
    color: var(--foreground);
    line-height: 1.6;
  }

  .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }

  .site-header {
    position: sticky; top: 0; z-index: 50;
    background: var(--secondary); backdrop-filter: blur(12px);
  }

  .header-content {
    display: flex; align-items: center; justify-content: space-between; padding: 1rem 0;
  }

  .logo { display: flex; align-items: center; gap: 0.5rem; }
  .logo-image { width: 100%; height: 45px; object-fit: contain; }
  .logo-text { font-size: 1.5rem; font-weight: 700; color: var(--primary); text-decoration: none; }
  .header-buttons { display: flex; gap: 0.75rem; }

  .burger-button,
  .nav-close {
    display: none; align-items: center; justify-content: center;
    width: 2.5rem; height: 2.5rem; border: 1px solid var(--border);
    border-radius: 0.5rem; background: transparent; color: var(--foreground); cursor: pointer;
  }

  .btn {
    padding: 0.5rem 1.5rem; font-weight: 600; border-radius: calc(var(--radius) * 1);
    cursor: pointer; transition: all 0.3s; border: none; font-size: 0.95rem;
  }
  .btn-outline { background: transparent; border: 1px solid var(--primary); color: var(--primary); }
  .btn-outline:hover { background: var(--primary); color: var(--primary-foreground); }
  .btn-primary { background: var(--button-bg); color: var(--button-text-color); }
  .btn-primary:hover { opacity: 0.9; }
  .btn-lg { padding: 1rem 2rem; font-size: 1.125rem; }
  .btn-hero { background: var(--cta-bg); box-shadow: 0 0 30px hsla(var(--button-bg), 0.4); }
  .bonus-popup .color-main-btn { background: var(--cta-bg); }
  .color-main-btn { color: var(--color-main-btn); box-shadow: 0 0 10px var(--primary); }

  .nav-content {
    display: flex; align-items: center; justify-content: center; gap: 2rem;
    overflow-x: auto; color: var(--primary);
  }
  .nav-content li { list-style-type: none; }
  .menu-item { position: relative; }
  .nav-link {
    color: var(--muted-foreground); text-decoration: none; font-weight: 500;
    white-space: nowrap; transition: color 0.3s; display: flex; align-items: center; gap: 0.25rem;
  }
  .nav-link:hover { color: var(--primary); }
  .menu-arrow { font-size: 10px; transition: transform 0.3s; }
  .menu-item:hover .menu-arrow { transform: rotate(180deg); }
  .submenu {
    position: absolute; top: 100%; left: 0; background: var(--secondary);
    border: 1px solid var(--border); border-radius: 8px; padding: 0.5rem 0;
    min-width: 200px; z-index: 1000; opacity: 0; visibility: hidden;
    transform: translateY(-10px); transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }
  .menu-item:hover .submenu { opacity: 1; visibility: visible; transform: translateY(0); }
  .submenu a {
    display: block; color: var(--muted-foreground); text-decoration: none;
    padding: 0.5rem 1rem; transition: all 0.3s; white-space: nowrap;
  }
  .submenu a:hover { background: var(--background); color: var(--primary); }

  .hero-section {
    position: relative; width: 100%; height: auto; overflow: hidden;
    padding: 5rem; background-size: cover; background-position: center center;
  }
  .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .hero-overlay { position: absolute; inset: 0; }
  .header__gradient {
    position: absolute; background: linear-gradient(180deg, rgba(25, 25, 25, 0.00) 0%, #191919 100%);
    height: 30px; width: 100%; bottom: -1px; left: 0; z-index: 1;
  }
  .hero-content {
    position: relative; height: 100%; display: flex; flex-direction: column;
    justify-content: center; max-width: 40rem;
  }
  .hero-badge {
    display: inline-block; background: rgba(0, 0, 0, 0.8);
    color: var(--primary); padding: 0.25rem 1rem; border-radius: 9999px;
    font-size: 0.875rem; font-weight: 600; margin-bottom: 1rem; width: fit-content;
  }
  .hero-background {
    background: rgba(0, 0, 0, 0.75); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1rem;
  }
  .hero-title {
    font-size: 3.5rem; font-weight: 700; color: var(--primary);
    margin-bottom: 1rem; line-height: 1.1;
  }
  .hero-subtitle { font-size: 1.25rem; color: var(--primary); margin-bottom: 0.5rem; }
  .hero-description { color: var(--muted-foreground); margin-bottom: 2rem; }

  .content-section { padding: 2rem 0; background: var(--background); }

  .faq-section { padding: 0 0 4rem 0; background: var(--background); }
  .faq-section .content-wrapper { line-height: unset; }
  .faq-title { line-height: 1.25; font-size: 2rem; font-weight: 700; color: var(--primary); text-align: center; }
  .faq-list { display: flex; flex-direction: column; gap: 1.5rem; }
  .faq-item {
    background: var(--card); border-radius: 1.75rem; padding: 1rem; cursor: pointer;
    box-shadow: 0 0 5px var(--primary); transition: all 0.3s ease;
  }
  .faq-question {
    font-size: 1.125rem; font-weight: 700; color: var(--primary);
    display: flex; justify-content: space-between; align-items: center;
    cursor: pointer; transition: background 0.3s ease;
  }
  .faq-question:hover { background-color: var(--secondary); }
  .faq-answer {
    padding: 0; color: var(--muted-foreground); line-height: 1.6;
    height: 0; overflow: hidden; opacity: 0;
    transition: height 0.3s ease-out, opacity 0.3s ease-out; max-height: 1000px;
  }
  .faq-answer.open { height: auto; opacity: 1; }
  .faq-toggle-icon { display: flex; margin-left: 1rem; transition: transform 0.3s ease; }
  .faq-toggle-icon svg { transition: transform 0.3s ease; }
  .faq-toggle-icon.open { transform: rotate(180deg); }
  .content-wrapper {
    max-width: none; margin: 0 auto; padding: 0 2rem; color: var(--foreground);
    line-height: 1.5; font-size: 1rem;
  }
  .content-wrapper h1, .content-wrapper h2, .content-wrapper h3, .content-wrapper h4 {
    line-height: 1.25;
    color: var(--primary); margin: 1.5rem 0 0.75rem; font-weight: 700; text-align: center;
  }
  .content-wrapper h1 { font-size: 2.5rem; }
  .content-wrapper h2 { font-size: 2rem; }
  .content-wrapper h3 { font-size: 1.5rem; }
  .content-wrapper p {
    margin-bottom: 1rem; color: var(--muted-foreground);
    line-height: 1.5; font-size: 1rem; font-weight: 200;
  }
  .content-wrapper a { color: var(--button-bg); text-decoration: underline; }
  .content-wrapper a:hover { opacity: 0.8; }
  /* Внутрішня перелінковка — кольором заголовків */
  .content-wrapper a[href^="/"], .content-wrapper a[href^="#"] { color: var(--primary); }
  .content-wrapper img {
    display: block; max-width: 100%; height: auto; object-fit: contain; border-radius: 0.5rem;
  }
  .content-wrapper ul, .content-wrapper ol {
    margin: 1rem 0; padding-left: 1.25rem; color: var(--muted-foreground);
  }
  .content-wrapper li { margin-bottom: 0.25rem; }
  .content-wrapper table {
    width: 100%; border-collapse: separate; border-spacing: 0; margin: 1rem 0;
    background: var(--background); border-radius: 10px; overflow: hidden;
  }
  .content-wrapper thead th {
    background: var(--secondary); color: var(--primary); text-align: left;
    font-weight: 700; font-size: 1rem; line-height: 1.4; padding: 1rem;
  }
  .content-wrapper tbody td {
    color: var(--muted-foreground); font-size: 1.05rem; line-height: 1.45;
    padding: 0.95rem 1rem; vertical-align: top; transition: background-color 0.2s ease;
  }
  .content-wrapper thead tr { border-bottom: 1px solid var(--border); }
  .content-wrapper tbody tr:not(:last-child) td { border-bottom: 1px solid var(--border); }
  .content-wrapper tbody tr:hover td {
    background: var(--secondary); box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0.06);
    color: var(--foreground);
  }
  .content-wrapper blockquote {
    border-left: 4px solid var(--primary); padding-left: 1.5rem;
    margin: 1.5rem 0; font-style: italic; color: var(--muted-foreground);
  }

  .site-footer {
    background: var(--secondary); border-top: 1px solid var(--border); padding: 2rem 0 7rem 0;
  }
  .footer-content { display: flex; flex-direction: column; gap: 1.5rem; }
  .footer-top {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem;
  }
  .footer-certifications { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
  .footer-certification-link { display: flex; align-items: center; line-height: 0; transition: opacity 0.2s ease; }
  .footer-certification-link:hover { opacity: 0.8; }
  .footer-certification-image { display: block; max-width: 160px; max-height: 42px; object-fit: contain; }
  .cert-item { display: flex; align-items: center; gap: 0.5rem; color: var(--muted-foreground); font-size: 0.875rem; }
  .age-badge {
    display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem;
    border-radius: 50%; border: 2px solid hsl(0 84% 60%); color: hsl(0 84% 60%);
    font-weight: 700; font-size: 0.875rem;
  }
  .footer-links { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
  .footer-link {
    color: var(--muted-foreground); text-decoration: none; font-size: 0.875rem; transition: color 0.3s;
  }
  .footer-link:hover { color: var(--primary); }
  .footer-menu-item { position: relative; list-style-type: none; }
  .footer-submenu {
    position: absolute; top: 100%; left: 0; background: var(--secondary);
    border-radius: 8px; padding: 0.5rem 0; min-width: 160px; z-index: 1000;
    opacity: 0; visibility: hidden; transform: translateY(-10px); transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }
  .footer-menu-item:hover .footer-submenu { opacity: 1; visibility: visible; transform: translateY(0); }
  .footer-submenu a {
    display: block; color: var(--muted-foreground); text-decoration: none;
    padding: 0.5rem 1rem; transition: all 0.3s; white-space: nowrap;
  }
  .footer-submenu a:hover { background: var(--background); color: var(--primary); }
  .footer-bottom { padding-top: 1.5rem; border-top: 1px solid var(--border); text-align: center; }
  .footer-copyright { color: var(--muted-foreground); font-size: 0.875rem; }

  .bonus-popup {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
    background: var(--card); border-top: 1px solid hsla(var(--primary), 0.3);
    box-shadow: 0 -2px 15px var(--primary); animation: slideUp 0.3s ease-out;
  }
  .bonus-popup.hidden { display: none; }

  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .popup-content {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1rem; gap: 1rem;
  }

  .popup-text {
    font-size: 1.125rem; font-weight: 700; color: var(--primary);
    flex: 1; text-align: center;
  }

  .popup-buttons { display: flex; align-items: center; gap: 0.5rem; }

  .btn-close {
    padding: 0.25rem; color: var(--muted-foreground); background: transparent;
    border: none; cursor: pointer; transition: color 0.3s;
  }
  .btn-close:hover { color: var(--foreground); }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .container { padding: 0 0.5rem; }
    .slots-grid, .bonuses-grid, .content-wrapper { padding: 0 1rem; }
    .hero-background { padding: 1.5rem 0.75rem; }
    .slider-btn-left { left: -0.5rem; }
    .slider-btn-right { right: -0.5rem; }
  }

  @media (max-width: 768px) {
    html, body { overflow-x: hidden; }
    .site-header {
      position: fixed; top: 0; left: 0; right: 0;
      backdrop-filter: none; z-index: 6000;
    }
    .site-header + * { margin-top: 150px; }
    .header-content {
      position: relative; flex-direction: column; justify-content: center;
      gap: 0.75rem; padding: 1rem 3.25rem 1rem;
    }
    .header-content .logo { justify-content: center; }
    .header-buttons { justify-content: center; flex-wrap: wrap; order: 2; }
    .burger-button {
      display: flex; position: absolute; top: 1rem; right: 0; z-index: 1001;
    }
    .nav-bar {
      position: fixed; top: 0; right: -100%; bottom: 0;
      width: min(82vw, 320px); height: 100vh; min-height: 100dvh; max-height: 100dvh;
      padding: 4.5rem 1.25rem 1.25rem;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      border-left: 1px solid var(--border);
      box-shadow: -18px 0 40px rgba(0, 0, 0, 0.35);
      transition: right 0.25s ease; z-index: 5000; isolation: isolate; overflow-y: auto;
    }
    .nav-bar::before {
      content: ''; position: absolute; inset: 0;
      background: color-mix(in srgb, var(--secondary) 92%, #000); z-index: -1;
    }
    .nav-bar.open { right: 0; }
    .nav-close { display: flex; position: absolute; top: 1rem; right: 1rem; }
    .nav-content {
      flex-direction: column; align-items: flex-start; justify-content: flex-start;
      gap: 1rem; overflow: visible; position: relative; z-index: 1;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
    }
    .menu-item { width: 100%; }
    .nav-link { width: 100%; font-size: 1.05rem; }
    .submenu {
      position: static; min-width: 0; margin-top: 0.5rem; padding: 0 0 0 1rem;
      background: transparent; border: 0; border-radius: 0; box-shadow: none;
      opacity: 1; visibility: visible; transform: none;
    }
    .hero-section { padding: 2rem 1rem; }
    .hero-title { font-size: 2.5rem; }
    .popup-content { padding: 1rem 0; }
    .popup-content .logo-image { height: 30px; }
    .popup-text { font-size: 0.775rem; }
    .popup-content .btn { font-size: 0.75rem; }
    .content-wrapper { font-size: 1rem; }
    .content-wrapper table { overflow-x: auto; white-space: nowrap; display: block; text-align: left; }
    .content-wrapper img {
      float: none !important; margin: 1.25rem auto !important;
      max-width: 100%; height: auto;
    }
    .header-buttons .btn { padding: 0.375rem 1rem; font-size: 0.875rem; }
  }
`

export default function MinimalTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const data: SiteData = require('../data.json')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  const getMediaUrl = (media?: MediaFile | MediaFile[] | string | null) => {
    if (!media) return ''
    if (typeof media === 'string') return media
    if (Array.isArray(media) && media.length > 0) return media[0].url || ''
    if (typeof media === 'object' && 'url' in media) return media.url || ''
    return ''
  }

  const getMediaAlt = (media?: MediaFile | MediaFile[] | string | null, fallback = '') => {
    if (!media) return fallback
    if (typeof media === 'string') return fallback
    if (Array.isArray(media)) return getMediaAlt(media[0], fallback)
    return media.alt || media.alternativeText || media.name || fallback
  }

  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }

  const getHtmlHeadContent = () => {
    const pageSlug = page.slug?.replace(/^\/|\/$/g, '')
    const sourcePage = Array.isArray(data.pages)
      ? data.pages.find((item) => item.slug?.replace(/^\/|\/$/g, '') === pageSlug)
      : undefined
    const pageHtmlHead = [sourcePage?.htmlHead, sourcePage?.html_head, sourcePage?.htmlhead, page.htmlHead, page.html_head, page.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())
    const dataHtmlHead = [data.html_head, data.htmlHead, data.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())

    return pageHtmlHead || dataHtmlHead || ''
  }

  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }

  const renderHeadTags = (html: string) => {
    const normalizeAttributeName = (name: string) => {
      if (name === 'charset') return 'charSet'
      if (name === 'http-equiv') return 'httpEquiv'
      if (name === 'crossorigin') return 'crossOrigin'
      return name
    }

    const parseAttributes = (source: string) => {
      const attrs: Record<string, string | boolean> = {}
      const attrRegex = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
      let match: RegExpExecArray | null

      while ((match = attrRegex.exec(source)) !== null) {
        const name = normalizeAttributeName(match[1].toLowerCase())
        attrs[name] = match[2] ?? match[3] ?? match[4] ?? true
      }

      return attrs
    }

    const tags: React.ReactNode[] = []
    const seenHeadTags = new Set<string>()
    const tagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>|<(meta|link)\b([^>]*)\/?>/gi
    let match: RegExpExecArray | null

    while ((match = tagRegex.exec(html)) !== null) {
      const isScript = match[1] !== undefined
      const tagName = isScript ? 'script' : match[3]?.toLowerCase()
      const attrs = parseAttributes(isScript ? match[1] : match[4])
      const key = tags.length

      if (tagName === 'meta') {
        const metaName = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : ''
        const metaProperty = typeof attrs.property === 'string' ? attrs.property.toLowerCase() : ''
        const metaHttpEquiv = typeof attrs.httpEquiv === 'string' ? attrs.httpEquiv.toLowerCase() : ''
        const metaContent = typeof attrs.content === 'string' ? attrs.content.toLowerCase() : ''
        const metaKey = metaName || metaProperty || metaHttpEquiv || (attrs.charSet ? 'charset' : '')
        const metaDedupKey = metaKey ? `meta:${metaKey}:${metaContent}` : `meta:${key}`
        if (metaName === 'description') continue
        if (seenHeadTags.has(metaDedupKey)) continue
        seenHeadTags.add(metaDedupKey)
        tags.push(<meta key={metaDedupKey} {...attrs} />)
      }

      if (tagName === 'link') {
        const linkRel = typeof attrs.rel === 'string' ? attrs.rel.toLowerCase() : ''
        const linkHreflang = typeof attrs.hrefLang === 'string' ? attrs.hrefLang : typeof attrs.hreflang === 'string' ? attrs.hreflang : ''
        const linkKey = linkRel === 'canonical' ? 'link:canonical' : `link:${linkRel}:${linkHreflang.toLowerCase()}:${attrs.href || key}`
        if (seenHeadTags.has(linkKey)) continue
        seenHeadTags.add(linkKey)
        tags.push(<link key={linkKey} {...attrs} />)
      }

      if (tagName === 'script') {
        tags.push(
          <script
            key={key}
            {...attrs}
            dangerouslySetInnerHTML={{ __html: match[2] || '' }}
          />
        )
      }
    }

    return tags
  }

  const htmlHeadContent = getHtmlHeadContent()
  const mainBackground = page.main_background || site.main_background || '#1a202c'
  const secondaryBackground = page.secondary_background || site.secondary_background || '#2d3748'
  const buttonBackground = page.button_background || site.button_background || '#f59e0b'
  const ctaBackground = page.cta_background || site.cta_background || buttonBackground
  const buttonText = page.button_text || site.button_text || '#1a202c'
  const buttonTextColor = page.button_text_color || site.button_text_color || page.button_text || site.button_text || '#1a202c'
  const textColor = page.text_color || site.text_color || '#f7fafc'
  const colorHighlightText = page.color_highlight_text || site.color_highlight_text || '#f59e0b'
  const colorMainBtnText = page.color_main_btn_text || site.color_main_btn_text || '#fff'
  const siteName = site.site_name || site.name || 'LuckySpin'
  const pageSeoDescription = page.seoDescription || page.seo_description || site.seoDescription || site.seo_description || ''
  const pageSeoTitle = page.seoTitle || page.seo_title || site.seoTitle || site.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)
  const heroTitle = page.heroTitle || page.hero_title || site.heroTitle || site.hero_title || page.title || siteName
  const heroSubtitle = page.heroSubtitle || page.hero_subtitle || site.heroSubtitle || site.hero_subtitle || ''
  const pageHeroBadge = Object.prototype.hasOwnProperty.call(page, 'heroBadge') ? page.heroBadge : page.hero_badge
  const heroBadge = typeof pageHeroBadge === 'string' ? pageHeroBadge.trim() : ''
  const pageCtaText = [page.ctaText, page.cta_text].find((value) => typeof value === 'string' && value.trim())
  const ctaText = pageCtaText || site.ctaText || site.cta_text || ''
  const redirectLink = page.cta_link || page.redirect_link || site.redirect_link || '/'
  const loginText = page.login_text || site.login_text
  const registerText = page.register_text || site.register_text
  const headerMenu = Array.isArray(page.header_menu) && page.header_menu.length > 0 ? page.header_menu : site.header_menu || []
  const footerMenu = Array.isArray(page.footer_menu) && page.footer_menu.length > 0 ? page.footer_menu : site.footer_menu || []
  const urlSite = site.url || '/'
  const year = new Date().getFullYear()

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) {
        setShowPopup(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])

  const faqTitle = page.faqTitle || page.faq_title || site.faqTitle || site.faq_title
  const pageFaqs = Array.isArray(page.faq) ? page.faq : Array.isArray(page.FAQ) ? page.FAQ : []
  const siteFaqs = Array.isArray(site.faq) ? site.faq : Array.isArray(site.FAQ) ? site.FAQ : []
  const faqs: { id?: number; question: string; answer: string }[] = pageFaqs.length > 0 ? pageFaqs : siteFaqs


  const replaceVariables = (content: string): string => {
    if (!content) return content
    return content.replace(/\{\{([^}]+)\}\}/g, (match, variableName) => {
      const trimmedName = variableName.trim()
      const pageValue = page[trimmedName]
      const siteValue = site[trimmedName]

      if (pageValue !== undefined && pageValue !== null) return String(pageValue)
      if (siteValue !== undefined && siteValue !== null) return String(siteValue)
      return match
    })
  }

  const contentSource = page.content || site.content || ''
  const processedContent = contentSource ? replaceVariables(contentSource) : ''
  const backgroundImage = getMediaUrl(page.heroImage || page.hero_image || site.heroImage || site.hero_image || site.main_background_img)
  const popupLogoSource = page.popup_logo || site.popup_logo
  const popupLogo = getMediaUrl(popupLogoSource)
  const pagePopupText = [page.popupText, page.popup_text].find((value) => typeof value === 'string' && value.trim())
  const sitePopupText = [site.popupText, site.popup_text].find((value) => typeof value === 'string' && value.trim())
  const popupText = pagePopupText || sitePopupText || page.tagline || site.tagline || ''
  const popupButtonText = pageCtaText || page.get_bonus_btn_text || site.get_bonus_btn_text || ctaText
  const footerImagesSource = Array.isArray(page.footer_images) && page.footer_images.length > 0
    ? page.footer_images
    : Array.isArray(page.footerImages) && page.footerImages.length > 0
      ? page.footerImages
      : Array.isArray(site.footer_images) && site.footer_images.length > 0
        ? site.footer_images
        : site.footerImages || []
  const footerImages = footerImagesSource
    .map((item, index) => ({
      ...item,
      imageUrl: getMediaUrl(item.image || undefined),
      imageAlt: item.alt || item.image_alt || getMediaAlt(item.image || undefined, `Footer certification ${index + 1}`),
    }))
    .filter((item) => item.imageUrl)

  const dynamicStyles = `
    :root {
      --background: ${mainBackground};
      --foreground: ${textColor};
      --card: ${secondaryBackground};
      --primary: ${colorHighlightText};
      --primary-foreground: ${buttonText};
      --secondary: ${secondaryBackground};
      --muted: ${mainBackground};
      --muted-foreground: ${textColor}cc;
      --border: ${colorHighlightText}33;
      --radius: 0.5rem;
      --button-bg: ${buttonBackground};
      --cta-bg: ${ctaBackground};
      --button-text: ${buttonText};
      --button-text-color: ${buttonTextColor};
      --color-main-btn: ${colorMainBtnText};
    }
  `

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{pageSeoTitle || page.title || site.site_name || site.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        <meta name="robots" content={site.allow_indexing ? 'index,follow' : 'noindex,nofollow'} />
        {htmlHeadContent && renderHeadTags(htmlHeadContent)}
        {renderSeoMarkup({
          data,
          isHomepage: Boolean(page.isHomepage),
          slug: page.slug,
          title: pageSeoTitle || page.title || site.site_name || site.name,
          description: metaDescription,
          h1: heroTitle,
          logoSize: site.logo_size,
          pageName: page.title,
          lang: page.lang || data.language_code,
          image: page.heroImage || page.hero_image || data.main_background_img,
          createdAt: page.createdAt,
          updatedAt: page.updatedAt,
          htmlHead: htmlHeadContent,
          faqs,
          faqSchema: Boolean(site.faq_schema),
        })}
      </Head>
      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div>
        <header className="site-header">
          <div className="container">
            <div className="header-content">
              <div className="logo">
                <a href={normalizeUrl(urlSite)}>
                  {getMediaUrl(page.logo || site.logo) ? (
                    <img src={getMediaUrl(page.logo || site.logo)} alt={getMediaAlt(page.logo, getMediaAlt(site.logo, siteName))} className="logo-image" />
                  ) : (
                    <span className="logo-text">{siteName}</span>
                  )}
                </a>
              </div>
              <nav className={`nav-bar ${isMobileMenuOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="nav-close"
                  aria-label="Close menu"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <ul className="nav-content">
                  {headerMenu.map((item, index) => (
                    <li key={item.id || index} className="menu-item">
                      <a href={item.link && item.link.trim() ? item.link : redirectLink} className="nav-link">
                        {item.label}
                        {item.submenu && item.submenu.length > 0 && <span className="menu-arrow">{'\u25BC'}</span>}
                      </a>
                      {item.submenu && item.submenu.length > 0 && (
                        <div className="submenu">
                          {item.submenu.map((subitem, subindex) => (
                            <a
                              key={subitem.id || subindex}
                              href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                            >
                              {subitem.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="header-buttons">
                {loginText && (
                  <button className="btn btn-outline" onClick={() => { window.location.href = redirectLink }}>
                    {loginText}
                  </button>
                )}
                {registerText && (
                  <button className="btn btn-primary" onClick={() => { window.location.href = redirectLink }}>
                    {registerText}
                  </button>
                )}
              </div>
              <button
                type="button"
                className="burger-button"
                aria-label="Open menu"
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main>
        <section
          className="hero-section"
          style={{
            backgroundImage: backgroundImage
              ? `url(${backgroundImage})`
              : `linear-gradient(135deg, var(--secondary) 0%, var(--background) 100%)`,
          }}
        >
          <div className="header__gradient"></div>
          <div className="hero-bg"></div>
          <div className="hero-overlay"></div>
          <div className="container">
            <div className="hero-content">
              {heroBadge && <span className="hero-badge">{heroBadge}</span>}
              <div className="hero-background">
                <h1 className="hero-title">{heroTitle}</h1>
                {heroSubtitle && <p className="hero-subtitle">{heroSubtitle}</p>}
                {(page.tagline || site.tagline) && (
                  <p className="hero-description">{page.tagline || site.tagline}</p>
                )}
              </div>
              {ctaText && (
                <button
                  className="btn btn-primary btn-lg btn-hero color-main-btn"
                  onClick={() => { window.location.href = redirectLink }}
                >
                  {ctaText}
                </button>
              )}
            </div>
          </div>
        </section>

        {processedContent && (
          <section className="content-section">
            <div className="container">
              <div className="content-wrapper" dangerouslySetInnerHTML={{ __html: wrapH2Sections(cleanInternalLinks(processedContent, data.url || data.name)) }} />
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section id="faq" className="faq-section">
            <div className="container">
              <div className="content-wrapper">
                {faqTitle && <h2 className="faq-title">{faqTitle}</h2>}
                <div className="faq-list">
                  {faqs.map((item, index) => {
                    const isOpen = openFaqIndex === index
                    return (
                      <div key={item.id || index} className="faq-item">
                        <div className="faq-question" onClick={() => setOpenFaqIndex(isOpen ? null : index)}>
                          {item.question}
                          <span className={`faq-toggle-icon ${isOpen ? 'open' : ''}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m6 9 6 6 6-6"></path>
                            </svg>
                          </span>
                        </div>
                        <div className={`faq-answer ${isOpen ? 'open' : ''}`}>{item.answer}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        </main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-content">
              <div className="footer-top">
                <div className="logo">
                  <a href={normalizeUrl(urlSite)}>
                    {getMediaUrl(page.logo || site.logo) ? (
                      <img src={getMediaUrl(page.logo || site.logo)} alt={getMediaAlt(page.logo, getMediaAlt(site.logo, siteName))} className="logo-image" />
                    ) : (
                      <span className="logo-text">{siteName}</span>
                    )}
                  </a>
                </div>
                <div className="footer-certifications">
                  {footerImages.length > 0 ? (
                    footerImages.map((item, index) => (
                      <a key={item.id || index} href={item.link || '#'} className="footer-certification-link" target="_blank" rel="nofollow">
                        <img src={item.imageUrl} alt={item.imageAlt} className="footer-certification-image" />
                      </a>
                    ))
                  ) : (
                    <>
                      <div className="cert-item">FairPlay</div>
                      <div className="age-badge">18+</div>
                    </>
                  )}
                </div>
                <div className="footer-links">
                  {footerMenu.map((item, index) => (
                    <div key={item.id || index} className="footer-menu-item">
                      <a
                        href={item.link && item.link.trim() ? item.link : redirectLink}
                        className="footer-link"
                      >
                        {item.label}
                      </a>
                      {item.submenu && item.submenu.length > 0 && (
                        <div className="footer-submenu">
                          {item.submenu.map((subitem, subindex) => (
                            <a
                              key={subitem.id || subindex}
                              href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                            >
                              {subitem.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="footer-bottom">
                <p className="footer-copyright">
                  {site.footer_text || `© ${year}. All rights reserved. ${siteName}.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        {(popupText || popupButtonText || popupLogo) && (
          <div className={`bonus-popup ${showPopup ? '' : 'hidden'}`}>
            <div className="container">
              <div className="popup-content">
                {popupLogo && (
                  <div className="logo">
                    <img src={popupLogo} alt={getMediaAlt(page.popup_logo, getMediaAlt(site.popup_logo, 'Logo'))} className="logo-image" />
                  </div>
                )}
                {popupText && <div className="popup-text">{popupText}</div>}

                <div className="popup-buttons">
                  {popupButtonText && (
                    <button
                      className="btn btn-primary color-main-btn"
                      onClick={() => { window.location.href = redirectLink }}
                    >
                      {popupButtonText}
                    </button>
                  )}
                  <button
                    className="btn-close"
                    onClick={() => {
                      setShowPopup(false)
                      setIsPopupDismissed(true)
                    }}
                  >
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
