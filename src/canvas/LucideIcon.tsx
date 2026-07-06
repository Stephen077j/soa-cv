import { icons } from "lucide";
import { createElement } from "react";

export const LUCIDE_NAMES = Object.keys(icons);

// "PhoneCall" -> "phone call" pour la recherche
const searchable = new Map(LUCIDE_NAMES.map((n) => [n, n.replace(/([A-Z])/g, " $1").toLowerCase()]));

export function searchLucide(query: string, limit = 120): string[] {
	const q = query.trim().toLowerCase();
	if (!q) return LUCIDE_NAMES.slice(0, limit);
	const out: string[] = [];
	for (const [name, text] of searchable) {
		if (text.includes(q)) {
			out.push(name);
			if (out.length >= limit) break;
		}
	}
	return out;
}

type LucideIconProps = {
	name: string;
	size?: number;
	color?: string;
	strokeWidth?: number;
	rotation?: number;
};

export function LucideIcon({ name, size = 18, color, strokeWidth = 2, rotation }: LucideIconProps) {
	const node = icons[name as keyof typeof icons];
	if (!node) return <span style={{ fontSize: size }}>★</span>;
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke={color ?? "currentColor"}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}
			aria-hidden="true"
		>
			{node.map(([tag, attrs], i) =>
				createElement(tag as string, { ...(attrs as Record<string, string>), key: i }),
			)}
		</svg>
	);
}
