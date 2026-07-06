import { useEffect, useRef, useState } from "react";
import { useAnchoredPopover } from "./useAnchoredPopover";

const RECENT_KEY = "soa-cv:recent-colors";
const FAV_KEY = "soa-cv:fav-colors";

export const PALETTES: { name: string; colors: string[] }[] = [
	{
		name: "Professionnel",
		colors: ["#1A1D21", "#1F4E79", "#0F766E", "#334155", "#5B21B6", "#7F1D1D"],
	},
	{
		name: "Vives",
		colors: ["#2563EB", "#16A34A", "#E11D62", "#D97706", "#7C3AED", "#DC2626"],
	},
	{
		name: "Pastel",
		colors: ["#93C5FD", "#86EFAC", "#F9A8D4", "#FCD34D", "#C4B5FD", "#FDA4AF"],
	},
	{
		name: "Neutres",
		colors: ["#111827", "#374151", "#6B7280", "#9CA3AF", "#D1D5DB", "#F3F4F6"],
	},
];

function readList(key: string): string[] {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "[]");
	} catch {
		return [];
	}
}

export function pushRecentColor(color: string): void {
	const list = [color, ...readList(RECENT_KEY).filter((c) => c !== color)].slice(0, 12);
	localStorage.setItem(RECENT_KEY, JSON.stringify(list));
}

type ColorFieldProps = {
	value: string;
	onChange: (color: string) => void;
	onClear?: () => void;
};

// EyeDropper est une API Chrome/Edge — typage minimal.
type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

export function ColorField({ value, onChange, onClear }: ColorFieldProps) {
	const [open, setOpen] = useState(false);
	const [recents, setRecents] = useState<string[]>([]);
	const [favs, setFavs] = useState<string[]>([]);
	const rootRef = useRef<HTMLDivElement>(null);
	const swatchRef = useRef<HTMLButtonElement>(null);
	const popStyle = useAnchoredPopover(swatchRef, open);

	useEffect(() => {
		if (!open) return;
		setRecents(readList(RECENT_KEY));
		setFavs(readList(FAV_KEY));
		const close = (e: PointerEvent) => {
			if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
		};
		window.addEventListener("pointerdown", close);
		return () => window.removeEventListener("pointerdown", close);
	}, [open]);

	const pick = (color: string) => {
		pushRecentColor(color);
		onChange(color);
	};

	const toggleFav = () => {
		const next = favs.includes(value) ? favs.filter((c) => c !== value) : [...favs, value];
		localStorage.setItem(FAV_KEY, JSON.stringify(next));
		setFavs(next);
	};

	const eyeDropper = (window as { EyeDropper?: EyeDropperCtor }).EyeDropper;

	return (
		<div className="colorfield" ref={rootRef}>
			<button
				ref={swatchRef}
				type="button"
				className="colorfield-swatch"
				style={{ background: value }}
				onClick={() => setOpen(!open)}
				title={value}
			/>
			{open && (
				<div className="colorfield-pop" style={popStyle}>
					<div className="colorfield-head">
						<input
							type="color"
							value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"}
							onChange={(e) => pick(e.target.value)}
							title="Roue chromatique / HSV"
						/>
						<input
							type="text"
							className="colorfield-hex"
							value={value}
							onChange={(e) => onChange(e.target.value)}
							onBlur={(e) => pushRecentColor(e.target.value)}
						/>
						{eyeDropper && (
							<button
								type="button"
								className="btn btn-ghost btn-xs"
								title="Pipette"
								onClick={() => {
									new eyeDropper().open().then((r) => pick(r.sRGBHex)).catch(() => {});
								}}
							>
								💧
							</button>
						)}
						<button
							type="button"
							className="btn btn-ghost btn-xs"
							title={favs.includes(value) ? "Retirer des favoris" : "Ajouter aux favoris"}
							onClick={toggleFav}
						>
							{favs.includes(value) ? "★" : "☆"}
						</button>
					</div>

					{favs.length > 0 && (
						<>
							<span className="colorfield-label">Favoris</span>
							<div className="colorfield-grid">
								{favs.map((c) => (
									<button type="button" key={c} className="mini-swatch" style={{ background: c }} onClick={() => pick(c)} title={c} />
								))}
							</div>
						</>
					)}

					{recents.length > 0 && (
						<>
							<span className="colorfield-label">Récentes</span>
							<div className="colorfield-grid">
								{recents.map((c) => (
									<button type="button" key={c} className="mini-swatch" style={{ background: c }} onClick={() => pick(c)} title={c} />
								))}
							</div>
						</>
					)}

					{PALETTES.map((p) => (
						<div key={p.name}>
							<span className="colorfield-label">{p.name}</span>
							<div className="colorfield-grid">
								{p.colors.map((c) => (
									<button type="button" key={c} className="mini-swatch" style={{ background: c }} onClick={() => pick(c)} title={c} />
								))}
							</div>
						</div>
					))}

					{onClear && (
						<button
							type="button"
							className="btn btn-xs"
							onClick={() => {
								onClear();
								setOpen(false);
							}}
						>
							Aucune couleur
						</button>
					)}
				</div>
			)}
		</div>
	);
}
