import {
	AlignmentType,
	Document,
	HeadingLevel,
	ImageRun,
	Packer,
	Paragraph,
	TextRun,
} from "docx";
import { toBlob, toJpeg, toPng } from "html-to-image";
import { htmlToPlain } from "./richtext";
import type { Block, CV, Section } from "./types";
import { pageSize } from "./types";

/* ===== Validation avant export ===== */

export function validateCV(cv: CV): string[] {
	const issues: string[] = [];
	const personal = cv.sections.find((s) => s.type === "personal");
	const name = htmlToPlain(personal?.blocks.find((b) => b.kind === "title")?.text ?? "");
	if (!name.trim() || name.trim() === "Votre Nom") {
		issues.push("Le nom n'a pas été personnalisé (encore « Votre Nom »).");
	}
	const contact = cv.sections.find((s) => s.type === "contact");
	const contactText = (contact?.blocks ?? [])
		.map((b) => b.text ?? (b.items ?? []).join(" "))
		.join(" ");
	if (contact && !contactText.includes("@")) {
		issues.push("Aucune adresse e-mail détectée dans la section Contact.");
	}
	const placedRefs = new Set(cv.frames.filter((f) => !f.hidden).map((f) => f.ref));
	for (const s of cv.sections) {
		if (s.type === "element") continue;
		const empty = s.blocks.every(
			(b) => !(b.text ?? "").trim() && (b.items ?? []).every((i) => !i.trim()) && !b.src,
		);
		if (empty && placedRefs.has(s.id)) issues.push(`La section « ${s.title} » est vide.`);
	}
	// Sections clés recommandées (structure ATS).
	const present = new Set(
		cv.sections.filter((s) => placedRefs.has(s.id)).map((s) => s.type),
	);
	const RECOMMENDED: [string, string][] = [
		["experience", "Expérience professionnelle"],
		["education", "Formation"],
		["skills", "Compétences"],
	];
	for (const [type, label] of RECOMMENDED) {
		if (!present.has(type as never)) issues.push(`Section recommandée manquante : ${label}.`);
	}
	if (!present.has("contact")) issues.push("Aucune section Contact — ajoutez e-mail et téléphone.");
	return issues;
}

export function confirmExport(cv: CV): boolean {
	const issues = validateCV(cv);
	if (issues.length === 0) return true;
	return window.confirm(
		`Avant d'exporter, vérifiez :\n\n• ${issues.join("\n• ")}\n\nExporter quand même ?`,
	);
}

/* ===== Téléchargement ===== */

function download(url: string, filename: string) {
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
}

const safeName = (name: string) => name.replace(/[^\w\d-]+/g, "-");

export function exportJson(cv: CV) {
	const blob = new Blob([JSON.stringify(cv, null, 2)], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	download(url, `${safeName(cv.name)}.json`);
	URL.revokeObjectURL(url);
}

/* ===== Impression ===== */

// Impression normale (rendu fidèle du canvas).
export function printDesign() {
	document.body.classList.remove("ats-print");
	window.print();
}

// Impression ATS : une colonne, texte pur, sans décor (via le document ATS caché).
export function printAts() {
	document.body.classList.add("ats-print");
	const cleanup = () => {
		document.body.classList.remove("ats-print");
		window.removeEventListener("afterprint", cleanup);
	};
	window.addEventListener("afterprint", cleanup);
	window.print();
	// Filet de sécurité si afterprint ne se déclenche pas.
	setTimeout(cleanup, 1000);
}

/* ===== Copier la 1re page dans le presse-papiers ===== */

export async function copyToClipboard(cv: CV): Promise<boolean> {
	const page = document.querySelector<HTMLElement>(".viewport .page");
	if (!page || !navigator.clipboard || !("ClipboardItem" in window)) return false;
	const blob = await toBlob(page, { pixelRatio: 2.5, backgroundColor: cv.theme.pageBackground });
	if (!blob) return false;
	await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
	return true;
}

/* ===== Export image (PNG / JPEG) ===== */

export async function exportImages(cv: CV, format: "png" | "jpeg") {
	const pages = document.querySelectorAll<HTMLElement>(".viewport .page");
	let index = 1;
	for (const page of pages) {
		const fn = format === "png" ? toPng : toJpeg;
		const dataUrl = await fn(page, {
			pixelRatio: 2.5,
			quality: 0.95,
			backgroundColor: cv.theme.pageBackground,
		});
		const suffix = pages.length > 1 ? `-page${index}` : "";
		download(dataUrl, `${safeName(cv.name)}${suffix}.${format}`);
		index += 1;
	}
}

/* ===== Export Word (.docx) ===== */

function blockToParagraphs(block: Block): Paragraph[] {
	switch (block.kind) {
		case "title":
			return [
				new Paragraph({
					children: [new TextRun({ text: htmlToPlain(block.text ?? ""), bold: true, size: 24 })],
					spacing: { before: 120, after: 40 },
				}),
			];
		case "text":
			return htmlToPlain(block.text ?? "")
				.split("\n")
				.filter(Boolean)
				.map((line) => new Paragraph({ children: [new TextRun({ text: line, size: 22 })] }));
		case "list":
			return (block.items ?? []).map(
				(item) =>
					new Paragraph({
						children: [new TextRun({ text: item, size: 22 })],
						bullet: { level: 0 },
					}),
			);
		case "tags":
			return [
				new Paragraph({
					children: [new TextRun({ text: (block.items ?? []).join(" · "), size: 22 })],
				}),
			];
		case "icon":
			return [
				new Paragraph({
					children: [new TextRun({ text: `${block.icon ?? ""} ${block.text ?? ""}`, size: 22 })],
				}),
			];
		case "rating": {
			const v = Math.max(0, Math.min(5, block.value ?? 3));
			return [
				new Paragraph({
					children: [
						new TextRun({
							text: `${block.text ?? ""} ${"★".repeat(v)}${"☆".repeat(5 - v)}`,
							size: 22,
						}),
					],
				}),
			];
		}
		case "bar":
			return [
				new Paragraph({
					children: [new TextRun({ text: `${block.text ?? ""} — ${block.value ?? 0}%`, size: 22 })],
				}),
			];
		case "qrcode":
			return [
				new Paragraph({ children: [new TextRun({ text: block.text ?? "", size: 22 })] }),
			];
		default:
			return [];
	}
}

export async function exportDocx(cv: CV) {
	// Ordonne les sections selon leur position sur le canvas (page, puis y, puis x).
	const orderedSections: Section[] = [...cv.frames]
		.filter((f) => !f.hidden)
		.sort((a, b) => (a.page ?? 0) - (b.page ?? 0) || a.y - b.y || a.x - b.x)
		.map((f) => cv.sections.find((s) => s.id === f.ref))
		.filter((s): s is Section => Boolean(s) && s!.type !== "element");

	const children: Paragraph[] = [];
	for (const section of orderedSections) {
		if (section.type === "personal") {
			const name = htmlToPlain(section.blocks.find((b) => b.kind === "title")?.text ?? "");
			const headline = htmlToPlain(section.blocks.find((b) => b.kind === "text")?.text ?? "");
			children.push(
				new Paragraph({
					children: [new TextRun({ text: name, bold: true, size: 48 })],
					alignment: AlignmentType.LEFT,
				}),
				new Paragraph({
					children: [new TextRun({ text: headline, size: 26, color: "666666" })],
					spacing: { after: 200 },
				}),
			);
			continue;
		}
		children.push(
			new Paragraph({
				text: section.title.toUpperCase(),
				heading: HeadingLevel.HEADING_2,
				spacing: { before: 240, after: 80 },
			}),
		);
		for (const block of section.blocks) children.push(...blockToParagraphs(block));
	}

	const doc = new Document({ sections: [{ children }] });
	const blob = await Packer.toBlob(doc);
	const url = URL.createObjectURL(blob);
	download(url, `${safeName(cv.name)}.docx`);
	URL.revokeObjectURL(url);
}

/* ===== Export Word fidèle (chaque page = image pleine page) ===== */

export async function exportDocxFaithful(cv: CV) {
	const pages = document.querySelectorAll<HTMLElement>(".viewport .page");
	if (pages.length === 0) return;
	const { w, h } = pageSize(cv);
	// Dimensions de page Word en twips (1 px @96dpi = 15 twips)
	const pageW = w * 15;
	const pageH = h * 15;

	const sections = [];
	for (const page of pages) {
		const dataUrl = await toPng(page, {
			pixelRatio: 2.5,
			backgroundColor: cv.theme.pageBackground,
		});
		const base64 = dataUrl.split(",")[1];
		const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
		sections.push({
			properties: {
				page: {
					size: { width: pageW, height: pageH },
					margin: { top: 0, right: 0, bottom: 0, left: 0 },
				},
			},
			children: [
				new Paragraph({
					children: [
						new ImageRun({
							type: "png",
							data: bytes,
							transformation: { width: w, height: h },
						}),
					],
				}),
			],
		});
	}

	const doc = new Document({ sections });
	const blob = await Packer.toBlob(doc);
	const url = URL.createObjectURL(blob);
	download(url, `${safeName(cv.name)}-fidele.docx`);
	URL.revokeObjectURL(url);
}
