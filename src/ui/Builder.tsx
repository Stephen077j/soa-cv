import { useEffect } from "react";
import { CanvasViewport } from "../canvas/CanvasViewport";
import { PageView } from "../canvas/PageView";
import { loadFontsOf } from "../fonts";
import { fileToCompressedDataURL } from "../photo";
import { getCV, setLastOpen, upsertCV } from "../storage";
import { useStore } from "../store";
import { AtsDocument } from "./AtsDocument";
import { LeftSidebar } from "./LeftSidebar";
import { RightPanel } from "./RightPanel";
import { TopBar } from "./TopBar";

type BuilderProps = {
	cvId: string;
	onBack: () => void;
	uiTheme: "light" | "dark";
	onToggleTheme: () => void;
};

function ContextMenu() {
	const menu = useStore((s) => s.contextMenu);
	const clipboard = useStore((s) => s.clipboard);

	useEffect(() => {
		if (!menu) return;
		const close = () => useStore.getState().setContextMenu(null);
		window.addEventListener("pointerdown", close);
		window.addEventListener("blur", close);
		return () => {
			window.removeEventListener("pointerdown", close);
			window.removeEventListener("blur", close);
		};
	}, [menu]);

	if (!menu) return null;
	const s = useStore.getState();
	const frame = s.cv?.frames.find((f) => f.id === menu.frameId);
	if (!frame) return null;

	const act = (fn: () => void) => () => {
		fn();
		s.setContextMenu(null);
	};

	const items: ([string, () => void] | "sep")[] = [
		["Dupliquer  ⌘D", act(() => s.duplicateSelected())],
		["Copier  ⌘C", act(() => s.copySelection())],
		...(clipboard ? [["Coller  ⌘V", act(() => s.paste())] as [string, () => void]] : []),
		"sep",
		[frame.locked ? "Déverrouiller" : "Verrouiller", act(() => s.toggleLock(frame.id))],
		[frame.hidden ? "Afficher" : "Masquer", act(() => s.toggleHide(frame.id))],
		"sep",
		["Premier plan", act(() => s.reorderFrame(frame.id, "front"))],
		["Avancer", act(() => s.reorderFrame(frame.id, 1))],
		["Reculer", act(() => s.reorderFrame(frame.id, -1))],
		["Arrière-plan", act(() => s.reorderFrame(frame.id, "back"))],
		"sep",
		["Supprimer  ⌫", act(() => s.removeSelected())],
	];

	return (
		<div
			className="menu context-menu"
			style={{
				left: Math.min(menu.x, window.innerWidth - 220),
				top: Math.min(menu.y, window.innerHeight - items.length * 34),
			}}
			onPointerDown={(e) => e.stopPropagation()}
		>
			{items.map((item, i) =>
				item === "sep" ? (
					<hr key={`sep-${i}`} />
				) : (
					<button
						type="button"
						key={item[0]}
						className={item[0].startsWith("Supprimer") ? "danger" : undefined}
						onClick={item[1]}
					>
						{item[0]}
					</button>
				),
			)}
		</div>
	);
}

function isTypingTarget(target: EventTarget | null): boolean {
	const el = target as HTMLElement | null;
	if (!el) return false;
	return (
		el.isContentEditable ||
		el.tagName === "INPUT" ||
		el.tagName === "TEXTAREA" ||
		el.tagName === "SELECT"
	);
}

export function Builder({ cvId, onBack, uiTheme, onToggleTheme }: BuilderProps) {
	const cv = useStore((s) => s.cv);

	useEffect(() => {
		const stored = getCV(cvId);
		if (stored) {
			useStore.getState().open(stored);
			setLastOpen(cvId);
		} else onBack();
		return () => useStore.getState().close();
	}, [cvId, onBack]);

	// Autosave debounced vers localStorage
	useEffect(() => {
		if (!cv) return;
		const t = setTimeout(() => {
			upsertCV(cv);
			useStore.getState().markSaved();
		}, 600);
		return () => clearTimeout(t);
	}, [cv]);

	// Charge dynamiquement les polices utilisées par le CV
	useEffect(() => {
		if (!cv) return;
		loadFontsOf([
			cv.theme.fontHeading,
			cv.theme.fontBody,
			...cv.frames.map((f) => f.style?.fontFamily),
		]);
	}, [cv]);

	// Coller une image (⌘V) directement sur le canvas
	useEffect(() => {
		const onPaste = (e: ClipboardEvent) => {
			const target = e.target as HTMLElement | null;
			if (target?.isContentEditable || target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
			const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"));
			const file = item?.getAsFile();
			if (!file) return;
			e.preventDefault();
			fileToCompressedDataURL(file)
				.then((src) => useStore.getState().addPhoto(src))
				.catch(() => {});
		};
		window.addEventListener("paste", onPaste);
		return () => window.removeEventListener("paste", onPaste);
	}, []);

	// Raccourcis clavier
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			const s = useStore.getState();
			const mod = e.metaKey || e.ctrlKey;

			if (mod && e.key.toLowerCase() === "z") {
				e.preventDefault();
				if (e.shiftKey) s.redo();
				else s.undo();
				return;
			}
			if (mod && e.key.toLowerCase() === "y") {
				e.preventDefault();
				s.redo();
				return;
			}

			if (isTypingTarget(e.target)) {
				if (e.key === "Escape") (e.target as HTMLElement).blur();
				return;
			}

			if (e.key === "Escape") {
				s.setEditing(null);
				s.select(null);
				return;
			}
			if (mod && e.key.toLowerCase() === "v") {
				e.preventDefault();
				if (e.shiftKey) s.pasteStyle();
				else s.paste();
				return;
			}
			if (s.selected.length === 0) return;

			if (mod && e.shiftKey && e.key.toLowerCase() === "c") {
				e.preventDefault();
				s.copyStyle(s.selected[0]);
				return;
			}

			if (mod && e.key.toLowerCase() === "c") {
				e.preventDefault();
				s.copySelection();
				return;
			}
			if (mod && e.key.toLowerCase() === "x") {
				e.preventDefault();
				s.copySelection();
				s.removeSelected();
				return;
			}
			if (mod && e.key.toLowerCase() === "d") {
				e.preventDefault();
				s.duplicateSelected();
				return;
			}
			if (mod && e.key.toLowerCase() === "g") {
				e.preventDefault();
				if (e.shiftKey) s.ungroupSelected();
				else s.groupSelected();
				return;
			}
			if (e.key === "Delete" || e.key === "Backspace") {
				e.preventDefault();
				s.removeSelected();
				return;
			}
			const step = e.shiftKey ? 10 : 1;
			const move = (dx: number, dy: number) => {
				e.preventDefault();
				s.checkpoint();
				const positions: Record<string, { x: number; y: number }> = {};
				for (const id of s.selected) {
					const f = s.cv?.frames.find((f) => f.id === id);
					if (f && !f.locked) positions[id] = { x: f.x + dx, y: f.y + dy };
				}
				s.moveFrames(positions);
			};
			if (e.key === "ArrowLeft") move(-step, 0);
			else if (e.key === "ArrowRight") move(step, 0);
			else if (e.key === "ArrowUp") move(0, -step);
			else if (e.key === "ArrowDown") move(0, step);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	if (!cv) return null;

	return (
		<>
			<div className="app builder">
				<TopBar onBack={onBack} uiTheme={uiTheme} onToggleTheme={onToggleTheme} />
				<div className="builder-body">
					<LeftSidebar />
					<CanvasViewport />
					<RightPanel />
				</div>
			</div>
			<ContextMenu />
			<div className="print-root">
				<style>{`@page { size: ${cv.pageFormat === "letter" ? "letter" : "A4"}; margin: 0; }`}</style>
				{Array.from({ length: cv.pages }, (_, page) => (
					<div key={`print-${page}`} className="print-page">
						<PageView page={page} interactive={false} />
					</div>
				))}
			</div>
			<AtsDocument cv={cv} />
		</>
	);
}
