import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

// Empêche qu'un crash de rendu affiche un écran noir : montre l'erreur + un
// bouton de récupération (recharge l'app sans perdre les CV en localStorage).
export class ErrorBoundary extends Component<Props, State> {
	state: State = { error: null };

	static getDerivedStateFromError(error: Error): State {
		return { error };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		// Laisse une trace exploitable dans la console.
		console.error("SOA-cv — erreur de rendu :", error, info.componentStack);
	}

	render() {
		if (!this.state.error) return this.props.children;
		return (
			<div className="crash">
				<div className="crash-card">
					<h1>Oups, un problème est survenu</h1>
					<p>
						Vos CV sont en sécurité (stockés localement). Rechargez l'application pour continuer.
					</p>
					<pre className="crash-detail">{this.state.error.message}</pre>
					<div className="crash-actions">
						<button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
							Recharger
						</button>
						<button
							type="button"
							className="btn"
							onClick={() => {
								localStorage.removeItem("soa-cv:last-open");
								window.location.reload();
							}}
						>
							Revenir à l'accueil
						</button>
					</div>
				</div>
			</div>
		);
	}
}
