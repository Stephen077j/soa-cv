import { unzipSync } from "fflate";
import { getTemplate } from "./templates";
import type { Block, CV, Frame, Section } from "./types";
import { uid } from "./types";

// ============================================================================
// Import DOCX « structuré » — un .docx n'a pas de coordonnées absolues, mais les
// CV Word utilisent presque toujours un tableau à 2 colonnes (sidebar + contenu).
// On détecte ce tableau, on reconstruit les 2 colonnes, on extrait la photo et
// on préserve titres/gras. Tout reste éditable.
// ============================================================================

const A4W = 794;
const A4H = 1123;
const M = 44;

function bytesToBase64(bytes: Uint8Array): string {
	let bin = "";
	const chunk = 0x8000;
	for (let i = 0; i < bytes.length; i += chunk) {
		bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
	}
	return btoa(bin);
}

type Para = { text: string; heading: boolean; imgRid?: string };

function paraText(p: Element): string {
	return [...p.getElementsByTagName("w:t")].map((t) => t.textContent ?? "").join("");
}

function isHeading(p: Element): boolean {
	const style = p.getElementsByTagName("w:pStyle")[0]?.getAttribute("w:val") ?? "";
	if (/heading|title|titre/i.test(style)) return true;
	// Sinon : 1er run gras et grande taille.
	const firstRun = p.getElementsByTagName("w:r")[0];
	const bold = firstRun?.getElementsByTagName("w:b").length ? true : false;
	const sz = Number(firstRun?.getElementsByTagName("w:sz")[0]?.getAttribute("w:val") ?? "0");
	return bold && sz >= 28; // 28 demi-points = 14 pt
}

function parseParagraph(p: Element): Para | null {
	const text = paraText(p).replace(/\s+/g, " ").trim();
	const blip = p.getElementsByTagName("a:blip")[0];
	const imgRid = blip?.getAttribute("r:embed") ?? undefined;
	if (!text && !imgRid) return null;
	return { text, heading: isHeading(p), imgRid };
}

// Empile une liste de paragraphes en cadres dans une colonne donnée.
function stackParas(
	paras: Para[],
	x: number,
	w: number,
	startY: number,
	media: Map<string, string>,
	sections: Section[],
	frames: Frame[],
): number {
	let y = startY;
	for (const para of paras) {
		if (para.imgRid && media.has(para.imgRid)) {
			const size = Math.min(150, w - 10);
			const ps: Section = {
				id: uid(),
				type: "element",
				title: "Photo",
				blocks: [{ id: uid(), kind: "photo", src: media.get(para.imgRid), shape: "circle", zoom: 1 }],
			};
			sections.push(ps);
			frames.push({
				id: uid(),
				ref: ps.id,
				x: Math.round(x + (w - size) / 2),
				y: Math.round(y),
				w: size,
				h: size,
				page: 0,
				style: { hideTitle: true },
			});
			y += size + 10;
			if (!para.text) continue;
		}
		if (!para.text) continue;
		const fontSize = para.heading ? 16 : 11;
		const est = Math.max(1, Math.ceil(para.text.length / (w / (fontSize * 0.5)))) * (fontSize * 1.4);
		const block: Block = { id: uid(), kind: para.heading ? "title" : "text", text: para.text };
		const section: Section = { id: uid(), type: "custom", title: "Bloc", blocks: [block] };
		sections.push(section);
		frames.push({
			id: uid(),
			ref: section.id,
			x: Math.round(x),
			y: Math.round(y),
			w: Math.round(w),
			h: Math.round(est + 6),
			page: 0,
			style: { hideTitle: true, fontSize, bold: para.heading, lineHeight: 1.3, align: "left" },
		});
		y += est + 8;
	}
	return y;
}

export async function importDocxStructured(file: File, nameFallback: string): Promise<CV> {
	const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
	const docXml = zip["word/document.xml"];
	if (!docXml) throw new Error("DOCX invalide.");
	const doc = new DOMParser().parseFromString(new TextDecoder().decode(docXml), "application/xml");

	// Relations rId → média (photo).
	const media = new Map<string, string>();
	const relsBytes = zip["word/_rels/document.xml.rels"];
	if (relsBytes) {
		const relDoc = new DOMParser().parseFromString(
			new TextDecoder().decode(relsBytes),
			"application/xml",
		);
		for (const rel of [...relDoc.getElementsByTagName("Relationship")]) {
			const id = rel.getAttribute("Id");
			const target = rel.getAttribute("Target") ?? "";
			if (id && /media\//.test(target)) {
				const path = `word/${target.replace(/^\.?\//, "")}`;
				const bytes = zip[path];
				if (bytes) {
					const ext = (target.split(".").pop() ?? "png").toLowerCase();
					const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
					media.set(id, `data:${mime};base64,${bytesToBase64(bytes)}`);
				}
			}
		}
	}

	const body = doc.getElementsByTagName("w:body")[0];
	const sections: Section[] = [];
	const frames: Frame[] = [];
	let name = nameFallback;
	let firstText = true;

	const children = body ? [...body.children] : [];
	// Cherche le tableau principal à 2 colonnes (mise en page CV la plus courante).
	const mainTable = children.find(
		(el) =>
			el.tagName === "w:tbl" &&
			[...el.getElementsByTagName("w:tr")][0]?.getElementsByTagName("w:tc").length === 2,
	);

	let y = M;
	// Paragraphes d'en-tête avant le tableau (nom/titre) → pleine largeur.
	for (const el of children) {
		if (el === mainTable) break;
		if (el.tagName !== "w:p") continue;
		const para = parseParagraph(el);
		if (!para) continue;
		if (firstText && para.text) {
			name = para.text;
			firstText = false;
		}
		y = stackParas([para], M, A4W - M * 2, y, media, sections, frames);
	}

	if (mainTable) {
		// Colonnes : cellule 0 = sidebar (gauche), cellule 1 = contenu (droite).
		const leftParas: Para[] = [];
		const rightParas: Para[] = [];
		for (const row of [...mainTable.getElementsByTagName("w:tr")]) {
			const cells = [...row.getElementsByTagName("w:tc")];
			for (const p of [...(cells[0]?.getElementsByTagName("w:p") ?? [])]) {
				const para = parseParagraph(p);
				if (para) leftParas.push(para);
			}
			for (const p of [...(cells[1]?.getElementsByTagName("w:p") ?? [])]) {
				const para = parseParagraph(p);
				if (para) rightParas.push(para);
			}
		}
		const colTop = y + 6;
		const leftW = 220;
		stackParas(leftParas, M, leftW, colTop, media, sections, frames);
		stackParas(rightParas, M + leftW + 20, A4W - (M + leftW + 20) - M, colTop, media, sections, frames);
		if (firstText) {
			name = (leftParas[0] ?? rightParas[0])?.text || nameFallback;
		}
	} else {
		// Pas de tableau : une seule colonne (flux).
		for (const el of children) {
			if (el.tagName === "w:p") {
				const para = parseParagraph(el);
				if (para) {
					if (firstText && para.text) {
						name = para.text;
						firstText = false;
					}
					y = stackParas([para], M, A4W - M * 2, y, media, sections, frames);
				}
			}
		}
	}

	// Pagination : répartit ce qui dépasse la 1re page.
	const maxUsed = frames.reduce((m, f) => Math.max(m, f.y + f.h), 0);
	const pages = Math.max(1, Math.ceil(maxUsed / (A4H - M)));
	for (const f of frames) {
		if (f.y + f.h > A4H - M) {
			f.page = Math.min(pages - 1, Math.floor(f.y / (A4H - M)));
			f.y = f.y - f.page * (A4H - M);
		}
	}

	const template = getTemplate("minimal");
	const now = new Date().toISOString();
	return {
		version: "2.0",
		id: uid(),
		name: name.slice(0, 60),
		template: "minimal",
		createdAt: now,
		updatedAt: now,
		pages,
		pageFormat: "a4",
		pageNumbers: false,
		sections,
		frames,
		decor: [],
		theme: { ...template.theme },
	};
}
