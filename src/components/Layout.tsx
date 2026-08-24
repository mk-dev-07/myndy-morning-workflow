import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { useAdminTheme } from "@/lib/theme";

export function Layout() {
	const location = useLocation();
	const [transitionKey, setTransitionKey] = useState(location.pathname);

	const theme = useAdminTheme();

	useEffect(() => {
		setTransitionKey(location.pathname);
	}, [location.pathname]);

	return (
		<div
			className={`flex min-h-screen 2xl:h-screen 2xl:max-h-screen ${
				theme.isDarkMode ? "bg-[#0B1A36]" : "bg-[#f6f9ff]"
			}`}
		>
			<Sidebar />
			<div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
				<main className="flex flex-col flex-1 min-h-0 overflow-y-auto scrollbar-thin">
					<div
						key={transitionKey}
						className="flex flex-col flex-1 min-h-0 animate-fade-in"
					>
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
