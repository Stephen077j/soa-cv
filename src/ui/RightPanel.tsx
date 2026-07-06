import { useMemo, useRef, useState } from "react";
import { LucideIcon, searchLucide } from "../canvas/LucideIcon";
import { BrandIcon, searchBrands } from "../canvas/brandIcons";
import { searchIcons } from "../icons";
import { PRESET_PALETTES, generatePalettes, harmonize } from "../palette";
import { fileToCompressedDataURL } from "../photo";
import { useStore } from "../store";
import type { Block, Frame, PhotoShape, Section, TextAlign } from "../types";
import { ColorField } from "./ColorField";
import { FontPicker } from "./FontPicker";

const SWATCHES = ["#1A1D21", "#1F4E79", "#16A34A", "#E11D62", "#4F46E5", "#D97706"];
const ICON_FAV_KEY = "soa-cv:fav-icons";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<label className="prop-row">
			<span>{label}</span>
			{children}
		</label>
	);
}

function readIconFavs(): string[] {
	try {
		return JSON.parse(localStorage.getItem(ICON_FAV_KEY) ?? "[]");
	} catch {
		return [];
	}
}

/* ===== Sélecteur d'icônes (Lucide SVG + Emoji, recherche, favoris) ===== */

type IconLibTab = "lucide" | "brand" | "emoji" | "favs";

function iconPreview(lib: string, name: string) {
	if (lib === "lucide") return <LucideIcon name={name} size={17} />;
	if (lib === "brand") return <BrandIcon name={name} size={17} />;
	return name;
}

function IconPicker({ section, block }: { section: Section; block: Block }) {
	const { updateBlock } = useStore.getState();
	const [query, setQuery] = useState("");
	const [lib, setLib] = useState<IconLibTab>("lucide");
	const [favs, setFavs] = useState<string[]>(() => readIconFavs());

	const lucideResults = useMemo(() => searchLucide(query, 96), [query]);
	const brandResults = useMemo(() => searchBrands(query), [query]);
	const emojiResults = useMemo(() => searchIcons(query), [query]);

	const currentKey = `${block.iconLib ?? "emoji"}:${block.icon ?? ""}`;
	const toggleFav = () => {
		const next = favs.includes(currentKey)
			? favs.filter((f) => f !== currentKey)
			: [...favs, currentKey];
		localStorage.setItem(ICON_FAV_KEY, JSON.stringify(next));
		setFavs(next);
	};

	const pick = (iconLib: "lucide" | "brand" | "emoji", icon: string) =>
		updateBlock(section.id, block.id, { icon, iconLib });

	return (
		<>
			<div className="align-group">
				{(
					[
						["lucide", "SVG"],
						["brand", "Marques"],
						["emoji", "Emoji"],
						["favs", `★ (${favs.length})`],
					] as [IconLibTab, string][]
				).map(([key, label]) => (
					<button
						type="button"
						key={key}
						className={`align-btn${lib === key ? " active" : ""}`}
						onClick={() => setLib(key)}
					>
						{label}
					</button>
				))}
				<button type="button" className="align-btn" title="Icône actuelle en favori" onClick={toggleFav}>
					{favs.includes(currentKey) ? "★" : "☆"}
				</button>
			</div>
			<input
				className="search-input"
				placeholder="Recherche instantanée…"
				value={query}
				onChange={(e) => setQuery(e.target.value)}
			/>
			<div className="icon-grid">
				{lib === "lucide" &&
					lucideResults.map((name) => (
						<button
							type="button"
							key={name}
							className={`icon-cell${block.icon === name ? " active" : ""}`}
							title={name}
							onClick={() => pick("lucide", name)}
						>
							<LucideIcon name={name} size={17} />
						</button>
					))}
				{lib === "brand" &&
					brandResults.map((name) => (
						<button
							type="button"
							key={name}
							className={`icon-cell${block.icon === name ? " active" : ""}`}
							title={name}
							onClick={() => pick("brand", name)}
						>
							<BrandIcon name={name} size={17} />
						</button>
					))}
				{lib === "emoji" &&
					emojiResults.map((icon) => (
						<button
							type="button"
							key={`${icon.char}-${icon.name}`}
							className="icon-cell"
							title={icon.name}
							onClick={() => pick("emoji", icon.char)}
						>
							{icon.char}
						</button>
					))}
				{lib === "favs" &&
					favs.map((key) => {
						const l = key.slice(0, key.indexOf(":"));
						const name = key.slice(key.indexOf(":") + 1);
						return (
							<button
								type="button"
								key={key}
								className="icon-cell"
								title={name}
								onClick={() => pick(l as "lucide" | "brand" | "emoji", name)}
							>
								{iconPreview(l, name)}
							</button>
						);
					})}
			</div>
		</>
	);
}

/* ===== Contrôles par type de bloc ===== */

function BlockControls({ section, block }: { section: Section; block: Block }) {
	const { updateBlock } = useStore.getState();
	const fileRef = useRef<HTMLInputElement>(null);

	switch (block.kind) {
		case "photo":
			return (
				<div className="prop-group">
					<span className="prop-group-label">Photo</span>
					<div className="action-row">
						<button type="button" className="btn" onClick={() => fileRef.current?.click()}>
							{block.src ? "Changer la photo" : "Importer une photo"}
						</button>
						{block.src && (
							<button
								type="button"
								className="btn btn-danger"
								onClick={() => updateBlock(section.id, block.id, { src: undefined })}
							>
								Retirer
							</button>
						)}
					</div>
					<p className="hint">Glissez une image sur le canvas ou collez-la (⌘V) — molette = zoom.</p>
					<input
						ref={fileRef}
						type="file"
						accept="image/*"
						hidden
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f)
								fileToCompressedDataURL(f)
									.then((src) => updateBlock(section.id, block.id, { src }))
									.catch(() => window.alert("Impossible de lire cette image."));
							e.target.value = "";
						}}
					/>
					<Row label="Forme">
						<div className="align-group">
							{(
								[
									["circle", "◯", "Cercle / ellipse"],
									["rounded", "▢", "Coins arrondis"],
									["square", "□", "Rectangle"],
									["hexagon", "⬡", "Hexagone"],
									["octagon", "⯃", "Octogone"],
									["blob", "🫧", "Forme organique"],
									["drop", "💧", "Goutte"],
									["wave", "〰", "Forme ondulée"],
									["polaroid", "🖼", "Polaroïd"],
									["asymmetric", "◪", "Découpe asymétrique"],
								] as [PhotoShape, string, string][]
							).map(([s, glyph, title]) => (
								<button
									type="button"
									key={s}
									className={`align-btn${(block.shape ?? "circle") === s ? " active" : ""}`}
									title={title}
									onClick={() => updateBlock(section.id, block.id, { shape: s })}
								>
									{glyph}
								</button>
							))}
						</div>
					</Row>
					<Row label="Zoom">
						<input
							type="range"
							min={1}
							max={3}
							step={0.05}
							value={block.zoom ?? 1}
							onChange={(e) => updateBlock(section.id, block.id, { zoom: Number(e.target.value) })}
						/>
					</Row>
					<Row label="Décaler X">
						<input
							type="range"
							min={-50}
							max={50}
							value={block.offsetX ?? 0}
							onChange={(e) => updateBlock(section.id, block.id, { offsetX: Number(e.target.value) })}
						/>
					</Row>
					<Row label="Décaler Y">
						<input
							type="range"
							min={-50}
							max={50}
							value={block.offsetY ?? 0}
							onChange={(e) => updateBlock(section.id, block.id, { offsetY: Number(e.target.value) })}
						/>
					</Row>
					<Row label="Retourner">
						<div className="align-group">
							<button
								type="button"
								className={`align-btn${block.flipH ? " active" : ""}`}
								title="Retourner horizontalement"
								onClick={() => updateBlock(section.id, block.id, { flipH: !block.flipH })}
							>
								⇋
							</button>
							<button
								type="button"
								className={`align-btn${block.flipV ? " active" : ""}`}
								title="Retourner verticalement"
								onClick={() => updateBlock(section.id, block.id, { flipV: !block.flipV })}
							>
								⇅
							</button>
						</div>
					</Row>
					<Row label="Luminosité">
						<input
							type="range"
							min={50}
							max={150}
							value={block.brightness ?? 100}
							onChange={(e) => updateBlock(section.id, block.id, { brightness: Number(e.target.value) })}
						/>
						<em>{block.brightness ?? 100}%</em>
					</Row>
					<Row label="Contraste">
						<input
							type="range"
							min={50}
							max={150}
							value={block.contrast ?? 100}
							onChange={(e) => updateBlock(section.id, block.id, { contrast: Number(e.target.value) })}
						/>
						<em>{block.contrast ?? 100}%</em>
					</Row>
					<Row label="Saturation">
						<input
							type="range"
							min={0}
							max={200}
							value={block.saturate ?? 100}
							onChange={(e) => updateBlock(section.id, block.id, { saturate: Number(e.target.value) })}
						/>
						<em>{block.saturate ?? 100}%</em>
					</Row>
					<button
						type="button"
						className="btn btn-xs"
						onClick={() =>
							updateBlock(section.id, block.id, {
								brightness: 100,
								contrast: 100,
								saturate: 100,
								flipH: false,
								flipV: false,
							})
						}
					>
						Réinitialiser les réglages
					</button>
				</div>
			);
		case "icon":
			return (
				<div className="prop-group">
					<span className="prop-group-label">Icône</span>
					<IconPicker section={section} block={block} />
					<Row label="Taille">
						<input
							type="range"
							min={12}
							max={64}
							value={block.iconSize ?? 18}
							onChange={(e) => updateBlock(section.id, block.id, { iconSize: Number(e.target.value) })}
						/>
						<em>{block.iconSize ?? 18}px</em>
					</Row>
					{(block.iconLib ?? "emoji") === "lucide" && (
						<>
							<Row label="Couleur">
								<ColorField
									value={block.iconColor ?? "#1c2028"}
									onChange={(c) => updateBlock(section.id, block.id, { iconColor: c })}
									onClear={() => updateBlock(section.id, block.id, { iconColor: undefined })}
								/>
							</Row>
							<Row label="Contour">
								<input
									type="range"
									min={1}
									max={3.5}
									step={0.25}
									value={block.iconStroke ?? 2}
									onChange={(e) => updateBlock(section.id, block.id, { iconStroke: Number(e.target.value) })}
								/>
								<em>{block.iconStroke ?? 2}</em>
							</Row>
						</>
					)}
					<Row label="Rotation">
						<input
							type="range"
							min={-180}
							max={180}
							value={block.iconRotation ?? 0}
							onChange={(e) => updateBlock(section.id, block.id, { iconRotation: Number(e.target.value) })}
						/>
						<em>{block.iconRotation ?? 0}°</em>
					</Row>
				</div>
			);
		case "rating":
		case "dots":
			return (
				<div className="prop-group">
					<span className="prop-group-label">{block.kind === "rating" ? "Étoiles" : "Points"}</span>
					<Row label="Niveau">
						<input
							type="range"
							min={0}
							max={5}
							value={block.value ?? 3}
							onChange={(e) => updateBlock(section.id, block.id, { value: Number(e.target.value) })}
						/>
						<em>{block.value ?? 3}/5</em>
					</Row>
				</div>
			);
		case "bar":
		case "gauge":
			return (
				<div className="prop-group">
					<span className="prop-group-label">{block.kind === "bar" ? "Barre" : "Jauge"}</span>
					<Row label="Valeur">
						<input
							type="range"
							min={0}
							max={100}
							value={block.value ?? 50}
							onChange={(e) => updateBlock(section.id, block.id, { value: Number(e.target.value) })}
						/>
						<em>{block.value ?? 50}%</em>
					</Row>
				</div>
			);
		case "list":
			return (
				<div className="prop-group">
					<span className="prop-group-label">Style de liste</span>
					<div className="align-group">
						{(
							[
								["disc", "●"],
								["square", "■"],
								["diamond", "◆"],
								["star", "★"],
								["check", "✓"],
								["decimal", "1."],
							] as [NonNullable<Block["listStyle"]>, string][]
						).map(([s, glyph]) => (
							<button
								type="button"
								key={s}
								className={`align-btn${(block.listStyle ?? "disc") === s ? " active" : ""}`}
								onClick={() => updateBlock(section.id, block.id, { listStyle: s })}
							>
								{glyph}
							</button>
						))}
					</div>
					<p className="hint">Appuyez sur Entrée dans la liste pour créer automatiquement une nouvelle ligne.</p>
				</div>
			);
		case "qrcode":
			return (
				<div className="prop-group">
					<span className="prop-group-label">QR Code</span>
					<Row label="URL">
						<input
							type="text"
							value={block.text ?? ""}
							onChange={(e) => updateBlock(section.id, block.id, { text: e.target.value })}
							placeholder="https://…"
						/>
					</Row>
				</div>
			);
		case "deco":
			return (
				<div className="prop-group">
					<span className="prop-group-label">Illustration</span>
					<Row label="Couleur">
						<ColorField
							value={block.iconColor ?? "#5E8B6E"}
							onChange={(c) => updateBlock(section.id, block.id, { iconColor: c })}
						/>
					</Row>
					<p className="hint">Redimensionnez et pivotez librement via le cadre.</p>
				</div>
			);
		case "shape":
			return (
				<div className="prop-group">
					<span className="prop-group-label">Forme</span>
					<Row label="Couleur">
						<ColorField
							value={block.iconColor ?? "#4F46E5"}
							onChange={(c) => updateBlock(section.id, block.id, { iconColor: c })}
							onClear={() => updateBlock(section.id, block.id, { iconColor: undefined })}
						/>
					</Row>
					<p className="hint">Sans couleur, la forme suit la couleur d'accent du thème.</p>
				</div>
			);
		default:
			return null;
	}
}

/* ===== Panneau Page (rien de sélectionné) ===== */

function PagePanel() {
	const cv = useStore((s) => s.cv)!;
	const { setTheme, setPrimary } = useStore.getState();
	const [batch, setBatch] = useState(0);
	const generated = useMemo(() => generatePalettes(cv.theme.primary, batch, 12), [cv.theme.primary, batch]);
	return (
		<aside className="panel">
			<h3 className="panel-title">Page</h3>

			<div className="prop-group">
				<span className="prop-group-label">Couleur d'accent</span>
				<div className="swatches">
					{SWATCHES.map((c) => (
						<button
							type="button"
							key={c}
							className={`swatch${cv.theme.primary === c ? " active" : ""}`}
							style={{ background: c }}
							onClick={() => setPrimary(c)}
							title={c}
						/>
					))}
					<ColorField value={cv.theme.primary} onChange={setPrimary} />
				</div>
			</div>

			<div className="prop-group">
				<span className="prop-group-label">Typographie</span>
				<Row label="Titres">
					<FontPicker value={cv.theme.fontHeading} onChange={(v) => setTheme({ fontHeading: v })} />
				</Row>
				<Row label="Texte">
					<FontPicker value={cv.theme.fontBody} onChange={(v) => setTheme({ fontBody: v })} />
				</Row>
				<Row label="Corps">
					<input
						type="range"
						min={10}
						max={17}
						value={cv.theme.baseSize}
						onChange={(e) => setTheme({ baseSize: Number(e.target.value) })}
					/>
					<em>{cv.theme.baseSize}px</em>
				</Row>
				<Row label="Interligne">
					<input
						type="range"
						min={1.2}
						max={2}
						step={0.05}
						value={cv.theme.lineHeight}
						onChange={(e) => setTheme({ lineHeight: Number(e.target.value) })}
					/>
					<em>{cv.theme.lineHeight.toFixed(2)}</em>
				</Row>
			</div>

			<div className="prop-group">
				<div className="group-head">
					<span className="prop-group-label">Palettes harmonieuses</span>
					<button
						type="button"
						className="btn btn-xs"
						title="Générer d'autres palettes à partir de l'accent"
						onClick={() => setBatch((b) => b + 1)}
					>
						🎲 Régénérer
					</button>
				</div>
				<div className="action-row">
					<button
						type="button"
						className="btn btn-xs"
						title="Texte et gris harmonisés avec la couleur d'accent"
						onClick={() => setTheme(harmonize(cv.theme.primary))}
					>
						✨ Harmoniser
					</button>
				</div>
				<div className="palette-row">
					{generated.map((p) => (
						<button
							type="button"
							key={`${p.name}-${p.primary}`}
							className="palette-chip"
							title={p.name}
							onClick={() =>
								setTheme({ primary: p.primary, text: p.text, muted: p.muted, pageBackground: p.page })
							}
						>
							<span style={{ background: p.primary }} />
							<span style={{ background: p.muted }} />
							<span style={{ background: p.page }} />
							<em>{p.name}</em>
						</button>
					))}
				</div>
				<span className="colorfield-label">Prédéfinies</span>
				<div className="palette-row">
					{PRESET_PALETTES.map((p) => (
						<button
							type="button"
							key={p.name}
							className="palette-chip"
							title={p.name}
							onClick={() =>
								setTheme({ primary: p.primary, text: p.text, muted: p.muted, pageBackground: p.page })
							}
						>
							<span style={{ background: p.primary }} />
							<span style={{ background: p.muted }} />
							<span style={{ background: p.page }} />
							<em>{p.name}</em>
						</button>
					))}
				</div>
			</div>

			<div className="prop-group">
				<span className="prop-group-label">Fond de page</span>
				<Row label="Couleur">
					<ColorField
						value={cv.theme.pageBackground}
						onChange={(c) => setTheme({ pageBackground: c })}
					/>
				</Row>
				<span className="colorfield-label">Motif de fond</span>
				<div className="action-row">
					{(
						[
							["", "Aucun"],
							["dots", "Points"],
							["grid", "Grille"],
							["wash", "Dégradé"],
							["wave", "Vague"],
							["blobs", "Blobs"],
						] as [string, string][]
					).map(([preset, label]) => {
						const active = cv.decor.some((d) => d.bg)
							? preset !== ""
							: preset === "";
						return (
							<button
								type="button"
								key={preset || "none"}
								className={`btn btn-xs${active && preset ? " btn-primary" : ""}`}
								onClick={() => useStore.getState().setBackgroundPattern(preset || null)}
							>
								{label}
							</button>
						);
					})}
				</div>
			</div>

			<p className="hint">
				Double-clic : éditer un bloc (ou remplacer une photo) · ⇧+clic : multi-sélection ·
				clic droit : menu contextuel · glissez/collez une image sur le canvas ou sur une photo.
			</p>
		</aside>
	);
}

/* ===== Panneau multi-sélection ===== */

function MultiPanel({ count }: { count: number }) {
	const cv = useStore((s) => s.cv)!;
	const selected = useStore((s) => s.selected);
	const {
		alignSelected,
		autoLayout,
		matchSize,
		removeSelected,
		duplicateSelected,
		groupSelected,
		ungroupSelected,
	} = useStore.getState();
	const [gap, setGap] = useState(12);
	// La sélection forme-t-elle déjà un groupe complet ?
	const selFrames = cv.frames.filter((f) => selected.includes(f.id));
	const groups = new Set(selFrames.map((f) => f.group));
	const isGroup = groups.size === 1 && !groups.has(undefined);
	return (
		<aside className="panel">
			<h3 className="panel-title">{count} blocs sélectionnés{isGroup ? " (groupe)" : ""}</h3>
			<div className="prop-group">
				<span className="prop-group-label">Groupe</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={groupSelected} disabled={isGroup}>
						🔗 Grouper
					</button>
					<button type="button" className="btn" onClick={ungroupSelected} disabled={!selFrames.some((f) => f.group)}>
						Dégrouper
					</button>
				</div>
			</div>
			<div className="prop-group">
				<span className="prop-group-label">Auto Layout (ranger)</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={() => autoLayout("vertical", gap)}>
						⭳ Colonne
					</button>
					<button type="button" className="btn" onClick={() => autoLayout("horizontal", gap)}>
						⭲ Ligne
					</button>
				</div>
				<label className="prop-row">
					<span>Espacement</span>
					<input
						type="range"
						min={0}
						max={48}
						value={gap}
						onChange={(e) => setGap(Number(e.target.value))}
					/>
					<em>{gap}px</em>
				</label>
			</div>
			<div className="prop-group">
				<span className="prop-group-label">Uniformiser la taille</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={() => matchSize("width")}>Même largeur</button>
					<button type="button" className="btn" onClick={() => matchSize("height")}>Même hauteur</button>
				</div>
			</div>
			<div className="prop-group">
				<span className="prop-group-label">Aligner</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={() => alignSelected("left")}>⇤ Gauche</button>
					<button type="button" className="btn" onClick={() => alignSelected("center")}>↔ Centre</button>
					<button type="button" className="btn" onClick={() => alignSelected("right")}>⇥ Droite</button>
					<button type="button" className="btn" onClick={() => alignSelected("top")}>⤒ Haut</button>
					<button type="button" className="btn" onClick={() => alignSelected("middle")}>↕ Milieu</button>
					<button type="button" className="btn" onClick={() => alignSelected("bottom")}>⤓ Bas</button>
				</div>
			</div>
			<div className="prop-group">
				<span className="prop-group-label">Distribuer (espacement égal)</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={() => alignSelected("dist-h")}>Horizontalement</button>
					<button type="button" className="btn" onClick={() => alignSelected("dist-v")}>Verticalement</button>
				</div>
			</div>
			<div className="prop-group">
				<span className="prop-group-label">Actions</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={duplicateSelected}>Dupliquer</button>
					<button type="button" className="btn btn-danger" onClick={removeSelected}>Supprimer</button>
				</div>
			</div>
		</aside>
	);
}

/* ===== Panneau bloc sélectionné ===== */

function FramePanel({ frame, section }: { frame: Frame; section: Section }) {
	const cv = useStore((s) => s.cv)!;
	const {
		updateFrame,
		updateFrameStyle,
		removeSelected,
		duplicateSelected,
		reorderFrame,
		toggleLock,
		toggleHide,
		alignToPage,
		copyStyle,
		pasteStyle,
		applyTextStyle,
	} = useStore.getState();
	const hasCopiedStyle = useStore((s) => s.copiedStyle !== null);
	const style = frame.style ?? {};
	const num = (v: string) => (Number.isFinite(Number(v)) ? Number(v) : 0);

	return (
		<aside className="panel">
			<h3 className="panel-title">{section.title}</h3>

			<div className="prop-group">
				<span className="prop-group-label">Position & taille</span>
				<div className="prop-grid">
					{(["x", "y", "w", "h"] as const).map((key) => (
						<label key={key} className="prop-mini">
							<span>{{ x: "X", y: "Y", w: "L", h: "H" }[key]}</span>
							<input
								type="number"
								value={Math.round(frame[key])}
								onChange={(e) => updateFrame(frame.id, { [key]: num(e.target.value) }, true)}
							/>
						</label>
					))}
					<label className="prop-mini">
						<span>P</span>
						<input
							type="number"
							min={1}
							max={cv.pages}
							value={(frame.page ?? 0) + 1}
							onChange={(e) =>
								updateFrame(
									frame.id,
									{ page: Math.max(0, Math.min(cv.pages - 1, num(e.target.value) - 1)) },
									true,
								)
							}
						/>
					</label>
					<label className="prop-mini">
						<span>↻</span>
						<input
							type="number"
							value={style.rotation ?? 0}
							onChange={(e) => updateFrameStyle(frame.id, { rotation: num(e.target.value) })}
						/>
					</label>
				</div>
				<Row label="Sur la page">
					<div className="align-group">
						<button type="button" className="align-btn" title="Aligner à gauche" onClick={() => alignToPage(frame.id, "left")}>⇤</button>
						<button type="button" className="align-btn" title="Centrer" onClick={() => alignToPage(frame.id, "center")}>↔</button>
						<button type="button" className="align-btn" title="Aligner à droite" onClick={() => alignToPage(frame.id, "right")}>⇥</button>
						<button type="button" className="align-btn" title="En haut" onClick={() => alignToPage(frame.id, "top")}>⤒</button>
						<button type="button" className="align-btn" title="Au milieu" onClick={() => alignToPage(frame.id, "middle")}>↕</button>
						<button type="button" className="align-btn" title="En bas" onClick={() => alignToPage(frame.id, "bottom")}>⤓</button>
					</div>
				</Row>
				<Row label="Opacité">
					<input
						type="range"
						min={10}
						max={100}
						value={style.opacity ?? 100}
						onChange={(e) => updateFrameStyle(frame.id, { opacity: Number(e.target.value) })}
					/>
					<em>{style.opacity ?? 100}%</em>
				</Row>
				<Row label="Ancrage ↔">
					<div className="align-group">
						{(
							[
								["left", "⇤", "À gauche"],
								["center", "↔", "Centré"],
								["right", "⇥", "À droite"],
								["stretch", "⇔", "Étiré"],
							] as [NonNullable<Frame["constraintX"]>, string, string][]
						).map(([c, glyph, title]) => (
							<button
								type="button"
								key={c}
								className={`align-btn${(frame.constraintX ?? "left") === c ? " active" : ""}`}
								title={`${title} au changement de format`}
								onClick={() => updateFrame(frame.id, { constraintX: c }, true)}
							>
								{glyph}
							</button>
						))}
					</div>
				</Row>
				<Row label="Ancrage ↕">
					<div className="align-group">
						{(
							[
								["top", "⤒", "En haut"],
								["center", "↕", "Centré"],
								["bottom", "⤓", "En bas"],
							] as [NonNullable<Frame["constraintY"]>, string, string][]
						).map(([c, glyph, title]) => (
							<button
								type="button"
								key={c}
								className={`align-btn${(frame.constraintY ?? "top") === c ? " active" : ""}`}
								title={`${title} au changement de format`}
								onClick={() => updateFrame(frame.id, { constraintY: c }, true)}
							>
								{glyph}
							</button>
						))}
					</div>
				</Row>
			</div>

			{section.blocks.some((b) => b.kind === "title" || b.kind === "text") && (
				<div className="prop-group">
					<span className="prop-group-label">Style de texte global</span>
					<Row label="Style">
						<select
							value={frame.textStyleId ?? ""}
							onChange={(e) => applyTextStyle(frame.id, e.target.value || null)}
						>
							<option value="">Aucun (libre)</option>
							{(cv.textStyles ?? []).map((ts) => (
								<option key={ts.id} value={ts.id}>
									{ts.name}
								</option>
							))}
						</select>
					</Row>
					{frame.textStyleId && (
						<>
							<p className="hint" style={{ margin: 0 }}>
								Lié. « Mettre à jour » applique la mise en forme de ce bloc à tous les blocs du même
								style.
							</p>
							<div className="action-row">
								<button
									type="button"
									className="btn btn-xs btn-primary"
									onClick={() => useStore.getState().updateStyleFromFrame(frame.id)}
								>
									Mettre à jour le style
								</button>
								<button
									type="button"
									className="btn btn-xs"
									onClick={() => applyTextStyle(frame.id, null)}
								>
									Détacher
								</button>
							</div>
						</>
					)}
				</div>
			)}

			<div className="prop-group">
				<span className="prop-group-label">Texte</span>
				<Row label="Police">
					<FontPicker
						value={style.fontFamily ?? cv.theme.fontBody}
						onChange={(v) => updateFrameStyle(frame.id, { fontFamily: v })}
					/>
				</Row>
				<Row label="Taille">
					<input
						type="range"
						min={9}
						max={40}
						value={style.fontSize ?? cv.theme.baseSize}
						onChange={(e) => updateFrameStyle(frame.id, { fontSize: Number(e.target.value) })}
					/>
					<em>{style.fontSize ?? cv.theme.baseSize}px</em>
				</Row>
				<Row label="Style">
					<div className="align-group">
						<button
							type="button"
							className={`align-btn${style.bold ? " active" : ""}`}
							onClick={() => updateFrameStyle(frame.id, { bold: !style.bold })}
						>
							<b>G</b>
						</button>
						<button
							type="button"
							className={`align-btn${style.italic ? " active" : ""}`}
							onClick={() => updateFrameStyle(frame.id, { italic: !style.italic })}
						>
							<i>I</i>
						</button>
						<button
							type="button"
							className={`align-btn${style.underline ? " active" : ""}`}
							onClick={() => updateFrameStyle(frame.id, { underline: !style.underline })}
						>
							<u>S</u>
						</button>
						<button
							type="button"
							className={`align-btn${style.uppercase ? " active" : ""}`}
							onClick={() => updateFrameStyle(frame.id, { uppercase: !style.uppercase })}
						>
							AA
						</button>
					</div>
				</Row>
				<Row label="Alignement">
					<div className="align-group">
						{(["left", "center", "right", "justify"] as TextAlign[]).map((a) => (
							<button
								type="button"
								key={a}
								className={`align-btn${(style.align ?? "left") === a ? " active" : ""}`}
								onClick={() => updateFrameStyle(frame.id, { align: a })}
							>
								{a === "left" ? "⬅" : a === "center" ? "↔" : a === "right" ? "➡" : "☰"}
							</button>
						))}
					</div>
				</Row>
				<Row label="Interligne">
					<input
						type="range"
						min={1}
						max={2.4}
						step={0.05}
						value={style.lineHeight ?? cv.theme.lineHeight}
						onChange={(e) => updateFrameStyle(frame.id, { lineHeight: Number(e.target.value) })}
					/>
				</Row>
				<Row label="Espacement">
					<input
						type="range"
						min={0}
						max={6}
						step={0.5}
						value={style.letterSpacing ?? 0}
						onChange={(e) => updateFrameStyle(frame.id, { letterSpacing: Number(e.target.value) })}
					/>
					<em>{style.letterSpacing ?? 0}px</em>
				</Row>
				<Row label="Couleur">
					<ColorField
						value={style.color ?? cv.theme.text}
						onChange={(c) => updateFrameStyle(frame.id, { color: c })}
						onClear={() => updateFrameStyle(frame.id, { color: undefined })}
					/>
				</Row>
				<Row label="Titre visible">
					<input
						type="checkbox"
						checked={!style.hideTitle}
						onChange={(e) => updateFrameStyle(frame.id, { hideTitle: !e.target.checked })}
					/>
				</Row>
			</div>

			{!style.hideTitle && (
				<div className="prop-group">
					<span className="prop-group-label">Style de titre</span>
					<div className="align-group">
						{(
							[
								["default", "Filet"],
								["bar", "Barre"],
								["band", "Bande"],
								["underline", "Souligné"],
								["boxed", "Encadré"],
								["plain", "Simple"],
							] as [string, string][]
						).map(([key, label]) => (
							<button
								type="button"
								key={key}
								className={`align-btn${(style.titleStyle ?? "default") === key ? " active" : ""}`}
								onClick={() => updateFrameStyle(frame.id, { titleStyle: key as never })}
							>
								{label}
							</button>
						))}
					</div>
				</div>
			)}

			<div className="prop-group">
				<span className="prop-group-label">Apparence</span>
				<Row label="Fond">
					<ColorField
						value={style.background ?? "#ffffff"}
						onChange={(c) => updateFrameStyle(frame.id, { background: c, gradient: undefined })}
						onClear={() => updateFrameStyle(frame.id, { background: undefined, gradient: undefined })}
					/>
				</Row>
				<Row label="Dégradé">
					<input
						type="checkbox"
						checked={Boolean(style.gradient)}
						onChange={(e) =>
							updateFrameStyle(frame.id, {
								gradient: e.target.checked
									? { from: cv.theme.primary, to: "#FFFFFF", angle: 135 }
									: undefined,
							})
						}
					/>
				</Row>
				{style.gradient && (
					<>
						<Row label="De">
							<ColorField
								value={style.gradient.from}
								onChange={(c) => updateFrameStyle(frame.id, { gradient: { ...style.gradient!, from: c } })}
							/>
						</Row>
						<Row label="Vers">
							<ColorField
								value={style.gradient.to}
								onChange={(c) => updateFrameStyle(frame.id, { gradient: { ...style.gradient!, to: c } })}
							/>
						</Row>
						<Row label="Angle">
							<input
								type="range"
								min={0}
								max={360}
								value={style.gradient.angle}
								onChange={(e) =>
									updateFrameStyle(frame.id, {
										gradient: { ...style.gradient!, angle: Number(e.target.value) },
									})
								}
							/>
							<em>{style.gradient.angle}°</em>
						</Row>
					</>
				)}
				<Row label="Bordure">
					<input
						type="range"
						min={0}
						max={6}
						value={style.borderWidth ?? 0}
						onChange={(e) => updateFrameStyle(frame.id, { borderWidth: Number(e.target.value) })}
					/>
					<em>{style.borderWidth ?? 0}px</em>
				</Row>
				{(style.borderWidth ?? 0) > 0 && (
					<>
						<Row label="Style">
							<select
								value={style.borderStyle ?? "solid"}
								onChange={(e) =>
									updateFrameStyle(frame.id, {
										borderStyle: e.target.value as "solid" | "dashed" | "dotted",
									})
								}
							>
								<option value="solid">Pleine</option>
								<option value="dashed">Tirets</option>
								<option value="dotted">Points</option>
							</select>
						</Row>
						<Row label="Couleur">
							<ColorField
								value={style.borderColor ?? cv.theme.primary}
								onChange={(c) => updateFrameStyle(frame.id, { borderColor: c })}
							/>
						</Row>
					</>
				)}
				<Row label="Rayon">
					<input
						type="range"
						min={0}
						max={60}
						value={style.radius ?? 0}
						onChange={(e) => updateFrameStyle(frame.id, { radius: Number(e.target.value) })}
					/>
					<em>{style.radius ?? 0}px</em>
				</Row>
				<Row label="Marge int.">
					<input
						type="range"
						min={0}
						max={32}
						value={style.padding ?? 6}
						onChange={(e) => updateFrameStyle(frame.id, { padding: Number(e.target.value) })}
					/>
					<em>{style.padding ?? 6}px</em>
				</Row>
				<Row label="Ombre">
					<input
						type="checkbox"
						checked={Boolean(style.shadow)}
						onChange={(e) => updateFrameStyle(frame.id, { shadow: e.target.checked })}
					/>
				</Row>
			</div>

			{section.blocks.map((block) => (
				<BlockControls key={block.id} section={section} block={block} />
			))}

			{frame.componentId && (
				<div className="prop-group">
					<span className="prop-group-label">🧩 Composant lié</span>
					<p className="hint">
						Modifiez cette instance, puis synchronisez la définition et toutes les autres copies.
					</p>
					<div className="action-row">
						<button
							type="button"
							className="btn btn-primary"
							onClick={() => {
								useStore.getState().updateComponentInstances(frame.id);
								window.alert("Composant et instances mis à jour ✓");
							}}
						>
							Mettre à jour les instances
						</button>
						<button type="button" className="btn" onClick={() => useStore.getState().detachInstance(frame.id)}>
							Détacher
						</button>
					</div>
				</div>
			)}

			<div className="prop-group">
				<span className="prop-group-label">Actions</span>
				<div className="action-row">
					<button type="button" className="btn" onClick={duplicateSelected}>Dupliquer</button>
					<button type="button" className="btn" title="Copier le style" onClick={() => copyStyle(frame.id)}>
						🖌 Copier le style
					</button>
					<button type="button" className="btn" disabled={!hasCopiedStyle} onClick={pasteStyle}>
						Coller le style
					</button>
					<button
						type="button"
						className="btn"
						title="Enregistrer ce bloc comme composant réutilisable"
						onClick={() => {
							const name = window.prompt("Nom du composant :", section.title);
							if (name) {
								useStore.getState().saveAsComponent(name.trim());
								window.alert("Composant enregistré ! Retrouvez-le dans l'onglet Composants.");
							}
						}}
					>
						🧩 Transformer en composant
					</button>
					<button type="button" className="btn" onClick={() => toggleLock(frame.id)}>
						{frame.locked ? "Déverrouiller" : "Verrouiller"}
					</button>
					<button type="button" className="btn" onClick={() => toggleHide(frame.id)}>
						{frame.hidden ? "Afficher" : "Masquer"}
					</button>
					<button type="button" className="btn" onClick={() => reorderFrame(frame.id, "front")}>
						Premier plan
					</button>
					<button type="button" className="btn" onClick={() => reorderFrame(frame.id, 1)}>Avancer</button>
					<button type="button" className="btn" onClick={() => reorderFrame(frame.id, -1)}>Reculer</button>
					<button type="button" className="btn" onClick={() => reorderFrame(frame.id, "back")}>
						Arrière-plan
					</button>
					<button type="button" className="btn btn-danger" onClick={removeSelected}>Supprimer</button>
				</div>
			</div>
		</aside>
	);
}

export function RightPanel() {
	const cv = useStore((s) => s.cv);
	const selected = useStore((s) => s.selected);
	if (!cv) return null;

	if (selected.length > 1) return <MultiPanel count={selected.length} />;

	const frame = cv.frames.find((f) => f.id === selected[0]);
	const section = frame && cv.sections.find((s) => s.id === frame.ref);
	if (!frame || !section) return <PagePanel />;
	return <FramePanel frame={frame} section={section} />;
}
