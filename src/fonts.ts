export type FontDef = { label: string; category: string; system?: boolean };

// Grande bibliothèque Google Fonts — chargée dynamiquement à la demande.
export const FONT_LIBRARY: FontDef[] = [
	// Sans serif
	{ label: "Inter", category: "Sans serif" },
	{ label: "Roboto", category: "Sans serif" },
	{ label: "Open Sans", category: "Sans serif" },
	{ label: "Lato", category: "Sans serif" },
	{ label: "Montserrat", category: "Sans serif" },
	{ label: "Poppins", category: "Sans serif" },
	{ label: "Raleway", category: "Sans serif" },
	{ label: "Nunito", category: "Sans serif" },
	{ label: "Nunito Sans", category: "Sans serif" },
	{ label: "Work Sans", category: "Sans serif" },
	{ label: "Rubik", category: "Sans serif" },
	{ label: "Mulish", category: "Sans serif" },
	{ label: "Manrope", category: "Sans serif" },
	{ label: "Karla", category: "Sans serif" },
	{ label: "Barlow", category: "Sans serif" },
	{ label: "DM Sans", category: "Sans serif" },
	{ label: "Plus Jakarta Sans", category: "Sans serif" },
	{ label: "Figtree", category: "Sans serif" },
	{ label: "Sora", category: "Sans serif" },
	{ label: "Outfit", category: "Sans serif" },
	{ label: "Urbanist", category: "Sans serif" },
	{ label: "Lexend", category: "Sans serif" },
	{ label: "Albert Sans", category: "Sans serif" },
	{ label: "Source Sans 3", category: "Sans serif" },
	{ label: "Noto Sans", category: "Sans serif" },
	{ label: "PT Sans", category: "Sans serif" },
	{ label: "Fira Sans", category: "Sans serif" },
	{ label: "Cabin", category: "Sans serif" },
	{ label: "Assistant", category: "Sans serif" },
	{ label: "Jost", category: "Sans serif" },
	// Serif
	{ label: "Playfair Display", category: "Serif" },
	{ label: "Merriweather", category: "Serif" },
	{ label: "Lora", category: "Serif" },
	{ label: "PT Serif", category: "Serif" },
	{ label: "Libre Baskerville", category: "Serif" },
	{ label: "Crimson Text", category: "Serif" },
	{ label: "EB Garamond", category: "Serif" },
	{ label: "Cormorant Garamond", category: "Serif" },
	{ label: "Bitter", category: "Serif" },
	{ label: "Source Serif 4", category: "Serif" },
	{ label: "Noto Serif", category: "Serif" },
	{ label: "Spectral", category: "Serif" },
	{ label: "Zilla Slab", category: "Serif" },
	{ label: "Roboto Slab", category: "Serif" },
	{ label: "Arvo", category: "Serif" },
	{ label: "Domine", category: "Serif" },
	{ label: "Frank Ruhl Libre", category: "Serif" },
	// Display
	{ label: "Bebas Neue", category: "Display" },
	{ label: "Oswald", category: "Display" },
	{ label: "Anton", category: "Display" },
	{ label: "Archivo Black", category: "Display" },
	{ label: "Abril Fatface", category: "Display" },
	{ label: "Righteous", category: "Display" },
	{ label: "Comfortaa", category: "Display" },
	{ label: "Josefin Sans", category: "Display" },
	{ label: "Quicksand", category: "Display" },
	{ label: "Exo 2", category: "Display" },
	{ label: "Teko", category: "Display" },
	// Écriture
	{ label: "Caveat", category: "Écriture" },
	{ label: "Dancing Script", category: "Écriture" },
	{ label: "Pacifico", category: "Écriture" },
	{ label: "Satisfy", category: "Écriture" },
	{ label: "Great Vibes", category: "Écriture" },
	{ label: "Kalam", category: "Écriture" },
	// Monospace
	{ label: "JetBrains Mono", category: "Monospace" },
	{ label: "Fira Code", category: "Monospace" },
	{ label: "Source Code Pro", category: "Monospace" },
	{ label: "IBM Plex Mono", category: "Monospace" },
	{ label: "Space Mono", category: "Monospace" },
	{ label: "Roboto Mono", category: "Monospace" },
	// Système
	{ label: "Georgia", category: "Serif", system: true },
	{ label: "Arial", category: "Sans serif", system: true },
	{ label: "Times New Roman", category: "Serif", system: true },
];

export const FONT_CATEGORIES = ["Sans serif", "Serif", "Display", "Écriture", "Monospace"];

const FALLBACK: Record<string, string> = {
	Serif: "serif",
	Monospace: "monospace",
	Écriture: "cursive",
	Display: "sans-serif",
	"Sans serif": "sans-serif",
};

export function fontValue(label: string): string {
	const def = FONT_LIBRARY.find((f) => f.label === label);
	const fb = FALLBACK[def?.category ?? "Sans serif"];
	return `'${label}', ${fb}`;
}

export function fontLabelFromValue(value: string): string {
	const m = value.match(/^'([^']+)'/);
	return m ? m[1] : value.split(",")[0].trim();
}

const loaded = new Set<string>();

export function loadFont(label: string): void {
	const def = FONT_LIBRARY.find((f) => f.label === label);
	if (!def || def.system || loaded.has(label)) return;
	loaded.add(label);
	const link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = `https://fonts.googleapis.com/css2?family=${label.replaceAll(" ", "+")}:ital,wght@0,400;0,600;0,700;1,400&display=swap`;
	document.head.appendChild(link);
}

// Charge toutes les polices référencées par un CV (thème + surcharges de blocs).
export function loadFontsOf(values: (string | undefined)[]): void {
	for (const v of values) {
		if (v) loadFont(fontLabelFromValue(v));
	}
}

export function searchFonts(query: string, category: string | null): FontDef[] {
	const q = query.trim().toLowerCase();
	return FONT_LIBRARY.filter(
		(f) =>
			(!category || f.category === category) && (!q || f.label.toLowerCase().includes(q)),
	);
}

/* Favoris */
const FAV_KEY = "soa-cv:fav-fonts";

export function favoriteFonts(): string[] {
	try {
		return JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
	} catch {
		return [];
	}
}

export function toggleFavoriteFont(label: string): string[] {
	const favs = favoriteFonts();
	const next = favs.includes(label) ? favs.filter((f) => f !== label) : [...favs, label];
	localStorage.setItem(FAV_KEY, JSON.stringify(next));
	return next;
}
