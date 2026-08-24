import { type ReactNode } from "react";
import { useAdminTheme } from "@/lib/theme";

interface CardProps {
	children: ReactNode;
	className?: string;
}

export function Card({ children, className = "" }: CardProps) {
	const theme = useAdminTheme();

	return (
		<div className={`rounded-2xl border transition-all ${theme.panelClass} ${className}`}>{children}</div>
	);
}

interface SectionHeaderProps {
	title: string;
	description?: string;
	icon?: ReactNode;
	actions?: ReactNode;
}

export function SectionHeader({ title, description, icon, actions }: SectionHeaderProps) {
	const theme = useAdminTheme();

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex items-start gap-3">
				{icon && (
					<div
						className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${theme.chipClass}`}
					>
						{icon}
					</div>
				)}
				<div>
					<h2 className={`text-base font-semibold tracking-tight ${theme.headingClass}`}>
						{title}
					</h2>
					{description && <p className={`mt-0.5 text-sm ${theme.mutedClass}`}>{description}</p>}
				</div>
			</div>
			{actions && <div className="flex items-center gap-2">{actions}</div>}
		</div>
	);
}

interface PageHeaderProps {
	title: string;
	description?: string;
	actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
	const theme = useAdminTheme();

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h1 className={`text-xl font-bold tracking-tight sm:text-2xl ${theme.headingClass}`}>
					{title}
				</h1>
				{description && <p className={`mt-1 text-sm ${theme.mutedClass}`}>{description}</p>}
			</div>
			{actions && <div className="flex items-center gap-2">{actions}</div>}
		</div>
	);
}
