import { htmlToPlain } from "./richtext";
import type { CV, SectionType } from "./types";

// ============================================================================
// Job Target Mode — l'utilisateur choisit un métier visé ; le système compare
// le contenu du CV aux mots-clés ATS attendus et suggère des priorités.
// 100 % rule-based, déterministe.
// ============================================================================

export type JobTarget = {
	key: string;
	label: string;
	icon: string;
	keywords: string[];
	priority: SectionType[];
	tips: string[];
};

export const JOB_TARGETS: JobTarget[] = [
	{
		key: "developer",
		label: "Développeur",
		icon: "💻",
		keywords: ["JavaScript", "TypeScript", "Python", "Java", "React", "Node.js", "SQL", "Git", "Docker", "Kubernetes", "AWS", "API", "CI/CD", "Agile"],
		priority: ["skills", "experience", "projects", "education"],
		tips: [
			"Mettez les compétences techniques en haut, visibles dès la 1re lecture.",
			"Ajoutez des liens GitHub / portfolio.",
			"Chiffrez l'impact technique (performance, couverture de tests, utilisateurs).",
		],
	},
	{
		key: "designer",
		label: "Designer UI/UX",
		icon: "🎨",
		keywords: ["Figma", "UI", "UX", "Design System", "Prototypage", "Accessibilité", "Recherche utilisateur", "Wireframe", "Responsive", "Adobe"],
		priority: ["skills", "projects", "experience", "education"],
		tips: [
			"Ajoutez un lien vers votre portfolio (Behance, Dribbble, site perso).",
			"Décrivez l'impact de vos designs (rétention, conversion, satisfaction).",
			"Montrez votre maîtrise d'un design system.",
		],
	},
	{
		key: "marketing",
		label: "Marketing",
		icon: "📈",
		keywords: ["SEO", "SEA", "Google Analytics", "Content", "Réseaux sociaux", "CRM", "Emailing", "Growth", "KPI", "Notoriété"],
		priority: ["experience", "skills", "certifications", "education"],
		tips: [
			"Chiffrez vos résultats (trafic, taux de conversion, ROI).",
			"Citez les outils analytics et CRM maîtrisés.",
			"Ajoutez vos certifications (Google, HubSpot, Meta).",
		],
	},
	{
		key: "data",
		label: "Data Analyst",
		icon: "📊",
		keywords: ["SQL", "Python", "Power BI", "Tableau", "Excel", "Statistiques", "Dashboard", "ETL", "Data visualisation", "KPI"],
		priority: ["skills", "experience", "projects", "education"],
		tips: [
			"Détaillez les technologies de data (SQL, Python, BI).",
			"Montrez un projet d'analyse avec résultat mesurable.",
			"Ajoutez vos certifications data si vous en avez.",
		],
	},
	{
		key: "commercial",
		label: "Commercial",
		icon: "🤝",
		keywords: ["Prospection", "Négociation", "CRM", "Closing", "B2B", "Portefeuille clients", "Objectifs", "Salesforce", "Fidélisation"],
		priority: ["experience", "skills", "languages", "education"],
		tips: [
			"Chiffrez vos performances (% d'objectif, CA généré, comptes signés).",
			"Mettez l'expérience terrain en avant.",
			"Citez le CRM utilisé (Salesforce, HubSpot).",
		],
	},
	{
		key: "pm",
		label: "Chef de projet",
		icon: "🗂",
		keywords: ["Agile", "Scrum", "Planning", "Budget", "Gestion des risques", "Jira", "Parties prenantes", "Livrables", "Roadmap", "KPI"],
		priority: ["experience", "skills", "certifications", "education"],
		tips: [
			"Indiquez la taille des équipes et budgets pilotés.",
			"Ajoutez vos certifications (PMP, PRINCE2, Scrum).",
			"Montrez des livraisons dans les délais et le budget.",
		],
	},
	{
		key: "student",
		label: "Étudiant / Alternance",
		icon: "🎓",
		keywords: ["Stage", "Alternance", "Travail d'équipe", "Adaptabilité", "Bureautique", "Anglais", "Motivation", "Projet", "Bénévolat"],
		priority: ["education", "skills", "experience", "interests"],
		tips: [
			"Mettez la formation en premier (peu d'expérience attendue).",
			"Valorisez projets d'école, stages et engagements associatifs.",
			"Ajoutez vos soft skills et niveau de langues.",
		],
	},
	{
		key: "hr",
		label: "Ressources Humaines",
		icon: "👥",
		keywords: ["Recrutement", "Paie", "Droit social", "SIRH", "Formation", "Entretiens", "Marque employeur", "Onboarding", "GPEC"],
		priority: ["experience", "skills", "certifications", "education"],
		tips: [
			"Citez les outils SIRH et le périmètre géré (effectifs).",
			"Montrez vos process de recrutement et de fidélisation.",
			"Valorisez le droit social et la conformité.",
		],
	},
];

export function getJobTarget(key: string | undefined): JobTarget | undefined {
	return JOB_TARGETS.find((t) => t.key === key);
}

export function matchKeywords(cv: CV, target: JobTarget): { present: string[]; missing: string[] } {
	const placedRefs = new Set(cv.frames.filter((f) => !f.hidden).map((f) => f.ref));
	const text = cv.sections
		.filter((s) => placedRefs.has(s.id))
		.flatMap((s) => s.blocks.map((b) => htmlToPlain(b.text ?? "") + " " + (b.items ?? []).join(" ")))
		.join(" ")
		.toLowerCase();
	const present: string[] = [];
	const missing: string[] = [];
	for (const kw of target.keywords) {
		(text.includes(kw.toLowerCase()) ? present : missing).push(kw);
	}
	return { present, missing };
}

const SECTION_LABELS: Partial<Record<SectionType, string>> = {
	skills: "Compétences",
	experience: "Expérience",
	projects: "Projets",
	education: "Formation",
	certifications: "Certifications",
	languages: "Langues",
	interests: "Centres d'intérêt",
};

export function priorityLabels(target: JobTarget): string[] {
	return target.priority.map((t) => SECTION_LABELS[t] ?? t);
}
