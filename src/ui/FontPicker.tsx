import { useEffect, useMemo, useRef, useState } from "react";
import {
	FONT_CATEGORIES,
	favoriteFonts,
	fontLabelFromValue,
	fontValue,
	loadFont,
	searchFonts,
	toggleFavoriteFont,
} from "../fonts";
import { useAnchoredPopover } from "./useAnchoredPopover";

type FontPickerProps = {
	value: string; // valeur CSS complète, ex. "'Inter', sans-serif"
	onChange: (cssValue: string) => void;
};

export function FontPicker({ value, onChange }: FontPickerProps) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState<string | null>(null);
	const [favs, setFavs] = useState<string[]>(() => favoriteFonts());
	const [onlyFavs, setOnlyFavs] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const popStyle = useAnchoredPopover(triggerRef, open, 260);

	const current = fontLabelFromValue(value);

	const results = useMemo(() => {
		const base = searchFonts(query, category);
		return onlyFavs ? base.filter((f) => favs.includes(f.label)) : base;
	}, [query, category, onlyFavs, favs]);

	// Charge dynamiquement les polices visibles (20 premières de la liste filtrée).
	useEffect(() => {
		if (!open) return;
		for (const f of results.slice(0, 20)) loadFont(f.label);
	}, [open, results]);

	useEffect(() => {
		if (!open) return;
		const close = (e: PointerEvent) => {
			if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
		};
		window.addEventListener("pointerdown", close);
		return () => window.removeEventListener("pointerdown", close);
	}, [open]);

	return (
		<div className="fontpicker" ref={rootRef}>
			<button
				ref={triggerRef}
				type="button"
				className="fontpicker-current"
				style={{ fontFamily: value }}
				onClick={() => setOpen(!open)}
			>
				{current} ▾
			</button>
			{open && (
				<div className="fontpicker-pop" style={popStyle}>
					<div className="fontpicker-filters">
						<input
							className="search-input"
							placeholder="Rechercher une police…"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							autoFocus
						/>
						<div className="fontpicker-cats">
							<button
								type="button"
								className={`chip${!category && !onlyFavs ? " active" : ""}`}
								onClick={() => {
									setCategory(null);
									setOnlyFavs(false);
								}}
							>
								Toutes
							</button>
							<button
								type="button"
								className={`chip${onlyFavs ? " active" : ""}`}
								onClick={() => setOnlyFavs(!onlyFavs)}
							>
								★ Favoris
							</button>
							{FONT_CATEGORIES.map((c) => (
								<button
									type="button"
									key={c}
									className={`chip${category === c ? " active" : ""}`}
									onClick={() => {
										setCategory(category === c ? null : c);
										setOnlyFavs(false);
									}}
								>
									{c}
								</button>
							))}
						</div>
					</div>
					<div className="fontpicker-list">
						{results.map((f) => (
							<div key={f.label} className={`fontpicker-row${f.label === current ? " active" : ""}`}>
								<button
									type="button"
									className="fontpicker-name"
									style={{ fontFamily: fontValue(f.label) }}
									onPointerEnter={() => loadFont(f.label)}
									onClick={() => {
										loadFont(f.label);
										onChange(fontValue(f.label));
										setOpen(false);
									}}
								>
									{f.label}
									<em>{f.category}</em>
								</button>
								<button
									type="button"
									className="btn btn-ghost btn-xs"
									onClick={() => setFavs(toggleFavoriteFont(f.label))}
								>
									{favs.includes(f.label) ? "★" : "☆"}
								</button>
							</div>
						))}
						{results.length === 0 && <p className="hint">Aucune police trouvée.</p>}
					</div>
				</div>
			)}
		</div>
	);
}
