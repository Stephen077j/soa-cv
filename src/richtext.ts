// Texte riche inline : le texte des blocs title/text peut contenir des balises
// inline (gras, italique, souligné, couleur). On assainit strictement à l'entrée
// (édition, import JSON) pour éviter toute injection.

const ALLOWED_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "S", "STRIKE", "SPAN", "FONT", "BR"]);
const SAFE_STYLE = /(color|background-color|font-weight|font-style|text-decoration)\s*:\s*[^;]+/gi;

export function sanitizeHtml(html: string): string {
	const tpl = document.createElement("template");
	tpl.innerHTML = html ?? "";

	const clean = (parent: Node) => {
		for (const node of [...parent.childNodes]) {
			if (node.nodeType === Node.COMMENT_NODE) {
				node.remove();
				continue;
			}
			if (node.nodeType !== Node.ELEMENT_NODE) continue;
			const el = node as HTMLElement;
			if (!ALLOWED_TAGS.has(el.tagName)) {
				// Balise interdite : on remonte ses enfants et on la supprime.
				el.replaceWith(...el.childNodes);
				clean(parent);
				return;
			}
			for (const attr of [...el.attributes]) {
				const name = attr.name.toLowerCase();
				if (name === "style") {
					const safe = (el.getAttribute("style") ?? "").match(SAFE_STYLE) ?? [];
					if (safe.length) el.setAttribute("style", `${safe.join("; ")};`);
					else el.removeAttribute("style");
				} else if (el.tagName === "FONT" && (name === "color" || name === "face")) {
					// autorisé
				} else {
					el.removeAttribute(attr.name);
				}
			}
			clean(el);
		}
	};

	clean(tpl.content);
	return tpl.innerHTML;
}

// Convertit le HTML inline en texte brut (export DOCX, validation).
export function htmlToPlain(html: string): string {
	if (!html) return "";
	if (!/[<&]/.test(html)) return html; // déjà du texte brut
	const div = document.createElement("div");
	div.innerHTML = html;
	return div.textContent ?? "";
}
