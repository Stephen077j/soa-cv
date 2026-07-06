import type { Block, FrameStyle, Section, SectionType } from "./types";
import { uid } from "./types";

// Composants CV PRÉ-REMPLIS avec du contenu professionnel réaliste.
// Règle produit : jamais de bloc vide — un clic insère un bloc complet, prêt à
// personnaliser (phrasé pro, puces à impact, métriques chiffrées).

export type ComponentSpec = { section: Section; w: number; h: number; style?: FrameStyle };
export type RichComponent = { label: string; icon: string; build: () => ComponentSpec };

const b = (kind: Block["kind"], extra?: Partial<Block>): Block => ({ id: uid(), kind, ...extra });
const sec = (type: SectionType, title: string, blocks: Block[]): Section => ({
	id: uid(),
	type,
	title,
	blocks,
});

const HIDE: FrameStyle = { hideTitle: true };

/* ============ Blocs CV génériques (réalistes) ============ */

const GENERIC: RichComponent[] = [
	{
		label: "Profil professionnel",
		icon: "🪪",
		build: () => ({
			section: sec("profile", "Profil", [
				b("text", {
					text: "Professionnel rigoureux avec 6 ans d'expérience, reconnu pour livrer des résultats mesurables et travailler efficacement en équipe. Orienté qualité, résolution de problèmes et amélioration continue. À la recherche d'un poste stimulant pour mettre mes compétences au service d'une équipe ambitieuse.",
				}),
			]),
			w: 460,
			h: 96,
			style: HIDE,
		}),
	},
	{
		label: "Expérience (complète)",
		icon: "💼",
		build: () => ({
			section: sec("experience", "Expérience", [
				b("title", { text: "Chef de Projet — Groupe Meridian" }),
				b("text", { text: "Paris · Janvier 2021 – Aujourd'hui" }),
				b("list", {
					listStyle: "disc",
					items: [
						"Piloté un portefeuille de 8 projets pour un budget total de 2,4 M€, livrés dans les délais",
						"Réduit les délais de livraison de 30 % en instaurant une méthodologie agile",
						"Coordonné des équipes pluridisciplinaires de 15 personnes sur 3 sites",
						"Amélioré la satisfaction client de 78 % à 94 % en 18 mois",
						"Mis en place un reporting hebdomadaire adopté par la direction",
					],
				}),
			]),
			w: 470,
			h: 210,
			style: HIDE,
		}),
	},
	{
		label: "Formation (détaillée)",
		icon: "🎓",
		build: () => ({
			section: sec("education", "Formation", [
				b("title", { text: "Master en Management — HEC Paris" }),
				b("text", { text: "2016 – 2018 · Mention Très Bien" }),
				b("list", {
					listStyle: "check",
					items: [
						"Major de promotion (3/180)",
						"Échange académique d'un semestre à la London School of Economics",
						"Projet de fin d'études primé par un cabinet de conseil partenaire",
					],
				}),
			]),
			w: 460,
			h: 150,
			style: HIDE,
		}),
	},
	{
		label: "Compétences (barres)",
		icon: "⚡",
		build: () => ({
			section: sec("skills", "Compétences", [
				b("bar", { text: "Gestion de projet", value: 92 }),
				b("bar", { text: "Analyse de données", value: 84 }),
				b("bar", { text: "Communication", value: 90 }),
				b("bar", { text: "Leadership", value: 80 }),
				b("bar", { text: "Anglais professionnel", value: 88 }),
			]),
			w: 300,
			h: 170,
			style: HIDE,
		}),
	},
	{
		label: "Compétences (niveaux)",
		icon: "★",
		build: () => ({
			section: sec("skills", "Compétences", [
				b("dots", { text: "Excel avancé", value: 5 }),
				b("dots", { text: "Power BI", value: 4 }),
				b("dots", { text: "SQL", value: 4 }),
				b("dots", { text: "Gestion d'équipe", value: 5 }),
			]),
			w: 280,
			h: 130,
			style: HIDE,
		}),
	},
	{
		label: "Langues",
		icon: "🗣",
		build: () => ({
			section: sec("languages", "Langues", [
				b("bar", { text: "Français — Natif", value: 100 }),
				b("bar", { text: "Anglais — C1", value: 85 }),
				b("bar", { text: "Espagnol — B1", value: 55 }),
			]),
			w: 280,
			h: 110,
			style: HIDE,
		}),
	},
	{
		label: "Projets",
		icon: "🛠",
		build: () => ({
			section: sec("projects", "Projets", [
				b("title", { text: "Plateforme de gestion interne" }),
				b("text", { text: "Chef de projet · 2023" }),
				b("list", {
					listStyle: "disc",
					items: [
						"Digitalisé un processus manuel, économisant 400 heures/an",
						"Adopté par 5 départements en moins de 3 mois",
					],
				}),
			]),
			w: 440,
			h: 130,
			style: HIDE,
		}),
	},
	{
		label: "Certifications",
		icon: "📜",
		build: () => ({
			section: sec("certifications", "Certifications", [
				b("icon", { text: "PMP — Project Management Institute · 2023", icon: "Award", iconLib: "lucide" }),
				b("icon", { text: "PRINCE2 Foundation · 2022", icon: "Award", iconLib: "lucide" }),
			]),
			w: 400,
			h: 80,
			style: HIDE,
		}),
	},
	{
		label: "Carte de contact",
		icon: "✉",
		build: () => ({
			section: sec("contact", "Contact", [
				b("icon", { text: "prenom.nom@email.com", icon: "Mail", iconLib: "lucide" }),
				b("icon", { text: "+33 6 12 34 56 78", icon: "Phone", iconLib: "lucide" }),
				b("icon", { text: "Paris, France", icon: "MapPin", iconLib: "lucide" }),
				b("icon", { text: "linkedin.com/in/prenom-nom", icon: "linkedin", iconLib: "brand" }),
			]),
			w: 300,
			h: 120,
			style: HIDE,
		}),
	},
	{
		label: "Réseaux sociaux",
		icon: "🔗",
		build: () => ({
			section: sec("social", "Réseaux", [
				b("icon", { text: "linkedin.com/in/prenom-nom", icon: "linkedin", iconLib: "brand" }),
				b("icon", { text: "github.com/prenom-nom", icon: "github", iconLib: "brand" }),
				b("icon", { text: "behance.net/prenom-nom", icon: "behance", iconLib: "brand" }),
				b("icon", { text: "prenom-nom.com", icon: "Globe", iconLib: "lucide" }),
			]),
			w: 300,
			h: 120,
			style: HIDE,
		}),
	},
	{
		label: "Centres d'intérêt",
		icon: "🎨",
		build: () => ({
			section: sec("interests", "Centres d'intérêt", [
				b("tags", { items: ["Randonnée", "Photographie", "Échecs", "Course à pied", "Lecture", "Cuisine"] }),
			]),
			w: 320,
			h: 76,
			style: HIDE,
		}),
	},
	{
		label: "Récompenses",
		icon: "🏆",
		build: () => ({
			section: sec("awards", "Récompenses", [
				b("icon", { text: "1er prix Hackathon National · 2023", icon: "Trophy", iconLib: "lucide" }),
				b("icon", { text: "Employé de l'année · 2022", icon: "Award", iconLib: "lucide" }),
			]),
			w: 400,
			h: 80,
			style: HIDE,
		}),
	},
	{
		label: "Références",
		icon: "👤",
		build: () => ({
			section: sec("references", "Références", [
				b("title", { text: "Sophie Bernard — Directrice" }),
				b("text", { text: "Groupe Meridian · sophie.bernard@email.com" }),
				b("title", { text: "Marc Petit — Responsable RH" }),
				b("text", { text: "Nova Digital · marc.petit@email.com" }),
			]),
			w: 400,
			h: 130,
			style: HIDE,
		}),
	},
];

/* ============ Blocs d'expérience par métier ============ */

const byIndustry = (
	label: string,
	icon: string,
	title: string,
	meta: string,
	bullets: string[],
): RichComponent => ({
	label,
	icon,
	build: () => ({
		section: sec("experience", "Expérience", [
			b("title", { text: title }),
			b("text", { text: meta }),
			b("list", { listStyle: "disc", items: bullets }),
		]),
		w: 470,
		h: 200,
		style: HIDE,
	}),
});

const INDUSTRY: RichComponent[] = [
	byIndustry(
		"Expérience — Développeur",
		"💻",
		"Développeur Full-Stack Senior — Acme Corp",
		"Paris · Janvier 2021 – Aujourd'hui",
		[
			"Conçu et livré une plateforme SaaS servant 50 000+ utilisateurs actifs mensuels",
			"Réduit le temps de chargement de 4,2 s à 0,8 s (optimisation du rendu et du cache)",
			"Encadré 5 développeurs et instauré revues de code et pipeline CI/CD",
			"Migré un monolithe vers des microservices (Docker, Kubernetes, AWS)",
			"Porté la couverture de tests de 45 % à 88 %, divisant par 3 les incidents en production",
		],
	),
	byIndustry(
		"Expérience — Designer",
		"🎨",
		"Product Designer Senior — Studio Nova",
		"Lyon · 2020 – Aujourd'hui",
		[
			"Refonte de l'app mobile ayant augmenté la rétention à 30 jours de +22 %",
			"Créé et maintenu un design system utilisé par 4 équipes produit",
			"Mené 40+ entretiens utilisateurs et tests d'utilisabilité",
			"Collaboré avec les développeurs pour une intégration pixel-perfect",
		],
	),
	byIndustry(
		"Expérience — Commercial",
		"🤝",
		"Responsable Commercial B2B — Groupe Vertex",
		"2019 – Aujourd'hui",
		[
			"Dépassé les objectifs de vente de 135 % deux années consécutives",
			"Développé un portefeuille de 60 comptes grands comptes",
			"Négocié des contrats pluriannuels totalisant 3,2 M€",
			"Formé et animé une équipe de 6 commerciaux",
		],
	),
	byIndustry(
		"Expérience — Étudiant / Stage",
		"🎓",
		"Stage — Assistant Marketing Digital, StartupXYZ",
		"Été 2024 · 3 mois",
		[
			"Géré les réseaux sociaux, +18 % d'engagement en 3 mois",
			"Rédigé 20 articles de blog optimisés SEO",
			"Analysé les performances des campagnes via Google Analytics",
			"Assisté à l'organisation de 2 webinaires (200+ inscrits)",
		],
	),
	{
		label: "Compétences — Développeur",
		icon: "💻",
		build: () => ({
			section: sec("skills", "Compétences", [
				b("bar", { text: "TypeScript / JavaScript", value: 95 }),
				b("bar", { text: "React / Next.js", value: 90 }),
				b("bar", { text: "Node.js", value: 85 }),
				b("bar", { text: "PostgreSQL", value: 80 }),
				b("bar", { text: "Docker / CI-CD", value: 75 }),
			]),
			w: 300,
			h: 170,
			style: HIDE,
		}),
	},
	{
		label: "Compétences — Designer",
		icon: "🎨",
		build: () => ({
			section: sec("skills", "Compétences", [
				b("bar", { text: "Figma", value: 96 }),
				b("bar", { text: "Design System", value: 90 }),
				b("bar", { text: "Prototypage", value: 88 }),
				b("bar", { text: "UX Research", value: 82 }),
				b("bar", { text: "Motion Design", value: 70 }),
			]),
			w: 300,
			h: 170,
			style: HIDE,
		}),
	},
];

export const RICH_COMPONENT_GROUPS: { group: string; items: RichComponent[] }[] = [
	{ group: "Blocs CV (pré-remplis)", items: GENERIC },
	{ group: "Par métier", items: INDUSTRY },
];
