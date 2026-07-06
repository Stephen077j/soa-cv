import { htmlToPlain } from "../richtext";
import type { Block, CV, Section } from "../types";

// Rendu ATS : une seule colonne, texte pur, ordre de lecture, sans couleur ni
// positionnement — maximise le parsing par les robots de recrutement.
function orderedSections(cv: CV): Section[] {
	return [...cv.frames]
		.filter((f) => !f.hidden)
		.sort((a, b) => (a.page ?? 0) - (b.page ?? 0) || a.y - b.y || a.x - b.x)
		.map((f) => cv.sections.find((s) => s.id === f.ref))
		.filter((s): s is Section => Boolean(s) && s!.type !== "element");
}

function AtsBlock({ block }: { block: Block }) {
	switch (block.kind) {
		case "title":
			return <p className="ats-item-title">{htmlToPlain(block.text ?? "")}</p>;
		case "text":
			return <p>{htmlToPlain(block.text ?? "")}</p>;
		case "quote":
			return <p>“{htmlToPlain(block.text ?? "")}”</p>;
		case "list":
			return (
				<ul>
					{(block.items ?? []).map((it, i) => (
						<li key={`${block.id}-${i}`}>{it}</li>
					))}
				</ul>
			);
		case "tags":
			return <p>{(block.items ?? []).join(" · ")}</p>;
		case "icon":
			return <p>{htmlToPlain(block.text ?? "")}</p>;
		case "bar":
		case "dots":
		case "rating":
			return (
				<p>
					{htmlToPlain(block.text ?? "")}
					{block.kind === "bar" && block.value !== undefined ? ` — ${block.value}%` : ""}
				</p>
			);
		case "stat":
			return (
				<p>
					<strong>{htmlToPlain(block.text ?? "")}</strong> {(block.items ?? []).join(" ")}
				</p>
			);
		default:
			return null;
	}
}

export function AtsDocument({ cv }: { cv: CV }) {
	const sections = orderedSections(cv);
	return (
		<div className="ats-root">
			{sections.map((section) => {
				if (section.type === "personal") {
					const name = htmlToPlain(section.blocks.find((b) => b.kind === "title")?.text ?? "");
					const headline = htmlToPlain(section.blocks.find((b) => b.kind === "text")?.text ?? "");
					return (
						<header key={section.id} className="ats-header">
							<h1>{name}</h1>
							{headline && <p className="ats-headline">{headline}</p>}
						</header>
					);
				}
				return (
					<section key={section.id} className="ats-section">
						<h2>{section.title.toUpperCase()}</h2>
						{section.blocks.map((block) => (
							<AtsBlock key={block.id} block={block} />
						))}
					</section>
				);
			})}
		</div>
	);
}
