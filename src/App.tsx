import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { EmailsPage } from "@/pages/EmailsPage";
import { GhlPage } from "@/pages/GhlPage";
import { PaymentsPage } from "@/pages/PaymentsPage";
import { KbPage } from "@/pages/KbPage";
import { AgentPage } from "@/pages/AgentPage";
import { ToastProvider } from "@/components/ui/Toast";

export default function App() {
	return (
		<ToastProvider>
			<BrowserRouter>
				<Routes>
					<Route element={<Layout />}>
						<Route
							path="/"
							element={
								<Navigate
									to="/overview"
									replace
								/>
							}
						/>
						<Route
							path="/emails"
							element={<EmailsPage />}
						/>
						<Route
							path="/ghl"
							element={<GhlPage />}
						/>
						<Route
							path="/payments"
							element={<PaymentsPage />}
						/>
						<Route
							path="/kb"
							element={<KbPage />}
						/>
						<Route
							path="/agent"
							element={<AgentPage />}
						/>
						<Route
							path="*"
							element={
								<Navigate
									to="/overview"
									replace
								/>
							}
						/>
					</Route>
				</Routes>
			</BrowserRouter>
		</ToastProvider>
	);
}
