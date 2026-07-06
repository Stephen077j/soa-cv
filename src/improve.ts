import { htmlToPlain } from "./richtext";
import type { Block, CV, Section } from "./types";

// ============================================================================
// CV Improve Engine — 100 % basé sur des règles (déterministe, sans IA).
// Détecte les faiblesses rédactionnelles et propose des corrections en 1 clic.
// ============================================================================

export type FixKind = "strengthenVerbs" | "stripFirstPerson" | "normalizeBullets";

export type Suggestion = {
	id: string;
	icon: string;
	message: string;
	fix?: FixKind;
};

// Verbes faibles → verbes d'action forts (début de puce, insensible à la casse).
const VERB_MAP: [string, string][] = [
	["chargé de ", "Piloté "],
	["chargée de ", "Piloté "],
	["en charge de ", "Piloté "],
	["responsable de ", "Dirigé "],
	["participé à ", "Contribué à "],
	["participation à ", "Contribution à "],
	["aidé à ", "Accompagné "],
	["aidé au ", "Accompagné le "],
	["travaillé sur ", "Développé "],
	["gestion de ", "Géré "],
	["gestion des ", "Géré les "],
	["réalisation de ", "Réalisé "],
	["mise en place de ", "Déployé "],
	["suivi de ", "Piloté "],
];

const PLACEHOLDERS = [
	"Votre Nom",
	"Poste actuel — Entreprise",
	"Réalisation clé",
	"email@exemple.com",
	"Titre du poste",
	"Rédigez ici",
	"Description courte du projet",
];

const RE_FIRST_PERSON = /^\s*(?:j'ai|je|nous avons|nous)\s+/i;
const RE_WEAK = new RegExp(`^\\s*(?:${VERB_MAP.map(([w]) => w.trim()).join("|")})`, "i");
const RE_DIGIT = /\d/;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/* ---------- Transformations (block → block, pures) ---------- */

export function strengthenVerbs(block: Block): Block {
	if (block.kind !== "list") return block;
	const fixOne = (item: string) => {
		for (const [weak, strong] of VERB_MAP) {
			if (item.toLowerCase().startsWith(weak)) return strong + item.slice(weak.length);
		}
		return item;
	};
	return { ...block, items: (block.items ?? []).map(fixOne) };
}

export function stripFirstPerson(block: Block): Block {
	const fix = (s: string) => cap(s.replace(RE_FIRST_PERSON, "").trimStart());
	if (block.kind === "list") return { ...block, items: (block.items ?? []).map(fix) };
	if (block.kind === "text") return { ...block, text: fix(block.text ?? "") };
	return block;
}

export function normalizeBullets(block: Block): Block {
	if (block.kind !== "list") return block;
	const norm = (s: string) => cap(s.trim()).replace(/[.;]+$/, "");
	return { ...block, items: (block.items ?? []).map(norm) };
}

export const FIXERS: Record<FixKind, (b: Block) => Block> = {
	strengthenVerbs,
	stripFirstPerson,
	normalizeBullets,
};

/* ---------- Analyse ---------- */

export function analyzeCV(cv: CV): Suggestion[] {
	const placedRefs = new Set(cv.frames.filter((f) => !f.hidden).map((f) => f.ref));
	const sections = cv.sections.filter((s) => placedRefs.has(s.id));
	const out: Suggestion[] = [];
	let n = 0;
	const add = (icon: string, message: string, fix?: FixKind) =>
		out.push({ id: `sg-${n++}`, icon, message, fix });

	const allText = sections
		.flatMap((s) => s.blocks.map((b) => htmlToPlain(b.text ?? "") + " " + (b.items ?? []).join(" ")))
		.join(" ");
	const allBullets = sections.flatMap((s) =>
		s.blocks.filter((b) => b.kind === "list").flatMap((b) => b.items ?? []),
	);

	// 1. Contenu d'exemple encore présent.
	if (PLACEHOLDERS.some((p) => allText.includes(p))) {
		add("✏️", "Du contenu d'exemple subsiste — personnalisez-le avec vos informations réelles.");
	}
	// 2. Verbes faibles.
	if (allBullets.some((b) => RE_WEAK.test(b))) {
		add("💪", "Renforcez vos verbes d'action (ex. « Chargé de » → « Piloté »).", "strengthenVerbs");
	}
	// 3. Première personne.
	if (allBullets.some((b) => RE_FIRST_PERSON.test(b)) || sections.some((s) => s.blocks.some((b) => b.kind === "text" && RE_FIRST_PERSON.test(htmlToPlain(b.text ?? ""))))) {
		add("🙅", "Évitez la première personne (« je », « j'ai ») — convention des CV.", "stripFirstPerson");
	}
	// 4. Ponctuation / casse des puces incohérente.
	if (allBullets.some((b) => /[.;]\s*$/.test(b) || /^[a-zàâéèêëîïôûù]/.test(b))) {
		add("📐", "Uniformisez vos puces (majuscule en début, sans point final).", "normalizeBullets");
	}
	// 5. Puces sans résultats chiffrés.
	const exp = sections.find((s) => s.type === "experience");
	if (exp) {
		const bullets = exp.blocks.filter((b) => b.kind === "list").flatMap((b) => b.items ?? []);
		if (bullets.length && !bullets.some((b) => RE_DIGIT.test(b))) {
			add("📊", "Ajoutez des résultats chiffrés à votre expérience (+20 %, 3 M€, 5 personnes…).");
		}
		if (bullets.some((b) => b.split(/\s+/).length < 5)) {
			add("📝", "Certaines puces sont très courtes — détaillez l'action, l'outil et l'impact.");
		}
	}
	// 6. Paragraphe trop long à transformer en puces.
	if (exp?.blocks.some((b) => b.kind === "text" && htmlToPlain(b.text ?? "").length > 240)) {
		add("•", "Transformez les longs paragraphes d'expérience en puces courtes et percutantes.");
	}
	// 7. Sections manquantes.
	const has = (t: string) => sections.some((s) => s.type === t);
	if (!has("skills")) add("⚡", "Ajoutez une section Compétences (clé pour les filtres ATS).");
	if (!has("profile")) add("🪪", "Ajoutez un court paragraphe de profil (2–3 phrases d'accroche).");

	if (out.length === 0) add("✅", "Votre CV suit déjà les bonnes pratiques — bravo !");
	return out;
}
