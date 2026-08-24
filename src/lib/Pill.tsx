import TONE_STYLES, { Tone } from "./tone";

function Pill({
	tone = "slate",
	dot,
	isDarkMode,
	children,
}: {
	tone?: Tone;
	dot?: boolean;
	isDarkMode?: boolean;
	children: React.ReactNode;
}) {
	const s = TONE_STYLES[tone] ?? TONE_STYLES.slate;

	return (
		<div
			className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
				isDarkMode ? s.dark : s.light
			}`}
		>
			{dot && (
				<span
					className="h-1.5 w-1.5 shrink-0 rounded-full"
					style={{ backgroundColor: s.dot }}
				/>
			)}
			{children}
		</div>
	);
}

export default Pill;
