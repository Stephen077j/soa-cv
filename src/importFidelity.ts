import { getTemplate } from "./templates";
import type { Block, CV, Decor, Frame, Section } from "./types";
import { uid } from "./types";

// ============================================================================
// Import PDF « fidèle au design » (Mode 1) — reconstruit un CV éditable en
// conservant la disposition d'origine : chaque bloc de texte est replacé à ses
// vraies coordonnées, avec sa taille de police ; la photo et le bandeau coloré
// sont extraits au mieux. Tout est éditable ensuite.
// ============================================================================

const A4W = 794;
const A4H = 1123;

type Frag = { x: number; y: number; w: number; h: number; str: string };

// « Malagasy : ██████████ » ou « Français : ███████░░░ » → { label, value }.
function parseBarLine(raw: string): { label: string; value: number } | null {
	const m = raw.match(/([█▓]+)([░▒]*)/);
	if (!m) return null;
	const filled = m[1].length;
	const total = filled + m[2].length;
	const value = Math.round((filled / (total || 1)) * 100);
	const label = raw
		.slice(0, m.index)
		.replace(/[•\-–]\s*/g, "")
		.replace(/[:：]\s*$/, "")
		.trim();
	return { label: label || "Compétence", value };
}

// Regroupe les fragments d'une page en blocs éditables (par colonne + proximité).
function buildFrames(
	frags: Frag[],
	page: number,
	sections: Section[],
	frames: Frame[],
) {
	if (frags.length === 0) return;
	// Lignes : fragments de même Y (±4 px), triés par X.
	const byLine = new Map<number, Frag[]>();
	for (const f of frags) {
		const key = Math.round(f.y / 4) * 4;
		if (!byLine.has(key)) byLine.set(key, []);
		byLine.get(key)!.push(f);
	}
	type Line = { x: number; y: number; right: number; h: number; text: string; raw: string };
	const lines: Line[] = [...byLine.entries()]
		.map(([y, fr]) => {
			fr.sort((a, b) => a.x - b.x);
			const raw = fr.map((f) => f.str).join(" ").replace(/\s+/g, " ").trim();
			return {
				x: Math.min(...fr.map((f) => f.x)),
				right: Math.max(...fr.map((f) => f.x + f.w)),
				y,
				h: Math.max(...fr.map((f) => f.h)),
				raw,
				text: raw.replace(/[█░▓▒■]+/g, "").replace(/\s+/g, " ").trim(),
			};
		})
		.filter((l) => l.text || /[█▓]/.test(l.raw))
		.sort((a, b) => a.y - b.y);

	// Blocs : lignes consécutives d'une même colonne (X proche) et proches en Y.
	type Blk = { x: number; y: number; right: number; lines: Line[]; h: number };
	const blocks: Blk[] = [];
	for (const line of lines) {
		const last = blocks[blocks.length - 1];
		const sameCol = last && Math.abs(last.x - line.x) < 50;
		const closeY = last && line.y - (last.y + last.h) < line.h * 1.1;
		const sizeMatch = last && Math.abs(last.lines[0].h - line.h) < 4;
		if (last && sameCol && closeY && sizeMatch) {
			last.lines.push(line);
			last.right = Math.max(last.right, line.right);
			last.h = line.y + line.h - last.y;
		} else {
			blocks.push({ x: line.x, y: line.y, right: line.right, lines: [line], h: line.h });
		}
	}

	for (const blk of blocks) {
		const fontH = blk.lines[0].h;
		const fontSize = Math.max(8, Math.round(fontH * 0.82));
		const hasBars = blk.lines.some((l) => /[█▓]/.test(l.raw));
		let out: Block[];
		let isHeading = false;
		if (hasBars) {
			// Reconstruit chaque « Label ████░░ » en barre de progression.
			out = blk.lines.map((l) => {
				const bar = parseBarLine(l.raw);
				if (bar) return { id: uid(), kind: "bar" as const, text: bar.label, value: bar.value };
				return { id: uid(), kind: "text" as const, text: l.text };
			});
		} else {
			isHeading = blk.lines.length === 1 && fontH >= 15;
			const text = blk.lines.map((l) => l.text).join("\n");
			out = [{ id: uid(), kind: isHeading ? "title" : "text", text }];
		}
		const section: Section = {
			id: uid(),
			type: "custom",
			title: "Bloc",
			blocks: out,
		};
		sections.push(section);
		const w = Math.max(60, Math.min(A4W - blk.x - 8, blk.right - blk.x + 8));
		frames.push({
			id: uid(),
			ref: section.id,
			x: Math.round(blk.x),
			y: Math.round(blk.y - fontH),
			w: Math.round(w),
			h: Math.round(blk.h + 8),
			page,
			style: {
				hideTitle: true,
				fontSize,
				bold: isHeading,
				lineHeight: 1.25,
				align: blk.lines.length > 2 ? "justify" : "left",
			},
		});
	}
}

// Détecte un bandeau latéral coloré en échantillonnant le rendu de la page.
function detectSidebar(ctx: CanvasRenderingContext2D, w: number, h: number): Decor | null {
	const read = (x: number, y: number) => {
		const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
		return [d[0], d[1], d[2]];
	};
	const isColored = (c: number[]) => Math.max(...c) < 245 || Math.abs(c[0] - c[2]) > 12;
	// Échantillonne une colonne à 8 % et une à 50 % de la largeur, sur la hauteur.
	const sampleColumn = (fx: number) => {
		const cols: number[][] = [];
		for (let fy = 0.1; fy < 0.9; fy += 0.1) cols.push(read(w * fx, h * fy));
		const colored = cols.filter(isColored).length;
		return { colored, color: cols[3] };
	};
	const left = sampleColumn(0.08);
	// Le bandeau gauche est coloré alors que le centre est blanc.
	const center = read(w * 0.55, h * 0.5);
	if (left.colored >= 6 && !isColored(center)) {
		// Largeur du bandeau : avance jusqu'à trouver du blanc.
		let edge = 0.1;
		for (let fx = 0.12; fx < 0.55; fx += 0.02) {
			if (!isColored(read(w * fx, h * 0.5))) {
				edge = fx;
				break;
			}
			edge = fx;
		}
		const [r, g, b] = left.color;
		return {
			x: 0,
			y: 0,
			w: Math.round(A4W * edge),
			h: A4H,
			color: `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
			page: 0,
		};
	}
	return null;
}

// Multiplication de matrices 2×3 (équivalent pdfjs Util.transform).
function matMul(m1: number[], m2: number[]): number[] {
	return [
		m1[0] * m2[0] + m1[2] * m2[1],
		m1[1] * m2[0] + m1[3] * m2[1],
		m1[0] * m2[2] + m1[2] * m2[3],
		m1[1] * m2[2] + m1[3] * m2[3],
		m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
		m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
	];
}
const matApply = (p: number[], m: number[]) => [
	p[0] * m[0] + p[1] * m[2] + m[4],
	p[0] * m[1] + p[1] * m[3] + m[5],
];

// Localise la plus grande image ~carrée (photo de profil) et la découpe du rendu.
async function extractPhoto(
	// biome-ignore lint/suspicious/noExplicitAny: types pdfjs non exposés
	page: any,
	// biome-ignore lint/suspicious/noExplicitAny: idem
	pdfjs: any,
	baseTransform: number[],
	canvas: HTMLCanvasElement,
): Promise<{ src: string; x: number; y: number; w: number; h: number } | null> {
	const OPS = pdfjs.OPS;
	const opl = await page.getOperatorList();
	let ctm = baseTransform.slice();
	const stack: number[][] = [];
	const candidates: { x: number; y: number; w: number; h: number }[] = [];
	for (let i = 0; i < opl.fnArray.length; i++) {
		const fn = opl.fnArray[i];
		const a = opl.argsArray[i];
		if (fn === OPS.save) stack.push(ctm.slice());
		else if (fn === OPS.restore) ctm = stack.pop() ?? baseTransform.slice();
		else if (fn === OPS.transform) ctm = matMul(ctm, a);
		else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImage) {
			const pts = [
				[0, 0],
				[1, 0],
				[1, 1],
				[0, 1],
			].map((pt) => matApply(pt, ctm));
			const xs = pts.map((q) => q[0]);
			const ys = pts.map((q) => q[1]);
			const x = Math.min(...xs);
			const y = Math.min(...ys);
			const w = Math.max(...xs) - x;
			const h = Math.max(...ys) - y;
			const ratio = w / (h || 1);
			// Photo plausible : taille raisonnable, à peu près carrée.
			if (w > 40 && w < 420 && h > 40 && h < 460 && ratio > 0.6 && ratio < 1.6) {
				candidates.push({ x, y, w, h });
			}
		}
	}
	if (!candidates.length) return null;
	const best = candidates.sort((a, b) => b.w * b.h - a.w * a.h)[0];
	// Découpe la région depuis le rendu.
	const crop = document.createElement("canvas");
	crop.width = Math.round(best.w);
	crop.height = Math.round(best.h);
	const cctx = crop.getContext("2d");
	if (!cctx) return null;
	cctx.drawImage(
		canvas,
		Math.round(best.x),
		Math.round(best.y),
		Math.round(best.w),
		Math.round(best.h),
		0,
		0,
		Math.round(best.w),
		Math.round(best.h),
	);
	return {
		src: crop.toDataURL("image/jpeg", 0.9),
		x: Math.round(best.x),
		y: Math.round(best.y),
		w: Math.round(best.w),
		h: Math.round(best.h),
	};
}

export async function importPdfFidelity(file: File, nameFallback: string): Promise<CV> {
	const pdfjs = await import("pdfjs-dist/build/pdf.mjs");
	const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
	pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

	const data = new Uint8Array(await file.arrayBuffer());
	const pdf = await pdfjs.getDocument({ data }).promise;

	const sections: Section[] = [];
	const frames: Frame[] = [];
	const decor: Decor[] = [];
	let name = nameFallback;

	for (let p = 1; p <= pdf.numPages; p++) {
		const page = await pdf.getPage(p);
		const un = page.getViewport({ scale: 1 });
		const scale = A4W / un.width;
		const vp = page.getViewport({ scale });

		// Texte positionné.
		const content = await page.getTextContent();
		const frags: Frag[] = [];
		for (const it of content.items) {
			if (!("str" in it) || !it.str.trim()) continue;
			const m = pdfjs.Util.transform(vp.transform, it.transform);
			const fh = Math.hypot(m[2], m[3]) || 12;
			frags.push({ x: m[4], y: m[5], w: (it.width || 0) * scale, h: fh, str: it.str });
		}
		if (p === 1 && frags.length) {
			// Le nom = fragment le plus haut avec la plus grosse police.
			const top = [...frags].sort((a, b) => a.y - b.y).slice(0, 6);
			name = top.sort((a, b) => b.h - a.h)[0]?.str.trim() || nameFallback;
		}
		buildFrames(frags, p - 1, sections, frames);

		// Rendu de la page → bandeau coloré + photo (page 1).
		// Best-effort borné : ne doit jamais bloquer l'import du texte.
		if (p === 1) {
			try {
				const canvas = document.createElement("canvas");
				canvas.width = Math.round(vp.width);
				canvas.height = Math.round(vp.height);
				const ctx = canvas.getContext("2d", { willReadFrequently: true });
				if (ctx) {
					const rendered = page.render({ canvasContext: ctx, viewport: vp }).promise;
					const timeout = new Promise<void>((_, rej) =>
						setTimeout(() => rej(new Error("render-timeout")), 5000),
					);
					await Promise.race([rendered, timeout]);
					const bar = detectSidebar(ctx, canvas.width, canvas.height);
					if (bar) decor.push(bar);
					// Extraction de la photo (image la plus grande, ~carrée) via CTM.
					const photo = await extractPhoto(page, pdfjs, vp.transform, canvas);
					if (photo) {
						const ps: Section = {
							id: uid(),
							type: "element",
							title: "Photo",
							blocks: [{ id: uid(), kind: "photo", src: photo.src, shape: "square", zoom: 1 }],
						};
						sections.push(ps);
						frames.push({
							id: uid(),
							ref: ps.id,
							x: photo.x,
							y: photo.y,
							w: photo.w,
							h: photo.h,
							page: 0,
							style: { hideTitle: true },
						});
					}
				}
			} catch (e) {
				console.warn("Import fidèle : rendu graphique ignoré —", (e as Error).message);
			}
		}
	}

	// Supprime les pages finales vides (un PDF a parfois une dernière page décorative).
	const maxUsedPage = frames.reduce((m, f) => Math.max(m, f.page ?? 0), 0);
	const pages = Math.max(1, maxUsedPage + 1);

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
		decor: decor.filter((d) => (d.page ?? 0) < pages),
		theme: { ...template.theme },
	};
}
