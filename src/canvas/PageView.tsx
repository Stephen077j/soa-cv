import { useStore } from "../store";
import { pageSize } from "../types";
import { DecorView } from "./DecorView";
import { FrameView } from "./FrameView";

type PageViewProps = {
	page: number;
	interactive: boolean;
};

export function PageView({ page, interactive }: PageViewProps) {
	const cv = useStore((s) => s.cv);
	const guides = useStore((s) => s.guides);
	const showGrid = useStore((s) => s.showGrid);
	if (!cv) return null;

	const { w, h } = pageSize(cv);

	return (
		<div
			className={`page${showGrid && interactive ? " grid-on" : ""}`}
			data-page={page}
			style={{
				width: w,
				height: h,
				background: cv.theme.pageBackground,
				fontFamily: cv.theme.fontBody,
				fontSize: cv.theme.baseSize,
				lineHeight: cv.theme.lineHeight,
				color: cv.theme.text,
				["--cv-primary" as string]: cv.theme.primary,
				["--cv-muted" as string]: cv.theme.muted,
				["--cv-heading" as string]: cv.theme.fontHeading,
			}}
		>
			{cv.decor
				.filter((d) => (d.page ?? 0) === page)
				.map((d, i) => (
					<DecorView key={`decor-${page}-${i}-${d.shape ?? "rect"}-${d.color}`} d={d} />
				))}
			{cv.frames
				.filter((f) => (f.page ?? 0) === page)
				.map((frame) => (
					<FrameView key={frame.id} frame={frame} interactive={interactive} />
				))}
			{interactive &&
				guides.page === page &&
				guides.v.map((x) => <div key={`gv-${x}`} className="guide guide-v" style={{ left: x }} />)}
			{interactive &&
				guides.page === page &&
				guides.h.map((y) => <div key={`gh-${y}`} className="guide guide-h" style={{ top: y }} />)}
			{cv.pageNumbers && (
				<div className="page-number">
					{page + 1} / {cv.pages}
				</div>
			)}
		</div>
	);
}
