import { useRef, useState } from "react";
import { exportJson } from "../export";
import { extractFile } from "../extract";
import { importDocxStructured } from "../importDocx";
import { importPdfFidelity } from "../importFidelity";
import { createCVFromText } from "../parser";
import { deleteCV, listCVs, listUserTemplates, migrateCV, upsertCV, upsertUserTemplate } from "../storage";
import {
	TEMPLATE_CATEGORIES,
	createCV,
	createCVFromUserTemplate,
	cvToUserTemplate,
	getTemplate,
	searchTemplates,
} from "../templates";
import type { CV } from "../types";
import { uid } from "../types";
import { TemplateThumb } from "./LeftSidebar";

const SAMPLE_CV_TEXT = `Marie Dupont
Cheffe de Projet Digital
marie.dupont@email.com · +33 6 12 34 56 78
linkedin.com/in/marie-dupont

Profil
Cheffe de projet avec 8 ans d'expérience dans la transformation digitale, orientée résultats et satisfaction client.

Expérience
Cheffe de Projet Senior — Groupe Meridian
2020 – Aujourd'hui
- Piloté 12 projets pour un budget de 3,5 M€, livrés dans les délais
- Réduit les délais de livraison de 30 % grâce à la méthode agile
- Encadré une équipe de 8 personnes

Chef de Projet — Nova Digital
2016 – 2020
- Déployé un CRM adopté par 200 utilisateurs
- Augmenté la satisfaction client de 78 % à 92 %

Formation
Master Management de Projet — HEC Paris
2014 – 2016

Compétences
Gestion de projet 95%
Agile / Scrum 88%
Analyse de données 80%

Langues
Français — Natif
Anglais — Courant
Espagnol — Intermédiaire`;

type HomePageProps = {
	onOpen: (id: string) => void;
	uiTheme: "light" | "dark";
	onToggleTheme: () => void;
};

type Filter = "all" | "favorites" | "archived";

export function HomePage({ onOpen, uiTheme, onToggleTheme }: HomePageProps) {
	const [cvs, setCvs] = useState<CV[]>(() => listCVs());
	const [filter, setFilter] = useState<Filter>("all");
	const [showNew, setShowNew] = useState(false);
	const [newName, setNewName] = useState("Mon CV");
	const [newTemplate, setNewTemplate] = useState("minimal");
	const [tplQuery, setTplQuery] = useState("");
	const [tplCategory, setTplCategory] = useState<string | null>(null);
	const [renaming, setRenaming] = useState<string | null>(null);
	const [showImportText, setShowImportText] = useState(false);
	const [importText, setImportText] = useState("");
	const [extracting, setExtracting] = useState(false);
	const [importMode, setImportMode] = useState<"fidele" | "contenu">("fidele");
	const [pendingPdf, setPendingPdf] = useState<File | null>(null);
	const [asTemplate, setAsTemplate] = useState(false);
	const fileRef = useRef<HTMLInputElement>(null);
	const cvFileRef = useRef<HTMLInputElement>(null);

	const refresh = () => setCvs(listCVs());

	const extractCvFile = (file: File) => {
		const n = file.name.toLowerCase();
		const structured = n.endsWith(".pdf") || n.endsWith(".docx");
		// Mode fidèle : on garde le fichier (PDF ou Word) pour l'import positionné.
		if (structured && importMode === "fidele") {
			setPendingPdf(file);
			setImportText("");
			return;
		}
		setPendingPdf(null);
		setExtracting(true);
		extractFile(file)
			.then((text) => {
				setImportText(text);
				if (text.trim().length < 20) {
					window.alert("Peu de texte extrait — ce PDF est peut-être scanné (image). Collez le texte manuellement.");
				}
			})
			.catch((e) => window.alert(`Extraction impossible : ${e.message ?? e}`))
			.finally(() => setExtracting(false));
	};

	const runImport = () => {
		if (importMode === "fidele" && pendingPdf) {
			setExtracting(true);
			const isDocx = pendingPdf.name.toLowerCase().endsWith(".docx");
			const build = isDocx
				? importDocxStructured(pendingPdf, "CV importé")
				: importPdfFidelity(pendingPdf, "CV importé");
			build
				.then((cv) => {
					upsertCV(cv);
					// Mode 4 : enregistrer aussi le design comme modèle réutilisable.
					if (asTemplate) {
						upsertUserTemplate(cvToUserTemplate(cv, `${pendingPdf.name.replace(/\.(pdf|docx)$/i, "")} (importé)`));
					}
					onOpen(cv.id);
				})
				.catch((e) => {
					console.error("Import fidèle — échec :", e);
					window.alert("Impossible d'importer ce fichier fidèlement. Essayez le mode « Contenu seul ».");
				})
				.finally(() => setExtracting(false));
			return;
		}
		importFromText();
	};

	const importFromText = () => {
		const text = importText.trim();
		if (text.length < 10) {
			window.alert("Collez d'abord le texte de votre CV.");
			return;
		}
		try {
			const { cv, detected, warnings } = createCVFromText("CV importé", text);
			upsertCV(cv);
			const summary = [
				`✓ ${detected.length} éléments détectés : ${detected.join(", ")}`,
				...(warnings.length ? [`⚠ ${warnings.join(" ")}`] : []),
			].join("\n");
			window.alert(summary);
			onOpen(cv.id);
		} catch (e) {
			console.error("Import CV — échec de l'analyse :", e);
			window.alert("Impossible d'analyser ce texte. Essayez de le simplifier ou collez-le manuellement.");
		}
	};

	const visible = cvs.filter((cv) =>
		filter === "archived"
			? cv.archived
			: filter === "favorites"
				? cv.favorite && !cv.archived
				: !cv.archived,
	);

	const create = () => {
		const name = newName.trim() || "Mon CV";
		// Un template importé (id « user-… ») clone son design complet.
		const userTpl = listUserTemplates().find((t) => t.id === newTemplate);
		const cv = userTpl ? createCVFromUserTemplate(name, userTpl) : createCV(name, newTemplate);
		upsertCV(cv);
		onOpen(cv.id);
	};

	const patch = (cv: CV, p: Partial<CV>) => {
		upsertCV({ ...cv, ...p, updatedAt: new Date().toISOString() });
		refresh();
	};

	const duplicate = (cv: CV) => {
		const copy = structuredClone(cv);
		copy.id = uid();
		copy.name = `${cv.name} (copie)`;
		copy.createdAt = new Date().toISOString();
		copy.updatedAt = copy.createdAt;
		copy.favorite = false;
		upsertCV(copy);
		refresh();
	};

	const remove = (cv: CV) => {
		if (window.confirm(`Supprimer « ${cv.name} » ? Cette action est définitive.`)) {
			deleteCV(cv.id);
			refresh();
		}
	};

	const importJson = (file: File) => {
		file.text().then((text) => {
			try {
				const parsed = migrateCV(JSON.parse(text) as CV);
				if (!parsed || !Array.isArray(parsed.sections) || !Array.isArray(parsed.frames)) {
					throw new Error("format");
				}
				if (listCVs().some((c) => c.id === parsed.id)) parsed.id = uid();
				parsed.updatedAt = new Date().toISOString();
				upsertCV(parsed);
				refresh();
			} catch {
				window.alert("Fichier invalide : ce n'est pas un export JSON SOA-cv.");
			}
		});
	};

	const templates = searchTemplates(tplQuery, tplCategory);

	return (
		<div className="app home">
			<header className="home-header">
				<div className="logo logo-lg">
					<span className="logo-mark">S</span>
					<span className="logo-text">SOA-cv</span>
				</div>
				<div className="home-header-actions">
					<button type="button" className="btn btn-ghost" onClick={onToggleTheme}>
						{uiTheme === "dark" ? "☀" : "🌙"}
					</button>
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => {
							setImportText("");
							setShowImportText(true);
						}}
					>
						✨ Importer depuis texte
					</button>
					<button type="button" className="btn" onClick={() => fileRef.current?.click()}>
						Importer JSON
					</button>
					<input
						ref={fileRef}
						type="file"
						accept="application/json"
						hidden
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) importJson(f);
							e.target.value = "";
						}}
					/>
				</div>
			</header>

			<main className="home-main">
				<h1>Mes CV</h1>
				<p className="home-sub">
					Créez, éditez et exportez vos CV — tout reste sur votre appareil, sans compte.
				</p>

				<div className="filter-tabs">
					{(
						[
							["all", "Tous"],
							["favorites", "★ Favoris"],
							["archived", "Archivés"],
						] as [Filter, string][]
					).map(([key, label]) => (
						<button
							type="button"
							key={key}
							className={filter === key ? "tab active" : "tab"}
							onClick={() => setFilter(key)}
						>
							{label}
						</button>
					))}
				</div>

				<div className="cv-grid">
					{filter === "all" && (
						<button type="button" className="cv-card cv-card-new" onClick={() => setShowNew(true)}>
							<span className="cv-new-plus">+</span>
							Nouveau CV
						</button>
					)}

					{visible.map((cv) => {
						const tpl = getTemplate(cv.template);
						return (
							<div key={cv.id} className="cv-card">
								<button
									type="button"
									className="cv-fav"
									title={cv.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
									onClick={() => patch(cv, { favorite: !cv.favorite })}
								>
									{cv.favorite ? "★" : "☆"}
								</button>
								<button type="button" className="cv-card-open" onClick={() => onOpen(cv.id)}>
									<TemplateThumb theme={cv.theme} layoutKey={tpl.layoutKey} />
									{renaming === cv.id ? (
										<input
											className="rename-input"
											defaultValue={cv.name}
											autoFocus
											onClick={(e) => e.stopPropagation()}
											onPointerDown={(e) => e.stopPropagation()}
											onKeyDown={(e) => {
												if (e.key === "Enter") (e.target as HTMLInputElement).blur();
												if (e.key === "Escape") setRenaming(null);
											}}
											onBlur={(e) => {
												const name = e.target.value.trim();
												if (name) patch(cv, { name });
												setRenaming(null);
											}}
										/>
									) : (
										<strong
											onDoubleClick={(e) => {
												e.stopPropagation();
												setRenaming(cv.id);
											}}
										>
											{cv.name}
										</strong>
									)}
									<span className="cv-card-date">
										Modifié le {new Date(cv.updatedAt).toLocaleDateString("fr-FR")} ·{" "}
										{cv.pages > 1 ? `${cv.pages} pages` : "1 page"}
									</span>
								</button>
								<div className="cv-card-actions">
									<button type="button" className="btn btn-ghost btn-xs" onClick={() => setRenaming(cv.id)}>
										Renommer
									</button>
									<button type="button" className="btn btn-ghost btn-xs" onClick={() => duplicate(cv)}>
										Dupliquer
									</button>
									<button type="button" className="btn btn-ghost btn-xs" onClick={() => exportJson(cv)}>
										JSON
									</button>
									<button
										type="button"
										className="btn btn-ghost btn-xs"
										onClick={() => patch(cv, { archived: !cv.archived })}
									>
										{cv.archived ? "Restaurer" : "Archiver"}
									</button>
									<button type="button" className="btn btn-ghost btn-xs danger" onClick={() => remove(cv)}>
										Supprimer
									</button>
								</div>
							</div>
						);
					})}
				</div>
			</main>

			{showNew && (
				<div
					className="modal-backdrop"
					onPointerDown={(e) => {
						if (e.target === e.currentTarget) setShowNew(false);
					}}
				>
					<div className="modal modal-wide">
						<h2>Nouveau CV</h2>
						<label className="modal-field">
							<span>Nom du CV</span>
							<input
								value={newName}
								onChange={(e) => setNewName(e.target.value)}
								onKeyDown={(e) => e.key === "Enter" && create()}
								autoFocus
							/>
						</label>
						<div className="modal-tpl-filters">
							<input
								className="search-input"
								placeholder="Rechercher un template (métier, style…)"
								value={tplQuery}
								onChange={(e) => setTplQuery(e.target.value)}
							/>
							<select value={tplCategory ?? ""} onChange={(e) => setTplCategory(e.target.value || null)}>
								<option value="">Tous les métiers ({templates.length})</option>
								{TEMPLATE_CATEGORIES.map((c) => (
									<option key={c} value={c}>
										{c}
									</option>
								))}
							</select>
						</div>
						<div className="tpl-pick">
							{listUserTemplates().map((tpl) => (
								<button
									type="button"
									key={tpl.id}
									className={`tpl-pick-card${newTemplate === tpl.id ? " active" : ""}`}
									onClick={() => setNewTemplate(tpl.id)}
									title="Mon template importé"
								>
									<TemplateThumb theme={tpl.theme} layoutKey="colonne" />
									<span>🗂 {tpl.name}</span>
								</button>
							))}
							{templates.map((tpl) => (
								<button
									type="button"
									key={tpl.id}
									className={`tpl-pick-card${newTemplate === tpl.id ? " active" : ""}`}
									onClick={() => setNewTemplate(tpl.id)}
								>
									<TemplateThumb theme={tpl.theme} layoutKey={tpl.layoutKey} />
									<span>{tpl.name}</span>
								</button>
							))}
						</div>
						<div className="modal-actions">
							<button type="button" className="btn" onClick={() => setShowNew(false)}>
								Annuler
							</button>
							<button type="button" className="btn btn-primary" onClick={create}>
								Créer le CV
							</button>
						</div>
					</div>
				</div>
			)}

			{showImportText && (
				<div
					className="modal-backdrop"
					onPointerDown={(e) => {
						if (e.target === e.currentTarget) setShowImportText(false);
					}}
				>
					<div className="modal modal-wide">
						<h2>✨ Importer un CV</h2>
						<div className="import-modes">
							<button
								type="button"
								className={`import-mode${importMode === "fidele" ? " active" : ""}`}
								onClick={() => setImportMode("fidele")}
							>
								<strong>🎨 Fidèle au design</strong>
								<span>Conserve la disposition (2 colonnes, positions, tailles, photo). PDF ou Word.</span>
							</button>
							<button
								type="button"
								className={`import-mode${importMode === "contenu" ? " active" : ""}`}
								onClick={() => setImportMode("contenu")}
							>
								<strong>📝 Contenu seul</strong>
								<span>Extrait le texte et le réorganise proprement en une colonne. Choisissez un template ensuite.</span>
							</button>
						</div>

						<div className="modal-actions" style={{ justifyContent: "flex-start" }}>
							<button
								type="button"
								className="btn"
								disabled={extracting}
								onClick={() => cvFileRef.current?.click()}
							>
								{extracting
									? "Analyse…"
									: importMode === "fidele"
										? "📄 Choisir un PDF / Word"
										: "📄 Importer un PDF / Word"}
							</button>
							{importMode === "contenu" && (
								<button type="button" className="btn" onClick={() => setImportText(SAMPLE_CV_TEXT)}>
									Charger un exemple
								</button>
							)}
							<input
								ref={cvFileRef}
								type="file"
								accept={importMode === "fidele" ? ".pdf,.docx" : ".pdf,.docx,.txt"}
								hidden
								onChange={(e) => {
									const f = e.target.files?.[0];
									if (f) extractCvFile(f);
									e.target.value = "";
								}}
							/>
						</div>

						{importMode === "fidele" ? (
							<div className="import-fidele-status">
								<div>
									{pendingPdf ? (
										<p className="hint">✓ PDF prêt : <strong>{pendingPdf.name}</strong>. Cliquez sur « Importer ».</p>
									) : (
										<p className="hint">
											Sélectionnez un PDF ou Word. Le CV sera reconstruit à l'identique et entièrement éditable
											(2 colonnes, positions, photo, barres). La photo et les niveaux sont repris au mieux.
										</p>
									)}
									<label className="import-check">
										<input
											type="checkbox"
											checked={asTemplate}
											onChange={(e) => setAsTemplate(e.target.checked)}
										/>
										🗂 Enregistrer aussi ce design dans <strong>Mes Templates</strong> (réutilisable pour
										de nouveaux CV)
									</label>
								</div>
							</div>
						) : (
							<textarea
								className="import-textarea"
								value={importText}
								onChange={(e) => setImportText(e.target.value)}
								placeholder="Collez ici le texte de votre CV, ou importez un PDF / Word ci-dessus…"
								rows={11}
							/>
						)}

						<div className="modal-actions">
							<button type="button" className="btn" onClick={() => setShowImportText(false)}>
								Annuler
							</button>
							<button
								type="button"
								className="btn btn-primary"
								disabled={extracting || (importMode === "fidele" && !pendingPdf)}
								onClick={runImport}
							>
								{extracting ? "Analyse…" : "Importer & créer le CV"}
							</button>
						</div>
					</div>
				</div>
			)}

			<footer className="home-footer">
				SOA-cv · 100 % local · MIT — © 2026 Joel Stephen
			</footer>
		</div>
	);
}
