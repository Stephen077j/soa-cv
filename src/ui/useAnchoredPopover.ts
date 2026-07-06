import { type CSSProperties, type RefObject, useLayoutEffect, useState } from "react";

// Positionne un popover en `position: fixed` ancré sous un élément déclencheur,
// borné à l'écran, avec hauteur max + défilement interne. Comme il est en
// position fixed, il échappe à l'`overflow: hidden` du panneau (P3) et ne peut
// donc plus être rogné ni recouvrir la prévisualisation.
export function useAnchoredPopover(
	anchorRef: RefObject<HTMLElement | null>,
	open: boolean,
	width = 236,
): CSSProperties {
	const [style, setStyle] = useState<CSSProperties>({ position: "fixed", visibility: "hidden" });

	useLayoutEffect(() => {
		if (!open) return;
		const compute = () => {
			const el = anchorRef.current;
			if (!el) return;
			const r = el.getBoundingClientRect();
			const margin = 8;
			const vw = window.innerWidth;
			const vh = window.innerHeight;
			// Borne horizontale = le panneau/sidebar/modale contenant le déclencheur,
			// pour ne jamais recouvrir la prévisualisation du CV.
			const box = (el.closest(".panel, .sidebar, .modal") as HTMLElement | null)?.getBoundingClientRect();
			const boundL = box ? box.left + margin : margin;
			const boundR = box ? box.right - margin : vw - margin;
			const w = Math.min(width, boundR - boundL);
			// Aligné sur le bord droit du déclencheur, borné dans le panneau.
			const left = Math.max(boundL, Math.min(r.right - w, boundR - w));
			// Ouvre vers le bas ; si pas la place, ouvre vers le haut.
			const below = vh - r.bottom - margin;
			const above = r.top - margin;
			const openUp = below < 200 && above > below;
			const top = openUp ? Math.max(margin, r.top - 6) : r.bottom + 6;
			const maxHeight = openUp ? above - 2 : Math.max(160, below);
			setStyle({
				position: "fixed",
				left,
				width: w,
				maxHeight,
				overflowY: "auto",
				zIndex: 400,
				visibility: "visible",
				...(openUp ? { bottom: vh - r.top + 6, top: "auto" } : { top }),
			});
		};
		compute();
		window.addEventListener("resize", compute);
		window.addEventListener("scroll", compute, true); // capture : suit le scroll du panneau
		return () => {
			window.removeEventListener("resize", compute);
			window.removeEventListener("scroll", compute, true);
		};
	}, [open, anchorRef, width]);

	return style;
}
