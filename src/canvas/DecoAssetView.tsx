import type { DecoAsset } from "../decoAssets";

// Rend une illustration décorative, recolorée par `color`, mise à l'échelle du cadre.
export function DecoAssetView({ asset, color }: { asset: DecoAsset; color?: string }) {
	const c = color ?? asset.defaultColor ?? "currentColor";
	const sw = asset.strokeWidth ?? 3;
	return (
		<svg
			viewBox={asset.viewBox}
			width="100%"
			height="100%"
			preserveAspectRatio="xMidYMid meet"
			aria-hidden="true"
			style={{ display: "block", overflow: "visible" }}
		>
			{asset.parts.map((p, i) => {
				if (p.c) {
					return <circle key={i} cx={p.c[0]} cy={p.c[1]} r={p.c[2]} fill={c} />;
				}
				return (
					<path
						key={i}
						d={p.d}
						fill={p.stroke ? "none" : c}
						stroke={p.stroke ? c : "none"}
						strokeWidth={p.stroke ? sw : undefined}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				);
			})}
		</svg>
	);
}
