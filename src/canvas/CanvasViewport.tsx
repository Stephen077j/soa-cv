import { fileToCompressedDataURL } from "../photo";
import { useStore } from "../store";
import { pageSize } from "../types";
import { PageView } from "./PageView";

export function CanvasViewport() {
	const cv = useStore((s) => s.cv);
	const zoom = useStore((s) => s.zoom);
	const activePage = useStore((s) => s.activePage);
	const { select, setEditing, setActivePage, setZoom, addPage, removePage, addPhoto } =
		useStore.getState();
	if (!cv) return null;

	const { w, h } = pageSize(cv);

	const onDrop = (e: React.DragEvent) => {
		const file = [...(e.dataTransfer.files ?? [])].find((f) => f.type.startsWith("image/"));
		if (!file) return;
		e.preventDefault();
		// Position du drop sur la page survolée, en coordonnées canvas.
		const pageEl = (e.target as HTMLElement).closest?.(".page") as HTMLElement | null;
		let pos: { page: number; x: number; y: number } | undefined;
		if (pageEl) {
			const rect = pageEl.getBoundingClientRect();
			pos = {
				page: Number(pageEl.dataset.page ?? 0),
				x: (e.clientX - rect.left) / zoom,
				y: (e.clientY - rect.top) / zoom,
			};
		}
		fileToCompressedDataURL(file)
			.then((src) => addPhoto(src, pos))
			.catch(() => window.alert("Impossible de lire cette image."));
	};

	return (
		<div
			className="viewport"
			onPointerDown={(e) => {
				const t = e.target as HTMLElement;
				// Toute page cliquée devient la page active (cible des prochains ajouts).
				const pageEl = t.closest?.(".page") as HTMLElement | null;
				if (pageEl) setActivePage(Number(pageEl.dataset.page ?? 0));
				if (
					e.target === e.currentTarget ||
					t.classList.contains("page") ||
					t.classList.contains("pages-stack") ||
					t.classList.contains("decor")
				) {
					select(null);
					setEditing(null);
				}
			}}
			onDragOver={(e) => {
				if (e.dataTransfer.types.includes("Files")) e.preventDefault();
			}}
			onDrop={onDrop}
			onWheel={(e) => {
				if (!e.ctrlKey && !e.metaKey) return;
				e.preventDefault();
				setZoom(useStore.getState().zoom * (e.deltaY > 0 ? 0.92 : 1.08));
			}}
		>
			<div className="pages-stack">
				{Array.from({ length: cv.pages }, (_, page) => (
					<div key={`p-${page}`} className={`page-wrap${cv.pages > 1 && activePage === page ? " active-page" : ""}`}>
						<div className="page-label">
							Page {page + 1}
							{cv.pages > 1 && activePage === page && <span className="active-page-tag"> · active</span>}
						</div>
						<div className="page-scale" style={{ width: w * zoom, height: h * zoom }}>
							<div style={{ transform: `scale(${zoom})`, transformOrigin: "0 0" }}>
								<PageView page={page} interactive />
							</div>
						</div>
					</div>
				))}
				<div className="page-actions">
					<button type="button" className="btn" onClick={addPage}>
						+ Ajouter une page
					</button>
					{cv.pages > 1 && (
						<button type="button" className="btn" onClick={removePage}>
							− Supprimer la dernière page
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
