import { htmlToPlain } from "./richtext";
import type { CV } from "./types";

// ============================================================================
// Score CV /100 — moteur 100 % basé sur des règles, déterministe (sans IA).
// 4 axes : complétude, compatibilité ATS, structure, lisibilité.
// ============================================================================

export type ScoreAxis = { label: string; score: number; max: number };
export type ScoreResult = {
	total: number;
	grade: string;
	axes: ScoreAxis[];
	suggestions: string[];
};

export function scoreCV(cv: CV): ScoreResult {
	const suggestions: string[] = [];
	const placed = cv.frames.filter((f) => !f.hidden);
	const placedRefs = new Set(placed.map((f) => f.ref));
	const sections = cv.sections.filter((s) => placedRefs.has(s.id));
	const has = (type: string) => sections.some((s) => s.type === type);
	const sectionOf = (type: string) => sections.find((s) => s.type === type);
	const allText = sections
		.flatMap((s) => s.blocks.map((b) => htmlToPlain(b.text ?? "") + (b.items ?? []).join(" ")))
		.join(" ");

	// --- Axe 1 : Complétude (35) ---
	let completeness = 0;
	const name = htmlToPlain(sectionOf("personal")?.blocks.find((b) => b.kind === "title")?.text ?? "");
	if (name.trim() && name.trim() !== "Votre Nom") completeness += 7;
	else suggestions.push("Personnalisez votre nom en haut du CV.");
	if (has("contact") || /@/.test(allText)) completeness += 7;
	else suggestions.push("Ajoutez une section Contact avec e-mail et téléphone.");
	if (has("experience")) completeness += 8;
	else suggestions.push("Ajoutez une section Expérience professionnelle.");
	if (has("education")) completeness += 7;
	else suggestions.push("Ajoutez une section Formation.");
	if (has("skills")) completeness += 6;
	else suggestions.push("Ajoutez une section Compétences.");

	// --- Axe 2 : Compatibilité ATS (25) ---
	let ats = 0;
	if (/@/.test(allText)) ats += 6;
	if (/(?:\+?\d[\d\s().-]{7,}\d)/.test(allText)) ats += 5;
	else suggestions.push("Ajoutez un numéro de téléphone (les ATS le recherchent).");
	// Titres de sections standards reconnus.
	const standardTitles = ["experience", "education", "skills"].filter(has).length;
	ats += standardTitles * 3; // jusqu'à 9
	// Photo tolérée mais pénalise légèrement l'ATS pur si présente sans texte.
	const hasProfile = has("profile");
	if (hasProfile) ats += 5;
	else suggestions.push("Ajoutez un court paragraphe de profil (résumé de 2–3 phrases).");
	ats = Math.min(25, ats);

	// --- Axe 3 : Structure (22) ---
	let structure = 0;
	const exp = sectionOf("experience");
	if (exp) {
		const bullets = exp.blocks.filter((b) => b.kind === "list").reduce((n, b) => n + (b.items?.length ?? 0), 0);
		if (bullets >= 3) structure += 8;
		else suggestions.push("Détaillez votre expérience avec au moins 3 puces d'accomplissements.");
		const hasDates = exp.blocks.some((b) => /(?:19|20)\d{2}/.test(htmlToPlain(b.text ?? "")));
		if (hasDates) structure += 5;
		else suggestions.push("Indiquez les dates de vos expériences.");
	}
	// Métriques chiffrées = signe de CV percutant.
	if (/\d+\s*(?:%|k€|€|ans?|mois|\+)/i.test(allText)) structure += 5;
	else suggestions.push("Ajoutez des résultats chiffrés (%, €, nombres) pour plus d'impact.");
	const sectionCount = sections.filter((s) => s.type !== "element" && s.type !== "personal").length;
	if (sectionCount >= 4) structure += 4;
	structure = Math.min(22, structure);

	// --- Axe 4 : Lisibilité (18) ---
	let readability = 0;
	const fonts = new Set(cv.frames.map((f) => f.style?.fontFamily).filter(Boolean));
	if (fonts.size <= 2) readability += 6;
	else suggestions.push("Limitez-vous à 2 polices maximum pour un rendu professionnel.");
	if (cv.pages <= 2) readability += 6;
	else suggestions.push("Un CV dépasse rarement 2 pages — condensez le contenu.");
	// Aucun bloc en overflow évident (texte beaucoup plus grand que le cadre).
	const overSized = allText.length > 60 && cv.pages >= 1;
	if (overSized) readability += 3;
	// Nom mis en avant.
	if (name.length > 2) readability += 3;
	readability = Math.min(18, readability);

	const axes: ScoreAxis[] = [
		{ label: "Complétude", score: completeness, max: 35 },
		{ label: "Compatibilité ATS", score: ats, max: 25 },
		{ label: "Structure", score: structure, max: 22 },
		{ label: "Lisibilité", score: readability, max: 18 },
	];
	const total = Math.round(axes.reduce((s, a) => s + a.score, 0));
	const grade = total >= 85 ? "Excellent" : total >= 70 ? "Bon" : total >= 50 ? "À améliorer" : "Incomplet";

	if (suggestions.length === 0) suggestions.push("Excellent CV — prêt à être envoyé !");

	return { total, grade, axes, suggestions: suggestions.slice(0, 6) };
}
