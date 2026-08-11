// Bibliothèque d'illustrations SVG (style plat, palette navy/orange) réutilisées sur les pages
const Illustrations = {

  heroOrdinateur: `
  <svg viewBox="0 0 480 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradEcran" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c5cff"/>
        <stop offset="100%" stop-color="#4f7dff"/>
      </linearGradient>
      <linearGradient id="gradTel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ff5cb3"/>
        <stop offset="100%" stop-color="#7c5cff"/>
      </linearGradient>
    </defs>
    <ellipse cx="240" cy="360" rx="170" ry="18" fill="#000" opacity="0.25"/>
    <!-- Laptop -->
    <rect x="70" y="90" width="300" height="180" rx="14" fill="#171a3f"/>
    <rect x="86" y="106" width="268" height="132" rx="6" fill="url(#gradEcran)"/>
    <rect x="105" y="122" width="120" height="10" rx="3" fill="#fff" opacity="0.9"/>
    <rect x="105" y="142" width="190" height="8" rx="3" fill="#fff" opacity="0.5"/>
    <rect x="105" y="158" width="160" height="8" rx="3" fill="#fff" opacity="0.5"/>
    <rect x="105" y="180" width="70" height="30" rx="6" fill="#fff" opacity="0.9"/>
    <path d="M40 270 L70 270 L60 288 L400 288 L410 270 L440 270 L420 300 L60 300 Z" fill="#0e1030"/>
    <!-- Phone -->
    <rect x="300" y="60" width="90" height="180" rx="18" fill="#171a3f"/>
    <rect x="308" y="76" width="74" height="148" rx="6" fill="url(#gradTel)"/>
    <circle cx="345" cy="205" r="6" fill="#fff" opacity="0.7"/>
    <!-- glow accents -->
    <circle cx="380" cy="90" r="60" fill="#7c5cff" opacity="0.18"/>
    <circle cx="60" cy="180" r="40" fill="#4f7dff" opacity="0.2"/>
  </svg>`,

  mockupDev: `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="20" width="160" height="100" rx="10" fill="rgba(255,255,255,0.15)"/>
    <rect x="34" y="34" width="90" height="10" rx="3" fill="#fff"/>
    <rect x="34" y="52" width="130" height="6" rx="3" fill="rgba(255,255,255,0.7)"/>
    <rect x="34" y="65" width="110" height="6" rx="3" fill="rgba(255,255,255,0.7)"/>
    <rect x="34" y="85" width="50" height="20" rx="6" fill="#fff"/>
  </svg>`,

  mockupIdentite: `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <circle cx="70" cy="70" r="30" fill="rgba(255,255,255,0.25)"/>
    <rect x="110" y="50" width="70" height="18" rx="9" fill="#fff"/>
    <rect x="110" y="76" width="55" height="10" rx="5" fill="rgba(255,255,255,0.7)"/>
    <rect x="40" y="115" width="120" height="10" rx="5" fill="rgba(255,255,255,0.5)"/>
  </svg>`,

  mockupMobile: `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="70" y="15" width="60" height="130" rx="14" fill="rgba(255,255,255,0.2)"/>
    <rect x="78" y="28" width="44" height="90" rx="4" fill="rgba(255,255,255,0.5)"/>
    <circle cx="100" cy="130" r="5" fill="#fff"/>
    <rect x="20" y="60" width="36" height="46" rx="6" fill="rgba(255,255,255,0.15)"/>
    <rect x="144" y="60" width="36" height="46" rx="6" fill="rgba(255,255,255,0.15)"/>
  </svg>`,


  developpement: `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect x="15" y="20" width="70" height="50" rx="6" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M32 38 L22 45 L32 52" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M68 38 L78 45 L68 52" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M46 55 L54 35" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="35" y="78" width="30" height="6" rx="3" fill="currentColor"/>
  </svg>`,

  baseDeDonnees: `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="25" rx="30" ry="12" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M20 25 v20 c0 6.6 13.4 12 30 12 s30 -5.4 30 -12 v-20" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M20 45 v20 c0 6.6 13.4 12 30 12 s30 -5.4 30 -12 v-20" fill="none" stroke="currentColor" stroke-width="4"/>
  </svg>`,

  securite: `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 12 L82 24 V50 C82 70 68 84 50 90 C32 84 18 70 18 50 V24 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <path d="M38 50 L47 59 L64 40" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  consultation: `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="42" cy="38" r="16" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M18 82 c0 -16 11 -26 24 -26 s24 10 24 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <circle cx="74" cy="30" r="6" fill="currentColor"/>
    <path d="M64 55 c8 -2 16 2 20 10" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`,

  fusee: `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 10 C64 24 68 46 62 64 L38 64 C32 46 36 24 50 10 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="50" cy="36" r="7" fill="currentColor"/>
    <path d="M38 64 L26 78 L38 74 Z" fill="currentColor"/>
    <path d="M62 64 L74 78 L62 74 Z" fill="currentColor"/>
    <path d="M45 74 L50 92 L55 74 Z" fill="currentColor" opacity="0.6"/>
  </svg>`,

  equipe: `
  <svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="34" r="16" fill="#ff8a1e"/>
    <path d="M14 84 c0 -18 12 -30 26 -30 s26 12 26 30" fill="#101c5c"/>
    <circle cx="80" cy="30" r="14" fill="#16227a"/>
    <path d="M58 82 c0 -16 10 -26 22 -26 s22 10 22 26" fill="#0a1440" opacity="0.7"/>
  </svg>`,

  contact: `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="30" width="160" height="100" rx="10" fill="#101c5c"/>
    <path d="M20 40 L100 95 L180 40" fill="none" stroke="#ff8a1e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="165" cy="115" r="22" fill="#ff8a1e"/>
    <path d="M155 115 l7 7 13-14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  cadenas: `
  <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="35" y="70" width="90" height="70" rx="10" fill="#101c5c"/>
    <path d="M50 70 v-20 a30 30 0 0 1 60 0 v20" fill="none" stroke="#ff8a1e" stroke-width="8"/>
    <circle cx="80" cy="105" r="10" fill="#ff8a1e"/>
    <rect x="76" y="105" width="8" height="20" fill="#ff8a1e"/>
  </svg>`,

  paiement: `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="35" width="160" height="100" rx="14" fill="#101c5c"/>
    <rect x="20" y="60" width="160" height="18" fill="#ff8a1e"/>
    <rect x="40" y="100" width="60" height="12" rx="6" fill="#eef0fb"/>
    <rect x="40" y="118" width="40" height="10" rx="5" fill="#7580c2"/>
    <circle cx="150" cy="110" r="16" fill="#ff8a1e"/>
  </svg>`
};
