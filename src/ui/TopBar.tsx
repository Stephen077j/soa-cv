import { useEffect, useRef, useState } from "react";
import {
	confirmExport,
	copyToClipboard,
	exportDocx,
	exportDocxFaithful,
	exportImages,
	exportJson,
	printAts,
	printDesign,
} from "../export";
import { FIXERS, type Suggestion, analyzeCV } from "../improve";
import { JOB_TARGETS, getJobTarget, matchKeywords, priorityLabels } from "../jobTargets";
import { scoreCV } from "../scoring";
import { type CVVersion, deleteVersion, listVersions } from "../storage";
import { useStore } from "../store";
import { PAGE_SIZES, type CV } from "../types";

type TopBarProps = {
	onBack: () => void;
	uiTheme: "light" | "dark";
	onToggleTheme: () => void;
};

const FIX_LABELS: Record<string, string> = {
	strengthenVerbs: "Renforcer les verbes",
	stripFirstPerson: "Retirer « je / j'ai »",
	normalizeBullets: "Uniformiser les puces",
};

function JobTargetPanel({ cv, onClose }: { cv: CV; onClose: () => void }) {
	const [selected, setSelected] = useState(cv.jobTarget ?? JOB_TARGETS[0].key);
	const target = getJobTarget(selected) ?? JOB_TARGETS[0];
	const { present, missing } = matchKeywords(cv, target);
	const coverage = Math.round((present.length / target.keywords.length) * 100);
	return (
		<div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal modal-wide">
				<h2>🎯 Poste ciblé</h2>
				<p className="hint">
					Sélectionnez le métier visé : SOA-cv compare votre CV aux mots-clés attendus par les
					filtres ATS et suggère les priorités. Déterministe, sans IA.
				</p>
				<div className="job-grid">
					{JOB_TARGETS.map((t) => (
						<button
							type="button"
							key={t.key}
							className={`job-chip${selected === t.key ? " active" : ""}`}
							onClick={() => {
								setSelected(t.key);
								useStore.getState().setJobTarget(t.key);
							}}
						>
							<span className="job-chip-icon">{t.icon}</span>
							{t.label}
						</button>
					))}
				</div>

				<div className="job-coverage">
					<div className="job-coverage-head">
						<span>Couverture des mots-clés ATS</span>
						<strong>{coverage}%</strong>
					</div>
					<div className="score-bar">
						<div
							className="score-bar-fill"
							style={{ width: `${coverage}%`, background: coverage >= 70 ? "#16A34A" : coverage >= 40 ? "#D97706" : "#DC2626" }}
						/>
					</div>
				</div>

				<div className="job-cols">
					<div className="prop-group">
						<span className="prop-group-label">✓ Présents ({present.length})</span>
						<div className="job-kw-list">
							{present.length ? (
								present.map((k) => <span key={k} className="job-kw present">{k}</span>)
							) : (
								<span className="hint">Aucun encore.</span>
							)}
						</div>
					</div>
					<div className="prop-group">
						<span className="prop-group-label">＋ À ajouter ({missing.length})</span>
						<div className="job-kw-list">
							{missing.length ? (
								missing.map((k) => <span key={k} className="job-kw missing">{k}</span>)
							) : (
								<span className="hint">Tout est couvert 🎉</span>
							)}
						</div>
					</div>
				</div>

				<div className="prop-group">
					<span className="prop-group-label">Priorité des sections & conseils</span>
					<p className="hint" style={{ margin: 0 }}>
						Ordre recommandé : <strong>{priorityLabels(target).join(" → ")}</strong>
					</p>
					<ul className="score-suggestions">
						{target.tips.map((t) => (
							<li key={t}>{t}</li>
						))}
					</ul>
				</div>

				<div className="modal-actions">
					<button type="button" className="btn btn-primary" onClick={onClose}>Terminé</button>
				</div>
			</div>
		</div>
	);
}

function ImprovePanel({ cv, onClose }: { cv: CV; onClose: () => void }) {
	// Recalculé à chaque rendu : après un correctif le CV change et la liste se met à jour.
	const suggestions: Suggestion[] = analyzeCV(cv);
	const applyFix = (kind: keyof typeof FIXERS) => useStore.getState().mapBlocks(FIXERS[kind]);
	return (
		<div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal">
				<h2>✨ Améliorer mon CV</h2>
				<p className="hint">
					Analyse déterministe (sans IA) de vos formulations. Appliquez les corrections d'un clic.
				</p>
				<ul className="improve-list">
					{suggestions.map((s) => (
						<li key={s.id} className="improve-item">
							<span className="improve-icon">{s.icon}</span>
							<span className="improve-msg">{s.message}</span>
							{s.fix && (
								<button
									type="button"
									className="btn btn-xs btn-primary"
									onClick={() => applyFix(s.fix as keyof typeof FIXERS)}
								>
									{FIX_LABELS[s.fix]}
								</button>
							)}
						</li>
					))}
				</ul>
				<div className="modal-actions">
					<button type="button" className="btn btn-primary" onClick={onClose}>Fermer</button>
				</div>
			</div>
		</div>
	);
}

function VersionsPanel({ cv, onClose }: { cv: CV; onClose: () => void }) {
	const [versions, setVersions] = useState<CVVersion[]>(() => listVersions(cv.id));
	const refresh = () => setVersions(listVersions(cv.id));
	return (
		<div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal">
				<h2>🕘 Historique des versions</h2>
				<p className="hint">
					Enregistrez des instantanés nommés et restaurez n'importe quel état antérieur. La
					restauration reste annulable (⌘Z).
				</p>
				<div className="modal-actions" style={{ justifyContent: "flex-start" }}>
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => {
							const name = window.prompt("Nom de la version :", `Version ${versions.length + 1}`);
							if (name) {
								useStore.getState().saveSnapshot(name.trim());
								refresh();
							}
						}}
					>
						+ Enregistrer la version actuelle
					</button>
				</div>
				{versions.length === 0 ? (
					<p className="hint">Aucune version enregistrée pour l'instant.</p>
				) : (
					<ul className="version-list">
						{versions.map((v) => (
							<li key={v.id} className="version-item">
								<div className="version-meta">
									<strong>{v.name}</strong>
									<span>
										{new Date(v.at).toLocaleString("fr-FR")} · {v.pages} page{v.pages > 1 ? "s" : ""}
									</span>
								</div>
								<button
									type="button"
									className="btn btn-xs"
									onClick={() => {
										useStore.getState().restoreSnapshot(v);
										onClose();
									}}
								>
									Restaurer
								</button>
								<button
									type="button"
									className="btn btn-xs danger"
									onClick={() => {
										deleteVersion(cv.id, v.id);
										refresh();
									}}
								>
									✕
								</button>
							</li>
						))}
					</ul>
				)}
				<div className="modal-actions">
					<button type="button" className="btn" onClick={onClose}>Fermer</button>
				</div>
			</div>
		</div>
	);
}

function ScorePanel({ cv, onClose }: { cv: CV; onClose: () => void }) {
	const result = scoreCV(cv);
	const color = result.total >= 85 ? "#16A34A" : result.total >= 70 ? "#2563EB" : result.total >= 50 ? "#D97706" : "#DC2626";
	return (
		<div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal">
				<h2>Score de votre CV</h2>
				<div className="score-hero">
					<div className="score-ring" style={{ ["--score-color" as string]: color }}>
						<span className="score-value">{result.total}</span>
						<span className="score-max">/100</span>
					</div>
					<div className="score-grade" style={{ color }}>{result.grade}</div>
				</div>
				<div className="score-axes">
					{result.axes.map((a) => (
						<div key={a.label} className="score-axis">
							<div className="score-axis-head">
								<span>{a.label}</span>
								<em>{a.score}/{a.max}</em>
							</div>
							<div className="score-bar">
								<div className="score-bar-fill" style={{ width: `${(a.score / a.max) * 100}%`, background: color }} />
							</div>
						</div>
					))}
				</div>
				<div className="prop-group">
					<span className="prop-group-label">Suggestions d'amélioration</span>
					<ul className="score-suggestions">
						{result.suggestions.map((s) => (
							<li key={s}>{s}</li>
						))}
					</ul>
				</div>
				<div className="modal-actions">
					<button type="button" className="btn btn-primary" onClick={onClose}>Compris</button>
				</div>
			</div>
		</div>
	);
}

export function TopBar({ onBack, uiTheme, onToggleTheme }: TopBarProps) {
	const cv = useStore((s) => s.cv);
	const saved = useStore((s) => s.saved);
	const zoom = useStore((s) => s.zoom);
	const showGrid = useStore((s) => s.showGrid);
	const canUndo = useStore((s) => s.past.length > 0);
	const canRedo = useStore((s) => s.future.length > 0);
	const [menuOpen, setMenuOpen] = useState(false);
	const [scoreOpen, setScoreOpen] = useState(false);
	const [improveOpen, setImproveOpen] = useState(false);
	const [jobOpen, setJobOpen] = useState(false);
	const [versionsOpen, setVersionsOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);
	const { setName, undo, redo, setZoom, toggleGrid, setPageFormat, togglePageNumbers, saveAsUserTemplate } =
		useStore.getState();

	useEffect(() => {
		if (!menuOpen) return;
		const close = (e: PointerEvent) => {
			if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
		};
		window.addEventListener("pointerdown", close);
		return () => window.removeEventListener("pointerdown", close);
	}, [menuOpen]);

	if (!cv) return null;

	const doExport = (fn: () => void | Promise<void>) => {
		setMenuOpen(false);
		if (confirmExport(cv)) void fn();
	};

	const toggleFullscreen = () => {
		if (document.fullscreenElement) void document.exitFullscreen();
		else void document.documentElement.requestFullscreen();
	};

	return (
		<header className="topbar">
			<div className="topbar-left">
				<button type="button" className="btn btn-ghost" onClick={onBack} title="Mes CV">
					←
				</button>
				<div className="logo">
					<span className="logo-mark">S</span>
					<span className="logo-text">SOA-cv</span>
				</div>
				<input
					className="doc-name"
					value={cv.name}
					onChange={(e) => setName(e.target.value)}
					aria-label="Nom du CV"
				/>
				<span className={`save-state${saved ? " ok" : ""}`}>
					{saved ? "Enregistré ✓" : "Enregistrement…"}
				</span>
			</div>

			<div className="topbar-center">
				<button type="button" className="btn btn-ghost" onClick={undo} disabled={!canUndo} title="Annuler (⌘Z)">
					↺
				</button>
				<button type="button" className="btn btn-ghost" onClick={redo} disabled={!canRedo} title="Rétablir (⇧⌘Z)">
					↻
				</button>
				<div className="zoom-group">
					<button type="button" className="btn btn-ghost" onClick={() => setZoom(zoom - 0.1)}>
						−
					</button>
					<button type="button" className="zoom-value" onClick={() => setZoom(0.8)} title="Réinitialiser">
						{Math.round(zoom * 100)}%
					</button>
					<button type="button" className="btn btn-ghost" onClick={() => setZoom(zoom + 0.1)}>
						+
					</button>
				</div>
				<button
					type="button"
					className={`btn btn-ghost${showGrid ? " active-tool" : ""}`}
					onClick={toggleGrid}
					title="Grille d'alignement"
				>
					⊞
				</button>
				<select
					className="format-select"
					value={cv.pageFormat}
					onChange={(e) => setPageFormat(e.target.value as "a4" | "letter")}
					title="Format de papier"
				>
					{Object.entries(PAGE_SIZES).map(([key, s]) => (
						<option key={key} value={key}>
							{s.label}
						</option>
					))}
				</select>
			</div>

			<div className="topbar-right">
				<button type="button" className="btn" onClick={() => setJobOpen(true)} title="Poste ciblé">
					🎯 Cible
				</button>
				{jobOpen && <JobTargetPanel cv={cv} onClose={() => setJobOpen(false)} />}
				<button type="button" className="btn" onClick={() => setImproveOpen(true)} title="Améliorer mon CV">
					✨ Améliorer
				</button>
				{improveOpen && <ImprovePanel cv={cv} onClose={() => setImproveOpen(false)} />}
				<button type="button" className="btn" onClick={() => setScoreOpen(true)} title="Analyser mon CV">
					📊 Score
				</button>
				{scoreOpen && <ScorePanel cv={cv} onClose={() => setScoreOpen(false)} />}
				<button type="button" className="btn btn-ghost" onClick={() => setVersionsOpen(true)} title="Historique des versions">
					🕘
				</button>
				{versionsOpen && <VersionsPanel cv={cv} onClose={() => setVersionsOpen(false)} />}
				<button type="button" className="btn btn-ghost" onClick={toggleFullscreen} title="Plein écran">
					⛶
				</button>
				<button type="button" className="btn btn-ghost" onClick={onToggleTheme} title="Thème clair/sombre">
					{uiTheme === "dark" ? "☀" : "🌙"}
				</button>
				<div className="export-menu" ref={menuRef}>
					<button type="button" className="btn btn-primary" onClick={() => setMenuOpen((o) => !o)}>
						Exporter ▾
					</button>
					{menuOpen && (
						<div className="menu">
							<button type="button" onClick={() => doExport(() => printDesign())}>
								PDF — design fidèle
							</button>
							<button
								type="button"
								onClick={() => doExport(() => printAts())}
								title="Une colonne, texte pur, optimisé pour les robots de recrutement"
							>
								PDF — mode ATS (robots)
							</button>
							<button type="button" onClick={() => doExport(() => exportImages(cv, "png"))}>
								Image PNG
							</button>
							<button type="button" onClick={() => doExport(() => exportImages(cv, "jpeg"))}>
								Image JPEG
							</button>
							<button
								type="button"
								onClick={() => {
									setMenuOpen(false);
									copyToClipboard(cv).then((ok) =>
										window.alert(ok ? "Image copiée dans le presse-papiers ✓" : "Copie non supportée par ce navigateur."),
									);
								}}
							>
								Copier l'image (presse-papiers)
							</button>
							<button type="button" onClick={() => doExport(() => exportDocx(cv))}>
								Word éditable (.docx)
							</button>
							<button
								type="button"
								title="Mise en page préservée à l'identique (pages en images, peu modifiable)"
								onClick={() => doExport(() => exportDocxFaithful(cv))}
							>
								Word fidèle (.docx)
							</button>
							<button
								type="button"
								onClick={() => {
									setMenuOpen(false);
									exportJson(cv);
								}}
							>
								JSON (projet)
							</button>
							<hr />
							<button
								type="button"
								onClick={() => {
									setMenuOpen(false);
									const name = window.prompt("Nom du modèle personnalisé :", `${cv.name} — modèle`);
									if (name) {
										saveAsUserTemplate(name.trim());
										window.alert("Modèle enregistré ! Retrouvez-le dans l'onglet Templates.");
									}
								}}
							>
								Enregistrer comme modèle
							</button>
							<label className="menu-check">
								<input
									type="checkbox"
									checked={Boolean(cv.pageNumbers)}
									onChange={() => togglePageNumbers()}
								/>
								Numéroter les pages
							</label>
						</div>
					)}
				</div>
			</div>
		</header>
	);
}
