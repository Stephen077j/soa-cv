import type { Frame, FrameStyle, TextStyle } from "./types";

// Styles de texte globaux par défaut (ids stables → le lien survit entre CV).
export const DEFAULT_TEXT_STYLES: TextStyle[] = [
	{ id: "ts-h1", name: "Titre H1", fontSize: 26, bold: true, letterSpacing: -0.5, lineHeight: 1.15 },
	{ id: "ts-h2", name: "Titre H2", fontSize: 18, bold: true, lineHeight: 1.25 },
	{ id: "ts-sub", name: "Sous-titre", fontSize: 14, italic: true, color: "#667085" },
	{ id: "ts-body", name: "Paragraphe", fontSize: 13, lineHeight: 1.5 },
	{ id: "ts-caption", name: "Légende", fontSize: 11, color: "#667085", letterSpacing: 0.2 },
];

// Propriétés d'un style de texte reportées dans le FrameStyle d'un bloc.
export function styleToFrameStyle(ts: TextStyle): Partial<FrameStyle> {
	return {
		fontFamily: ts.fontFamily,
		fontSize: ts.fontSize,
		bold: ts.bold ?? false,
		italic: ts.italic ?? false,
		uppercase: ts.uppercase ?? false,
		color: ts.color,
		letterSpacing: ts.letterSpacing,
		lineHeight: ts.lineHeight,
	};
}

// Extrait un style de texte depuis le style courant d'un bloc (pour « mettre à jour »).
export function frameStyleToTextStyle(frame: Frame, base: TextStyle): TextStyle {
	const s = frame.style ?? {};
	return {
		...base,
		fontFamily: s.fontFamily,
		fontSize: s.fontSize ?? base.fontSize,
		bold: s.bold,
		italic: s.italic,
		uppercase: s.uppercase,
		color: s.color,
		letterSpacing: s.letterSpacing,
		lineHeight: s.lineHeight,
	};
}
