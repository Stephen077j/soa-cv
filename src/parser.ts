import { getTemplate } from "./templates";
import type { Block, CV, Frame, Section, SectionType } from "./types";
import { MARGIN, PAGE_SIZES, uid } from "./types";

// ============================================================================
// Moteur de parsing de CV — 100 % basé sur des règles (regex + mots-clés).
// Convertit un texte brut collé en sections/blocs structurés. Déterministe.
// ============================================================================

const PW = PAGE_SIZES.a4.w;
const PH = PAGE_SIZES.a4.h;
const CW = PW - MARGIN * 2;

const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const RE_PHONE = /(?:\+?\d[\d\s().-]{7,}\d)/;
const RE_LINKEDIN = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/\S+/i;
const RE_GITHUB = /(?:https?:\/\/)?(?:www\.)?github\.com\/\S+/i;
const RE_URL = /(?:https?:\/\/)?(?:www\.)?[\w-]+\.[a-z]{2,}(?:\/\S*)?/i;
const RE_DATE = /(?:\b(?:19|20)\d{2}\b|\b(?:jan|fév|fev|mar|avr|mai|juin|juil|aoû|aou|sep|oct|nov|déc|dec)\w*\.?\s*(?:19|20)?\d{2})/i;
const RE_PERCENT = /(\d{1,3})\s*%/;
const RE_BULLET = /^\s*[-•*▪◦→·]\s+/;

// Dictionnaire de titres de sections (FR + EN) → type interne.
const SECTION_KEYWORDS: [SectionType, RegExp][] = [
	["profile", /^(profil|à propos|a propos|résumé|resume|summary|about|objectif)/i],
	["experience", /^(expériences?|experiences?|work experience|parcours|emplois?|carrière)/i],
	["education", /^(formations?|éducation|education|diplômes?|études|scolarité|academic)/i],
	["skills", /^(compétences?|competences?|skills|technologies|expertise|savoir-faire)/i],
	["languages", /^(langues?|languages?)/i],
	["projects", /^(projets?|projects?|réalisations?|portfolio)/i],
	["certifications", /^(certifications?|certificats?|accréditations?)/i],
	["awards", /^(récompenses?|awards?|prix|distinctions?|honors?)/i],
	["interests", /^(centres? d[’']?in|loisirs|hobbies|interests|passions?|qualit[ée]s|atouts|soft ?skills)/i],
	["volunteer", /^(bénévolat|volunteer|associatif)/i],
	["references", /^(références?|references?)/i],
	["contact", /^(contact|coordonnées|informations? personnelles?)/i],
];

const b = (kind: Block["kind"], extra?: Partial<Block>): Block => ({ id: uid(), kind, ...extra });

function detectSectionType(line: string): SectionType | null {
	const clean = line.trim().replace(/[:：]\s*$/, "");
	if (clean.length > 40) return null; // un titre de section est court
	for (const [type, re] of SECTION_KEYWORDS) {
		if (re.test(clean)) return type;
	}
	return null;
}

const SECTION_TITLES: Record<string, string> = {
	profile: "Profil",
	experience: "Expérience",
	education: "Formation",
	skills: "Compétences",
	languages: "Langues",
	projects: "Projets",
	certifications: "Certifications",
	awards: "Récompenses",
	interests: "Centres d'intérêt",
	volunteer: "Bénévolat",
	references: "Références",
	contact: "Contact",
	custom: "Section",
};

type RawSection = { type: SectionType; title: string; lines: string[] };

export type ParseResult = { sections: Section[]; warnings: string[]; detected: string[] };

export function parseCvText(text: string): ParseResult {
	const rawLines = text.split(/\r?\n/).map((l) => l.trim());
	const lines = rawLines.filter((l) => l.length > 0);
	const warnings: string[] = [];
	const detected: string[] = [];

	if (lines.length < 2) {
		return { sections: [], warnings: ["Texte trop court pour être analysé."], detected: [] };
	}

	// --- 1. En-tête : nom + titre (avant la 1re section détectée) ---
	let headerEnd = lines.findIndex((l) => detectSectionType(l) !== null);
	if (headerEnd === -1) headerEnd = Math.min(lines.length, 3);
	const header = lines.slice(0, headerEnd);

	const name = header[0] ?? "Votre Nom";
	// Titre = 1re ligne d'en-tête suivante qui n'est pas un contact.
	const headline =
		header.slice(1).find((l) => !RE_EMAIL.test(l) && !RE_PHONE.test(l) && !RE_URL.test(l)) ?? "";
	detected.push("Nom");
	if (headline) detected.push("Titre");

	// --- 2. Contact : extrait de tout le texte ---
	const contactBlocks: Block[] = [];
	const email = text.match(RE_EMAIL)?.[0];
	// Un vrai numéro a ≥ 9 chiffres — écarte les plages d'années (« 2021 - 2023 »).
	const phoneCand = text.match(RE_PHONE)?.[0];
	const phone = phoneCand && (phoneCand.replace(/\D/g, "").length >= 9) ? phoneCand : undefined;
	const linkedin = text.match(RE_LINKEDIN)?.[0];
	const github = text.match(RE_GITHUB)?.[0];
	if (email) contactBlocks.push(b("icon", { text: email, icon: "Mail", iconLib: "lucide" }));
	if (phone) contactBlocks.push(b("icon", { text: phone.trim(), icon: "Phone", iconLib: "lucide" }));
	if (linkedin) contactBlocks.push(b("icon", { text: linkedin, icon: "linkedin", iconLib: "brand" }));
	if (github) contactBlocks.push(b("icon", { text: github, icon: "github", iconLib: "brand" }));
	if (email) detected.push("E-mail");
	if (phone) detected.push("Téléphone");
	if (!email) warnings.push("Aucun e-mail détecté.");

	// --- 3. Découpage en sections selon les titres détectés ---
	const raw: RawSection[] = [];
	let current: RawSection | null = null;
	for (const line of lines.slice(headerEnd)) {
		const type = detectSectionType(line);
		if (type) {
			current = { type, title: SECTION_TITLES[type] ?? line, lines: [] };
			raw.push(current);
		} else if (current) {
			current.lines.push(line);
		}
	}

	// --- 4. Construction des blocs par type de section ---
	const sections: Section[] = [];
	// Identité
	sections.push({
		id: uid(),
		type: "personal",
		title: "Identité",
		blocks: [b("title", { text: name }), ...(headline ? [b("text", { text: headline })] : [])],
	});
	// Contact (détecté)
	if (contactBlocks.length) {
		sections.push({ id: uid(), type: "contact", title: "Contact", blocks: contactBlocks });
	}

	for (const sec of raw) {
		const blocks = buildBlocksForSection(sec);
		if (blocks.length === 0) continue;
		sections.push({ id: uid(), type: sec.type, title: sec.title, blocks });
		if (!detected.includes(sec.title)) detected.push(sec.title);
	}

	if (raw.length === 0) {
		warnings.push("Aucune section reconnue — le texte a été placé en un seul bloc.");
		sections.push({
			id: uid(),
			type: "custom",
			title: "Contenu",
			blocks: [b("text", { text: lines.slice(headerEnd).join("\n") })],
		});
	}

	return { sections, warnings, detected };
}

function buildBlocksForSection(sec: RawSection): Block[] {
	const { type, lines } = sec;

	// Compétences : puces %, "compétence: niveau", ou liste séparée par virgules → tags.
	if (type === "skills") {
		const blocks: Block[] = [];
		const tagLine = lines.find((l) => l.includes(",") && !RE_PERCENT.test(l));
		for (const line of lines) {
			const clean = line.replace(RE_BULLET, "");
			const pct = clean.match(RE_PERCENT);
			if (pct) {
				const label = clean.replace(RE_PERCENT, "").replace(/[:：-]\s*$/, "").trim();
				blocks.push(b("bar", { text: label || "Compétence", value: Number(pct[1]) }));
			}
		}
		if (blocks.length === 0 && tagLine) {
			blocks.push(b("tags", { items: tagLine.split(/[,;]/).map((t) => t.trim()).filter(Boolean) }));
		}
		if (blocks.length === 0) {
			const items = lines.flatMap((l) => l.split(/[,;•]/)).map((t) => t.replace(RE_BULLET, "").trim()).filter(Boolean);
			if (items.length) blocks.push(b("tags", { items }));
		}
		return blocks;
	}

	// Langues : "Langue — niveau" → barres approximatives.
	if (type === "languages") {
		const levelMap: [RegExp, number][] = [
			[/natif|native|maternelle|c2/i, 100],
			[/courant|fluent|c1/i, 90],
			[/avancé|advanced|b2/i, 75],
			[/intermédiaire|intermediate|b1/i, 60],
			[/débutant|beginner|a1|a2|notions/i, 40],
		];
		return lines.map((line) => {
			const clean = line.replace(RE_BULLET, "").trim();
			const lvl = levelMap.find(([re]) => re.test(clean))?.[1] ?? 80;
			return b("bar", { text: clean, value: lvl });
		});
	}

	// Expérience / Formation / Projets : titres + méta (dates) + puces.
	if (type === "experience" || type === "education" || type === "projects") {
		const blocks: Block[] = [];
		let pendingList: string[] = [];
		const flush = () => {
			if (pendingList.length) {
				blocks.push(b("list", { items: pendingList, listStyle: "disc" }));
				pendingList = [];
			}
		};
		for (const line of lines) {
			if (RE_BULLET.test(line)) {
				pendingList.push(line.replace(RE_BULLET, "").trim());
			} else if (RE_DATE.test(line) && line.length < 70) {
				flush();
				blocks.push(b("text", { text: line }));
			} else {
				flush();
				blocks.push(b("title", { text: line }));
			}
		}
		flush();
		return blocks;
	}

	// Profil / autres : puces → liste, sinon paragraphe.
	const bulletItems = lines.filter((l) => RE_BULLET.test(l)).map((l) => l.replace(RE_BULLET, "").trim());
	if (bulletItems.length >= 2) return [b("list", { items: bulletItems, listStyle: "disc" })];
	return [b("text", { text: lines.join("\n") })];
}

// Estime la hauteur d'une section pour l'empiler sur le canvas.
function estimateHeight(section: Section, titleVisible: boolean): number {
	let h = titleVisible ? 28 : 0;
	for (const block of section.blocks) {
		if (block.kind === "title") h += 24;
		else if (block.kind === "text") h += Math.max(1, Math.ceil((block.text?.length ?? 0) / 70)) * 18 + 4;
		else if (block.kind === "list") h += (block.items?.length ?? 0) * 19 + 4;
		else if (block.kind === "tags") h += Math.ceil((block.items?.length ?? 0) / 4) * 26 + 4;
		else if (block.kind === "bar") h += 26;
		else if (block.kind === "icon") h += 22;
		else h += 20;
	}
	// Borne la hauteur à une page utile (un bloc trop haut est retaillable ensuite).
	return Math.min(PH - MARGIN * 2, Math.max(56, h + 16));
}

// Construit un CV complet (une colonne, multi-pages) à partir des sections parsées.
export function createCVFromText(nameFallback: string, text: string, templateId = "minimal"): ParseResult & { cv: CV } {
	const result = parseCvText(text);
	const template = getTemplate(templateId);
	const now = new Date().toISOString();
	const frames: Frame[] = [];
	let y = MARGIN;
	let page = 0;

	for (const section of result.sections) {
		const titleVisible = section.type !== "personal" && section.type !== "contact";
		const h = estimateHeight(section, titleVisible);
		if (y + h > PH - MARGIN) {
			page += 1;
			y = MARGIN;
		}
		// Le profil est justifié (rendu premium des paragraphes).
		const style: Frame["style"] =
			section.type === "profile"
				? { align: "justify" }
				: titleVisible
					? undefined
					: { hideTitle: true };
		frames.push({ id: uid(), ref: section.id, x: MARGIN, y, w: CW, h, page, style });
		y += h + 14;
	}

	const cv: CV = {
		version: "2.0",
		id: uid(),
		name: result.sections[0]?.blocks[0]?.text || nameFallback,
		template: template.id,
		createdAt: now,
		updatedAt: now,
		pages: Math.min(20, page + 1),
		pageFormat: "a4",
		pageNumbers: false,
		sections: result.sections,
		frames,
		decor: [],
		theme: { ...template.theme },
	};
	return { ...result, cv };
}
