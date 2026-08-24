import { useTheme } from "@/components/contexts/ThemeContext";

export const adminTheme = (isDarkMode: boolean) => ({
	panelClass: isDarkMode ? "border-[#29487D] bg-[#0B1A36]" : "border-slate-300 bg-white shadow-sm",
	softPanelClass: isDarkMode ? "border-[#203F70] bg-[#10244A]" : "border-slate-200 bg-slate-100/70",
	headingClass: isDarkMode ? "text-[#F2F6FF]" : "text-slate-900",
	mutedClass: isDarkMode ? "text-[#8FA8D4]" : "text-slate-600",
	dividerClass: isDarkMode ? "border-[#203F70]" : "border-slate-300",
	bodyClass: isDarkMode ? "text-[#C6D8F5]" : "text-slate-800",
	rowHoverClass: isDarkMode ? "hover:bg-[#10244A]" : "hover:bg-slate-100/80",
	inputClass: `h-10 w-full rounded-xl border px-3 text-sm outline-none transition focus:border-[#4F7DFF] focus:ring-2 focus:ring-[#4F7DFF]/20 ${
		isDarkMode
			? "border-[#29487D] bg-[#10244A] text-[#E7EFFF] placeholder:text-[#6F8FC8]"
			: "border-slate-300 bg-white text-slate-800 placeholder:text-slate-400"
	}`,
	ghostButtonClass: `inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition disabled:opacity-50 ${
		isDarkMode
			? "border-[#29487D] bg-[#10244A] text-[#D9E6FF] hover:bg-[#16305C]"
			: "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
	}`,
	compactGhostButtonClass: `inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:opacity-50 ${
		isDarkMode
			? "border-[#29487D] bg-[#10244A] text-[#D9E6FF] hover:bg-[#16305C]"
			: "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
	}`,
	iconButtonClass: `inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition disabled:opacity-50 ${
		isDarkMode
			? "border-[#29487D] bg-[#10244A] text-[#9FB4DF] hover:bg-[#16305C]"
			: "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
	}`,
	primaryButtonClass:
		"inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1F44B3] via-[#3980F5] to-[#2867ED] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(41,103,237,0.3)] transition hover:opacity-90 disabled:opacity-50",
	dangerButtonClass: `inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition disabled:opacity-50 ${
		isDarkMode
			? "border-[#7A2C3C] bg-[#3A1620] text-[#FFA3AF] hover:bg-[#4A1C29]"
			: "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
	}`,
	subtleClass: isDarkMode ? "text-[#6F8FC8]" : "text-slate-500",
	rowActiveClass: isDarkMode ? "bg-[#16305C]" : "bg-blue-50/80 border-l-4 border-l-[#3980F5]",
	chipClass: isDarkMode
		? "bg-[#16305C] text-[#D9E6FF] ring-1 ring-[#29487D]"
		: "bg-slate-200 text-slate-700 ring-1 ring-slate-300",
	quoteBoxClass: isDarkMode
		? "border-[#203F70] bg-[#10244A] text-[#C6D8F5]"
		: "border-slate-300 bg-slate-50 text-slate-800",
	fieldSkinClass: isDarkMode
		? "border-[#29487D] bg-[#10244A] text-[#E7EFFF] placeholder:text-[#6F8FC8]"
		: "border-slate-400! bg-white text-slate-800 placeholder:text-slate-400",
	compactPrimaryButtonClass:
		"inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1F44B3] via-[#3980F5] to-[#2867ED] px-3 text-xs font-semibold text-white shadow-[0_4px_10px_rgba(41,103,237,0.35)] transition hover:opacity-90 disabled:opacity-50",
});

export type AdminTheme = ReturnType<typeof adminTheme> & { isDarkMode: boolean };

export function useAdminTheme(): AdminTheme {
	const { isDarkMode } = useTheme();
	return { isDarkMode, ...adminTheme(isDarkMode) };
}
