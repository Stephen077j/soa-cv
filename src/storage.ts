import { DEFAULT_TEXT_STYLES } from "./textStyles";
import type { Component, CV, UserTemplate } from "./types";

const KEY = "soa-cv:documents";
const THEME_KEY = "soa-cv:ui-theme";
const USER_TPL_KEY = "soa-cv:user-templates";
const COMPONENT_KEY = "soa-cv:components";
const LAST_OPEN_KEY = "soa-cv:last-open";

// Migration des CV v1 (mono-page) vers v2.
export function migrateCV(cv: CV): CV {
	return {
		...cv,
		version: "2.0",
		pages: cv.pages ?? 1,
		pageFormat: cv.pageFormat ?? "a4",
		pageNumbers: cv.pageNumbers ?? false,
		favorite: cv.favorite ?? false,
		archived: cv.archived ?? false,
		textStyles: cv.textStyles?.length ? cv.textStyles : structuredClone(DEFAULT_TEXT_STYLES),
		frames: (cv.frames ?? []).map((f) => ({ ...f, page: f.page ?? 0 })),
		decor: (cv.decor ?? []).map((d) => ({ ...d, page: d.page ?? 0 })),
	};
}

export function listCVs(): CV[] {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as CV[];
		return Array.isArray(parsed) ? parsed.map(migrateCV) : [];
	} catch {
		return [];
	}
}

export function getCV(id: string): CV | undefined {
	return listCVs().find((cv) => cv.id === id);
}

export function upsertCV(cv: CV): void {
	const all = listCVs();
	const idx = all.findIndex((c) => c.id === cv.id);
	if (idx >= 0) all[idx] = cv;
	else all.unshift(cv);
	try {
		localStorage.setItem(KEY, JSON.stringify(all));
	} catch {
		window.alert(
			"Stockage local plein — supprimez d'anciens CV ou réduisez la taille des photos.",
		);
	}
}

export function deleteCV(id: string): void {
	localStorage.setItem(KEY, JSON.stringify(listCVs().filter((c) => c.id !== id)));
}

export function listUserTemplates(): UserTemplate[] {
	try {
		const parsed = JSON.parse(localStorage.getItem(USER_TPL_KEY) ?? "[]") as UserTemplate[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function upsertUserTemplate(tpl: UserTemplate): void {
	const all = listUserTemplates().filter((t) => t.id !== tpl.id);
	all.unshift(tpl);
	localStorage.setItem(USER_TPL_KEY, JSON.stringify(all));
}

export function deleteUserTemplate(id: string): void {
	localStorage.setItem(
		USER_TPL_KEY,
		JSON.stringify(listUserTemplates().filter((t) => t.id !== id)),
	);
}

export function listComponents(): Component[] {
	try {
		const parsed = JSON.parse(localStorage.getItem(COMPONENT_KEY) ?? "[]") as Component[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function upsertComponent(comp: Component): void {
	const all = listComponents().filter((c) => c.id !== comp.id);
	all.unshift(comp);
	localStorage.setItem(COMPONENT_KEY, JSON.stringify(all));
}

export function deleteComponent(id: string): void {
	localStorage.setItem(COMPONENT_KEY, JSON.stringify(listComponents().filter((c) => c.id !== id)));
}

// Historique de versions (snapshots nommés), stocké par CV.
export type CVVersion = {
	id: string;
	name: string;
	at: string;
	pages: number;
	sections: CV["sections"];
	frames: CV["frames"];
	decor: CV["decor"];
	theme: CV["theme"];
};

const versionsKey = (cvId: string) => `soa-cv:versions:${cvId}`;

export function listVersions(cvId: string): CVVersion[] {
	try {
		const parsed = JSON.parse(localStorage.getItem(versionsKey(cvId)) ?? "[]") as CVVersion[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function saveVersion(cvId: string, version: CVVersion): void {
	const all = [version, ...listVersions(cvId)].slice(0, 30); // garde les 30 dernières
	try {
		localStorage.setItem(versionsKey(cvId), JSON.stringify(all));
	} catch {
		window.alert("Stockage plein — supprimez d'anciennes versions.");
	}
}

export function deleteVersion(cvId: string, id: string): void {
	localStorage.setItem(
		versionsKey(cvId),
		JSON.stringify(listVersions(cvId).filter((v) => v.id !== id)),
	);
}

export function getLastOpen(): string | null {
	return localStorage.getItem(LAST_OPEN_KEY);
}

export function setLastOpen(id: string | null): void {
	if (id) localStorage.setItem(LAST_OPEN_KEY, id);
	else localStorage.removeItem(LAST_OPEN_KEY);
}

export function getUiTheme(): "light" | "dark" {
	const stored = localStorage.getItem(THEME_KEY);
	if (stored === "dark" || stored === "light") return stored;
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setUiTheme(theme: "light" | "dark"): void {
	localStorage.setItem(THEME_KEY, theme);
	document.documentElement.dataset.theme = theme;
}
