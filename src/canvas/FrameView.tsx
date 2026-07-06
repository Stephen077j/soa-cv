import { useRef } from "react";
import { fileToCompressedDataURL, pickPhoto } from "../photo";
import { useStore } from "../store";
import type { Frame } from "../types";
import { pageSize } from "../types";
import { BlockView } from "./BlockView";
import { TextToolbar } from "./TextToolbar";
import { snapPosition } from "./snapping";

type FrameViewProps = {
	frame: Frame;
	interactive: boolean;
};

type ResizeDir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const HANDLES: ResizeDir[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const MIN_W = 24;
const MIN_H = 16;

export function FrameView({ frame, interactive }: FrameViewProps) {
	const cv = useStore((s) => s.cv);
	const selected = useStore((s) => s.selected.includes(frame.id));
	const editing = useStore((s) => s.editing === frame.id);
	const zoom = useStore((s) => s.zoom);
	const { select, setEditing, checkpoint, updateFrame, moveFrames, setGuides, updateSectionTitle } =
		useStore.getState();
	const rootRef = useRef<HTMLDivElement>(null);

	const section = cv?.sections.find((s) => s.id === frame.ref);
	if (!cv || !section) return null;
	if (frame.hidden && !interactive) return null;

	// Barre d'outils de texte riche pour les blocs title/text en édition.
	const hasRichText = section.blocks.some((b) => b.kind === "title" || b.kind === "text");

	const { w: PW, h: PH } = pageSize(cv);

	const onDragStart = (e: React.PointerEvent) => {
		if (!interactive || editing || e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();
		const state = useStore.getState();
		if (e.shiftKey) {
			select(frame.id, true);
			return;
		}
		if (!state.selected.includes(frame.id)) select(frame.id);
		if (frame.locked) return;

		const group = useStore
			.getState()
			.cv!.frames.filter(
				(f) => useStore.getState().selected.includes(f.id) && !f.locked,
			);
		const starts = new Map(group.map((f) => [f.id, { x: f.x, y: f.y }]));
		const start = { px: e.clientX, py: e.clientY };
		let moved = false;
		let lastX = e.clientX;
		let lastY = e.clientY;
		const others = cv.frames.filter(
			(f) => !starts.has(f.id) && (f.page ?? 0) === (frame.page ?? 0) && !f.hidden,
		);

		const onMove = (ev: PointerEvent) => {
			lastX = ev.clientX;
			lastY = ev.clientY;
			const dx = (ev.clientX - start.px) / zoom;
			const dy = (ev.clientY - start.py) / zoom;
			if (!moved) {
				if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
				moved = true;
				checkpoint();
			}
			const s0 = starts.get(frame.id)!;
			const raw = {
				x: Math.min(Math.max(s0.x + dx, -frame.w / 2), PW - frame.w / 2),
				y: Math.min(Math.max(s0.y + dy, 0), PH - MIN_H),
			};
			const snapped = ev.altKey
				? { ...raw, v: [], h: [] }
				: snapPosition(raw.x, raw.y, frame, others, PW, PH);
			setGuides({ v: snapped.v, h: snapped.h, page: frame.page ?? 0 });
			const ddx = Math.round(snapped.x - s0.x);
			const ddy = Math.round(snapped.y - s0.y);
			const positions: Record<string, { x: number; y: number }> = {};
			for (const [id, s] of starts) positions[id] = { x: s.x + ddx, y: s.y + ddy };
			moveFrames(positions);
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			setGuides({ v: [], h: [], page: 0 });
			if (!moved) return;
			// Déposé sur une autre page ? On y transfère les blocs déplacés.
			const dropEl = document.elementFromPoint(lastX, lastY) as HTMLElement | null;
			const pageEl = dropEl?.closest?.(".page") as HTMLElement | null;
			if (!pageEl) return;
			const targetPage = Number(pageEl.dataset.page ?? 0);
			if (targetPage === (frame.page ?? 0)) return;
			const rect = pageEl.getBoundingClientRect();
			useStore
				.getState()
				.moveFramesToPage(
					[...starts.keys()],
					targetPage,
					frame.id,
					(lastX - rect.left) / zoom,
					(lastY - rect.top) / zoom,
				);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};

	const onResizeStart = (dir: ResizeDir) => (e: React.PointerEvent) => {
		if (e.button !== 0 || frame.locked) return;
		e.preventDefault();
		e.stopPropagation();
		const start = { px: e.clientX, py: e.clientY, x: frame.x, y: frame.y, w: frame.w, h: frame.h };
		let moved = false;

		const onMove = (ev: PointerEvent) => {
			const dx = (ev.clientX - start.px) / zoom;
			const dy = (ev.clientY - start.py) / zoom;
			if (!moved) {
				if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
				moved = true;
				checkpoint();
			}
			let { x, y, w, h } = start;
			if (dir.includes("e")) w = Math.max(MIN_W, start.w + dx);
			if (dir.includes("s")) h = Math.max(MIN_H, start.h + dy);
			if (dir.includes("w")) {
				w = Math.max(MIN_W, start.w - dx);
				x = start.x + (start.w - w);
			}
			if (dir.includes("n")) {
				h = Math.max(MIN_H, start.h - dy);
				y = start.y + (start.h - h);
			}
			updateFrame(frame.id, {
				x: Math.round(x),
				y: Math.round(y),
				w: Math.round(w),
				h: Math.round(h),
			});
		};
		const onUp = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
	};

	const style = frame.style ?? {};
	const titleColor = style.color ?? cv.theme.primary;
	const border =
		style.borderWidth && style.borderWidth > 0
			? `${style.borderWidth}px ${style.borderStyle ?? "solid"} ${style.borderColor ?? cv.theme.primary}`
			: undefined;
	const background = style.gradient
		? `linear-gradient(${style.gradient.angle}deg, ${style.gradient.from}, ${style.gradient.to})`
		: style.background;

	const photoBlock = section.blocks.find((b) => b.kind === "photo");
	const onWheelPhoto = (e: React.WheelEvent) => {
		if (!interactive || !selected || !photoBlock?.src || e.ctrlKey || e.metaKey) return;
		e.stopPropagation();
		const next = Math.min(3, Math.max(1, (photoBlock.zoom ?? 1) + (e.deltaY > 0 ? -0.08 : 0.08)));
		useStore.getState().updateBlock(section.id, photoBlock.id, { zoom: Number(next.toFixed(2)) });
	};
	const replacePhoto = () => {
		if (!photoBlock || frame.locked) return;
		pickPhoto()
			.then((src) => useStore.getState().updateBlock(section.id, photoBlock.id, { src }))
			.catch(() => {});
	};
	const onDropPhoto = (e: React.DragEvent) => {
		if (!photoBlock) return;
		const file = [...(e.dataTransfer.files ?? [])].find((f) => f.type.startsWith("image/"));
		if (!file) return;
		e.preventDefault();
		e.stopPropagation(); // remplace la photo au lieu d'en créer une nouvelle
		fileToCompressedDataURL(file)
			.then((src) => useStore.getState().updateBlock(section.id, photoBlock.id, { src }))
			.catch(() => {});
	};

	return (
		<div
			ref={rootRef}
			className={[
				"frame",
				selected && interactive ? "selected" : "",
				editing ? "editing" : "",
				frame.locked ? "locked" : "",
				frame.hidden ? "ghost" : "",
			]
				.filter(Boolean)
				.join(" ")}
			data-type={section.type}
			style={{
				left: frame.x,
				top: frame.y,
				width: frame.w,
				height: frame.h,
				fontSize: style.fontSize,
				fontFamily: style.fontFamily,
				color: style.color,
				background,
				textAlign: style.align,
				fontWeight: style.bold ? 700 : undefined,
				fontStyle: style.italic ? "italic" : undefined,
				textDecoration: style.underline ? "underline" : undefined,
				textTransform: style.uppercase ? "uppercase" : undefined,
				letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
				lineHeight: style.lineHeight,
				opacity: style.opacity !== undefined ? style.opacity / 100 : undefined,
				transform: style.rotation ? `rotate(${style.rotation}deg)` : undefined,
				borderRadius: style.radius,
				padding: style.padding,
				boxShadow: style.shadow ? "0 4px 14px rgb(0 0 0 / 18%)" : undefined,
				...(border ? { border } : {}),
			}}
			onPointerDown={onDragStart}
			onWheel={onWheelPhoto}
			onDragOver={photoBlock && interactive ? (e) => e.preventDefault() : undefined}
			onDrop={photoBlock && interactive ? onDropPhoto : undefined}
			onContextMenu={(e) => {
				if (!interactive) return;
				e.preventDefault();
				e.stopPropagation();
				if (!useStore.getState().selected.includes(frame.id)) select(frame.id);
				useStore.getState().setContextMenu({ x: e.clientX, y: e.clientY, frameId: frame.id });
			}}
			onDoubleClick={(e) => {
				if (!interactive || frame.locked) return;
				e.stopPropagation();
				// Une photo se remplace au double-clic ; les blocs texte passent en édition.
				if (photoBlock) replacePhoto();
				else setEditing(frame.id);
			}}
		>
			{!style.hideTitle && (
				<div
					className={`frame-title title-${style.titleStyle ?? "default"}`}
					style={{ color: titleColor }}
					{...(editing
						? {
								contentEditable: true,
								suppressContentEditableWarning: true,
								spellCheck: false,
								onBlur: (e: React.FocusEvent<HTMLElement>) => {
									const title = e.currentTarget.innerText.trim();
									if (title && title !== section.title) updateSectionTitle(section.id, title);
								},
							}
						: {})}
				>
					{section.title}
				</div>
			)}
			<div className="frame-blocks">
				{section.blocks.map((block) => (
					<BlockView key={block.id} section={section} block={block} editable={editing} />
				))}
			</div>
			{selected && interactive && !editing && !frame.locked && (
				<>
					{HANDLES.map((dir) => (
						<div key={dir} className={`handle handle-${dir}`} onPointerDown={onResizeStart(dir)} />
					))}
				</>
			)}
			{selected && interactive && frame.locked && <div className="lock-badge">🔒</div>}
			{editing && interactive && hasRichText && <TextToolbar anchorRef={rootRef} />}
		</div>
	);
}
