import { unzipSync } from "fflate";

// ============================================================================
// Extraction de texte depuis des fichiers CV (DOCX, PDF) → texte brut,
// ensuite passé au parser rule-based. Tout se fait dans le navigateur.
// ============================================================================

function decodeEntities(s: string): string {
	return s
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

// --- DOCX : un .docx est un ZIP ; on lit word/document.xml ---
export async function extractDocx(file: File): Promise<string> {
	const buf = new Uint8Array(await file.arrayBuffer());
	const files = unzipSync(buf);
	const docXml = files["word/document.xml"];
	if (!docXml) throw new Error("DOCX invalide (document.xml introuvable).");
	const xml = new TextDecoder("utf-8").decode(docXml);
	const text = xml
		.replace(/<w:tab\b[^>]*\/?>/g, "\t")
		.replace(/<w:br\b[^>]*\/?>/g, "\n")
		.replace(/<\/w:p>/g, "\n") // fin de paragraphe → saut de ligne
		.replace(/<[^>]+>/g, "") // toutes les autres balises
		.replace(/\n{3,}/g, "\n\n");
	return decodeEntities(text).trim();
}

type Frag = { x: number; y: number; w: number; str: string };

// Reconstruit les lignes d'un ensemble de fragments (haut → bas, gauche → droite).
function fragsToLines(frags: Frag[]): string[] {
	const lines = new Map<number, Frag[]>();
	for (const f of frags) {
		const y = Math.round(f.y / 3) * 3;
		if (!lines.has(y)) lines.set(y, []);
		lines.get(y)!.push(f);
	}
	return [...lines.entries()]
		.sort((a, b) => b[0] - a[0])
		.map(([, line]) => {
			line.sort((a, b) => a.x - b.x);
			return line.map((f) => f.str).join(" ").replace(/\s+/g, " ").trim();
		})
		.filter(Boolean);
}

// Détecte une éventuelle mise en page 2 colonnes et dé-entrelace le texte.
// Sans cette étape, un CV à 2 colonnes ressort mélangé ligne par ligne.
function pageToText(frags: Frag[]): string[] {
	const items = frags.filter((f) => f.str.trim());
	if (items.length < 6) return fragsToLines(items);

	const minX = Math.min(...items.map((i) => i.x));
	const maxX = Math.max(...items.map((i) => i.x + i.w));
	const pageW = maxX - minX || 1;

	// Histogramme des positions de départ ; la gouttière est le creux central.
	const N = 24;
	const bins = new Array(N).fill(0);
	for (const it of items) {
		bins[Math.min(N - 1, Math.floor(((it.x - minX) / pageW) * N))]++;
	}
	let split = 0;
	let best = Infinity;
	for (let b = Math.floor(N * 0.25); b <= Math.floor(N * 0.62); b++) {
		if (bins[b] < best) {
			best = bins[b];
			split = minX + ((b + 0.5) / N) * pageW;
		}
	}
	const left = items.filter((i) => i.x < split);
	const right = items.filter((i) => i.x >= split);
	const twoCol =
		best < items.length * 0.04 && left.length > items.length * 0.15 && right.length > items.length * 0.15;

	if (!twoCol) return fragsToLines(items);

	// Ordonne les colonnes par leur élément le plus haut (le nom/titre en tête).
	const topY = (col: Frag[]) => Math.max(...col.map((i) => i.y));
	const [first, second] = topY(right) >= topY(left) ? [right, left] : [left, right];
	return [...fragsToLines(first), "", ...fragsToLines(second)];
}

// --- PDF : pdfjs + détection de colonnes ---
export async function extractPdf(file: File): Promise<string> {
	const pdfjs = await import("pdfjs-dist/build/pdf.mjs");
	const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
	pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

	const data = new Uint8Array(await file.arrayBuffer());
	const pdf = await pdfjs.getDocument({ data }).promise;
	const out: string[] = [];

	for (let p = 1; p <= pdf.numPages; p++) {
		const page = await pdf.getPage(p);
		const content = await page.getTextContent();
		const frags: Frag[] = [];
		for (const item of content.items) {
			if (!("str" in item) || !item.str.trim()) continue;
			frags.push({
				x: item.transform[4] as number,
				y: item.transform[5] as number,
				w: (item.width as number) || 0,
				str: item.str,
			});
		}
		out.push(...pageToText(frags), "");
	}
	// Nettoie les caractères de barres décoratives (jauges de langues, etc.).
	return out
		.join("\n")
		.replace(/[█░▓▒■]+/g, "")
		.replace(/[ \t]{2,}/g, " ")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

export async function extractFile(file: File): Promise<string> {
	const name = file.name.toLowerCase();
	if (name.endsWith(".docx")) return extractDocx(file);
	if (name.endsWith(".pdf")) return extractPdf(file);
	if (name.endsWith(".txt")) return file.text();
	throw new Error("Format non supporté (PDF, DOCX ou TXT attendu).");
}
