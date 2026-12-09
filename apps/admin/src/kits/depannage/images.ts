import type { KitImage } from '../types'

/**
 * Illustrations originales du kit, dessinées en SVG (aucune photo externe, aucun droit d'auteur tiers).
 * À remplacer par de vraies photos de l'entreprise.
 */

const RED = '#e30613'
const DARK = '#111111'

const hero = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b0b0b"/><stop offset="1" stop-color="#2a0a0c"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${RED}" stop-opacity="0.55"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1"/></pattern>
</defs>
<rect width="1600" height="900" fill="url(#bg)"/>
<rect width="1600" height="900" fill="url(#grid)"/>
<circle cx="1180" cy="420" r="420" fill="url(#glow)"/>
<g fill="none" stroke="${RED}" stroke-opacity="0.5" stroke-width="3">
<path d="M760 760H920V640H1040"/><path d="M1460 180H1380V300H1300"/><path d="M820 160H980V260"/>
</g>
<g fill="${RED}" fill-opacity="0.8"><circle cx="1040" cy="640" r="8"/><circle cx="1300" cy="300" r="8"/><circle cx="980" cy="260" r="8"/></g>
<g transform="translate(900 250)">
<rect x="0" y="0" width="560" height="340" rx="18" fill="#1b1b1b" stroke="#3a3a3a" stroke-width="6"/>
<rect x="26" y="26" width="508" height="288" rx="6" fill="#0f0f0f"/>
<rect x="60" y="70" width="220" height="18" rx="9" fill="${RED}"/>
<rect x="60" y="110" width="360" height="12" rx="6" fill="#ffffff" fill-opacity="0.25"/>
<rect x="60" y="138" width="300" height="12" rx="6" fill="#ffffff" fill-opacity="0.18"/>
<rect x="60" y="200" width="140" height="44" rx="10" fill="${RED}" fill-opacity="0.9"/>
<path d="M-60 360H620L580 400H-20Z" fill="#2a2a2a"/>
</g>
</svg>`

const atelier = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
<rect width="1200" height="900" fill="#f3f3f3"/>
<circle cx="900" cy="230" r="170" fill="${RED}" fill-opacity="0.12"/>
<rect x="0" y="640" width="1200" height="260" fill="#e2e2e2"/>
<rect x="120" y="600" width="960" height="40" rx="8" fill="#3b3b3b"/>
<rect x="160" y="640" width="30" height="220" fill="#3b3b3b"/><rect x="1010" y="640" width="30" height="220" fill="#3b3b3b"/>
<g transform="translate(250 300)">
<rect width="420" height="270" rx="14" fill="${DARK}"/><rect x="18" y="18" width="384" height="234" rx="6" fill="#262626"/>
<rect x="50" y="60" width="160" height="14" rx="7" fill="${RED}"/>
<rect x="50" y="94" width="280" height="10" rx="5" fill="#ffffff" fill-opacity="0.3"/>
<rect x="50" y="116" width="230" height="10" rx="5" fill="#ffffff" fill-opacity="0.2"/>
<rect x="180" y="270" width="60" height="30" fill="${DARK}"/>
</g>
<g transform="translate(740 420)">
<rect width="230" height="170" rx="10" fill="#2f6b3a"/>
<g fill="#d4af37"><rect x="20" y="20" width="40" height="40" rx="4"/><rect x="80" y="30" width="110" height="24" rx="4"/></g>
<g stroke="#9ed3a8" stroke-width="4" fill="none"><path d="M30 120H120V80"/><path d="M150 140V100H200"/></g>
<rect x="100" y="90" width="60" height="50" rx="4" fill="#111"/>
</g>
<g transform="translate(1000 520)" fill="${RED}"><rect x="0" y="40" width="80" height="16" rx="8" transform="rotate(-30)"/><circle cx="12" cy="56" r="14"/></g>
</svg>`

const laptop = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
<rect width="1200" height="900" fill="${DARK}"/>
<circle cx="600" cy="450" r="330" fill="${RED}" fill-opacity="0.18"/>
<g transform="translate(330 250)">
<rect width="540" height="340" rx="16" fill="#202020" stroke="#444" stroke-width="5"/>
<rect x="24" y="24" width="492" height="292" rx="6" fill="#0c0c0c"/>
<path d="M200 170l40 40 90-90" fill="none" stroke="${RED}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-50 360H590L550 400H-10Z" fill="#2c2c2c"/>
</g>
</svg>`

const circuit = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
<rect width="1200" height="900" fill="#1d3b24"/>
<g fill="none" stroke="#8fd19e" stroke-opacity="0.6" stroke-width="6">
<path d="M0 200H300V400H520"/><path d="M1200 300H900V520H680"/><path d="M300 900V650H520"/><path d="M900 0V200H700V380"/>
</g>
<g fill="#d4af37"><circle cx="300" cy="200" r="14"/><circle cx="900" cy="300" r="14"/><circle cx="300" cy="650" r="14"/><circle cx="700" cy="200" r="14"/></g>
<rect x="500" y="360" width="200" height="200" rx="16" fill="#111"/>
<rect x="540" y="400" width="120" height="120" rx="8" fill="none" stroke="${RED}" stroke-width="6"/>
<g fill="#bbb">${Array.from({ length: 6 }, (_, i) => `<rect x="${520 + i * 30}" y="340" width="12" height="20"/><rect x="${520 + i * 30}" y="560" width="12" height="20"/>`).join('')}</g>
</svg>`

const wifi = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
<rect width="1200" height="900" fill="#f1f1f1"/>
<g fill="none" stroke="${RED}" stroke-width="34" stroke-linecap="round">
<path d="M360 420a340 340 0 0 1 480 0"/><path d="M440 500a226 226 0 0 1 320 0"/><path d="M520 580a113 113 0 0 1 160 0"/>
</g>
<circle cx="600" cy="660" r="34" fill="${RED}"/>
<rect x="400" y="740" width="400" height="70" rx="20" fill="${DARK}"/>
<g fill="#4ade80"><circle cx="460" cy="775" r="9"/><circle cx="495" cy="775" r="9"/><circle cx="530" cy="775" r="9"/></g>
</svg>`

export const depannageImages: KitImage[] = [
  { key: 'hero', alt: 'Illustration : ordinateur portable sur fond sombre et rouge', svg: hero, width: 1600, height: 900 },
  { key: 'atelier', alt: 'Illustration : poste de réparation avec écran et carte électronique', svg: atelier, width: 1200, height: 900 },
  { key: 'laptop', alt: 'Illustration : ordinateur réparé, coche rouge à l’écran', svg: laptop, width: 1200, height: 900 },
  { key: 'circuit', alt: 'Illustration : carte électronique et processeur', svg: circuit, width: 1200, height: 900 },
  { key: 'wifi', alt: 'Illustration : box internet et signal Wi-Fi', svg: wifi, width: 1200, height: 900 },
]
