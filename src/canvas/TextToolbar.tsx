import { type CSSProperties, type RefObject, useLayoutEffect, useState } from "react";

// Barre d'outils flottante : applique la mise en forme à la sélection courante
// via execCommand. `onMouseDown preventDefault` garde le focus/la sélection dans
// le bloc éditable pendant qu'on clique un bouton.
const SWATCHES = ["#1A1D21", "#DC2626", "#2563EB", "#16A34A", "#D97706", "#7C3AED"];

type TextToolbarProps = {
	anchorRef: RefObject<HTMLElement | null>;
};

function exec(command: string, value?: string) {
	document.execCommand("styleWithCSS", false, "true");
	document.execCommand(command, false, value);
}

export function TextToolbar({ anchorRef }: TextToolbarProps) {
	const [style, setStyle] = useState<CSSProperties>({ position: "fixed", visibility: "hidden" });
	const [showColors, setShowColors] = useState(false);

	useLayoutEffect(() => {
		const place = () => {
			const el = anchorRef.current;
			if (!el) return;
			const r = el.getBoundingClientRect();
			const margin = 8;
			const width = 250;
			const left = Math.max(margin, Math.min(r.left, window.innerWidth - width - margin));
			const top = r.top - 46 < margin ? r.bottom + 8 : r.top - 46;
			setStyle({ position: "fixed", left, top, zIndex: 500, visibility: "visible" });
		};
		place();
		window.addEventListener("scroll", place, true);
		window.addEventListener("resize", place);
		return () => {
			window.removeEventListener("scroll", place, true);
			window.removeEventListener("resize", place);
		};
	}, [anchorRef]);

	const btn = (label: React.ReactNode, command: string, title: string) => (
		<button
			type="button"
			className="tt-btn"
			title={title}
			onMouseDown={(e) => {
				e.preventDefault();
				exec(command);
			}}
		>
			{label}
		</button>
	);

	return (
		<div className="text-toolbar" style={style} onPointerDown={(e) => e.stopPropagation()}>
			{btn(<b>B</b>, "bold", "Gras")}
			{btn(<i>I</i>, "italic", "Italique")}
			{btn(<u>U</u>, "underline", "Souligné")}
			{btn(<s>S</s>, "strikeThrough", "Barré")}
			<div className="tt-color">
				<button
					type="button"
					className="tt-btn"
					title="Couleur du texte"
					onMouseDown={(e) => {
						e.preventDefault();
						setShowColors((v) => !v);
					}}
				>
					A<span className="tt-color-bar" />
				</button>
				{showColors && (
					<div className="tt-swatches" onPointerDown={(e) => e.stopPropagation()}>
						{SWATCHES.map((c) => (
							<button
								type="button"
								key={c}
								className="tt-swatch"
								style={{ background: c }}
								title={c}
								onMouseDown={(e) => {
									e.preventDefault();
									exec("foreColor", c);
									setShowColors(false);
								}}
							/>
						))}
						<label className="tt-swatch tt-custom" title="Couleur personnalisée">
							🎨
							<input
								type="color"
								onChange={(e) => {
									exec("foreColor", e.target.value);
									setShowColors(false);
								}}
							/>
						</label>
					</div>
				)}
			</div>
			{btn("⨯", "removeFormat", "Effacer la mise en forme")}
		</div>
	);
}
