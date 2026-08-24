import { useState, useEffect } from "react";
import {
	AlertTriangle,
	BadgeDollarSign,
	DollarSign,
	ShieldAlert,
	TrendingDown,
	Zap,
	Loader2,
	AlertCircle,
} from "lucide-react";
import type { PaymentAlert } from "@/lib/types";
import { Card, PageHeader, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAdminTheme } from "@/lib/theme";

export function PaymentsPage() {
	const [paymentAlerts, setPaymentAlerts] = useState<PaymentAlert[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const theme = useAdminTheme();

	useEffect(() => {
		async function fetchPayments() {
			try {
				const res = await fetch("https://myndy.app.n8n.cloud/webhook/payment-alerts");
				if (!res.ok) throw new Error("Failed to fetch payment alerts");
				const json = await res.json();

				const mappedData: PaymentAlert[] = (json.contacts || []).map((c: any) => {
					const cf = c.customFields || [];
					const getCf = (id: string) => cf.find((f: any) => f.id === id)?.value;

					const amountRaw = getCf("UjPzUJfE33X9sn4MFuot");
					const amount = parseFloat(amountRaw) || 0;

					const originalEmail = getCf("tBh9k2NpmcQV4l5wLcd7") || "";
					const reasonMatch = originalEmail.match(/Failure Reason:\s*([^/\n]+)/i);
					const reason = reasonMatch ? reasonMatch[1].trim() : "unknown_error";

					return {
						id: c.id,
						customer: c.contactName || "Unknown Contact",
						email: c.email || "No email on file",
						phone: c.phone || "No phone on file",
						plan: "Standard Plan",
						amount: amount,
						attempts: 1,
						lastFailure: new Date(c.dateUpdated || c.dateAdded).toLocaleTimeString([], {
							hour: "2-digit",
							minute: "2-digit",
						}),
						reason: reason.toLowerCase().replace(/ /g, "_"),
						status: "pending",
						carrierFee: false,
					};
				});

				setPaymentAlerts(mappedData);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Error fetching data");
			} finally {
				setLoading(false);
			}
		}

		fetchPayments();
	}, []);

	const totalAtRisk = paymentAlerts.reduce((sum, p) => sum + p.amount, 0);
	const escalated = paymentAlerts.filter((p) => p.attempts >= 3);
	const carrierFeeAccounts = paymentAlerts.filter((p) => p.carrierFee);

	const avgFailures =
		paymentAlerts.length > 0
			? (paymentAlerts.reduce((s, p) => s + p.attempts, 0) / paymentAlerts.length).toFixed(1)
			: "0.0";

	const statusMeta: Record<PaymentAlert["status"], { tone: "emerald" | "sky" | "rose"; label: string }> = {
		contacted: { tone: "emerald", label: "Contacted" },
		pending: { tone: "sky", label: "Pending" },
		escalated: { tone: "rose", label: "Escalated" },
	};

	return (
		<div className={`w-full px-4 py-6 mx-auto space-y-6 max-w-7xl sm:px-6 lg:py-8 ${theme.bodyClass}`}>
			<PageHeader
				title="Payment Alerts"
				description="Failed & pending payments · automated outreach status"
			/>

			{loading && (
				<div className={`flex flex-col items-center justify-center gap-3 py-20 ${theme.mutedClass}`}>
					<Loader2 className="w-6 h-6 animate-spin text-[#3980F5]" />
					<span className="text-sm font-medium">Fetching live billing data from GoHighLevel…</span>
				</div>
			)}

			{!loading && error && (
				<div
					className={`flex flex-col items-center justify-center gap-3 py-20 text-center rounded-2xl border ${theme.panelClass}`}
				>
					<AlertCircle className="w-8 h-8 text-rose-500" />
					<div>
						<p className={`text-base font-semibold ${theme.headingClass}`}>
							Could not load billing data
						</p>
						<p className={`mt-1 text-xs ${theme.mutedClass}`}>{error}</p>
					</div>
				</div>
			)}

			{!loading && !error && (
				<>
					{/* Summary stats */}
					<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
						<SummaryStat
							icon={DollarSign}
							label="Total at Risk"
							value={`$${totalAtRisk.toFixed(2)}`}
							tone="rose"
							theme={theme}
						/>
						<SummaryStat
							icon={AlertTriangle}
							label="Need Escalation"
							value={String(escalated.length)}
							tone="amber"
							theme={theme}
						/>
						<SummaryStat
							icon={BadgeDollarSign}
							label="Carrier Fee Risk"
							value={String(carrierFeeAccounts.length)}
							tone="violet"
							theme={theme}
						/>
						<SummaryStat
							icon={TrendingDown}
							label="Avg Failures"
							value={avgFailures}
							tone="sky"
							theme={theme}
						/>
					</div>

					{/* Carrier fee warning */}
					{carrierFeeAccounts.length > 0 && (
						<Card className="p-5 border-amber-500/30 bg-amber-500/10 ring-1 ring-amber-500/20">
							<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
								<div className="flex items-start gap-3">
									<div className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-amber-500/20 text-amber-500">
										<ShieldAlert className="w-5 h-5" />
									</div>
									<div>
										<h3 className="text-sm font-semibold text-amber-700 dark:text-amber-200">
											Carrier Number Retrieval Fee Warning
										</h3>
										<p className="max-w-2xl mt-1 text-sm text-amber-800/90 dark:text-amber-100/80">
											{carrierFeeAccounts.length} accounts in this list carry an active
											leased voice number. If payment remains unresolved beyond 7 days,
											carrier retrieval fees of{" "}
											<span className="font-semibold">$1.50/number</span> may apply on
											cancellation. Prioritize recovery before the 7-day window closes.
										</p>
									</div>
								</div>
							</div>
						</Card>
					)}

					{/* Escalation alert */}
					{escalated.length > 0 && (
						<Card className="p-5 border-rose-500/30 bg-rose-500/10 ring-1 ring-rose-500/20">
							<SectionHeader
								title="Accounts Needing Immediate Escalation"
								description={`${escalated.length} accounts have 3+ failed attempts and may churn without human intervention`}
								icon={<Zap className="w-4 h-4 text-rose-500" />}
							/>
							<div className="grid grid-cols-1 gap-3 mt-4 sm:grid-cols-2">
								{escalated.map((p) => (
									<div
										key={p.id}
										className="flex items-center justify-between p-3 border rounded-xl border-rose-500/30 bg-rose-500/10"
									>
										<div>
											<p className={`text-sm font-semibold ${theme.headingClass}`}>
												{p.customer}
											</p>
											<p className={`text-xs ${theme.mutedClass}`}>
												{p.plan} · ${p.amount.toFixed(2)}
											</p>
										</div>
										<Badge
											tone="rose"
											dot
										>
											{p.attempts} failed
										</Badge>
									</div>
								))}
							</div>
						</Card>
					)}

					{/* Payment cards */}
					<div className="mt-6 space-y-3">
						{paymentAlerts.length === 0 ? (
							<div
								className={`flex items-center justify-center py-10 text-sm ${theme.mutedClass}`}
							>
								No payment alerts found.
							</div>
						) : (
							paymentAlerts.map((p) => {
								const meta = statusMeta[p.status];
								const isEscalated = p.attempts >= 3;
								return (
									<Card
										key={p.id}
										className={`overflow-hidden p-5 transition-all ${theme.panelClass} ${
											isEscalated ? "ring-2 ring-rose-500/30" : ""
										}`}
									>
										<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
											<div className="flex items-start gap-4">
												<div
													className={`flex items-center justify-center w-12 h-12 shrink-0 rounded-xl ${theme.chipClass}`}
												>
													<DollarSign className="w-5 h-5" />
												</div>
												<div>
													<div className="flex flex-wrap items-center gap-2">
														<p
															className={`text-base font-semibold ${theme.headingClass}`}
														>
															{p.customer}
														</p>
														{isEscalated && (
															<Badge tone="rose">3+ Attempts</Badge>
														)}
														{p.carrierFee && (
															<Badge tone="violet">Carrier Fee</Badge>
														)}
													</div>
													<p className={`mt-1 text-sm ${theme.mutedClass}`}>
														{p.email} · {p.phone}
													</p>
													<p className={`mt-0.5 text-xs ${theme.subtleClass}`}>
														{p.plan} · Failed at {p.lastFailure} · Reason:{" "}
														<span className={`font-mono ${theme.bodyClass}`}>
															{p.reason}
														</span>
													</p>
												</div>
											</div>

											<div className="flex items-center gap-6">
												<div className="text-right">
													<p className={`text-2xl font-bold ${theme.headingClass}`}>
														${p.amount.toFixed(2)}
													</p>
													<p className={`text-[11px] ${theme.subtleClass}`}>
														{p.attempts} attempt{p.attempts !== 1 ? "s" : ""}
													</p>
												</div>
											</div>
										</div>

										{isEscalated && (
											<div className="flex items-center gap-2 px-3.5 py-2 mt-4 text-xs font-medium border rounded-xl border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200">
												<AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
												High churn risk — {p.attempts} failed attempts. Manual
												outreach strongly recommended before next billing cycle.
											</div>
										)}
									</Card>
								);
							})
						)}
					</div>
				</>
			)}
		</div>
	);
}

function SummaryStat({
	icon: Icon,
	label,
	value,
	tone,
	theme,
}: {
	icon: typeof DollarSign;
	label: string;
	value: string;
	tone: "sky" | "emerald" | "violet" | "amber" | "rose";
	theme: any;
}) {
	const tones = {
		sky: "text-sky-500 bg-sky-500/10",
		emerald: "text-[#13A97B] bg-[#13A97B]/10",
		violet: "text-violet-500 bg-violet-500/10",
		amber: "text-amber-500 bg-amber-500/10",
	};

	return (
		<Card className={`p-4 transition-all ${theme.panelClass}`}>
			<div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
				<Icon className="w-4 h-4" />
			</div>
			<p className={`mt-3 text-2xl font-bold ${theme.headingClass}`}>{value}</p>
			<p className={`text-xs ${theme.mutedClass}`}>{label}</p>
		</Card>
	);
}
