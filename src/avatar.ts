// Avatar d'exemple (SVG data URI) — pré-rempli dans chaque template.
// L'utilisateur clique / glisse / double-clique la photo pour la remplacer.
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8ecf5"/>
      <stop offset="1" stop-color="#d4dbe8"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#bg)"/>
  <circle cx="120" cy="96" r="46" fill="#aab4c8"/>
  <path d="M40 214c0-44 36-70 80-70s80 26 80 70z" fill="#aab4c8"/>
</svg>`;

export const SAMPLE_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(SVG)}`;
