import { useMemo, useState } from "react";
import {
	AlertCircle,
	CalendarCheck,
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
import { Card, SectionHeader } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { useToast } from "./ui/Toast";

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

function formatDate(raw: string): string {
	if (!raw) return "";
	const d = new Date(raw);
	return Number.isNaN(d.getTime())
		? raw
		: new Intl.DateTimeFormat("en-US", {
				month: "short",
				day: "numeric",
				hour: "numeric",
				minute: "2-digit",
			}).format(d);
}

export function EmailStream() {
	const { notify } = useToast();
	const { emails, loading, error, approvingId, load, approveAndSend } = useEmailStream();

	const [tab, setTab] = useState<Filter>("all");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [drafts, setDrafts] = useState<Record<string, string>>({});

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

	// Keep a valid selection when data changes.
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
			notify("Approval failed — please try again", "warning");
		}
	};

	return (
		<Card className="overflow-hidden">
			<div className="p-5 border-b border-slate-800">
				<SectionHeader
					title="Live AI Email Processing Stream"
					description="Claude classifies inbound mail in real time"
					icon={<Sparkles className="w-4 h-4" />}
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
				<div className="mt-4 flex flex-wrap gap-1.5">
					{tabs.map((t) => {
						const Icon = t.icon;
						const isActive = tab === t.id;
						const count = counts[t.id] ?? 0;
						return (
							<button
								key={t.id}
								onClick={() => setTab(t.id)}
								className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${isActive ? "bg-sky-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
							>
								<Icon className="h-3.5 w-3.5" />
								{t.label}
								<span
									className={`ml-0.5 rounded-full px-1.5 text-[10px] ${isActive ? "bg-white/20" : "bg-slate-900/40"}`}
								>
									{count}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			{loading && (
				<div className="flex items-center justify-center gap-3 py-16 text-slate-400">
					<Loader2 className="w-5 h-5 animate-spin text-sky-400" />
					<span className="text-sm">Loading emails from GoHighLevel…</span>
				</div>
			)}

			{!loading && error && (
				<div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
					<AlertCircle className="w-8 h-8 text-rose-400" />
					<div>
						<p className="text-sm font-semibold text-white">Could not load emails</p>
						<p className="mt-1 text-xs text-slate-400">{error}</p>
					</div>
					<Button
						size="sm"
						icon={<RefreshCw className="h-3.5 w-3.5" />}
						onClick={load}
					>
						Retry
					</Button>
				</div>
			)}

			{!loading && !error && filtered.length === 0 && (
				<div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
					<Sparkles className="h-7 w-7 text-slate-600" />
					<p className="text-sm">No emails in this category.</p>
				</div>
			)}

			{!loading && !error && filtered.length > 0 && (
				<div className="grid grid-cols-1 lg:grid-cols-5">
					<div className="max-h-[460px] divide-y divide-slate-800 overflow-y-auto scrollbar-thin lg:col-span-2">
						{filtered.map((email) => {
							const meta = metaFor(email.categoryKey);
							const isActive = selected?.id === email.id;
							return (
								<button
									key={email.id}
									onClick={() => setSelectedId(email.id)}
									className={`flex w-full flex-col gap-1.5 px-4 py-3 text-left transition-colors ${isActive ? "bg-slate-800/50" : "hover:bg-slate-800/30"}`}
								>
									<div className="flex items-center gap-2">
										<span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 text-[10px] font-semibold text-slate-300 ring-1 ring-slate-700/60">
											{initials(email.contactName)}
										</span>
										<span className="text-sm font-semibold truncate text-slate-100">
											{email.contactName}
										</span>
										<span className="ml-auto shrink-0 font-mono text-[10px] text-slate-500">
											{formatDate(email.dateAdded)}
										</span>
									</div>
									<p className="text-xs font-medium truncate text-slate-300">
										{email.email || "No email on file"}
									</p>
									<p className="text-xs truncate text-slate-500">
										{preview(email.aiDraftReply)}
									</p>
									<div className="flex items-center gap-1.5">
										<Badge tone={meta.tone}>{email.category || meta.label}</Badge>
										{email.failedPaymentAmount != null &&
											email.failedPaymentAmount > 0 && (
												<Badge tone="rose">
													${email.failedPaymentAmount.toFixed(2)}
												</Badge>
											)}
										<span className="ml-auto text-[10px] text-emerald-400">
											{email.confidenceScore}%
										</span>
									</div>
								</button>
							);
						})}
					</div>

					<div className="p-5 border-t border-slate-800 lg:col-span-3 lg:border-l lg:border-t-0">
						{selected && (
							<div className="flex flex-col h-full animate-fade-in">
								<div className="flex items-start justify-between gap-3">
									<div>
										<h3 className="text-base font-semibold tracking-tight text-white">
											{selected.contactName}
										</h3>
										<p className="mt-0.5 text-xs text-slate-400">
											{selected.email || "No email on file"} ·{" "}
											{formatDate(selected.dateAdded)}
										</p>
									</div>
									<Badge tone={metaFor(selected.categoryKey).tone}>
										{selected.category || metaFor(selected.categoryKey).label}
									</Badge>
								</div>

								{selected.failedPaymentAmount != null && selected.failedPaymentAmount > 0 && (
									<div className="flex items-center gap-2 px-3 py-2 mt-3 text-xs border rounded-lg border-rose-500/20 bg-rose-500/10 text-rose-200">
										<CreditCard className="h-3.5 w-3.5" />
										Failed payment: ${selected.failedPaymentAmount.toFixed(2)}
									</div>
								)}

								<p className="mt-4 text-xs font-semibold tracking-wider uppercase text-emerald-400">
									AI Draft Reply
								</p>
								<textarea
									value={getDraft(selected)}
									onChange={(e) => setDraft(selected.id, e.target.value)}
									rows={7}
									placeholder="No draft reply available for this contact."
									className="w-full p-3 mt-2 text-sm leading-relaxed border resize-y rounded-xl border-slate-700 bg-slate-800/50 text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
								/>

								<div className="flex items-center justify-between pt-4 mt-auto">
									<span className="text-xs text-slate-500">
										Confidence:{" "}
										<span className="font-semibold text-emerald-400">
											{selected.confidenceScore}%
										</span>
									</span>
									<div className="flex gap-2">
										<Button
											size="sm"
											onClick={() =>
												notify("Draft sent back to AI for revision", "info")
											}
										>
											Request Revision
										</Button>
										<Button
											size="sm"
											variant="primary"
											icon={
												approvingId === selected.id ? (
													<Loader2 className="h-3.5 w-3.5 animate-spin" />
												) : (
													<Send className="h-3.5 w-3.5" />
												)
											}
											disabled={!selected.approvalUrl || approvingId === selected.id}
											onClick={() => handleApprove(selected)}
										>
											{approvingId === selected.id ? "Sending…" : "Approve & Send"}
										</Button>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</Card>
	);
}
