type Tone = "emerald" | "amber" | "rose" | "sky" | "slate";

const TONE_STYLES: Record<Tone, { light: string; dark: string; dot: string }> = {
	emerald: {
		light: "border-emerald-200 bg-emerald-50 text-emerald-700",
		dark: "border-[#1C6049] bg-[#0D3328] text-[#82E3BE]",
		dot: "#13A97B",
	},
	amber: {
		light: "border-orange-200 bg-orange-50 text-orange-700",
		dark: "border-[#7A4A21] bg-[#3B2411] text-[#FFBE8E]",
		dot: "#F28A36",
	},
	rose: {
		light: "border-red-200 bg-red-50 text-red-700",
		dark: "border-[#7A2C3C] bg-[#3A1620] text-[#FFA3AF]",
		dot: "#FF6B7A",
	},
	sky: {
		light: "border-blue-200 bg-blue-50 text-blue-700",
		dark: "border-[#1E3E7A] bg-[#0F1F42] text-[#8FB4FF]",
		dot: "#4F7DFF",
	},
	slate: {
		light: "border-slate-200 bg-slate-100 text-slate-600",
		dark: "border-[#2B4778] bg-[#16294A] text-[#9FB4DF]",
		dot: "#7893C5",
	},
};

export default TONE_STYLES;
export type { Tone };
