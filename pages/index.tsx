import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { renderSeoMarkup } from '../templates/seoMarkup'
import { getImageSize, ImageSize } from '../templates/imageSize'
import {array} from "prop-types";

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

interface Slot {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface SubmenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
}

interface MenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: SubmenuItem[]
}

interface Bonus {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface FaqItem {
  id?: number
  question: string
  answer: string
}

interface FooterImage {
  id?: number
  link?: string
  alt?: string
  image_alt?: string
  image?: string | MediaFile | MediaFile[] | null
}

interface CasinoData {
  // Базові поля
  name: string
  html_head?: string
  htmlHead?: string
  seoTitle?: string
  seo_title?: string
  seoDescription?: string
  seo_description?: string
  url: string
  template?: string
  language_code: string
  allow_indexing: boolean
  redirect_404s_to_homepage: boolean
  use_www_version: boolean
  
  // Уніфіковані поля шаблонів
  site_name?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  cta_text?: string
  logo?: { url: string; name?: string; alt?: string; alternativeText?: string } | null
  accent_color?: string
  tagline?: string
  features_list?: string
  footer_text?: string
  popup_text?: string
  faq_title?:string
  login_text?: string
  register_text?: string
  slots_title?: string
  bonus_title?: string
  get_bonus_btn_text?: string
  redirect_link?: string
  
  // Колірні теми
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  
  // Rich text content
  content?: string
  
  // Repeatable components
  Slots?: Slot[]
  slots?: Slot[]
  Bonuses?: Bonus[]
  bonuses?: Bonus[]
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  
  // Metadata
  _generated_at?: string
  _version?: string
  
  // Allow any other fields
  [key: string]: any
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  html, body {
  
  width: 100%;
}

  body {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--background);
    color: var(--foreground);
    line-height: 1.6;
  }

  .y5nxmekqdfig {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
  }

  /* Header Styles */
  .ozmiyxtyzchn {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--secondary);
    backdrop-filter: blur(12px);
   
  }

  .os9kdl5aud09 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 0;
  }
  
  .g49279t3j9xd {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .q1ul0tmmjof6{
    width: 100%;
    height: 45px;
  }
  .logo-icon {
    width: 2rem;
    height: 2rem;
    color: var(--button-bg);
  }

  .kp840xmnj06q {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--button-bg);
  }

  .ktzvnyglm5rn {
    display: flex;
    gap: 0.75rem;
  }

  .o8nrlhh66cds,
  .m5afed970cw5 {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: transparent;
    color: var(--foreground);
    cursor: pointer;
  }

  .n9caqxoidv34 {
    padding: 0.5rem 1.5rem;
    font-weight: 600;
    border-radius: calc(var(--radius) * 1);
    cursor: pointer;
    transition: all 0.3s;
    border: none;
    font-size: 0.95rem;
  }

  .gj7p7glw3fw0 {
    background: transparent;
    border: 1px solid var(--primary);
    color: var(--primary);
  }

  .gj7p7glw3fw0:hover {
    background: var(--primary);
    color: var(--primary-foreground);
  }

  .fak3ip89ambm {
    background: var(--button-bg);
    color: var(--button-text-color);
  }

  .fak3ip89ambm:hover {
    opacity: 0.9;
  }

  .q20i55zrykdq {
    padding: 1rem 2rem;
    font-size: 1.125rem;
  }

  /* Navigation Styles */
  .kqui9hjxiwcw li{
    list-style-type: none;
  }

  .kqui9hjxiwcw {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2rem;
    overflow-x: auto;
     color: var(--primary);
  }

  .myaxuyvnqlib {
    position: relative;
  }

  .jywo34et59i2 {
    color: var(--muted-foreground);
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.3s;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .jywo34et59i2:hover {
    color: var(--primary);
  }

  .w8qdguw6x20y {
    font-size: 10px;
    transition: transform 0.3s;
  }

  .myaxuyvnqlib:hover .w8qdguw6x20y {
    transform: rotate(180deg);
  }

  .ng3gyuu86wvp {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 200px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .myaxuyvnqlib:hover .ng3gyuu86wvp {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .ng3gyuu86wvp a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .ng3gyuu86wvp a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .n64ouklb4202 .kqui9hjxiwcw {
    padding: 1rem 0;
    font-size: 0.875rem;
  }

  .n64ouklb4202 .jywo34et59i2 {
    font-size: 0.875rem;
  }


  /* Hero Banner Styles */
  .jaud8a4p6jo9 {
    position: relative;
    width: 100%;
    height: auto;
    overflow: hidden;
    padding: 5rem;
    background-size: cover;
    background-position: center center; 
  }

  .invtlmrsvm0z {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .jg5a88aaa8ip {
    position: absolute;
    inset: 0;
    
  }
  
  .f2dywwck8whu { 
    position: absolute;
    background: linear-gradient(180deg, rgba(25, 25, 25, 0.00) 0%, #191919 100%); 
    height: 30px;
    width: 100%;
    bottom: -1px; 
    left: 0;
    z-index: 1; 
  }
  
  .ud3b4vbk2c7y{
    background: rgba(0, 0, 0, 0.75);
    padding: 1.5rem;
    border-radius: 1rem;
    margin-bottom:1rem;
  }

  .yh81jk8s3j4m {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 40rem;
  }
 

  .lkcn9wgl7yma {
    display: inline-block;
    background: rgba(0, 0, 0, 0.8);
    color: var(--primary);
    padding: 0.25rem 1rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 1rem;
    width: fit-content;
  }

  .c5rqb48vape0 {
    font-size: 3.5rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 1rem;
    line-height: 1.1;
  }

  .hm5myvvgpbj5 {
   
  }

  .xac12uxoj31m {
    font-size: 1.25rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
  }

  .jndtec4l73gq {
    color: var(--muted-foreground);
    margin-bottom: 2rem;
  }

  .dsdp1xu190o6 {
    background: var(--cta-bg);
    box-shadow: 0 0 30px hsla(var(--button-bg), 0.4);
  }

  .xc7szd3onxsd .ww0z4a3yuph2 {
    background: var(--cta-bg);
  }
  
  .ww0z4a3yuph2{
     color: var(--color-main-btn);
     box-shadow: 0 0 10px var(--primary);
  }

  /* Slots Section */
  .a0453sy41hjg {
    padding: 2rem 0 4rem;
    background: var(--background);
  }
  
 .xl90i56g5hxp {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    gap: 1rem;
    text-align: center;
}

  .hdqnzebscbip {
    background: transparent;
    box-shadow: none;
    font-size: 2.5rem;
    line-height: 1;
    padding: 0;
}

  .g1lvsrrqjy6y {
    line-height: 1.25;
    text-align: center;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 2rem;
  }

  .wpsm7e9u6fa5 {
    position: relative;
  }

  .ihlddgwqequa {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 10;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 50%;
    padding: 0.5rem;
    cursor: pointer;
    transition: all 0.3s;
  }

  .ihlddgwqequa:hover {
    background: var(--secondary);
  }

  .ihlddgwqequa:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .y0syihkc78un {
    left: -1rem;
  }

  .jmwd57wtkz5l {
    right: -1rem;
  }

  .y9xpj4f9ue04 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .jhwcpowt78ui {
    position: relative;
    border-radius: 0.75rem;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s;
  }

  .jhwcpowt78ui:hover {
    transform: scale(1.05);
  }

  .xlv0wu8vhboa {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
  }

  .g71wdhh6a5xv {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    opacity: 0;
    transition: opacity 0.3s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
  }

  .jhwcpowt78ui:hover .g71wdhh6a5xv {
    opacity: 1;
  }

  .pc20c01d958q {
    color: #fff;
    font-weight: 700;
    font-size: 1.125rem;
  }

  /* Bonuses Section */
  .dtabl1kswdvn {
    padding: 2rem 0 4rem;
    background: var(--secondary);
  }

  .ed0am2ii647m {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .pntsw40860rb {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: 0.75rem;
    overflow: hidden;
    border: 1px solid var(--border);
    transition: all 0.3s;
    background: var(--background);
  }
  .pntsw40860rb img{
    max-width: 100%;
    max-height: 80px;
    object-fit: cover;
  }

  .pntsw40860rb:hover {
    border-color: var(--primary);
    box-shadow: 0 0 20px hsla(var(--primary), 0.2);
  }

  .cf5r2czyypzk {
    height: 6rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #00000070;
  }

  .fizg4yzlvd7q {
    width: 3rem;
    height: 3rem;
    color: white;
  }

  .tbd0rcggrzex {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    flex: 1;
    text-align: center;
    background: var(--background);
    border-radius: 0 0 0.75rem 0.75rem;
  }

  .jw6ej3jrifa1 {
    color: var(--primary);
    font-weight: 700;
    font-size: 1.125rem;
    margin-bottom: 0.25rem;
  }

  .bonus-text {
    color: var(--button-bg);
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .tbd0rcggrzex .n9caqxoidv34 {
    margin-top: auto;
    border-radius: 0.5rem;
  }

  /* Custom Content Section */
  .llhoulrlbeso {
    padding: 2rem 0;
    background: var(--background);
  }

  .rpcpjyur1d52 {
    max-width: none;
    margin: 0 auto;
    padding: 0 2rem; /* aligned with .y9xpj4f9ue04 / .ed0am2ii647m */
    color: var(--foreground);
    line-height: 1.5;
    font-size: 1rem;
  }

  .rpcpjyur1d52 h1, .rpcpjyur1d52 h2, .rpcpjyur1d52 h3, .rpcpjyur1d52 h4 {
    line-height: 1.25;
    color: var(--primary);
    margin: 1.5rem 0 0.75rem;
    font-weight: 700;
    text-align: center;
  }

  .rpcpjyur1d52 h1 { font-size: 2.5rem; }
  .rpcpjyur1d52 h2 { font-size: 2rem; }
  .rpcpjyur1d52 h3 { font-size: 1.5rem; }

  .rpcpjyur1d52 p {
    margin-bottom: 1rem;
    color: var(--muted-foreground);
    line-height: 1.5;
    font-size: 1rem;
    font-weight: 200;
  }

  .rpcpjyur1d52 a {
    color: var(--button-bg);
    text-decoration: underline;
  }

  .rpcpjyur1d52 a:hover {
    opacity: 0.8;
  }

  /* Внутрішня перелінковка — кольором заголовків */
  .rpcpjyur1d52 a[href^="/"],
  .rpcpjyur1d52 a[href^="#"] {
    color: var(--primary);
  }

  .rpcpjyur1d52 img {
    display: block;
    max-width: 100%;
    height: auto;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .rpcpjyur1d52 ul, .rpcpjyur1d52 ol {
    margin: 1rem 0;
    padding-left: 1.25rem;
    color: var(--muted-foreground);
  }

  .rpcpjyur1d52 table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    margin: 1rem 0;
    background: var(--background);
    border-radius: 10px;
    overflow: hidden;
  }

  .rpcpjyur1d52 thead th {
    background: var(--secondary);
    color: var(--primary);
    text-align: left;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.4;
    padding: 1rem;
  }

  .rpcpjyur1d52 tbody td {
    color: var(--muted-foreground);
    font-size: 1.05rem;
    line-height: 1.45;
    padding: 0.95rem 1rem;
    vertical-align: top;
    transition: background-color 0.2s ease;
  }

  .rpcpjyur1d52 thead tr {
    border-bottom: 1px solid var(--border);
  }

  .rpcpjyur1d52 tbody tr:not(:last-child) td {
    border-bottom: 1px solid var(--border);
  }

  .rpcpjyur1d52 tbody tr:hover td {
    background: var(--secondary);
    box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0.06);
    color: var(--foreground);
  }

 

  .rpcpjyur1d52 li {
    margin-bottom: 0.25rem;
  }

  .rpcpjyur1d52 blockquote {
    border-left: 4px solid var(--primary);
    padding-left: 1.5rem;
    margin: 1.5rem 0;
    font-style: italic;
    color: var(--muted-foreground);
  }
  .huxh82jb9gqu {
    padding: 0 0 4rem 0;
    background: var(--background);
  }
  .huxh82jb9gqu .rpcpjyur1d52{
    line-height: unset;
  } 
  
  .yj49clupwi4z {
    line-height: 1.25;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    text-align: center;
  }
  
  .lqpige2xefi7 {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .g5vw21bqcwi2 {
    background: var(--card);
    border-radius: 1.75rem;
    padding: 1rem;
    cursor: pointer;
    box-shadow: 0 0 5px var(--primary);
    transition: all 0.3s ease;
  }
  
  .x2ff7f69lpem {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: background 0.3s ease;
  }
  
  .x2ff7f69lpem:hover {
    background-color: var(--secondary);
  }
  
  .fn68q9pcfrjv {
    padding: 0; 
    color: var(--muted-foreground);
    line-height: 1.6;
    height: 0;
    overflow: hidden;
    opacity: 0;
    transition: height 0.3s ease-out, opacity 0.3s ease-out;
    max-height: 1000px; 
  }
  
  .fn68q9pcfrjv.mj7kg34zuggo {
    height: auto;
    opacity: 1;
  }
  
  .jsf6qyig2w5t {
    display: flex;
    margin-left: 1rem;
    transition: transform 0.3s ease;
  }
  
  .jsf6qyig2w5t svg {
    transition: transform 0.3s ease;
  }
  
  
  
  .jsf6qyig2w5t.mj7kg34zuggo {
    transform: rotate(180deg); 
  }


  /* Footer */
  .n64ouklb4202 {
    background: var(--secondary);
    border-top: 1px solid var(--border);
    padding: 2rem 0 7rem 0;
  }

  .k17t6bgu938b {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .j8aoch8c71o8 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .u002xzcee4v2 {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .boc6llecc9md {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  .umakk4c9iqe9 {
    display: flex;
    align-items: center;
    line-height: 0;
    transition: opacity 0.2s ease;
  }

  .umakk4c9iqe9:hover {
    opacity: 0.8;
  }

  .z5kdcdrkfcfi {
    display: block;
    max-width: 160px;
    max-height: 42px;
    object-fit: contain;
  }

  .lc94t9s59xti {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    border: 2px solid hsl(0 84% 60%);
    color: hsl(0 84% 60%);
    font-weight: 700;
    font-size: 0.875rem;
  }

  .mlb5ks3fncy3 {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .isb68pccgn1x {
    color: var(--muted-foreground);
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.3s;
  }

  .isb68pccgn1x:hover {
    color: var(--primary);
  }
  
  .wmoabxsdjdce {
    position: relative;
    list-style-type: none;
  }

  .j8aifk3npdyc {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 160px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .wmoabxsdjdce:hover .j8aifk3npdyc {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .j8aifk3npdyc a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .j8aifk3npdyc a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .m398xwuoe4ux {
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .gdm6e9ksh3zj {
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  /* Bonus Popup */
  .xc7szd3onxsd {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 50;
    background: var(--card);
    border-top: 1px solid hsla(var(--primary), 0.3);
    box-shadow: 0 -2px 15px var(--primary);
    animation: slideUp 0.3s ease-out;
  }

  .xc7szd3onxsd.oukbuv1ycuix {
    display: none;
  }

  @keyframes slideUp {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  .wu5907g0zbk1 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    gap: 1rem;
  }

  .wtu2ljh921xi {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    flex: 1;
    text-align: center;
  }

  .zs78brrkvcan {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .tjn9lguz5xz6 {
    padding: 0.25rem;
    color: var(--muted-foreground);
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.3s;
  }

  .tjn9lguz5xz6:hover {
    color: var(--foreground);
  }

  /* Responsive */
  /* Tablets: slots 2 per row instead of 3+1 */
  @media (max-width: 1100px) {
    .y9xpj4f9ue04 { grid-template-columns: repeat(2, 1fr); }
  }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .y5nxmekqdfig { padding: 0 0.5rem; }
    .y9xpj4f9ue04, .ed0am2ii647m, .rpcpjyur1d52 { padding: 0 1rem; }
    .ud3b4vbk2c7y { padding: 1.5rem 0.75rem; }
    .y0syihkc78un { left: -0.5rem; }
    .jmwd57wtkz5l { right: -0.5rem; }
    .ihlddgwqequa { display: none; } /* cards stack, all shown */
  }

  /* Desktop: show only the current slider window */
  @media (min-width: 769px) {
    .c0yi1g871ka1 { display: none !important; }
  }

  @media (max-width: 768px) {
    html,
    body {
      overflow-x: hidden;
    }

    .ozmiyxtyzchn {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      backdrop-filter: none;
      z-index: 6000;
    }

    .ozmiyxtyzchn + * {
      margin-top: 150px;
    }

    .os9kdl5aud09 {
      position: relative;
      flex-direction: column;
      justify-content: center;
      gap: 0.75rem;
      padding: 1rem 3.25rem 1rem;
    }

    .os9kdl5aud09 .g49279t3j9xd {
      justify-content: center;
    }

    .ktzvnyglm5rn {
      justify-content: center;
      flex-wrap: wrap;
      order: 2;
    }

    .o8nrlhh66cds {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 0;
      z-index: 1001;
    }

    .uyfg9lrkldds {
      position: fixed;
      top: 0;
      right: -100%;
      bottom: 0;
      width: min(82vw, 320px);
      height: 100vh;
      min-height: 100dvh;
      max-height: 100dvh;
      padding: 4.5rem 1.25rem 1.25rem;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      border-left: 1px solid var(--border);
      box-shadow: -18px 0 40px rgba(0, 0, 0, 0.35);
      transition: right 0.25s ease;
      z-index: 5000;
      isolation: isolate;
      overflow-y: auto;
    }

    .uyfg9lrkldds::before {
      content: '';
      position: absolute;
      inset: 0;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      z-index: -1;
    }

    .uyfg9lrkldds.mj7kg34zuggo {
      right: 0;
    }

    .m5afed970cw5 {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 1rem;
    }

    .kqui9hjxiwcw {
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-start;
      gap: 1rem;
      overflow: visible;
      position: relative;
      z-index: 1;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
    }

    .myaxuyvnqlib {
      width: 100%;
    }

    .jywo34et59i2 {
      width: 100%;
      font-size: 1.05rem;
    }

    .ng3gyuu86wvp {
      position: static;
      min-width: 0;
      margin-top: 0.5rem;
      padding: 0 0 0 1rem;
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      opacity: 1;
      visibility: visible;
      transform: none;
    }

    .c5rqb48vape0 {
      font-size: 2.5rem;
    }

    .jaud8a4p6jo9 {
      padding: 2rem 1rem;
    }

    .y9xpj4f9ue04 {
      grid-template-columns: repeat(2, 1fr);
    }

    .ed0am2ii647m {
      grid-template-columns: 1fr;
    }
    .pntsw40860rb {
      min-height: 220px;
      border-radius: 0.75rem;
    }
    .cf5r2czyypzk {
      border-radius: 0.75rem 0.75rem 0 0;
    }
    .tbd0rcggrzex {
      border-radius: 0 0 0.75rem 0.75rem;
    }
    .wu5907g0zbk1{
      padding: 1rem 0;
    }
    .wu5907g0zbk1 .q1ul0tmmjof6{
      height: 30px;
    }
    .wtu2ljh921xi {
      font-size: 0.775rem;
    }
    .wu5907g0zbk1 .n9caqxoidv34{
      font-size: 0.75rem;
    } 
    
      .rpcpjyur1d52 table {
    overflow-x: auto;
    white-space: nowrap;
    display: block;
    text-align:left;
  }
  .rpcpjyur1d52 td, .rpcpjyur1d52 th {
    width: 1%;
  }

    .ktzvnyglm5rn .n9caqxoidv34 {
      padding: 0.375rem 1rem;
      font-size: 0.875rem;
    }

    .rpcpjyur1d52 {
      font-size: 1rem;
    }

    .rpcpjyur1d52 img {
      float: none !important;
      margin: 1.25rem auto !important;
      max-width: 100%;
      height: auto;
    }

    .lqpige2xefi7, .g1lvsrrqjy6y{
      width: 100%;
    }
    .huxh82jb9gqu .y5nxmekqdfig{
      flex-direction: column;
    }
  }
`;
export async function getStaticProps() {
  const data = require('../data.json')
  const logoSize = await getImageSize(data.logo, data)
  return { props: { logoSize } }
}

export default function TupchiyTemplate({ logoSize = null }: { logoSize?: ImageSize | null }) {
  const data: CasinoData = require('../data.json')
  const htmlHeadContent = data.html_head || data.htmlHead || '';
  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
        html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }
  const pageSeoDescription = data.seoDescription || data.seo_description || ''
  const pageSeoTitle = data.seoTitle || data.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)

  // Функція для парсингу htmlHeadContent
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
    const tagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>|<(meta|link)\b([^>]*)\/?>/gi
    let match: RegExpExecArray | null

    while ((match = tagRegex.exec(html)) !== null) {
      const isScript = match[1] !== undefined
      const tagName = isScript ? 'script' : match[3]?.toLowerCase()
      const attrs = parseAttributes(isScript ? match[1] : match[4])
      const key = tags.length

      if (tagName === 'meta') {
        const metaName = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : ''
        if (metaName === 'description') continue
        tags.push(<meta key={key} {...attrs} />)
      }

      if (tagName === 'link') {
        tags.push(<link key={key} {...attrs} />)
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
  };
  const [slotStartIndex, setSlotStartIndex] = useState(0)
  const [bonusStartIndex, setBonusStartIndex] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Отримуємо кольори з data або використовуємо дефолтні
  const mainBackground = data.main_background || '#1a202c' // default dark blue
  const secondaryBackground = data.secondary_background || '#2d3748' // default darker blue
  const buttonBackground = data.button_background || '#f59e0b' // default amber
  const ctaBackground = data.cta_background || buttonBackground
  const buttonText = data.button_text || '#1a202c' // default dark
  const buttonTextColor = data.button_text_color || data.button_text || '#1a202c'
  const textColor = data.text_color || '#f7fafc' // default light
  const colorHighlightText = data.color_highlight_text || '#f59e0b'
  const colorMainBtnText = data.color_main_btn_text || 'fff'


  // Функція для заміни змінних у content
  const replaceVariables = (content: string): string => {
    if (!content) return content

    let result = content
    const variableRegex = /\{\{([^}]+)\}\}/g

    result = result.replace(variableRegex, (match, variableName) => {
      const trimmedName = variableName.trim()
      if (data[trimmedName] !== undefined && data[trimmedName] !== null) {
        return String(data[trimmedName])
      }
      return match
    })

    return result
  }

  const processedContent = data.content ? replaceVariables(data.content) : ''

  const siteName = data.site_name || data.name || 'LuckySpin'
  const heroTitle = data.hero_title || 'Get 200% Bonus'
  const heroSubtitle = data.hero_subtitle || 'Up to €1,000 + 100 Free Spins'
  const dataHeroBadge = Object.prototype.hasOwnProperty.call(data, 'heroBadge') ? data.heroBadge : data.hero_badge
  const heroBadge = typeof dataHeroBadge === 'string' ? dataHeroBadge.trim() : ''
  const ctaText = data.cta_text || 'Play Now'
  const popupText = data.popup_text || '🎁 Welcome Bonus: 100% up to $500 + 200 Free Spins!'
  // New variable
  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }
  const urlSite = data.url || '/'
  const year = new Date().getFullYear();
  const faqTitle = data.faq_title
  const faqs = Array.isArray(data.FAQ) ? data.FAQ : []
  const loginText = data.login_text
  const registerText = data.register_text
  const slotsTitle = data.slots_title
  const bonusTitle = data.bonus_title
  const getBonusBtn = data.get_bonus_btn_text || 'Get Bonus'
  const redirectLink = data.redirect_link || ''



  // Генеруємо динамічні стилі з кольорами
  const dynamicStyles = `
    :root {
      --background: ${mainBackground};
      --foreground: ${textColor};
      --card: ${secondaryBackground};
      --primary: ${colorHighlightText};
      --primary-foreground: ${buttonText};
      --secondary: ${secondaryBackground};
      --muted: ${mainBackground};
      --muted-foreground: ${textColor}cc; /* with opacity */
      --border: ${colorHighlightText}33; /* with opacity */
      --radius: 0.5rem;
      --button-bg: ${buttonBackground};
      --cta-bg: ${ctaBackground};
      --button-text: ${buttonText};
      --button-text-color: ${buttonTextColor};
      --color-main-btn: ${colorMainBtnText};
    }
  `;

  // Mock slots data if not provided
  const slots = Array.isArray(data.Slots) && data.Slots.length > 0
      ? data.Slots
      : Array.isArray(data.slots) ? data.slots : []

  const dataBonusFallbacks = Array.isArray(data.bonuses) ? data.bonuses : []
  const bonuses = Array.isArray(data.Bonuses) && data.Bonuses.length > 0
      ? data.Bonuses
      : dataBonusFallbacks

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) {
        setShowPopup(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])


  const visibleSlots = 5
  const visibleBonuses = 5

  const handleSlotPrev = () => {
    setSlotStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleSlotNext = () => {
    setSlotStartIndex((prev) => Math.min(slots.length - visibleSlots, prev + 1))
  }

  const handleBonusPrev = () => {
    setBonusStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleBonusNext = () => {
    setBonusStartIndex((prev) => Math.min(bonuses.length - visibleBonuses, prev + 1))
  }

  const getLogoUrl = (slot: Slot) => {
    if (!slot.logo) return ''
    if (typeof slot.logo === 'string') return slot.logo
    if (Array.isArray(slot.logo) && slot.logo.length > 0) return slot.logo[0].url || ''
    if (typeof slot.logo === 'object' && 'url' in slot.logo) return slot.logo.url || ''
    return ''
  }
  const getMediaUrl = (media?: MediaFile | MediaFile[] | string) => {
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

  const getSlotDisplayName = (slot: Slot, fallbackIndex: number) => {
    const rawName = slot.logo_alt || slot.Name || slot.name || `Slot ${fallbackIndex + 1}`
    const trimmedName = rawName.trim()
    return trimmedName ? `${trimmedName.charAt(0).toUpperCase()}${trimmedName.slice(1)}` : `Slot ${fallbackIndex + 1}`
  }
  const footerImages = (Array.isArray(data.footer_images) ? data.footer_images : data.footerImages || [])
      .map((item, index) => ({
        ...item,
        imageUrl: getMediaUrl(item.image || undefined),
        imageAlt: item.alt || item.image_alt || getMediaAlt(item.image || undefined, `Footer certification ${index + 1}`),
      }))
      .filter((item) => item.imageUrl)

    const backgroundImage = getMediaUrl(data.main_background_img);




  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{pageSeoTitle || data.site_name || data.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        <meta
            name="robots"
            content={data.allow_indexing ? 'index,follow' : 'noindex,nofollow'}
        />

        {/* Вставка всіх тегів з html_head */}
        {htmlHeadContent && renderHeadTags(htmlHeadContent)}
        {renderSeoMarkup({
          data,
          isHomepage: true,
          title: pageSeoTitle || data.site_name || data.name,
          description: metaDescription,
          h1: heroTitle,
          logoSize,
          lang: data.language_code,
          image: data.main_background_img || data.heroImage || data.hero_image,
          htmlHead: htmlHeadContent,
          faqs,
          faqSchema: Boolean(data.faq_schema),
        })}
      </Head>


      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div>
        {/* Header */}
        <header className="ozmiyxtyzchn">
          <div className="y5nxmekqdfig">
            <div className="os9kdl5aud09">
              <div className="g49279t3j9xd">
                <a href={normalizeUrl(urlSite)}>
                  <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="q1ul0tmmjof6"/>
                </a>
              </div>
              <nav className={`uyfg9lrkldds ${isMobileMenuOpen ? 'mj7kg34zuggo' : ''}`}>
                <button
                    type="button"
                    className="m5afed970cw5"
                    aria-label="Close menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <ul className="kqui9hjxiwcw">
                  {data.header_menu && data.header_menu.length > 0 ? (
                      data.header_menu.map((item, index) => (
                          <li key={item.id || index} className="myaxuyvnqlib">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="jywo34et59i2"
                            >
                              {item.label}
                              {item.submenu && item.submenu.length > 0 && (
                                  <span className="w8qdguw6x20y">▼</span>
                              )}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="ng3gyuu86wvp">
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
                      ))
                  ) : (
                      <>
                        <li><a href="#home" className="jywo34et59i2">Home</a></li>
                        <li><a href="#slots" className="jywo34et59i2">Slots</a></li>
                        <li><a href="#bonuses" className="jywo34et59i2">Bonuses</a></li>
                      </>
                  )}
                </ul>
              </nav>
              <div className="ktzvnyglm5rn">
                {loginText && (
                    <button
                        className="n9caqxoidv34 gj7p7glw3fw0"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {loginText}
                    </button>
                )}

                {registerText && (
                    <button
                        className="n9caqxoidv34 fak3ip89ambm"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {registerText}
                    </button>
                )}
              </div>
              <button
                  type="button"
                  className="o8nrlhh66cds"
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
        {/* Hero Banner */}
        <section
            id="home"
            className="jaud8a4p6jo9"
            style={{
              backgroundImage: backgroundImage
                  ? `url(${backgroundImage})`
                  : `linear-gradient(135deg, var(--secondary) 0%, var(--background) 100%)`,
            }}
        >
          <div className="f2dywwck8whu"></div>
          <div className="invtlmrsvm0z"></div>
          <div className="jg5a88aaa8ip"></div>
          <div className="y5nxmekqdfig">
            <div className="yh81jk8s3j4m">
              {heroBadge && <span className="lkcn9wgl7yma">{heroBadge}</span>}
              <div className="ud3b4vbk2c7y">
                <h1 className="c5rqb48vape0">
                  <span className="hm5myvvgpbj5">{heroTitle}</span>
                </h1>
                <p className="xac12uxoj31m">{heroSubtitle}</p>
                <p className="jndtec4l73gq">
                  {data.tagline || 'Start your winning journey today with the best welcome offer in online gaming!'}
                </p>
              </div>
              <button
                  className="n9caqxoidv34 fak3ip89ambm q20i55zrykdq dsdp1xu190o6 ww0z4a3yuph2"
                  onClick={() => {
                    const link = redirectLink ? redirectLink : '/';
                    window.location.href = link;
                  }}
              >
                {ctaText}
              </button>
            </div>
          </div>
        </section>

        {/* Slots Section */}
        {slots.length > 0 && (
            <section id="slots" className="a0453sy41hjg">
              <div className="y5nxmekqdfig">
                {slotsTitle && (
                    <h2 className="g1lvsrrqjy6y">
                      {slotsTitle}
                    </h2>
                )}
                <div className="wpsm7e9u6fa5">
                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotPrev}
                      disabled={slotStartIndex === 0}
                      className="ihlddgwqequa y0syihkc78un"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  )}

                  <div className="y9xpj4f9ue04">
                    {slots.map((slot, slotIndex) => {
                      const index = slotIndex
                      const isSlotHidden = slotIndex < slotStartIndex || slotIndex >= slotStartIndex + visibleSlots
                      const logoUrl = getLogoUrl(slot)
                      const slotName = getSlotDisplayName(slot, slotIndex)
                      return (
                          <div key={slot.id || index} className={`jhwcpowt78ui${isSlotHidden ? ' c0yi1g871ka1' : ''}`}>
                            {logoUrl ? (
                                <img src={logoUrl} alt={slot.logo_alt || getMediaAlt(slot.logo, slotName)} className="xlv0wu8vhboa" />
                            ) : (
                                <div className="xlv0wu8vhboa" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                                  🎰
                                </div>
                            )}
                            <div className="g71wdhh6a5xv">
                              <div className="xl90i56g5hxp">
                                <span className="pc20c01d958q">{slotName}</span>
                                <button className="n9caqxoidv34 fak3ip89ambm hdqnzebscbip" aria-label="Play" onClick={() => slot.link && (window.location.href = slot.link)}>
                                  ▶️
                                </button>
                              </div>
                            </div>
                          </div>
                      )
                    })}
                  </div>

                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotNext}
                      disabled={slotStartIndex >= slots.length - visibleSlots}
                      className="ihlddgwqequa jmwd57wtkz5l"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  )}
                </div>
              </div>
            </section>
        )}

        {/* Bonuses Section */}
        {bonuses.length > 0 && (
        <section id="bonuses" className="dtabl1kswdvn">
          <div className="y5nxmekqdfig">
            {bonusTitle && (
            <h2 className="g1lvsrrqjy6y">
              {bonusTitle}
            </h2>
            )}
            <div className="wpsm7e9u6fa5">
              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusPrev}
                disabled={bonusStartIndex === 0}
                className="ihlddgwqequa y0syihkc78un"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              )}

              <div className="ed0am2ii647m">
                {bonuses.map((bonus, bonusIndex) => {
                  const index = bonusIndex
                  const isBonusHidden = bonusIndex < bonusStartIndex || bonusIndex >= bonusStartIndex + visibleBonuses
                  const fallbackBonus = dataBonusFallbacks[bonusIndex]
                  const bonusLogo = getMediaUrl(bonus.logo)
                  const bonusName = bonus.Name || bonus.name || fallbackBonus?.Name || fallbackBonus?.name || `Bonus ${bonusIndex + 1}`

                  return (
                      <div key={bonus.id || index} className={`pntsw40860rb${isBonusHidden ? ' c0yi1g871ka1' : ''}`}>
                        <div className="cf5r2czyypzk">
                          {bonusLogo ? (
                              <img
                                  src={bonusLogo}
                                  alt={bonus.logo_alt || getMediaAlt(bonus.logo, bonusName)}

                              />
                          ) : (
                              <svg className="fizg4yzlvd7q" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                              </svg>
                          )}
                        </div>

                        <div className="tbd0rcggrzex">
                          <h3 className="jw6ej3jrifa1">{bonusName}</h3>

                          <button
                              className="n9caqxoidv34 fak3ip89ambm"
                              style={{ width: '100%', padding: '0.5rem' }}
                              onClick={() => bonus.link && (window.location.href = bonus.link)}
                          >
                            {getBonusBtn}
                          </button>
                        </div>
                      </div>
                  )
                })}
              </div>

              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusNext}
                disabled={bonusStartIndex >= bonuses.length - visibleBonuses}
                className="ihlddgwqequa jmwd57wtkz5l"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Custom Content Section */}
        {processedContent && (
          <section className="llhoulrlbeso">
            <div className="y5nxmekqdfig">
              <div className="rpcpjyur1d52" dangerouslySetInnerHTML={{ __html: wrapH2Sections(cleanInternalLinks(processedContent, data.url || data.name)) }} />
            </div>
          </section>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
            <section id="faq" className="huxh82jb9gqu">
              <div className="y5nxmekqdfig">
                <div className="rpcpjyur1d52">
                  <h2 className="yj49clupwi4z">{faqTitle}</h2>
                  <div className="lqpige2xefi7">
                    {faqs.map((item, index) => {
                      const [isOpen, setIsOpen] = useState(false);
                      const toggleAnswer = () => {
                        setIsOpen(!isOpen);
                      };

                      return (
                          <div key={item.id || index} className="g5vw21bqcwi2">
                            <div className="x2ff7f69lpem" onClick={toggleAnswer}>
                              {item.question}
                              <span className={`jsf6qyig2w5t ${isOpen ? 'mj7kg34zuggo' : ''}`}>
                    {isOpen ? (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="dncocr0lnrto cg5iggswylme dpr4m0xa0ocb g8tarn4ras3x dc8u68bobx2z lf2a9unv2u9c f5ijgpnsss5b"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    ) : (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="dncocr0lnrto cg5iggswylme dpr4m0xa0ocb g8tarn4ras3x dc8u68bobx2z lf2a9unv2u9c f5ijgpnsss5b"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    )}
                  </span>
                            </div>
                            <div className={`fn68q9pcfrjv ${isOpen ? 'mj7kg34zuggo' : ''}`}>{item.answer}</div>
                          </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
        )}

        </main>

        {/* Footer */}
        <footer className="n64ouklb4202">
          <div className="y5nxmekqdfig">
            <div className="k17t6bgu938b">
              <div className="j8aoch8c71o8">
                <div className="g49279t3j9xd">
                  <a href={normalizeUrl(urlSite)}>
                    <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="q1ul0tmmjof6"/>
                  </a>
                </div>

                <div className="u002xzcee4v2">
                  {footerImages.length > 0 ? (
                      footerImages.map((item, index) => (
                          <a
                              key={item.id || index}
                              href={item.link || '#'}
                              className="umakk4c9iqe9"
                              target="_blank"
                              rel="nofollow"
                          >
                            <img
                                src={item.imageUrl}
                                alt={item.imageAlt}
                                className="z5kdcdrkfcfi"
                            />
                          </a>
                      ))
                  ) : (
                      <>
                        <div className="boc6llecc9md">
                          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          <span>FairPlay</span>
                        </div>
                        <div className="lc94t9s59xti">18+</div>
                      </>
                  )}
                </div>

                <div className="mlb5ks3fncy3">
                  {data.footer_menu && data.footer_menu.length > 0 && (
                      data.footer_menu.map((item, index) => (
                          <div key={item.id || index} className="wmoabxsdjdce">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="isb68pccgn1x"
                            >
                              {item.label}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="j8aifk3npdyc">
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
                      ))
                  )}
                </div>
              </div>

              <div className="m398xwuoe4ux">
                <p className="gdm6e9ksh3zj">
                  {data.footer_text ||
                      `© ${year}. All rights reserved. ${siteName} Casino.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        {/* Bonus Popup */}
        <div className={`xc7szd3onxsd ${showPopup ? '' : 'oukbuv1ycuix'}`}>
          <div className="y5nxmekqdfig">
            <div className="wu5907g0zbk1">
              {getMediaUrl(data.popup_logo) && (
                  <div className="g49279t3j9xd">
                    <img
                        src={getMediaUrl(data.popup_logo)}
                        alt={getMediaAlt(data.popup_logo, 'Logo')}
                        className="q1ul0tmmjof6"
                    />
                  </div>
              )}
              <div className="wtu2ljh921xi">{popupText}</div>

              <div className="zs78brrkvcan">
                <button
                    className="n9caqxoidv34 fak3ip89ambm ww0z4a3yuph2"
                    onClick={() => {
                      const link = redirectLink ? redirectLink : '/';
                      window.location.href = link;
                    }}
                >
                  {getBonusBtn}
                </button>
                <button
                    className="tjn9lguz5xz6"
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
      </div>
    </>
  )
}
