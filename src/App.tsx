import { useCallback, useEffect, useState } from "react";
import { getUiTheme, setUiTheme } from "./storage";
import { Builder } from "./ui/Builder";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { HomePage } from "./ui/HomePage";

export default function App() {
	const [currentId, setCurrentId] = useState<string | null>(null);
	const [uiTheme, setTheme] = useState<"light" | "dark">(() => getUiTheme());

	useEffect(() => {
		setUiTheme(uiTheme);
	}, [uiTheme]);

	const toggleTheme = useCallback(
		() => setTheme((t) => (t === "dark" ? "light" : "dark")),
		[],
	);
	const goHome = useCallback(() => setCurrentId(null), []);

	return (
		<ErrorBoundary key={currentId ?? "home"}>
			{currentId ? (
				<Builder cvId={currentId} onBack={goHome} uiTheme={uiTheme} onToggleTheme={toggleTheme} />
			) : (
				<HomePage onOpen={setCurrentId} uiTheme={uiTheme} onToggleTheme={toggleTheme} />
			)}
		</ErrorBoundary>
	);
}
