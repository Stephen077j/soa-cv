import type { Frame } from "../types";
import { MARGIN } from "../types";

const THRESHOLD = 6;

type SnapResult = { x: number; y: number; v: number[]; h: number[] };

export function snapPosition(
	x: number,
	y: number,
	frame: Frame,
	others: Frame[],
	pageW: number,
	pageH: number,
): SnapResult {
	const vCandidates = [MARGIN, pageW - MARGIN, pageW / 2];
	const hCandidates = [MARGIN, pageH - MARGIN, pageH / 2];
	for (const o of others) {
		vCandidates.push(o.x, o.x + o.w, o.x + o.w / 2);
		hCandidates.push(o.y, o.y + o.h, o.y + o.h / 2);
	}

	let bestX = x;
	let bestY = y;
	const v: number[] = [];
	const h: number[] = [];

	let minDx = THRESHOLD;
	for (const c of vCandidates) {
		for (const target of [c, c - frame.w, c - frame.w / 2]) {
			const d = Math.abs(x - target);
			if (d < minDx) {
				minDx = d;
				bestX = target;
				v.length = 0;
				v.push(c);
			}
		}
	}

	let minDy = THRESHOLD;
	for (const c of hCandidates) {
		for (const target of [c, c - frame.h, c - frame.h / 2]) {
			const d = Math.abs(y - target);
			if (d < minDy) {
				minDy = d;
				bestY = target;
				h.length = 0;
				h.push(c);
			}
		}
	}

	return { x: bestX, y: bestY, v, h };
}
