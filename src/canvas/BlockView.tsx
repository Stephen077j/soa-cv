import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { sanitizeHtml } from "../richtext";
import { useStore } from "../store";
import type { Block, Section } from "../types";
import { getDecoAsset } from "../decoAssets";
import { DecoAssetView } from "./DecoAssetView";
import { LucideIcon } from "./LucideIcon";
import { BrandIcon } from "./brandIcons";

type BlockViewProps = {
	section: Section;
	block: Block;
	editable: boolean;
};

// Texte riche inline : gras/italique/couleur sur une sélection.
// En édition, le contenu est non contrôlé (initialisé via ref) pour ne pas
// perdre la sélection à chaque re-render ; en lecture, rendu via innerHTML.
type RichTextProps = {
	className: string;
	html: string;
	editable: boolean;
	onCommit: (html: string) => void;
};

function RichText({ className, html, editable, onCommit }: RichTextProps) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (editable && ref.current) {
			ref.current.innerHTML = html || "";
			const range = document.createRange();
			range.selectNodeContents(ref.current);
			range.collapse(false);
			const sel = window.getSelection();
			sel?.removeAllRanges();
			sel?.addRange(range);
		}
		// Uniquement à l'entrée/sortie du mode édition.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [editable]);

	if (editable) {
		return (
			<div
				ref={ref}
				className={className}
				contentEditable
				suppressContentEditableWarning
				spellCheck
				data-richtext="1"
				onBlur={(e) => onCommit(sanitizeHtml(e.currentTarget.innerHTML))}
			/>
		);
	}
	return (
		// biome-ignore lint/security/noDangerouslySetInnerHtml: contenu assaini par sanitizeHtml
		<div className={className} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html || "") }} />
	);
}

function QrImage({ text }: { text: string }) {
	const [src, setSrc] = useState<string>("");
	useEffect(() => {
		let alive = true;
		QRCode.toDataURL(text || "https://", { margin: 0, width: 240 })
			.then((url) => alive && setSrc(url))
			.catch(() => alive && setSrc(""));
		return () => {
			alive = false;
		};
	}, [text]);
	return src ? <img className="blk-qr" src={src} alt="QR code" /> : <div className="blk-qr" />;
}

export function BlockView({ section, block, editable }: BlockViewProps) {
	const updateBlock = useStore((s) => s.updateBlock);

	const commitText = (e: React.FocusEvent<HTMLElement>) => {
		const text = e.currentTarget.innerText.replace(/\n+$/, "");
		if (text !== (block.text ?? "")) updateBlock(section.id, block.id, { text });
	};

	const commitItems = (separator: RegExp) => (e: React.FocusEvent<HTMLElement>) => {
		const items = e.currentTarget.innerText
			.split(separator)
			.map((t) => t.trim())
			.filter(Boolean);
		if (JSON.stringify(items) !== JSON.stringify(block.items ?? [])) {
			updateBlock(section.id, block.id, { items });
		}
	};

	const editableProps = (onBlur: (e: React.FocusEvent<HTMLElement>) => void) =>
		editable
			? { contentEditable: true, suppressContentEditableWarning: true, onBlur, spellCheck: true }
			: {};

	switch (block.kind) {
		case "divider":
			return <hr className="blk-divider" />;
		case "title":
			return (
				<RichText
					className="blk-title"
					html={block.text ?? ""}
					editable={editable}
					onCommit={(text) => updateBlock(section.id, block.id, { text })}
				/>
			);
		case "text":
			return (
				<RichText
					className="blk-text"
					html={block.text ?? ""}
					editable={editable}
					onCommit={(text) => updateBlock(section.id, block.id, { text })}
				/>
			);
		case "list": {
			const ls = block.listStyle ?? "disc";
			const Tag = ls === "decimal" ? "ol" : "ul";
			const items = block.items ?? [];
			// Lit chaque <li> après édition : « Entrée » crée nativement une nouvelle
			// puce/un nouveau numéro (le symbole ne disparaît jamais).
			const commitList = (e: React.FocusEvent<HTMLElement>) => {
				const next = [...e.currentTarget.querySelectorAll("li")]
					.map((li) => (li.textContent ?? "").trim())
					.filter(Boolean);
				if (JSON.stringify(next) !== JSON.stringify(items)) {
					updateBlock(section.id, block.id, { items: next });
				}
			};
			return (
				<Tag
					className={`blk-list list-${ls}`}
					{...(editable
						? {
								contentEditable: true,
								suppressContentEditableWarning: true,
								onBlur: commitList,
								spellCheck: true,
							}
						: {})}
				>
					{(items.length ? items : [""]).map((item, i) => (
						<li key={`${block.id}-${i}`}>{item}</li>
					))}
				</Tag>
			);
		}
		case "tags":
			if (editable) {
				return (
					<div className="blk-tags editing" {...editableProps(commitItems(/,/))}>
						{(block.items ?? []).join(", ")}
					</div>
				);
			}
			return (
				<div className="blk-tags">
					{(block.items ?? []).map((item, i) => (
						<span key={`${block.id}-${i}`} className="tag">
							{item}
						</span>
					))}
				</div>
			);
		case "icon": {
			const size = block.iconSize ?? 18;
			const lib = block.iconLib ?? "emoji";
			const glyph =
				lib === "lucide" ? (
					<LucideIcon
						name={block.icon ?? "Star"}
						size={size}
						color={block.iconColor}
						strokeWidth={block.iconStroke ?? 2}
						rotation={block.iconRotation}
					/>
				) : lib === "brand" ? (
					<BrandIcon
						name={block.icon ?? "github"}
						size={size}
						color={block.iconColor}
						rotation={block.iconRotation}
					/>
				) : (
					<span
						style={{
							fontSize: size,
							transform: block.iconRotation ? `rotate(${block.iconRotation}deg)` : undefined,
							display: "inline-block",
						}}
					>
						{block.icon ?? "⭐"}
					</span>
				);
			return (
				<div className="blk-icon">
					<span className="blk-icon-glyph">{glyph}</span>
					<span className="blk-icon-text" {...editableProps(commitText)}>
						{block.text}
					</span>
				</div>
			);
		}
		case "rating": {
			const value = Math.max(0, Math.min(5, block.value ?? 3));
			return (
				<div className="blk-rating">
					{block.text !== undefined && (
						<span className="blk-rating-label" {...editableProps(commitText)}>
							{block.text}
						</span>
					)}
					<span className="blk-rating-stars">
						{[1, 2, 3, 4, 5].map((i) => (
							<span key={i} className={i <= value ? "star on" : "star"}>
								★
							</span>
						))}
					</span>
				</div>
			);
		}
		case "bar": {
			const value = Math.max(0, Math.min(100, block.value ?? 50));
			return (
				<div className="blk-bar">
					<span className="blk-bar-label" {...editableProps(commitText)}>
						{block.text}
					</span>
					<span className="blk-bar-track">
						<span className="blk-bar-fill" style={{ width: `${value}%` }} />
					</span>
				</div>
			);
		}
		case "dots": {
			const value = Math.max(0, Math.min(5, block.value ?? 3));
			return (
				<div className="blk-dots">
					<span className="blk-dots-label" {...editableProps(commitText)}>
						{block.text}
					</span>
					<span className="blk-dots-row">
						{[1, 2, 3, 4, 5].map((i) => (
							<span key={i} className={i <= value ? "dot on" : "dot"} />
						))}
					</span>
				</div>
			);
		}
		case "quote":
			return (
				<div className="blk-quote">
					<span className="blk-quote-mark">“</span>
					<span className="blk-quote-text" {...editableProps(commitText)}>
						{block.text}
					</span>
				</div>
			);
		case "stat":
			return (
				<div className="blk-stat">
					<span className="blk-stat-value" {...editableProps(commitText)}>
						{block.text}
					</span>
					<span className="blk-stat-label" {...editableProps(commitItems(/\n/))}>
						{(block.items ?? []).join(" ")}
					</span>
				</div>
			);
		case "photo": {
			const shape = (block.shape ?? "circle") as string;
			const zoom = block.zoom ?? 1;
			const sx = zoom * (block.flipH ? -1 : 1);
			const sy = zoom * (block.flipV ? -1 : 1);
			const filter = `brightness(${block.brightness ?? 100}%) contrast(${block.contrast ?? 100}%) saturate(${block.saturate ?? 100}%)`;
			return (
				<div className={`blk-photo photo-${shape}`}>
					{block.src ? (
						<img
							src={block.src}
							alt="Photo de profil"
							draggable={false}
							style={{
								transform: `translate(${block.offsetX ?? 0}%, ${block.offsetY ?? 0}%) scale(${sx}, ${sy})`,
								filter,
							}}
						/>
					) : (
						<span className="blk-photo-empty">📷</span>
					)}
				</div>
			);
		}
		case "qrcode":
			return (
				<div className="blk-qrwrap">
					<QrImage text={block.text ?? ""} />
				</div>
			);
		case "gauge": {
			const value = Math.max(0, Math.min(100, block.value ?? 50));
			const r = 42;
			const circ = 2 * Math.PI * r;
			return (
				<div className="blk-gauge">
					<svg viewBox="0 0 100 100" className="blk-gauge-svg" aria-hidden="true">
						<circle cx="50" cy="50" r={r} className="blk-gauge-track" strokeWidth="9" fill="none" />
						<circle
							cx="50"
							cy="50"
							r={r}
							className="blk-gauge-fill"
							strokeWidth="9"
							fill="none"
							strokeLinecap="round"
							strokeDasharray={`${(value / 100) * circ} ${circ}`}
							transform="rotate(-90 50 50)"
						/>
						<text x="50" y="56" textAnchor="middle" className="blk-gauge-value">
							{value}%
						</text>
					</svg>
					<span className="blk-gauge-label" {...editableProps(commitText)}>
						{block.text}
					</span>
				</div>
			);
		}
		case "timeline":
			if (editable) {
				return (
					<div className="blk-list editing" {...editableProps(commitItems(/\n/))}>
						{(block.items ?? []).join("\n")}
					</div>
				);
			}
			return (
				<ul className="blk-timeline">
					{(block.items ?? []).map((item, i) => (
						<li key={`${block.id}-${i}`}>{item}</li>
					))}
				</ul>
			);
		case "deco": {
			const asset = getDecoAsset(block.deco ?? "");
			if (!asset) return null;
			return (
				<div className="blk-deco">
					<DecoAssetView asset={asset} color={block.iconColor} />
				</div>
			);
		}
		case "shape": {
			const shape = block.shape ?? "rect";
			const tint = block.iconColor ? { color: block.iconColor } : undefined;
			if (shape === "line") return <div className="blk-shape-line" style={tint} />;
			if (shape === "line-double") return <div className="blk-shape-line double" style={tint} />;
			if (shape === "line-dotted") return <div className="blk-shape-line dotted" style={tint} />;
			if (shape === "octagon") return <div className="blk-shape-clip clip-octagon" style={tint} />;
			if (shape === "diamond") return <div className="blk-shape-clip clip-diamond" style={tint} />;
			if (shape === "arc") return <div className="blk-shape-arc" style={tint} />;
			if (shape === "circle") return <div className="blk-shape-circle" style={tint} />;
			if (shape === "badge")
				return (
					<span className="blk-shape-badge" style={tint} {...editableProps(commitText)}>
						{block.text}
					</span>
				);
			if (shape === "ribbon")
				return (
					<div className="blk-shape-ribbon" style={tint}>
						<span {...editableProps(commitText)}>{block.text}</span>
					</div>
				);
			if (shape === "wave")
				return (
					<svg viewBox="0 0 100 40" preserveAspectRatio="none" className="blk-shape-svg" style={tint} aria-hidden="true">
						<path d="M0 22 Q 12.5 4 25 22 T 50 22 T 75 22 T 100 22 V 40 H 0 Z" fill="currentColor" />
					</svg>
				);
			if (shape === "blob")
				return (
					<svg viewBox="0 0 200 200" preserveAspectRatio="none" className="blk-shape-svg" style={tint} aria-hidden="true">
						<path
							d="M45.7,-58.8C58.9,-49.7,69.2,-35.4,73.4,-19.3C77.6,-3.2,75.7,14.7,67.6,28.9C59.5,43.1,45.2,53.6,29.5,60.9C13.8,68.2,-3.3,72.3,-19.9,68.8C-36.4,65.3,-52.4,54.2,-62.2,39.1C-72,24,-75.6,4.9,-71.7,-12.1C-67.8,-29.1,-56.4,-44,-42.4,-53C-28.4,-62,-14.2,-65.1,1.2,-66.5C16.6,-68,33.1,-67.9,45.7,-58.8Z"
							transform="translate(100 100)"
							fill="currentColor"
						/>
					</svg>
				);
			if (shape === "triangle") return <div className="blk-shape-clip clip-triangle" style={tint} />;
			if (shape === "diagonal") return <div className="blk-shape-clip clip-diagonal" style={tint} />;
			if (shape === "halfcircle") return <div className="blk-shape-half" style={tint} />;
			if (shape === "hexagon") return <div className="blk-shape-clip clip-hexagon" style={tint} />;
			return <div className="blk-shape-rect" style={tint} />;
		}
	}
}
