import { create } from "zustand";
import {
	type CVVersion,
	listComponents,
	saveVersion,
	upsertComponent,
	upsertUserTemplate,
} from "./storage";
import { getDecoAsset } from "./decoAssets";
import { getComposition } from "./decoCompositions";
import { defaultSectionOfType, getTemplate, runLayout } from "./templates";
import { frameStyleToTextStyle, styleToFrameStyle } from "./textStyles";
import type {
	Block,
	Component,
	CV,
	Decor,
	Frame,
	FrameStyle,
	PageFormat,
	Section,
	SectionType,
	ShapeKind,
	Theme,
	UserTemplate,
} from "./types";
import { MARGIN, PAGE_SIZES, pageSize, uid } from "./types";

type Snapshot = {
	name: string;
	template: string;
	pages: number;
	pageFormat: PageFormat;
	pageNumbers?: boolean;
	sections: Section[];
	frames: Frame[];
	decor: Decor[];
	theme: Theme;
};

const takeSnapshot = (cv: CV): Snapshot =>
	structuredClone({
		name: cv.name,
		template: cv.template,
		pages: cv.pages,
		pageFormat: cv.pageFormat,
		pageNumbers: cv.pageNumbers,
		sections: cv.sections,
		frames: cv.frames,
		decor: cv.decor,
		theme: cv.theme,
	});

type Guides = { v: number[]; h: number[]; page: number };
type Clipboard = { sections: Section[]; frames: Frame[] };

export type ElementKind =
	| "line"
	| "line-double"
	| "line-dotted"
	| "rect"
	| "circle"
	| "badge"
	| "rating"
	| "bar"
	| "gauge"
	| "dots"
	| "timeline"
	| "card"
	| "quote"
	| "stat"
	| "profileCard"
	| "icon"
	| "photo"
	| "qrcode"
	| "wave"
	| "blob"
	| "triangle"
	| "diagonal"
	| "halfcircle"
	| "hexagon"
	| "octagon"
	| "diamond"
	| "arc"
	| "ribbon";

type AlignMode = "left" | "center" | "right" | "top" | "middle" | "bottom" | "dist-h" | "dist-v";
type PageAlign = "left" | "center" | "right" | "top" | "middle" | "bottom";
type ContextMenu = { x: number; y: number; frameId: string } | null;

type Store = {
	cv: CV | null;
	selected: string[];
	editing: string | null;
	zoom: number;
	saved: boolean;
	showGrid: boolean;
	guides: Guides;
	clipboard: Clipboard | null;
	copiedStyle: FrameStyle | null;
	contextMenu: ContextMenu;
	activePage: number;
	libraryVersion: number; // incrémenté quand la bibliothèque (composants/modèles) change
	past: Snapshot[];
	future: Snapshot[];

	open: (cv: CV) => void;
	close: () => void;
	select: (id: string | null, additive?: boolean) => void;
	setActivePage: (page: number) => void;
	setEditing: (id: string | null) => void;
	setZoom: (z: number) => void;
	toggleGrid: () => void;
	setGuides: (g: Guides) => void;
	markSaved: () => void;

	checkpoint: () => void;
	undo: () => void;
	redo: () => void;

	patchCV: (patch: Partial<CV>, history?: boolean) => void;
	setName: (name: string) => void;
	setTheme: (patch: Partial<Theme>) => void;
	setPrimary: (color: string) => void;
	setPageFormat: (fmt: PageFormat) => void;
	togglePageNumbers: () => void;
	setBackgroundPattern: (preset: string | null) => void;
	setJobTarget: (key: string) => void;
	addPage: () => void;
	removePage: () => void;

	updateFrame: (id: string, patch: Partial<Frame>, history?: boolean) => void;
	moveFrames: (positions: Record<string, { x: number; y: number }>) => void;
	moveFramesToPage: (
		ids: string[],
		page: number,
		primaryId: string,
		localX: number,
		localY: number,
	) => void;
	updateFrameStyle: (id: string, patch: Partial<FrameStyle>) => void;
	applyTextStyle: (frameId: string, styleId: string | null) => void;
	updateStyleFromFrame: (frameId: string) => void;
	toggleLock: (id: string) => void;
	toggleHide: (id: string) => void;
	reorderFrame: (id: string, action: 1 | -1 | "front" | "back") => void;
	alignSelected: (mode: AlignMode) => void;
	autoLayout: (direction: "vertical" | "horizontal", gap: number) => void;
	matchSize: (dim: "width" | "height") => void;
	alignToPage: (id: string, mode: PageAlign) => void;
	setContextMenu: (menu: ContextMenu) => void;
	addPhoto: (src: string, pos?: { page: number; x: number; y: number }) => void;

	removeSelected: () => void;
	duplicateSelected: () => void;
	copySelection: () => void;
	paste: () => void;
	copyStyle: (id: string) => void;
	pasteStyle: () => void;
	groupSelected: () => void;
	ungroupSelected: () => void;
	updateComponentInstances: (frameId: string) => void;
	detachInstance: (frameId: string) => void;

	updateBlock: (sectionId: string, blockId: string, patch: Partial<Block>) => void;
	mapBlocks: (fn: (block: Block, section: Section) => Block) => void;
	updateSectionTitle: (sectionId: string, title: string) => void;
	addSection: (type: SectionType) => void;
	addElement: (kind: ElementKind) => void;
	addDeco: (assetId: string, color?: string) => void;
	addComposition: (compId: string) => void;

	applyTemplate: (id: string) => void;
	applyUserTemplate: (tpl: UserTemplate) => void;
	saveAsUserTemplate: (name: string) => void;
	saveAsComponent: (name: string) => void;
	saveSnapshot: (name: string) => void;
	restoreSnapshot: (version: CVVersion) => void;
	insertComponent: (
		spec: { section: Section; w: number; h: number; style?: FrameStyle },
		componentId?: string,
	) => void;
};

const touch = (cv: CV): CV => ({ ...cv, updatedAt: new Date().toISOString() });

function elementSection(kind: ElementKind): { section: Section; w: number; h: number } {
	const mk = (blocks: Block[], title = "Élément"): Section => ({
		id: uid(),
		type: "element",
		title,
		blocks,
	});
	const blk = (partial: Partial<Block> & { kind: Block["kind"] }): Block => ({
		id: uid(),
		...partial,
	});
	switch (kind) {
		case "line":
			return { section: mk([blk({ kind: "shape", shape: "line" })]), w: 300, h: 24 };
		case "line-double":
			return { section: mk([blk({ kind: "shape", shape: "line-double" })]), w: 300, h: 24 };
		case "line-dotted":
			return { section: mk([blk({ kind: "shape", shape: "line-dotted" })]), w: 300, h: 24 };
		case "octagon":
			return { section: mk([blk({ kind: "shape", shape: "octagon" })]), w: 130, h: 130 };
		case "diamond":
			return { section: mk([blk({ kind: "shape", shape: "diamond" })]), w: 130, h: 130 };
		case "arc":
			return { section: mk([blk({ kind: "shape", shape: "arc" })]), w: 200, h: 110 };
		case "dots":
			return { section: mk([blk({ kind: "dots", text: "Compétence", value: 4 })]), w: 240, h: 40 };
		case "quote":
			return {
				section: {
					id: uid(),
					type: "custom",
					title: "Citation",
					blocks: [blk({ kind: "quote", text: "Une phrase forte, une recommandation ou votre devise professionnelle." })],
				},
				w: 300,
				h: 90,
			};
		case "stat":
			return {
				section: {
					id: uid(),
					type: "element",
					title: "Statistique",
					blocks: [blk({ kind: "stat", text: "+15", items: ["ans d'expérience"] })],
				},
				w: 150,
				h: 96,
			};
		case "profileCard":
			return {
				section: {
					id: uid(),
					type: "custom",
					title: "Profil",
					blocks: [
						blk({ kind: "photo", src: undefined, shape: "circle", zoom: 1 }),
						blk({ kind: "title", text: "Votre Nom" }),
						blk({ kind: "text", text: "Titre du poste" }),
					],
				},
				w: 240,
				h: 220,
			};
		case "rect":
			return { section: mk([blk({ kind: "shape", shape: "rect" })]), w: 220, h: 120 };
		case "circle":
			return { section: mk([blk({ kind: "shape", shape: "circle" })]), w: 120, h: 120 };
		case "badge":
			return { section: mk([blk({ kind: "shape", shape: "badge", text: "Badge" })]), w: 140, h: 40 };
		case "wave":
			return { section: mk([blk({ kind: "shape", shape: "wave" })]), w: 400, h: 90 };
		case "blob":
			return { section: mk([blk({ kind: "shape", shape: "blob" })]), w: 180, h: 170 };
		case "triangle":
			return { section: mk([blk({ kind: "shape", shape: "triangle" })]), w: 150, h: 130 };
		case "diagonal":
			return { section: mk([blk({ kind: "shape", shape: "diagonal" })]), w: 400, h: 110 };
		case "halfcircle":
			return { section: mk([blk({ kind: "shape", shape: "halfcircle" })]), w: 180, h: 90 };
		case "hexagon":
			return { section: mk([blk({ kind: "shape", shape: "hexagon" })]), w: 140, h: 130 };
		case "ribbon":
			return { section: mk([blk({ kind: "shape", shape: "ribbon", text: "Ruban" })]), w: 190, h: 56 };
		case "rating":
			return { section: mk([blk({ kind: "rating", text: "Compétence", value: 4 })]), w: 240, h: 48 };
		case "bar":
			return { section: mk([blk({ kind: "bar", text: "Compétence", value: 70 })]), w: 240, h: 52 };
		case "gauge":
			return { section: mk([blk({ kind: "gauge", text: "Compétence", value: 75 })]), w: 130, h: 150 };
		case "timeline":
			return {
				section: mk([
					blk({
						kind: "timeline",
						items: ["2024 — Étape récente", "2022 — Étape intermédiaire", "2020 — Point de départ"],
					}),
				]),
				w: 280,
				h: 160,
			};
		case "card":
			return {
				section: {
					id: uid(),
					type: "custom",
					title: "Encadré",
					blocks: [blk({ kind: "text", text: "Texte mis en valeur dans un encadré." })],
				},
				w: 260,
				h: 110,
			};
		case "icon":
			return {
				section: mk([blk({ kind: "icon", icon: "Star", iconLib: "lucide", text: "Votre texte" })]),
				w: 240,
				h: 40,
			};
		case "photo":
			return {
				section: mk([blk({ kind: "photo", shape: "circle", zoom: 1, offsetX: 0, offsetY: 0 })], "Photo"),
				w: 140,
				h: 140,
			};
		case "qrcode":
			return {
				section: mk([blk({ kind: "qrcode", text: "https://votre-portfolio.com" })], "QR Code"),
				w: 120,
				h: 120,
			};
	}
}

export const useStore = create<Store>((set, get) => ({
	cv: null,
	selected: [],
	editing: null,
	zoom: 0.8,
	saved: true,
	showGrid: false,
	guides: { v: [], h: [], page: 0 },
	clipboard: null,
	copiedStyle: null,
	contextMenu: null,
	activePage: 0,
	libraryVersion: 0,
	past: [],
	future: [],

	open: (cv) => set({ cv, selected: [], editing: null, activePage: 0, past: [], future: [], saved: true }),
	close: () => set({ cv: null, selected: [], editing: null, past: [], future: [] }),
	select: (id, additive = false) =>
		set((s) => {
			if (id === null) return { selected: [], editing: null };
			const frame = s.cv?.frames.find((f) => f.id === id);
			// Sélectionner un bloc rend sa page active (pour y placer les prochains ajouts).
			const framePage = frame?.page ?? s.activePage;
			// Sélectionner un bloc groupé sélectionne tout le groupe.
			const groupIds =
				frame?.group && s.cv
					? s.cv.frames.filter((f) => f.group === frame.group).map((f) => f.id)
					: [id];
			if (!additive)
				return {
					selected: groupIds,
					editing: s.editing === id ? s.editing : null,
					activePage: framePage,
				};
			const already = s.selected.includes(id);
			return {
				selected: already
					? s.selected.filter((x) => !groupIds.includes(x))
					: [...new Set([...s.selected, ...groupIds])],
				editing: null,
				activePage: framePage,
			};
		}),
	setActivePage: (page) => set({ activePage: page }),
	setEditing: (id) => set((s) => ({ editing: id, selected: id ? [id] : s.selected })),
	setZoom: (z) => set({ zoom: Math.min(2, Math.max(0.35, z)) }),
	toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
	setGuides: (guides) => set({ guides }),
	markSaved: () => set({ saved: true }),

	checkpoint: () => {
		const { cv, past } = get();
		if (!cv) return;
		set({ past: [...past.slice(-199), takeSnapshot(cv)], future: [] });
	},
	undo: () => {
		const { cv, past, future } = get();
		if (!cv || past.length === 0) return;
		const prev = past[past.length - 1];
		set({
			cv: touch({ ...cv, ...prev }),
			past: past.slice(0, -1),
			future: [...future, takeSnapshot(cv)],
			saved: false,
			editing: null,
		});
	},
	redo: () => {
		const { cv, past, future } = get();
		if (!cv || future.length === 0) return;
		const next = future[future.length - 1];
		set({
			cv: touch({ ...cv, ...next }),
			future: future.slice(0, -1),
			past: [...past, takeSnapshot(cv)],
			saved: false,
			editing: null,
		});
	},

	patchCV: (patch, history = true) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		if (history) checkpoint();
		set({ cv: touch({ ...cv, ...patch }), saved: false });
	},
	setName: (name) => get().patchCV({ name }, false),
	setTheme: (patch) => {
		const { cv, patchCV } = get();
		if (!cv) return;
		// Si la couleur d'accent change, re-teinte les bandes décoratives correspondantes.
		const remapDecor =
			patch.primary && patch.primary !== cv.theme.primary
				? cv.decor.map((d) => (d.color === cv.theme.primary ? { ...d, color: patch.primary! } : d))
				: cv.decor;
		patchCV({ theme: { ...cv.theme, ...patch }, decor: remapDecor });
	},
	setPrimary: (color) => {
		const { cv, patchCV } = get();
		if (!cv) return;
		const old = cv.theme.primary;
		patchCV({
			theme: { ...cv.theme, primary: color },
			decor: cv.decor.map((d) => (d.color === old ? { ...d, color } : d)),
		});
	},
	// Motif de fond pleine page (sur toutes les pages), remplaçable/supprimable.
	setBackgroundPattern: (preset) => {
		const { cv, patchCV } = get();
		if (!cv) return;
		const { primary, muted } = cv.theme;
		const soft = (hex: string, a: number) => {
			const n = Number.parseInt(hex.replace("#", ""), 16);
			const r = (n >> 16) & 255;
			const g = (n >> 8) & 255;
			const bl = n & 255;
			const m = (c: number) => Math.round(c + (255 - c) * (1 - a));
			return `#${((m(r) << 16) | (m(g) << 8) | m(bl)).toString(16).padStart(6, "0")}`;
		};
		const kept = cv.decor.filter((d) => !d.bg); // retire l'ancien fond
		if (!preset) {
			patchCV({ decor: kept });
			return;
		}
		const { w: PW2, h: PH2 } = pageSize(cv);
		const make = (page: number): Decor[] => {
			switch (preset) {
				case "dots":
					return [{ x: 0, y: 0, w: PW2, h: PH2, color: muted, shape: "dots", opacity: 0.3, bg: true, page }];
				case "grid":
					return [{ x: 0, y: 0, w: PW2, h: PH2, color: muted, shape: "grid", opacity: 0.22, bg: true, page }];
				case "wash":
					return [{ x: 0, y: 0, w: PW2, h: PH2, color: soft(primary, 0.08), shape: "gradient", color2: "#FFFFFF", bg: true, page }];
				case "wave":
					return [{ x: 0, y: PH2 - 150, w: PW2, h: 150, color: soft(primary, 0.16), shape: "wave", bg: true, page }];
				case "blobs":
					return [
						{ x: PW2 - 180, y: -70, w: 260, h: 260, color: soft(primary, 0.12), shape: "blob", bg: true, page },
						{ x: -90, y: PH2 - 190, w: 240, h: 240, color: soft(primary, 0.1), shape: "blob2", bg: true, page },
					];
				default:
					return [];
			}
		};
		const bg: Decor[] = [];
		for (let p = 0; p < cv.pages; p++) bg.push(...make(p));
		// Les fonds passent en premier (derrière le décor de template).
		patchCV({ decor: [...bg, ...kept] });
	},

	setPageFormat: (pageFormat) => {
		const { cv, patchCV } = get();
		if (!cv) return;
		const oldSize = pageSize(cv);
		const newSize = PAGE_SIZES[pageFormat] ?? PAGE_SIZES.a4;
		const dw = newSize.w - oldSize.w;
		const dh = newSize.h - oldSize.h;
		if (dw === 0 && dh === 0) return;
		// Reposition/redimensionne chaque bloc selon ses contraintes d'ancrage.
		const frames = cv.frames.map((f) => {
			let { x, y, w } = f;
			const cx = f.constraintX ?? "left";
			if (cx === "right") x = f.x + dw;
			else if (cx === "center") x = Math.round(f.x + dw / 2);
			else if (cx === "stretch") w = f.w + dw;
			const cy = f.constraintY ?? "top";
			let ny = y;
			if (cy === "bottom") ny = f.y + dh;
			else if (cy === "center") ny = Math.round(f.y + dh / 2);
			return { ...f, x, y: ny, w };
		});
		// Bandes décoratives : plein-largeur/hauteur suivent la page, bandes de droite se recalent.
		const decor = cv.decor.map((d) => {
			let { x, w, h } = d;
			if (d.w >= oldSize.w - 2) w = newSize.w; // bandeau pleine largeur
			else if (d.x + d.w >= oldSize.w - 2) x = d.x + dw; // strip à droite
			if (d.h >= oldSize.h - 2) h = newSize.h; // pleine hauteur (sidebar)
			return { ...d, x, w, h };
		});
		patchCV({ pageFormat, frames, decor });
	},
	togglePageNumbers: () => {
		const { cv, patchCV } = get();
		if (cv) patchCV({ pageNumbers: !cv.pageNumbers });
	},
	setJobTarget: (key) => get().patchCV({ jobTarget: key }, false),
	addPage: () => {
		const { cv, patchCV } = get();
		if (!cv) return;
		// Réplique la structure graphique du template (sidebar, bandes, décor)
		// de la première page sur la nouvelle page — l'utilisateur n'ajoute que son contenu.
		const newPage = cv.pages;
		const clonedDecor = cv.decor
			.filter((d) => (d.page ?? 0) === 0)
			.map((d) => ({ ...d, page: newPage }));
		patchCV({ pages: cv.pages + 1, decor: [...cv.decor, ...clonedDecor] });
	},
	removePage: () => {
		const { cv, patchCV } = get();
		if (!cv || cv.pages <= 1) return;
		const last = cv.pages - 1;
		if (cv.frames.some((f) => (f.page ?? 0) === last)) {
			window.alert("La dernière page contient encore des blocs — déplacez-les ou supprimez-les d'abord.");
			return;
		}
		patchCV({ pages: cv.pages - 1, decor: cv.decor.filter((d) => (d.page ?? 0) !== last) });
	},

	updateFrame: (id, patch, history = false) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		if (history) checkpoint();
		set({
			cv: touch({ ...cv, frames: cv.frames.map((f) => (f.id === id ? { ...f, ...patch } : f)) }),
			saved: false,
		});
	},
	moveFrames: (positions) => {
		const { cv } = get();
		if (!cv) return;
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (positions[f.id] ? { ...f, ...positions[f.id] } : f)),
			}),
			saved: false,
		});
	},
	// Déplace des blocs vers une autre page (glisser-déposer entre pages).
	moveFramesToPage: (ids, page, primaryId, localX, localY) => {
		const { cv } = get();
		if (!cv) return;
		const primary = cv.frames.find((f) => f.id === primaryId);
		if (!primary) return;
		const { w: PW2, h: PH2 } = pageSize(cv);
		const newX = Math.round(Math.min(Math.max(localX - primary.w / 2, -primary.w / 2), PW2 - primary.w / 2));
		const newY = Math.round(Math.min(Math.max(localY - primary.h / 2, 0), PH2 - 16));
		const dx = newX - primary.x;
		const dy = newY - primary.y;
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					ids.includes(f.id) ? { ...f, page, x: f.x + dx, y: f.y + dy } : f,
				),
			}),
			activePage: page,
			saved: false,
		});
	},
	updateFrameStyle: (id, patch) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					f.id === id ? { ...f, style: { ...f.style, ...patch } } : f,
				),
			}),
			saved: false,
		});
	},
	// Applique un style de texte global au bloc (copie ses propriétés + lien).
	applyTextStyle: (frameId, styleId) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		if (styleId === null) {
			set({
				cv: touch({
					...cv,
					frames: cv.frames.map((f) => (f.id === frameId ? { ...f, textStyleId: undefined } : f)),
				}),
				saved: false,
			});
			return;
		}
		const ts = (cv.textStyles ?? []).find((s) => s.id === styleId);
		if (!ts) return;
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					f.id === frameId
						? { ...f, textStyleId: styleId, style: { ...f.style, ...styleToFrameStyle(ts) } }
						: f,
				),
			}),
			saved: false,
		});
	},
	// Met à jour la définition du style global depuis ce bloc, puis propage à tous
	// les blocs liés (comportement « text style » de Figma).
	updateStyleFromFrame: (frameId) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		const frame = cv.frames.find((f) => f.id === frameId);
		if (!frame?.textStyleId) return;
		const base = (cv.textStyles ?? []).find((s) => s.id === frame.textStyleId);
		if (!base) return;
		checkpoint();
		const updated = frameStyleToTextStyle(frame, base);
		const props = styleToFrameStyle(updated);
		set({
			cv: touch({
				...cv,
				textStyles: (cv.textStyles ?? []).map((s) => (s.id === updated.id ? updated : s)),
				frames: cv.frames.map((f) =>
					f.textStyleId === updated.id ? { ...f, style: { ...f.style, ...props } } : f,
				),
			}),
			saved: false,
		});
	},
	toggleLock: (id) => {
		const f = get().cv?.frames.find((f) => f.id === id);
		if (f) get().updateFrame(id, { locked: !f.locked }, true);
	},
	toggleHide: (id) => {
		const f = get().cv?.frames.find((f) => f.id === id);
		if (f) get().updateFrame(id, { hidden: !f.hidden }, true);
	},
	reorderFrame: (id, action) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		const idx = cv.frames.findIndex((f) => f.id === id);
		if (idx < 0) return;
		const frames = [...cv.frames];
		const [moved] = frames.splice(idx, 1);
		const target =
			action === "front" ? frames.length : action === "back" ? 0 : idx + action;
		if (target < 0 || target > frames.length) return;
		checkpoint();
		frames.splice(target, 0, moved);
		set({ cv: touch({ ...cv, frames }), saved: false });
	},
	alignSelected: (mode) => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length < 2) return;
		const frames = cv.frames.filter((f) => selected.includes(f.id));
		checkpoint();
		const minX = Math.min(...frames.map((f) => f.x));
		const maxR = Math.max(...frames.map((f) => f.x + f.w));
		const minY = Math.min(...frames.map((f) => f.y));
		const maxB = Math.max(...frames.map((f) => f.y + f.h));
		const patch: Record<string, Partial<Frame>> = {};
		if (mode === "dist-h" || mode === "dist-v") {
			const sorted = [...frames].sort((a, b) =>
				mode === "dist-h" ? a.x - b.x : a.y - b.y,
			);
			const total = mode === "dist-h" ? maxR - minX : maxB - minY;
			const occupied = sorted.reduce((s, f) => s + (mode === "dist-h" ? f.w : f.h), 0);
			const gap = Math.max(0, (total - occupied) / Math.max(1, sorted.length - 1));
			let cursor = mode === "dist-h" ? minX : minY;
			for (const f of sorted) {
				patch[f.id] = mode === "dist-h" ? { x: Math.round(cursor) } : { y: Math.round(cursor) };
				cursor += (mode === "dist-h" ? f.w : f.h) + gap;
			}
		} else {
			for (const f of frames) {
				if (mode === "left") patch[f.id] = { x: minX };
				if (mode === "right") patch[f.id] = { x: maxR - f.w };
				if (mode === "center") patch[f.id] = { x: Math.round(minX + (maxR - minX - f.w) / 2) };
				if (mode === "top") patch[f.id] = { y: minY };
				if (mode === "bottom") patch[f.id] = { y: maxB - f.h };
				if (mode === "middle") patch[f.id] = { y: Math.round(minY + (maxB - minY - f.h) / 2) };
			}
		}
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (patch[f.id] ? { ...f, ...patch[f.id] } : f)),
			}),
			saved: false,
		});
	},

	// Auto Layout (« tidy up ») : range la sélection en colonne ou en ligne,
	// alignée et avec un espacement égal, en conservant la taille de chaque bloc.
	autoLayout: (direction, gap) => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length < 2) return;
		const frames = cv.frames.filter((f) => selected.includes(f.id) && !f.locked);
		if (frames.length < 2) return;
		checkpoint();
		const patch: Record<string, Partial<Frame>> = {};
		if (direction === "vertical") {
			const sorted = [...frames].sort((a, b) => a.y - b.y);
			const x0 = Math.min(...frames.map((f) => f.x));
			let cursor = sorted[0].y;
			for (const f of sorted) {
				patch[f.id] = { x: x0, y: Math.round(cursor) };
				cursor += f.h + gap;
			}
		} else {
			const sorted = [...frames].sort((a, b) => a.x - b.x);
			const y0 = Math.min(...frames.map((f) => f.y));
			let cursor = sorted[0].x;
			for (const f of sorted) {
				patch[f.id] = { y: y0, x: Math.round(cursor) };
				cursor += f.w + gap;
			}
		}
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (patch[f.id] ? { ...f, ...patch[f.id] } : f)),
			}),
			saved: false,
		});
	},
	// Uniformise la taille de la sélection (colonnes de CV homogènes).
	matchSize: (dim) => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length < 2) return;
		const frames = cv.frames.filter((f) => selected.includes(f.id) && !f.locked);
		if (frames.length < 2) return;
		checkpoint();
		const target =
			dim === "width"
				? Math.max(...frames.map((f) => f.w))
				: Math.max(...frames.map((f) => f.h));
		const ids = new Set(frames.map((f) => f.id));
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					ids.has(f.id) ? { ...f, ...(dim === "width" ? { w: target } : { h: target }) } : f,
				),
			}),
			saved: false,
		});
	},

	alignToPage: (id, mode) => {
		const { cv, checkpoint } = get();
		const frame = cv?.frames.find((f) => f.id === id);
		if (!cv || !frame) return;
		checkpoint();
		const { w: PW2, h: PH2 } = pageSize(cv);
		const patch: Partial<Frame> = {};
		if (mode === "left") patch.x = MARGIN;
		if (mode === "center") patch.x = Math.round((PW2 - frame.w) / 2);
		if (mode === "right") patch.x = PW2 - MARGIN - frame.w;
		if (mode === "top") patch.y = MARGIN;
		if (mode === "middle") patch.y = Math.round((PH2 - frame.h) / 2);
		if (mode === "bottom") patch.y = PH2 - MARGIN - frame.h;
		set({
			cv: touch({ ...cv, frames: cv.frames.map((f) => (f.id === id ? { ...f, ...patch } : f)) }),
			saved: false,
		});
	},
	setContextMenu: (contextMenu) => set({ contextMenu }),
	addPhoto: (src, pos) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const section: Section = {
			id: uid(),
			type: "element",
			title: "Photo",
			blocks: [{ id: uid(), kind: "photo", src, shape: "rounded", zoom: 1, offsetX: 0, offsetY: 0 }],
		};
		const { w: PW2, h: PH2 } = pageSize(cv);
		const w = 160;
		const h = 160;
		const frame: Frame = {
			id: uid(),
			ref: section.id,
			x: pos ? Math.round(Math.max(0, Math.min(pos.x - w / 2, PW2 - w))) : Math.round((PW2 - w) / 2),
			y: pos ? Math.round(Math.max(0, Math.min(pos.y - h / 2, PH2 - h))) : Math.round((PH2 - h) / 2),
			w,
			h,
			page: pos?.page ?? 0,
			style: { hideTitle: true },
		};
		set({
			cv: touch({ ...cv, sections: [...cv.sections, section], frames: [...cv.frames, frame] }),
			selected: [frame.id],
			saved: false,
		});
	},

	removeSelected: () => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length === 0) return;
		const refs = new Set(
			cv.frames.filter((f) => selected.includes(f.id)).map((f) => f.ref),
		);
		checkpoint();
		set({
			cv: touch({
				...cv,
				frames: cv.frames.filter((f) => !selected.includes(f.id)),
				sections: cv.sections.filter((s) => !refs.has(s.id)),
			}),
			selected: [],
			editing: null,
			saved: false,
		});
	},
	duplicateSelected: () => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length === 0) return;
		checkpoint();
		const newSections: Section[] = [];
		const newFrames: Frame[] = [];
		const groupMap = new Map<string, string>(); // ancien groupe → nouveau groupe
		for (const id of selected) {
			const frame = cv.frames.find((f) => f.id === id);
			const section = frame && cv.sections.find((s) => s.id === frame.ref);
			if (!frame || !section) continue;
			const ns = structuredClone(section);
			ns.id = uid();
			ns.blocks = ns.blocks.map((bl) => ({ ...bl, id: uid() }));
			newSections.push(ns);
			let group = frame.group;
			if (group) {
				if (!groupMap.has(group)) groupMap.set(group, `grp-${uid()}`);
				group = groupMap.get(group);
			}
			newFrames.push({
				...structuredClone(frame),
				id: uid(),
				ref: ns.id,
				group,
				x: frame.x + 16,
				y: frame.y + 16,
			});
		}
		set({
			cv: touch({
				...cv,
				sections: [...cv.sections, ...newSections],
				frames: [...cv.frames, ...newFrames],
			}),
			selected: newFrames.map((f) => f.id),
			saved: false,
		});
	},
	copySelection: () => {
		const { cv, selected } = get();
		if (!cv || selected.length === 0) return;
		const frames = cv.frames.filter((f) => selected.includes(f.id));
		const refs = new Set(frames.map((f) => f.ref));
		set({
			clipboard: structuredClone({
				frames,
				sections: cv.sections.filter((s) => refs.has(s.id)),
			}),
		});
	},
	paste: () => {
		const { cv, clipboard, checkpoint } = get();
		if (!cv || !clipboard) return;
		checkpoint();
		const newSections: Section[] = [];
		const newFrames: Frame[] = [];
		for (const frame of clipboard.frames) {
			const section = clipboard.sections.find((s) => s.id === frame.ref);
			if (!section) continue;
			const ns = structuredClone(section);
			ns.id = uid();
			ns.blocks = ns.blocks.map((bl) => ({ ...bl, id: uid() }));
			newSections.push(ns);
			newFrames.push({ ...structuredClone(frame), id: uid(), ref: ns.id, x: frame.x + 24, y: frame.y + 24 });
		}
		set({
			cv: touch({
				...cv,
				sections: [...cv.sections, ...newSections],
				frames: [...cv.frames, ...newFrames],
			}),
			selected: newFrames.map((f) => f.id),
			saved: false,
		});
	},

	copyStyle: (id) => {
		const frame = get().cv?.frames.find((f) => f.id === id);
		if (frame) set({ copiedStyle: frame.style ? structuredClone(frame.style) : {} });
	},
	pasteStyle: () => {
		const { cv, copiedStyle, selected, checkpoint } = get();
		if (!cv || !copiedStyle || selected.length === 0) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					selected.includes(f.id) ? { ...f, style: structuredClone(copiedStyle) } : f,
				),
			}),
			saved: false,
		});
	},
	groupSelected: () => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length < 2) return;
		checkpoint();
		const group = `grp-${uid()}`;
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (selected.includes(f.id) ? { ...f, group } : f)),
			}),
			saved: false,
		});
	},
	ungroupSelected: () => {
		const { cv, selected, checkpoint } = get();
		if (!cv || selected.length === 0) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) =>
					selected.includes(f.id) ? { ...f, group: undefined } : f,
				),
			}),
			saved: false,
		});
	},
	// Composant lié : pousse le contenu de cette instance vers la bibliothèque,
	// puis synchronise toutes les autres instances du même composant.
	updateComponentInstances: (frameId) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		const source = cv.frames.find((f) => f.id === frameId);
		const srcSection = source && cv.sections.find((s) => s.id === source.ref);
		if (!source?.componentId || !srcSection) return;
		checkpoint();
		const componentId = source.componentId;
		const existing = listComponents().find((c) => c.id === componentId);
		// Met à jour la définition dans la bibliothèque.
		upsertComponent({
			id: componentId,
			name: existing?.name ?? srcSection.title,
			section: structuredClone(srcSection),
			w: source.w,
			h: source.h,
			style: source.style ? structuredClone(source.style) : undefined,
		});
		// Propage le contenu + style à toutes les instances (positions conservées).
		const targets = cv.frames.filter((f) => f.componentId === componentId && f.id !== frameId);
		const sections = cv.sections.map((s) => {
			const target = targets.find((f) => f.ref === s.id);
			if (!target) return s;
			const cloned = structuredClone(srcSection);
			return { ...cloned, id: s.id, blocks: cloned.blocks.map((b) => ({ ...b, id: uid() })) };
		});
		const frames = cv.frames.map((f) =>
			f.componentId === componentId && f.id !== frameId
				? { ...f, style: source.style ? structuredClone(source.style) : undefined }
				: f,
		);
		set({
			cv: touch({ ...cv, sections, frames }),
			libraryVersion: get().libraryVersion + 1,
			saved: false,
		});
	},
	detachInstance: (frameId) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (f.id === frameId ? { ...f, componentId: undefined } : f)),
			}),
			saved: false,
		});
	},

	updateBlock: (sectionId, blockId, patch) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				sections: cv.sections.map((s) =>
					s.id === sectionId
						? { ...s, blocks: s.blocks.map((bl) => (bl.id === blockId ? { ...bl, ...patch } : bl)) }
						: s,
				),
			}),
			saved: false,
		});
	},
	mapBlocks: (fn) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				sections: cv.sections.map((s) => ({ ...s, blocks: s.blocks.map((bl) => fn(bl, s)) })),
			}),
			saved: false,
		});
	},
	saveSnapshot: (name) => {
		const { cv } = get();
		if (!cv) return;
		saveVersion(cv.id, {
			id: uid(),
			name,
			at: new Date().toISOString(),
			pages: cv.pages,
			sections: structuredClone(cv.sections),
			frames: structuredClone(cv.frames),
			decor: structuredClone(cv.decor),
			theme: structuredClone(cv.theme),
		});
		set((s) => ({ libraryVersion: s.libraryVersion + 1 }));
	},
	restoreSnapshot: (version) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint(); // l'état courant reste annulable après restauration
		set({
			cv: touch({
				...cv,
				pages: version.pages,
				sections: structuredClone(version.sections),
				frames: structuredClone(version.frames),
				decor: structuredClone(version.decor),
				theme: structuredClone(version.theme),
			}),
			selected: [],
			editing: null,
			saved: false,
		});
	},
	updateSectionTitle: (sectionId, title) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		set({
			cv: touch({
				...cv,
				sections: cv.sections.map((s) => (s.id === sectionId ? { ...s, title } : s)),
			}),
			saved: false,
		});
	},
	addSection: (type) => {
		const { cv, selected, activePage, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		// Cible la page du bloc sélectionné, sinon la page active (dernière cliquée).
		const page = Math.min(
			cv.pages - 1,
			cv.frames.find((f) => selected.includes(f.id))?.page ?? activePage,
		);
		const section = defaultSectionOfType(type);
		const { w: PW2, h: PH2 } = pageSize(cv);
		const onPage = cv.frames.filter((f) => (f.page ?? 0) === page);
		const maxY = onPage.reduce((m, f) => Math.max(m, f.y + f.h), MARGIN);
		const frame: Frame = {
			id: uid(),
			ref: section.id,
			x: MARGIN,
			y: Math.min(maxY + 16, PH2 - 160),
			w: PW2 - MARGIN * 2,
			h: 140,
			page,
		};
		set({
			cv: touch({ ...cv, sections: [...cv.sections, section], frames: [...cv.frames, frame] }),
			selected: [frame.id],
			saved: false,
		});
	},
	addElement: (kind) => {
		const { cv, selected, activePage, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const page = Math.min(
			cv.pages - 1,
			cv.frames.find((f) => selected.includes(f.id))?.page ?? activePage,
		);
		const { section, w, h } = elementSection(kind);
		const { w: PW2, h: PH2 } = pageSize(cv);
		const frame: Frame = {
			id: uid(),
			ref: section.id,
			x: Math.round((PW2 - w) / 2),
			y: Math.round((PH2 - h) / 2),
			w,
			h,
			page,
			style:
				kind === "card"
					? { background: "#F5F7FB", borderWidth: 1, borderColor: "#D8DEE9", radius: 10, padding: 12 }
					: kind === "profileCard"
						? {
								hideTitle: true,
								background: "#F5F7FB",
								borderWidth: 1,
								borderColor: "#D8DEE9",
								radius: 12,
								padding: 14,
								align: "center",
							}
						: { hideTitle: true },
		};
		set({
			cv: touch({ ...cv, sections: [...cv.sections, section], frames: [...cv.frames, frame] }),
			selected: [frame.id],
			saved: false,
		});
	},

	// Insère une illustration décorative comme cadre déplaçable/recolorable.
	addDeco: (assetId, color) => {
		const { cv, selected, activePage, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const page = Math.min(
			cv.pages - 1,
			cv.frames.find((f) => selected.includes(f.id))?.page ?? activePage,
		);
		const section: Section = {
			id: uid(),
			type: "element",
			title: "Illustration",
			blocks: [{ id: uid(), kind: "deco", deco: assetId, iconColor: color }],
		};
		const ratio = getDecoAsset(assetId)?.ratio ?? 1;
		const h = 150;
		const w = Math.round(h * ratio);
		const { w: PW2, h: PH2 } = pageSize(cv);
		const frame: Frame = {
			id: uid(),
			ref: section.id,
			x: Math.round((PW2 - w) / 2),
			y: Math.round((PH2 - h) / 2),
			w,
			h,
			page,
			style: { hideTitle: true },
		};
		set({
			cv: touch({ ...cv, sections: [...cv.sections, section], frames: [...cv.frames, frame] }),
			selected: [frame.id],
			saved: false,
		});
	},

	// Insère une composition (plusieurs illustrations groupées, déplaçables ensemble).
	addComposition: (compId) => {
		const { cv, selected, activePage, checkpoint } = get();
		if (!cv) return;
		const comp = getComposition(compId);
		if (!comp) return;
		checkpoint();
		const page = Math.min(
			cv.pages - 1,
			cv.frames.find((f) => selected.includes(f.id))?.page ?? activePage,
		);
		const group = `grp-${uid()}`;
		const newSections: Section[] = [];
		const newFrames: Frame[] = [];
		for (const item of comp.items) {
			const section: Section = {
				id: uid(),
				type: "element",
				title: "Illustration",
				blocks: [{ id: uid(), kind: "deco", deco: item.asset, iconColor: item.color }],
			};
			newSections.push(section);
			newFrames.push({
				id: uid(),
				ref: section.id,
				x: item.x,
				y: item.y,
				w: item.w,
				h: item.h,
				page,
				group,
				style: { hideTitle: true, rotation: item.rotate },
			});
		}
		set({
			cv: touch({
				...cv,
				sections: [...cv.sections, ...newSections],
				frames: [...cv.frames, ...newFrames],
			}),
			selected: newFrames.map((f) => f.id),
			saved: false,
		});
	},

	applyTemplate: (id) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const template = getTemplate(id);
		const { frames, decor } = runLayout(template.layoutKey, cv.sections, template.theme.primary);
		const placed = new Set(frames.map((f) => f.ref));
		const { h: PH2, w: PW2 } = pageSize(cv);
		let y = frames.reduce((m, f) => Math.max(m, f.y + f.h), MARGIN) + 16;
		for (const s of cv.sections) {
			if (placed.has(s.id)) continue;
			frames.push({
				id: uid(),
				ref: s.id,
				x: MARGIN,
				y: Math.min(y, PH2 - 160),
				w: PW2 - MARGIN * 2,
				h: 140,
				page: 0,
			});
			y += 156;
		}
		set({
			cv: touch({ ...cv, template: id, frames, decor, theme: { ...template.theme } }),
			selected: [],
			editing: null,
			saved: false,
		});
	},
	applyUserTemplate: (tpl) => {
		const { cv, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const frames: Frame[] = [];
		const used = new Set<string>();
		let pages = 1;
		for (const spec of tpl.frameSpecs) {
			const section = cv.sections.find((s) => s.type === spec.type && !used.has(s.id));
			if (!section) continue;
			used.add(section.id);
			frames.push({
				id: uid(),
				ref: section.id,
				x: spec.x,
				y: spec.y,
				w: spec.w,
				h: spec.h,
				page: spec.page,
				style: spec.style ? { ...spec.style } : undefined,
			});
			pages = Math.max(pages, spec.page + 1);
		}
		const { h: PH2, w: PW2 } = pageSize(cv);
		let y = frames.reduce((m, f) => Math.max(m, ((f.page ?? 0) === 0 ? f.y + f.h : 0)), MARGIN) + 16;
		for (const s of cv.sections) {
			if (used.has(s.id)) continue;
			frames.push({ id: uid(), ref: s.id, x: MARGIN, y: Math.min(y, PH2 - 160), w: PW2 - MARGIN * 2, h: 140, page: 0 });
			y += 156;
		}
		set({
			cv: touch({
				...cv,
				template: tpl.id,
				frames,
				decor: structuredClone(tpl.decor),
				theme: { ...tpl.theme },
				pages: Math.max(cv.pages, pages),
			}),
			selected: [],
			editing: null,
			saved: false,
		});
	},
	saveAsUserTemplate: (name) => {
		const { cv } = get();
		if (!cv) return;
		const tpl: UserTemplate = {
			id: `user-${uid()}`,
			name,
			theme: structuredClone(cv.theme),
			pageFormat: cv.pageFormat,
			decor: structuredClone(cv.decor),
			frameSpecs: cv.frames.map((f) => {
				const section = cv.sections.find((s) => s.id === f.ref);
				return {
					type: section?.type ?? "custom",
					x: f.x,
					y: f.y,
					w: f.w,
					h: f.h,
					page: f.page ?? 0,
					style: f.style ? structuredClone(f.style) : undefined,
				};
			}),
		};
		upsertUserTemplate(tpl);
		set((s) => ({ libraryVersion: s.libraryVersion + 1 }));
	},
	saveAsComponent: (name) => {
		const { cv, selected } = get();
		if (!cv || selected.length !== 1) return;
		const frame = cv.frames.find((f) => f.id === selected[0]);
		const section = frame && cv.sections.find((s) => s.id === frame.ref);
		if (!frame || !section) return;
		const comp: Component = {
			id: `comp-${uid()}`,
			name,
			section: structuredClone(section),
			w: frame.w,
			h: frame.h,
			style: frame.style ? structuredClone(frame.style) : undefined,
		};
		upsertComponent(comp);
		// Lie le bloc source à ce composant : éditer puis « Mettre à jour » synchronise les copies.
		set((s) => ({
			cv: touch({
				...cv,
				frames: cv.frames.map((f) => (f.id === frame.id ? { ...f, componentId: comp.id } : f)),
			}),
			libraryVersion: s.libraryVersion + 1,
			saved: false,
		}));
	},
	insertComponent: (spec, componentId) => {
		const { cv, activePage, checkpoint } = get();
		if (!cv) return;
		checkpoint();
		const page = Math.min(cv.pages - 1, activePage);
		// Ré-attribue des identifiants pour une instance indépendante.
		const section = structuredClone(spec.section);
		section.id = uid();
		section.blocks = section.blocks.map((b) => ({ ...b, id: uid() }));
		const { w: PW2, h: PH2 } = pageSize(cv);
		const frame: Frame = {
			id: uid(),
			ref: section.id,
			x: Math.round((PW2 - spec.w) / 2),
			y: Math.round((PH2 - spec.h) / 2),
			w: spec.w,
			h: spec.h,
			page,
			componentId, // instance liée si insérée depuis « Mes composants »
			style: spec.style ? structuredClone(spec.style) : undefined,
		};
		set({
			cv: touch({ ...cv, sections: [...cv.sections, section], frames: [...cv.frames, frame] }),
			selected: [frame.id],
			saved: false,
		});
	},
}));
