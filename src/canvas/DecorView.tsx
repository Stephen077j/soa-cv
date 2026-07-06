import type { CSSProperties } from "react";
import type { Decor } from "../types";

// Décors de fond : rectangles + formes SVG (vagues, blobs, cercles…) et motifs
// (points, grille, dégradés) — pour des designs « Canva ».

const PATHS: Record<string, string> = {
	wave: "M0,55 C22,82 44,32 66,55 C82,72 92,44 100,54 L100,100 L0,100 Z",
	"wave-top": "M0,0 L100,0 L100,46 C82,26 60,66 40,46 C22,28 10,58 0,46 Z",
	blob: "M52,6 C77,4 96,24 93,49 C90,74 71,96 45,93 C21,90 5,71 8,45 C11,20 27,8 52,6 Z",
	blob2: "M50,4 C72,2 98,18 95,44 C92,68 78,98 50,96 C24,94 4,74 5,47 C6,22 28,6 50,4 Z",
	arc: "M0,100 A62,100 0 0 1 100,100 Z",
	halfcircle: "M0,0 A62,100 0 0 0 100,0 Z",
	triangle: "M0,0 L100,0 L0,100 Z",
	diagonal: "M100,0 L100,100 L0,100 Z",
	ribbon: "M0,0 L100,0 L100,72 L50,100 L0,72 Z",
	leaf: "M50,2 C86,22 86,78 50,98 C14,78 14,22 50,2 Z",
};

export function DecorView({ d }: { d: Decor }) {
	const base: CSSProperties = {
		position: "absolute",
		left: d.x,
		top: d.y,
		width: d.w,
		height: d.h,
		opacity: d.opacity,
		transform: d.rotate ? `rotate(${d.rotate}deg)` : undefined,
		pointerEvents: "none",
	};
	const shape = d.shape ?? "rect";

	if (shape === "rect") {
		return <div className="decor" style={{ ...base, background: d.color }} />;
	}
	if (shape === "gradient") {
		return (
			<div
				className="decor"
				style={{ ...base, background: `linear-gradient(135deg, ${d.color}, ${d.color2 ?? d.color})` }}
			/>
		);
	}
	if (shape === "dots") {
		return (
			<div
				className="decor"
				style={{
					...base,
					opacity: d.opacity ?? 0.5,
					backgroundImage: `radial-gradient(${d.color} 1.5px, transparent 1.7px)`,
					backgroundSize: "13px 13px",
				}}
			/>
		);
	}
	if (shape === "grid") {
		return (
			<div
				className="decor"
				style={{
					...base,
					opacity: d.opacity ?? 0.25,
					backgroundImage: `linear-gradient(${d.color} 1px, transparent 1px), linear-gradient(90deg, ${d.color} 1px, transparent 1px)`,
					backgroundSize: "22px 22px",
				}}
			/>
		);
	}
	if (shape === "circle") {
		return (
			<svg className="decor" style={base} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
				<circle cx="50" cy="50" r="50" fill={d.color} />
			</svg>
		);
	}
	const path = PATHS[shape] ?? PATHS.wave;
	return (
		<svg className="decor" style={base} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<path d={path} fill={d.color} />
		</svg>
	);
}
