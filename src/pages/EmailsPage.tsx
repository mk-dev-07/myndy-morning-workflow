import { useMemo, useState } from "react";
import {
	AlertCircle,
	CalendarCheck,
	ChevronDown,
	CreditCard,
	LifeBuoy,
	Loader2,
	RefreshCw,
	Send,
	Sparkles,
	UserPlus,
	type LucideIcon,
} from "lucide-react";
import { useEmailStream, type StreamCategory, type StreamEmail } from "@/lib/emailStream";
import { Card, PageHeader, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAdminTheme } from "@/lib/theme";
import Pill from "@/lib/Pill";

type Filter = StreamCategory | "all";

const tabs: { id: Filter; label: string; icon: LucideIcon }[] = [
	{ id: "all", label: "All", icon: Sparkles },
	{ id: "new-lead", label: "New Lead", icon: UserPlus },
	{ id: "booked-appointment", label: "Booked", icon: CalendarCheck },
	{ id: "customer-support", label: "Support", icon: LifeBuoy },
	{ id: "failed-payment", label: "Failed Payment", icon: CreditCard },
];

const categoryMeta: Record<
	StreamCategory,
	{ tone: "emerald" | "sky" | "amber" | "rose" | "slate"; label: string }
> = {
	"new-lead": { tone: "emerald", label: "New Lead" },
	"booked-appointment": { tone: "sky", label: "Booked Appointment" },
	"customer-support": { tone: "amber", label: "Customer Support" },
	"failed-payment": { tone: "rose", label: "Failed Payment" },
	other: { tone: "slate", label: "Other" },
};

function metaFor(cat: StreamCategory) {
	return categoryMeta[cat] ?? categoryMeta.other;
}

function formatDate(raw: string): string {
	if (!raw) return "";
	const d = new Date(raw);
	return Number.isNaN(d.getTime())
		? raw
		: d.toLocaleString("en-US", { hour: "numeric", minute: "2-digit" });
}

function preview(text: string, n = 90): string {
	if (!text) return "No draft preview available.";
	return text.length > n ? `${text.slice(0, n).trimEnd()}…` : text;
}

function initials(name: string): string {
	return (
		name
			.split(" ")
			.map((p) => p[0])
			.filter(Boolean)
			.join("")
			.slice(0, 2)
			.toUpperCase() || "??"
	);
}

export function EmailsPage() {
	const { notify } = useToast();
	const { emails, loading, error, approvingId, load, approveAndSend, requestRevision } = useEmailStream();

	const [tab, setTab] = useState<Filter>("all");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [drafts, setDrafts] = useState<Record<string, string>>({});

	const theme = useAdminTheme();
	const { isDarkMode } = theme;
	const dividerColorClass = isDarkMode ? "divide-[#152A50]" : "divide-slate-100";

	const filtered = useMemo(
		() => (tab === "all" ? emails : emails.filter((e) => e.categoryKey === tab)),
		[emails, tab],
	);

	const counts = useMemo(() => {
		const c: Record<string, number> = { all: emails.length };
		for (const e of emails) {
			c[e.categoryKey] = (c[e.categoryKey] ?? 0) + 1;
		}
		return c;
	}, [emails]);

	const selected: StreamEmail | undefined = filtered.find((e) => e.id === selectedId) ?? filtered[0];

	const getDraft = (email: StreamEmail): string => drafts[email.id] ?? email.aiDraftReply ?? "";
	const setDraft = (id: string, text: string) => setDrafts((prev) => ({ ...prev, [id]: text }));

	const handleApprove = async (email: StreamEmail) => {
		const finalText = getDraft(email);
		if (!email.approvalUrl) {
			notify("No approval URL for this contact — cannot send", "warning");
			return;
		}
		const ok = await approveAndSend(email, finalText);
		if (ok) {
			notify(`Approved & sent reply to ${email.contactName}`, "success");
			setDrafts((prev) => {
				const next = { ...prev };
				delete next[email.id];
				return next;
			});
		} else {
			notify("Approval failed — please check console", "error");
		}
	};

	return (
		<div className="flex flex-col flex-1 h-full min-h-0 p-4 space-y-4 overflow-y-auto sm:p-6 scrollbar-thin">
			{/* Header and Filter Controls */}
			<div className={`p-5 rounded-2xl border ${theme.panelClass}`}>
				<SectionHeader
					title="Live AI Email Processing Stream"
					description="Claude classifies inbound mail in real time"
					icon={<Sparkles className={`w-4 h-4 ${theme.subtleClass}`} />}
					actions={
						loading ? (
							<Badge
								tone="sky"
								dot
							>
								Loading
							</Badge>
						) : error ? (
							<Badge
								tone="rose"
								dot
							>
								Error
							</Badge>
						) : (
							<Badge
								tone="emerald"
								dot
							>
								Live · {emails.length} loaded
							</Badge>
						)
					}
				/>

				<div className="flex items-center gap-2 pb-1 mt-4 overflow-x-auto scrollbar-none">
					{tabs.map((t) => {
						const Icon = t.icon;
						const isActive = tab === t.id;
						const count = counts[t.id] ?? 0;
						return (
							<button
								key={t.id}
								onClick={() => setTab(t.id)}
								className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
									isActive
										? "bg-gradient-to-r from-[#1F44B3] via-[#3980F5] to-[#2867ED] text-white shadow-sm"
										: `${theme.softPanelClass} ${theme.mutedClass} hover:opacity-90`
								} border ${isActive ? "border-transparent" : theme.dividerClass}`}
							>
								<Icon className="w-4 h-4" />
								<span>{t.label}</span>
								<span
									className={`ml-0.5 rounded-full px-2 py-0.5 text-[10px] ${
										isActive ? "bg-white/20 text-white" : theme.chipClass
									}`}
								>
									{count}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* Loading State */}
			{loading && (
				<div className={`flex flex-1 items-center justify-center gap-3 py-20 ${theme.mutedClass}`}>
					<Loader2 className="w-6 h-6 animate-spin text-[#3980F5]" />
					<span className="text-sm font-medium">Loading emails from GoHighLevel…</span>
				</div>
			)}

			{/* Error State */}
			{!loading && error && (
				<div
					className={`flex flex-col items-center justify-center flex-1 gap-3 py-16 text-center rounded-2xl border ${theme.panelClass}`}
				>
					<AlertCircle className="w-8 h-8 text-rose-500" />
					<div>
						<p className={`text-base font-semibold ${theme.headingClass}`}>
							Could not load emails
						</p>
						<p className={`mt-1 text-xs ${theme.mutedClass}`}>{error}</p>
					</div>
					<button
						className={theme.compactGhostButtonClass}
						onClick={load}
					>
						<RefreshCw className="h-3.5 w-3.5" />
						Retry
					</button>
				</div>
			)}

			{/* Empty State */}
			{!loading && !error && filtered.length === 0 && (
				<div
					className={`flex flex-col items-center justify-center flex-1 gap-2 py-16 text-center rounded-2xl border ${theme.panelClass} ${theme.mutedClass}`}
				>
					<Sparkles className="w-8 h-8 opacity-40" />
					<p className="text-sm font-medium">No emails found in this category.</p>
				</div>
			)}

			{/* Single Column List Layout */}
			{!loading && !error && filtered.length > 0 && (
				<div className="space-y-3">
					{filtered.map((email) => {
						const meta = metaFor(email.categoryKey);
						const isExpanded = selected?.id === email.id;

						return (
							<div
								key={email.id}
								className={`rounded-2xl border transition-all ${theme.panelClass} ${
									isExpanded ? "ring-2 ring-[#3980F5]/30" : ""
								}`}
							>
								{/* List Item Header / Summary Row */}
								<div
									onClick={() => setSelectedId(isExpanded ? null : email.id)}
									className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 cursor-pointer transition-colors ${theme.rowHoverClass}`}
								>
									<div className="flex items-start min-w-0 gap-3 sm:items-center">
										<span
											className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${theme.chipClass}`}
										>
											{initials(email.contactName)}
										</span>
										<div className="min-w-0">
											<div className="flex flex-wrap items-center gap-2">
												<span
													className={`text-sm font-semibold truncate ${theme.headingClass}`}
												>
													{email.contactName}
												</span>
												<Badge tone={meta.tone}>{email.category || meta.label}</Badge>
												{email.failedPaymentAmount != null &&
													email.failedPaymentAmount > 0 && (
														<Badge tone="rose">
															${email.failedPaymentAmount.toFixed(2)}
														</Badge>
													)}
											</div>
											<p className={`text-xs truncate mt-0.5 ${theme.mutedClass}`}>
												{email.email || "No email on file"} ·{" "}
												{preview(email.aiDraftReply)}
											</p>
										</div>
									</div>

									<div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-[#203F70]">
										<span className="text-xs font-medium text-[#13A97B]">
											{email.confidenceScore}% match
										</span>
										<span className={`font-mono text-xs ${theme.subtleClass}`}>
											{formatDate(email.dateAdded)}
										</span>
										<ChevronDown
											className={`w-4 h-4 transition-transform ${theme.mutedClass} ${
												isExpanded ? "rotate-180 text-[#3980F5]" : ""
											}`}
										/>
									</div>
								</div>

								{/* Expanded Inline Detail Pane */}
								{isExpanded && (
									<div
										className={`p-4 sm:p-6 border-t ${theme.dividerClass} space-y-4 animate-fade-in`}
									>
										{/* Failed Payment Warning */}
										{email.failedPaymentAmount != null &&
											email.failedPaymentAmount > 0 && (
												<div className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium border rounded-xl border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200">
													<CreditCard className="w-4 h-4 shrink-0" />
													<span>
														Failed payment notice:{" "}
														<strong>
															${email.failedPaymentAmount.toFixed(2)}
														</strong>
													</span>
												</div>
											)}

										<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
											{/* Original Inbound Box */}
											<div>
												<p className="mb-2 text-xs font-semibold tracking-wider uppercase text-[#3980F5]">
													Original Inbound Message
												</p>
												<div
													className={`p-4 overflow-y-auto text-sm whitespace-pre-wrap border rounded-xl max-h-56 scrollbar-thin ${theme.quoteBoxClass}`}
												>
													{email.originalEmail ||
														"No original message data available."}
												</div>
											</div>

											{/* AI Draft Reply Textarea */}
											<div>
												<p className="mb-2 text-xs font-semibold tracking-wider uppercase text-[#13A97B]">
													AI Draft Reply
												</p>
												<textarea
													value={getDraft(email)}
													onChange={(e) => setDraft(email.id, e.target.value)}
													placeholder="No draft reply available for this contact."
													rows={6}
													className={`w-full p-3.5 text-sm leading-relaxed border resize-y rounded-xl outline-none transition ${theme.fieldSkinClass}`}
												/>
											</div>
										</div>

										{/* Footer Actions */}
										<div
											className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t ${theme.dividerClass}`}
										>
											<span className={`text-xs ${theme.mutedClass}`}>
												AI Confidence Score:{" "}
												<strong className="text-[#13A97B]">
													{email.confidenceScore}%
												</strong>
											</span>

											{!email.approvalUrl ? (
												<div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#13A97B] bg-[#13A97B]/10 border border-[#13A97B]/20 rounded-xl">
													<CalendarCheck className="w-4 h-4" />
													Replied & Logged
												</div>
											) : (
												<div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
													<button
														className={theme.compactGhostButtonClass}
														disabled={approvingId === email.id}
														onClick={async () => {
															await requestRevision(
																email,
																"Please make the tone warmer and more concise.",
															);
														}}
													>
														Request Revision
													</button>

													<button
														className={theme.compactPrimaryButtonClass}
														disabled={approvingId === email.id}
														onClick={() => handleApprove(email)}
													>
														{approvingId === email.id ? (
															<>
																<Loader2 className="w-3.5 h-3.5 animate-spin" />
																Working…
															</>
														) : (
															<>
																<Send className="w-3.5 h-3.5" />
																Approve & Send
															</>
														)}
													</button>
												</div>
											)}
										</div>
									</div>
								)}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
