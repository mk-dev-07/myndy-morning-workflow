import { NavLink } from "react-router-dom";
import {
	Activity,
	Bot,
	CreditCard,
	FileText,
	Mail,
	Settings,
	Sun,
	Moon,
	type LucideIcon,
} from "lucide-react";
import { useAdminTheme } from "@/lib/theme";
import { useTheme } from "./contexts/ThemeContext";

interface NavItem {
	to: string;
	label: string;
	icon: LucideIcon;
}

// Removed Overview and GHL Smartlists
const nav: NavItem[] = [
	{ to: "/emails", label: "Email Stream", icon: Mail },
	{ to: "/payments", label: "Payment Alerts", icon: CreditCard },
	{ to: "/kb", label: "Knowledge Base", icon: FileText },
	{ to: "/agent", label: "Agent Settings", icon: Bot },
];

export function Sidebar() {
	const { toggleTheme } = useTheme();
	const theme = useAdminTheme();

	return (
		<aside className={`flex-col hidden px-3 py-5 border-r w-60 shrink-0 lg:flex ${theme.panelClass}`}>
			<div className="flex items-center gap-2.5 px-2">
				<div className="flex items-center justify-center text-white shadow-lg h-9 w-9 rounded-xl bg-gradient-to-br from-[#1F44B3] to-[#3980F5] shadow-[#3980F5]/20">
					<Activity className="w-5 h-5" />
				</div>
				<div className="leading-tight">
					<p className={`text-sm font-semibold tracking-tight ${theme.headingClass}`}>Myndy</p>
					<p className={`text-[11px] ${theme.mutedClass}`}>Daily Morning Agent</p>
				</div>
			</div>

			<nav className="flex flex-col flex-1 gap-1 mt-7">
				<p
					className={`px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider ${theme.mutedClass}`}
				>
					Operations
				</p>
				{nav.map((item) => (
					<NavLink
						key={item.to}
						to={item.to}
						className={({ isActive }) =>
							`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
								isActive
									? theme.isDarkMode
										? "bg-[#10244A] text-[#F2F6FF] ring-1 ring-[#203F70]"
										: "bg-blue-50 text-slate-900 ring-1 ring-slate-300 font-semibold"
									: `${theme.mutedClass} ${theme.rowHoverClass} ${
											theme.isDarkMode ? "hover:text-[#F2F6FF]" : "hover:text-slate-900"
										}`
							}`
						}
					>
						{({ isActive }) => {
							const Icon = item.icon;
							return (
								<>
									<Icon
										className={`h-4 w-4 ${
											isActive
												? "text-[#3980F5]"
												: `${theme.mutedClass} group-hover:text-[#3980F5]`
										}`}
									/>
									<span className="flex-1 text-left">{item.label}</span>
								</>
							);
						}}
					</NavLink>
				))}

				<p
					className={`px-3 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-wider ${theme.mutedClass}`}
				>
					System
				</p>

				{/* Theme Toggle Button */}
				<button
					onClick={toggleTheme}
					className={`group mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${theme.mutedClass} ${theme.rowHoverClass} ${
						theme.isDarkMode ? "hover:text-[#F2F6FF]" : "hover:text-slate-900"
					}`}
				>
					{theme.isDarkMode ? (
						<>
							<Sun className={`w-4 h-4 ${theme.mutedClass} group-hover:text-[#3980F5]`} />
							<span className="flex-1 text-left">Light Mode</span>
						</>
					) : (
						<>
							<Moon className={`w-4 h-4 ${theme.mutedClass} group-hover:text-[#3980F5]`} />
							<span className="flex-1 text-left">Dark Mode</span>
						</>
					)}
				</button>
			</nav>

			{/* <div className={`p-3 mt-auto border rounded-xl ${theme.softPanelClass}`}>
				<div className="flex items-center gap-2">
					<span className="relative flex w-2 h-2">
						<span className="absolute inline-flex w-full h-full rounded-full animate-pulse-dot bg-[#13A97B]" />
						<span className="relative inline-flex w-2 h-2 rounded-full bg-[#13A97B]" />
					</span>
					<p className={`text-xs font-medium ${theme.headingClass}`}>Agent Online</p>
				</div>
				<p className={`mt-1 text-[11px] ${theme.mutedClass}`}>Next run: Tomorrow 06:00 AM</p>
			</div> */}
		</aside>
	);
}
