import { useState } from "react";
import { DecoAssetView } from "../canvas/DecoAssetView";
import { DECO_CATEGORIES, searchDeco } from "../decoAssets";
import { DECO_COMPOSITIONS, DECO_COMP_GROUPS } from "../decoCompositions";
import { RICH_COMPONENT_GROUPS } from "../richComponents";
import { deleteComponent, listComponents, listUserTemplates, deleteUserTemplate } from "../storage";
import type { ElementKind } from "../store";
import { useStore } from "../store";
import { TEMPLATE_CATEGORIES, searchTemplates } from "../templates";
import type { Block, FrameStyle, Section, SectionType, Theme } from "../types";
import { uid } from "../types";

type ComponentSpec = { section: Section; w: number; h: number; style?: FrameStyle };

const mkBlock = (kind: Block["kind"], extra?: Partial<Block>): Block => ({ id: uid(), kind, ...extra });

// Composants texte prêts à l'emploi (construits à la volée).
const TEXT_PRESETS: { label: string; icon: string; build: () => ComponentSpec }[] = [
	{
		label: "Titre H1",
		icon: "H1",
		build: () => ({
			section: { id: uid(), type: "custom", title: "Titre", blocks: [mkBlock("title", { text: "Titre principal" })] },
			w: 420,
			h: 54,
			style: { hideTitle: true, fontSize: 30, bold: true },
		}),
	},
	{
		label: "Titre H2",
		icon: "H2",
		build: () => ({
			section: { id: uid(), type: "custom", title: "Titre", blocks: [mkBlock("title", { text: "Sous-titre de section" })] },
			w: 380,
			h: 42,
			style: { hideTitle: true, fontSize: 22, bold: true },
		}),
	},
	{
		label: "Sous-titre",
		icon: "S",
		build: () => ({
			section: { id: uid(), type: "custom", title: "Sous-titre", blocks: [mkBlock("text", { text: "Sous-titre descriptif" })] },
			w: 340,
			h: 32,
			style: { hideTitle: true, fontSize: 16, italic: true },
		}),
	},
	{
		label: "Paragraphe",
		icon: "¶",
		build: () => ({
			section: { id: uid(), type: "custom", title: "Paragraphe", blocks: [mkBlock("text", { text: "Rédigez ici votre paragraphe. Double-cliquez pour éditer." })] },
			w: 360,
			h: 80,
			style: { hideTitle: true },
		}),
	},
	{
		label: "Citation",
		icon: "❝",
		build: () => ({
			section: { id: uid(), type: "custom", title: "Citation", blocks: [mkBlock("quote", { text: "Une citation ou une recommandation forte." })] },
			w: 320,
			h: 90,
			style: { hideTitle: true },
		}),
	},
	{
		label: "Liste à puces",
		icon: "•",
		build: () => ({
			section: {
				id: uid(),
				type: "custom",
				title: "Liste",
				blocks: [mkBlock("list", { items: ["Premier élément", "Deuxième élément", "Troisième élément"], listStyle: "disc" })],
			},
			w: 320,
			h: 90,
			style: { hideTitle: true },
		}),
	},
	{
		label: "Liste numérotée",
		icon: "1.",
		build: () => ({
			section: {
				id: uid(),
				type: "custom",
				title: "Liste",
				blocks: [mkBlock("list", { items: ["Première étape", "Deuxième étape", "Troisième étape"], listStyle: "decimal" })],
			},
			w: 320,
			h: 90,
			style: { hideTitle: true },
		}),
	},
];

const ADDABLE: { type: SectionType; label: string; icon: string }[] = [
	{ type: "profile", label: "Profil", icon: "🪪" },
	{ type: "experience", label: "Expérience", icon: "💼" },
	{ type: "education", label: "Formation", icon: "🎓" },
	{ type: "skills", label: "Compétences", icon: "⚡" },
	{ type: "languages", label: "Langues", icon: "🗣" },
	{ type: "certifications", label: "Certifications", icon: "📜" },
	{ type: "projects", label: "Projets", icon: "🛠" },
	{ type: "publications", label: "Publications", icon: "📰" },
	{ type: "awards", label: "Récompenses", icon: "🏆" },
	{ type: "volunteer", label: "Bénévolat", icon: "🤲" },
	{ type: "interests", label: "Centres d'intérêt", icon: "🎨" },
	{ type: "references", label: "Références", icon: "👤" },
	{ type: "social", label: "Réseaux sociaux", icon: "🔗" },
	{ type: "contact", label: "Contact", icon: "✉" },
	{ type: "portfolio", label: "Portfolio + QR", icon: "🔳" },
	{ type: "custom", label: "Texte libre", icon: "✏" },
];

const ELEMENT_GROUPS: { group: string; items: { kind: ElementKind; label: string; icon: string }[] }[] = [
	{
		group: "Contenu",
		items: [
			{ kind: "photo", label: "Photo", icon: "📷" },
			{ kind: "profileCard", label: "Carte de profil", icon: "🪪" },
			{ kind: "card", label: "Encadré", icon: "▣" },
			{ kind: "quote", label: "Citation", icon: "❝" },
			{ kind: "stat", label: "Chiffre clé (KPI)", icon: "＃" },
			{ kind: "icon", label: "Icône + texte", icon: "⭐" },
			{ kind: "qrcode", label: "QR Code", icon: "🔳" },
		],
	},
	{
		group: "Compétences",
		items: [
			{ kind: "bar", label: "Barre de progression", icon: "▰" },
			{ kind: "gauge", label: "Jauge circulaire", icon: "◔" },
			{ kind: "rating", label: "Étoiles", icon: "★" },
			{ kind: "dots", label: "Niveau en points", icon: "⣿" },
			{ kind: "badge", label: "Badge", icon: "🏷" },
		],
	},
	{
		group: "Chronologie",
		items: [{ kind: "timeline", label: "Timeline", icon: "⋮" }],
	},
	{
		group: "Séparateurs",
		items: [
			{ kind: "line", label: "Ligne simple", icon: "―" },
			{ kind: "line-double", label: "Ligne double", icon: "＝" },
			{ kind: "line-dotted", label: "Ligne pointillée", icon: "┈" },
		],
	},
	{
		group: "Formes & décor",
		items: [
			{ kind: "rect", label: "Rectangle", icon: "▭" },
			{ kind: "circle", label: "Cercle", icon: "◯" },
			{ kind: "triangle", label: "Triangle", icon: "△" },
			{ kind: "diamond", label: "Losange", icon: "◇" },
			{ kind: "hexagon", label: "Hexagone", icon: "⬡" },
			{ kind: "octagon", label: "Octogone", icon: "⯃" },
			{ kind: "halfcircle", label: "Demi-cercle", icon: "◗" },
			{ kind: "arc", label: "Arc", icon: "⌒" },
			{ kind: "wave", label: "Vague", icon: "〰" },
			{ kind: "blob", label: "Blob organique", icon: "🫧" },
			{ kind: "diagonal", label: "Bande diagonale", icon: "⧄" },
			{ kind: "ribbon", label: "Ruban", icon: "🎗" },
		],
	},
];

type ThumbProps = { theme: Theme; layoutKey: string };

export function TemplateThumb({ theme, layoutKey }: ThumbProps) {
	return (
		<div
			className={`tpl-thumb thumb-${layoutKey}`}
			style={{ ["--thumb-color" as string]: theme.primary }}
			aria-hidden="true"
		/>
	);
}

export function LeftSidebar() {
	const [tab, setTab] = useState<
		"sections" | "elements" | "deco" | "components" | "templates" | "layers"
	>("sections");
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState<string | null>(null);
	const [decoCat, setDecoCat] = useState<string | null>(null);
	const [decoQuery, setDecoQuery] = useState("");
	const [userTplVersion, setUserTplVersion] = useState(0);
	const cv = useStore((s) => s.cv);
	const selected = useStore((s) => s.selected);
	// Re-render quand la bibliothèque change (composant/modèle enregistré).
	useStore((s) => s.libraryVersion);
	const {
		addSection,
		addElement,
		addDeco,
		addComposition,
		insertComponent,
		applyTemplate,
		applyUserTemplate,
		select,
		toggleHide,
		toggleLock,
		reorderFrame,
	} = useStore.getState();

	if (!cv) return null;
	const templates = searchTemplates(query, category);
	const userTemplates = listUserTemplates();
	const components = listComponents();

	return (
		<aside className="sidebar">
			<div className="tabs">
				{(
					[
						["sections", "Sections"],
						["elements", "Éléments"],
						["deco", "Déco"],
						["components", "Composants"],
						["templates", "Templates"],
						["layers", "Calques"],
					] as const
				).map(([key, label]) => (
					<button
						type="button"
						key={key}
						className={tab === key ? "tab active" : "tab"}
						onClick={() => setTab(key)}
					>
						{label}
					</button>
				))}
			</div>

			{tab === "sections" && (
				<div className="sidebar-body">
					<p className="hint">Cliquez pour ajouter une section sur le canvas, puis déplacez-la librement.</p>
					{ADDABLE.map((item) => (
						<button type="button" key={item.type} className="section-add" onClick={() => addSection(item.type)}>
							<span className="section-add-icon">{item.icon}</span>
							{item.label}
							<span className="section-add-plus">+</span>
						</button>
					))}
				</div>
			)}

			{tab === "elements" && (
				<div className="sidebar-body">
					<p className="hint">Composants prêts à l'emploi — cliquez pour les ajouter au canvas.</p>
					{ELEMENT_GROUPS.map((g) => (
						<div key={g.group}>
							<p className="hint tpl-group-label">{g.group}</p>
							{g.items.map((item) => (
								<button
									type="button"
									key={item.kind}
									className="section-add"
									onClick={() => addElement(item.kind)}
								>
									<span className="section-add-icon">{item.icon}</span>
									{item.label}
									<span className="section-add-plus">+</span>
								</button>
							))}
						</div>
					))}
				</div>
			)}

			{tab === "deco" && (
				<div className="sidebar-body">
					<p className="hint">Compositions en 1 clic — insérées groupées, déplaçables ensemble.</p>
					{DECO_COMP_GROUPS.map((g) => (
						<div key={g}>
							<p className="hint tpl-group-label">{g}</p>
							{DECO_COMPOSITIONS.filter((c) => c.group === g).map((comp) => (
								<button
									type="button"
									key={comp.id}
									className="section-add"
									onClick={() => addComposition(comp.id)}
								>
									<span className="section-add-icon">{comp.icon}</span>
									{comp.name}
									<span className="section-add-plus">+</span>
								</button>
							))}
						</div>
					))}

					<p className="hint tpl-group-label">Illustrations</p>
					<p className="hint">
						Cliquez pour ajouter : déplaçables, redimensionnables et recolorables.
					</p>
					<input
						className="search-input"
						placeholder="Rechercher (feuille, splash, étoile…)"
						value={decoQuery}
						onChange={(e) => setDecoQuery(e.target.value)}
					/>
					<select
						className="category-select"
						value={decoCat ?? ""}
						onChange={(e) => setDecoCat(e.target.value || null)}
					>
						<option value="">Toutes les catégories</option>
						{DECO_CATEGORIES.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>
					<div className="deco-grid">
						{searchDeco(decoQuery, decoCat).map((asset) => (
							<button
								type="button"
								key={asset.id}
								className="deco-cell"
								title={asset.name}
								onClick={() => addDeco(asset.id)}
							>
								<DecoAssetView asset={asset} />
							</button>
						))}
					</div>
				</div>
			)}

			{tab === "components" && (
				<div className="sidebar-body">
					<p className="hint">Un clic insère un bloc complet, déjà rédigé et mis en forme.</p>
					<p className="hint tpl-group-label">Textes</p>
					{TEXT_PRESETS.map((preset) => (
						<button
							type="button"
							key={preset.label}
							className="section-add"
							onClick={() => insertComponent(preset.build())}
						>
							<span className="section-add-icon">{preset.icon}</span>
							{preset.label}
							<span className="section-add-plus">+</span>
						</button>
					))}

					{RICH_COMPONENT_GROUPS.map((g) => (
						<div key={g.group}>
							<p className="hint tpl-group-label">{g.group}</p>
							{g.items.map((item) => (
								<button
									type="button"
									key={item.label}
									className="section-add"
									onClick={() => insertComponent(item.build())}
								>
									<span className="section-add-icon">{item.icon}</span>
									{item.label}
									<span className="section-add-plus">+</span>
								</button>
							))}
						</div>
					))}

					<p className="hint tpl-group-label">Mes composants ({components.length})</p>
					{components.length === 0 && (
						<p className="hint">
							Sélectionnez un bloc puis « Transformer en composant » dans le panneau de droite pour
							le réutiliser ici.
						</p>
					)}
					{components.map((comp) => (
						<div key={comp.id} className="tpl-card">
							<button
								type="button"
								className="tpl-card-main"
								onClick={() => insertComponent(comp, comp.id)}
							>
								<span className="section-add-icon">🧩</span>
								<div className="tpl-meta">
									<strong>{comp.name}</strong>
									<span>Composant réutilisable</span>
								</div>
							</button>
							<button
								type="button"
								className="btn btn-ghost btn-xs danger"
								title="Supprimer ce composant"
								onClick={() => {
									if (window.confirm(`Supprimer le composant « ${comp.name} » ?`)) {
										deleteComponent(comp.id);
										setUserTplVersion(userTplVersion + 1);
									}
								}}
							>
								✕
							</button>
						</div>
					))}
				</div>
			)}

			{tab === "templates" && (
				<div className="sidebar-body">
					<input
						className="search-input"
						placeholder="Rechercher un template…"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
					/>
					<select
						value={category ?? ""}
						onChange={(e) => setCategory(e.target.value || null)}
						className="category-select"
					>
						<option value="">Tous les métiers ({templates.length})</option>
						{TEMPLATE_CATEGORIES.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>

					{userTemplates.length > 0 && !query && !category && (
						<>
							<p className="hint tpl-group-label">Mes modèles</p>
							{userTemplates.map((tpl) => (
								<div key={tpl.id} className={`tpl-card${cv.template === tpl.id ? " active" : ""}`}>
									<button type="button" className="tpl-card-main" onClick={() => applyUserTemplate(tpl)}>
										<TemplateThumb theme={tpl.theme} layoutKey="colonne" />
										<div className="tpl-meta">
											<strong>{tpl.name}</strong>
											<span>Modèle personnalisé</span>
										</div>
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs danger"
										title="Supprimer ce modèle"
										onClick={() => {
											if (window.confirm(`Supprimer le modèle « ${tpl.name} » ?`)) {
												deleteUserTemplate(tpl.id);
												setUserTplVersion(userTplVersion + 1);
											}
										}}
									>
										✕
									</button>
								</div>
							))}
							<p className="hint tpl-group-label">Bibliothèque ({templates.length})</p>
						</>
					)}

					<p className="hint">Le template repositionne vos blocs — votre contenu est conservé.</p>
					{templates.map((tpl) => (
						<button
							type="button"
							key={tpl.id}
							className={`tpl-card${cv.template === tpl.id ? " active" : ""}`}
							onClick={() => applyTemplate(tpl.id)}
						>
							<TemplateThumb theme={tpl.theme} layoutKey={tpl.layoutKey} />
							<div className="tpl-meta">
								<strong>{tpl.name}</strong>
								<span>{tpl.description}</span>
							</div>
						</button>
					))}
				</div>
			)}

			{tab === "layers" && (
				<div className="sidebar-body">
					<p className="hint">Ordre des calques (du premier plan à l'arrière-plan). Cliquez pour sélectionner.</p>
					{[...cv.frames]
						.map((f, i) => ({ f, i }))
						.reverse()
						.map(({ f }) => {
							const section = cv.sections.find((s) => s.id === f.ref);
							return (
								<div key={f.id} className={`layer-row${selected.includes(f.id) ? " active" : ""}`}>
									<button type="button" className="layer-name" onClick={() => select(f.id)}>
										{section?.title ?? "Bloc"}
										<em>p.{(f.page ?? 0) + 1}</em>
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs"
										title={f.hidden ? "Afficher" : "Masquer"}
										onClick={() => toggleHide(f.id)}
									>
										{f.hidden ? "🚫" : "👁"}
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs"
										title={f.locked ? "Déverrouiller" : "Verrouiller"}
										onClick={() => toggleLock(f.id)}
									>
										{f.locked ? "🔒" : "🔓"}
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs"
										title="Monter"
										onClick={() => reorderFrame(f.id, 1)}
									>
										↑
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs"
										title="Descendre"
										onClick={() => reorderFrame(f.id, -1)}
									>
										↓
									</button>
								</div>
							);
						})}
				</div>
			)}
		</aside>
	);
}
