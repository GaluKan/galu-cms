/* Galu CMS : feuille de style du rendu, injectée dans chaque page (pas de fichier CSS à charger). */
export const galuCss = `/* Galu CMS : styles du rendu des pages (sections > colonnes > widgets). */

.g-page {
  color: var(--g-text);
  background: var(--g-bg);
  font-family: var(--g-font-body);
  font-size: 17px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.g-page *,
.g-page *::before,
.g-page *::after {
  box-sizing: border-box;
}
.g-page img {
  max-width: 100%;
  height: auto;
  display: block;
}
.g-page a {
  color: var(--g-primary);
}

/* Sections et colonnes */
.g-section {
  padding: 64px 0;
  background-size: cover;
  background-position: center;
}
.g-section-bg {
  color: #fff;
}
.g-container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  max-width: calc(var(--g-container) + 40px);
}
.g-container-narrow {
  max-width: 800px;
}
.g-container-full {
  max-width: none;
}
.g-row {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}
.g-col {
  flex: 1 1 0;
  min-width: 0;
}
/* Largeurs fixes : on retire la part d'espacement pour que les colonnes tiennent sur une ligne */
.g-col-25 { flex: 0 0 calc(25% - var(--g-gap, 32px) * 0.75); }
.g-col-33 { flex: 0 0 calc(33.333% - var(--g-gap, 32px) * 0.667); }
.g-col-50 { flex: 0 0 calc(50% - var(--g-gap, 32px) * 0.5); }
.g-col-66 { flex: 0 0 calc(66.666% - var(--g-gap, 32px) * 0.334); }
.g-col-75 { flex: 0 0 calc(75% - var(--g-gap, 32px) * 0.25); }
.g-col-100 { flex: 0 0 100%; }
@media (max-width: 767px) {
  .g-row {
    flex-direction: column;
  }
  .g-col,
  .g-col[class*='g-col-'] {
    flex: 1 1 auto;
    width: 100%;
  }
  .g-section {
    padding: 44px 0;
  }
}

/* Cartes */
.g-card {
  background: var(--g-bg);
  color: var(--g-text);
  border: 1px solid color-mix(in srgb, var(--g-text) 12%, transparent);
  border-radius: var(--g-radius);
  padding: 28px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

/* Titres */
.g-heading {
  font-family: var(--g-font-heading);
  line-height: 1.2;
  margin: 0 0 16px;
  font-weight: 700;
  text-wrap: balance;
}
h1.g-heading { font-size: clamp(2rem, 4.5vw, 3.2rem); }
h2.g-heading { font-size: clamp(1.6rem, 3.2vw, 2.4rem); }
h3.g-heading { font-size: 1.4rem; }
h4.g-heading { font-size: 1.15rem; }
.g-heading.g-size-s { font-size: 1.15rem; }
.g-heading.g-size-m { font-size: clamp(1.4rem, 2.6vw, 1.9rem); }
.g-heading.g-size-l { font-size: clamp(1.8rem, 3.6vw, 2.6rem); }
.g-heading.g-size-xl { font-size: clamp(2.4rem, 6vw, 4rem); }

/* Texte */
.g-text {
  margin-bottom: 16px;
}
.g-text > :first-child { margin-top: 0; }
.g-text > :last-child { margin-bottom: 0; }

/* Image */
.g-image {
  margin: 0 0 16px;
}
.g-image.g-align-center { margin-left: auto; margin-right: auto; }
.g-image.g-align-right { margin-left: auto; }
.g-image figcaption {
  font-size: 0.875rem;
  opacity: 0.75;
  margin-top: 8px;
  text-align: center;
}

/* Boutons */
.g-btn-wrap {
  margin-bottom: 16px;
}
.g-btn {
  --g-btn-c: var(--g-btn, var(--g-primary));
  display: inline-block;
  font-weight: 600;
  text-decoration: none;
  border-radius: var(--g-radius);
  border: 2px solid var(--g-btn-c);
  transition: filter 0.15s, background 0.15s;
}
.g-page .g-btn-solid { background: var(--g-btn-c); color: #fff; }
.g-page .g-btn-outline { background: transparent; color: var(--g-btn-c); }
.g-page .g-btn-link { border-color: transparent; padding-left: 0; padding-right: 0; color: var(--g-btn-c); text-decoration: underline; }
.g-btn:hover { filter: brightness(1.08); }
.g-btn:focus-visible { outline: 3px solid color-mix(in srgb, var(--g-btn-c) 40%, transparent); outline-offset: 2px; }
.g-btn-s { padding: 6px 14px; font-size: 0.9rem; }
.g-btn-m { padding: 11px 22px; }
.g-btn-l { padding: 15px 30px; font-size: 1.1rem; }

/* Boîte icône */
.g-iconbox {
  margin-bottom: 16px;
}
.g-iconbox-icon {
  font-size: 2.2rem;
  line-height: 1;
  margin-bottom: 12px;
}
.g-iconbox-title {
  font-family: var(--g-font-heading);
  font-size: 1.2rem;
  margin: 0 0 8px;
}
.g-iconbox-title a { color: inherit; text-decoration: none; }
.g-iconbox-text { margin: 0; opacity: 0.85; }

/* Carte de prix */
.g-price {
  --g-acc: var(--g-accent, var(--g-primary));
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  margin-bottom: 16px;
}
.g-price-featured {
  border: 2px solid var(--g-acc);
  box-shadow: 0 10px 30px color-mix(in srgb, var(--g-acc) 18%, transparent);
}
.g-price-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--g-acc);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 999px;
  white-space: nowrap;
}
.g-price-title { margin: 0; font-size: 1.2rem; font-family: var(--g-font-heading); }
.g-price-amount { margin: 0; }
.g-price-amount strong { font-size: 2.2rem; color: var(--g-acc); }
.g-price-amount span { opacity: 0.7; }
.g-price-features { list-style: none; padding: 0; margin: 0 0 auto; }
.g-price-features li { padding: 6px 0 6px 26px; position: relative; border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.g-price-features li::before { content: '✓'; position: absolute; left: 0; color: var(--g-acc); font-weight: 700; }
.g-page .g-price .g-btn { --g-btn: var(--g-acc); text-align: center; }

/* FAQ */
.g-faq { margin-bottom: 16px; }
.g-faq-item {
  border-bottom: 1px solid color-mix(in srgb, currentColor 15%, transparent);
  padding: 14px 0;
}
.g-faq-item summary {
  cursor: pointer;
  font-weight: 600;
  list-style: none;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.g-faq-item summary::-webkit-details-marker { display: none; }
.g-faq-item summary::after { content: '+'; font-size: 1.3rem; line-height: 1; color: var(--g-primary); }
.g-faq-item[open] summary::after { content: '−'; }
.g-faq-item p { margin: 10px 0 0; opacity: 0.85; white-space: pre-line; }

/* Avis */
.g-testimonial { margin: 0 0 16px; }
.g-stars { color: #f5a524; letter-spacing: 2px; margin-bottom: 8px; }
.g-stars-off { color: color-mix(in srgb, currentColor 25%, transparent); }
.g-testimonial blockquote { margin: 0 0 14px; font-size: 1.05rem; font-style: italic; }
.g-testimonial figcaption { display: flex; align-items: center; gap: 12px; }
.g-testimonial[style*='center'] figcaption { justify-content: center; }
.g-testimonial figcaption img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
.g-testimonial figcaption span { display: flex; flex-direction: column; }
.g-testimonial small { opacity: 0.7; }

/* Galerie */
.g-gallery {
  display: grid;
  gap: 12px;
  margin-bottom: 16px;
}
.g-gallery img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
@media (max-width: 767px) {
  .g-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
}

/* Coordonnées */
.g-contact { margin-bottom: 16px; }
.g-contact dl { margin: 0; display: grid; gap: 4px 0; }
.g-contact dt { font-weight: 700; margin-top: 10px; }
.g-contact dd { margin: 0; }
.g-pre { white-space: pre-line; }

/* Carte */
.g-map { margin-bottom: 16px; }
.g-map iframe { width: 100%; border: 0; display: block; }
.g-map-link { display: inline-block; margin-top: 6px; font-size: 0.875rem; }

/* Liens des coordonnées : lisibles sur fond clair comme sur fond sombre */
.g-page .g-contact a,
.g-page .g-map-link {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ---------- En-tête ---------- */
.g-page { display: flex; flex-direction: column; min-height: 100vh; }
.g-main { flex: 1 0 auto; }
.g-header {
  background: var(--g-bg);
  color: var(--g-text);
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  position: relative;
  z-index: 50;
}
.g-header-sticky { position: sticky; top: 0; }
.g-header a { color: inherit; text-decoration: none; }
.g-topbar { background: var(--g-secondary); color: #fff; font-size: 0.875rem; }
.g-topbar-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-top: 6px; padding-bottom: 6px; }
.g-topbar-contact { display: flex; gap: 16px; }
.g-topbar a:hover { text-decoration: underline; }
.g-header-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 72px; }
.g-logo { display: inline-flex; align-items: center; font-family: var(--g-font-heading); font-weight: 800; font-size: 1.3rem; }
.g-logo img { display: block; }
.g-nav { display: flex; align-items: center; gap: 24px; }
.g-menu { list-style: none; margin: 0; padding: 0; display: flex; gap: 4px; }
.g-menu > li { position: relative; }
.g-menu a { display: block; padding: 8px 12px; border-radius: 8px; font-weight: 500; }
.g-menu a:hover, .g-menu a:focus-visible { background: color-mix(in srgb, currentColor 8%, transparent); }
.g-has-sub > a::after { content: ' ▾'; font-size: 0.75em; opacity: 0.7; }
.g-sub {
  list-style: none; margin: 0; padding: 6px; position: absolute; top: 100%; left: 0; min-width: 210px;
  background: var(--g-bg); color: var(--g-text); border-radius: 10px;
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.14); border: 1px solid color-mix(in srgb, var(--g-text) 10%, transparent);
  visibility: hidden; opacity: 0; transform: translateY(4px); transition: opacity 0.15s, transform 0.15s, visibility 0.15s;
}
.g-has-sub:hover > .g-sub, .g-has-sub:focus-within > .g-sub { visibility: visible; opacity: 1; transform: none; }
.g-page .g-header-cta { color: #fff; white-space: nowrap; }
.g-header-center-menu .g-nav-desktop { flex: 1; justify-content: space-between; margin-left: 24px; }
.g-header-center-menu .g-nav-desktop .g-menu { margin: 0 auto; }
.g-header-stacked .g-header-inner { flex-direction: column; justify-content: center; gap: 8px; padding-top: 16px; padding-bottom: 8px; }
.g-nav-mobile { display: none; }
.g-nav-mobile summary { list-style: none; cursor: pointer; padding: 10px; margin-right: -10px; }
.g-nav-mobile summary::-webkit-details-marker { display: none; }
.g-burger, .g-burger::before, .g-burger::after { display: block; width: 24px; height: 2px; background: currentColor; border-radius: 2px; position: relative; transition: transform 0.2s; }
.g-burger::before, .g-burger::after { content: ''; position: absolute; left: 0; }
.g-burger::before { top: -7px; }
.g-burger::after { top: 7px; }
.g-nav-mobile[open] .g-burger { background: transparent; }
.g-nav-mobile[open] .g-burger::before { transform: translateY(7px) rotate(45deg); }
.g-nav-mobile[open] .g-burger::after { transform: translateY(-7px) rotate(-45deg); }
@media (max-width: 900px) {
  .g-nav-desktop { display: none; }
  .g-nav-mobile { display: block; }
  .g-header-stacked .g-header-inner { flex-direction: row; justify-content: space-between; padding: 0 20px; }
  .g-nav-mobile > .g-nav {
    position: absolute; left: 0; right: 0; top: 100%;
    flex-direction: column; align-items: stretch; gap: 12px; padding: 12px 20px 20px;
    background: var(--g-bg); color: var(--g-text);
    border-bottom: 1px solid color-mix(in srgb, var(--g-text) 10%, transparent);
    box-shadow: 0 16px 32px rgb(0 0 0 / 0.1);
    max-height: calc(100vh - 80px); overflow: auto;
  }
  .g-nav-mobile .g-menu { flex-direction: column; }
  .g-nav-mobile .g-menu a { padding: 12px 8px; }
  .g-nav-mobile .g-sub { position: static; visibility: visible; opacity: 1; transform: none; box-shadow: none; border: 0; padding: 0 0 0 16px; min-width: 0; background: none; }
  .g-nav-mobile .g-has-sub > a::after { content: ''; }
  .g-nav-mobile .g-header-cta { text-align: center; }
}

/* ---------- Pied de page ---------- */
.g-footer { background: var(--g-secondary); color: #e5e7eb; padding: 56px 0 24px; font-size: 0.95rem; }
.g-footer a { color: inherit; text-decoration: none; opacity: 0.85; }
.g-footer a:hover { opacity: 1; text-decoration: underline; }
.g-footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 32px; }
.g-footer-about { grid-column: span 2; max-width: 420px; }
.g-footer-name { display: block; font-family: var(--g-font-heading); font-size: 1.25rem; margin-bottom: 8px; }
.g-footer-about p { margin: 0 0 16px; opacity: 0.85; }
.g-footer-title { display: block; margin-bottom: 12px; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.7; }
.g-footer-links, .g-socials, .g-legal { list-style: none; margin: 0; padding: 0; }
.g-footer-links li { margin-bottom: 8px; }
.g-socials { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.g-footer-bottom {
  margin-top: 40px; padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px;
  border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); font-size: 0.85rem; opacity: 0.8;
}
.g-legal { display: flex; flex-wrap: wrap; gap: 4px 16px; }
@media (max-width: 600px) { .g-footer-about { grid-column: auto; } }

/* Ancres (#tarifs…) : ne pas passer sous l’en-tête collant */
.g-section[id] { scroll-margin-top: 120px; }

/* ---------- Avis Google ---------- */
.g-greviews { margin-bottom: 16px; }
.g-greviews-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 20px; }
.g-greviews[style*='center'] .g-greviews-summary { justify-content: center; }
.g-greviews-score { font-size: 2rem; font-weight: 800; line-height: 1; }
.g-greviews-summary .g-stars { margin: 0; font-size: 1.2rem; }
.g-greviews-count { opacity: 0.8; }
.g-greviews-google { font-weight: 700; }
.g-greviews-grid { display: grid; gap: 20px; text-align: left; }
.g-greviews-card { margin: 0; display: flex; flex-direction: column; gap: 10px; }
.g-greviews-card blockquote { margin: 0; flex: 1; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 8; -webkit-box-orient: vertical; overflow: hidden; }
.g-greviews-card figcaption { display: flex; align-items: center; gap: 10px; }
.g-greviews-card figcaption > span:last-child { display: flex; flex-direction: column; }
.g-greviews-card figcaption a { color: inherit; font-weight: 700; text-decoration: none; }
.g-greviews-card small { opacity: 0.65; }
.g-greviews-avatar { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; flex: 0 0 auto; background: var(--g-primary); color: #fff; font-weight: 700; font-size: 0.9rem; }
.g-greviews-link { margin: 16px 0 0; }
.g-greviews-empty { padding: 16px; border: 2px dashed color-mix(in srgb, currentColor 25%, transparent); border-radius: var(--g-radius); font-size: 0.95rem; }
@media (max-width: 767px) { .g-greviews-grid { grid-template-columns: 1fr !important; } }
`
