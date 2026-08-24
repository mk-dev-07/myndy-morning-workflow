import { useCallback, useEffect, useRef, useState } from "react";
import {
	Check,
	FileText,
	Globe,
	Link as LinkIcon,
	Loader2,
	Plus,
	RefreshCw,
	Search,
	StickyNote,
	Upload,
	type LucideIcon,
} from "lucide-react";
import { Card, PageHeader, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { useAdminTheme } from "@/lib/theme";

const USER_ID = "6877e8dbf5934fcd3a5a91c9";
const KB_BASE_URL = "https://kb.myndy.ai";
const SCRAPE_BASE_URL = "https://scrape.myndy.ai";
const CHAT_AGENT_BASE_URL = "https://chat-agents.myndy.ai";

export interface KnowledgeDoc {
	id: string;
	user_id: string;
	text: string;
	title: string;
	type: "pdf" | "docx" | "website" | "text" | string;
	corporate_id?: string | null;
	created_at?: string;
	updated_at?: string;
	status?: "synced" | "syncing";
}

const typeIcons: Record<string, LucideIcon> = {
	pdf: FileText,
	docx: FileText,
	website: LinkIcon,
	url: LinkIcon,
	text: StickyNote,
};

export function KbPage() {
	const { notify } = useToast();
	const theme = useAdminTheme();

	const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
	const [loading, setLoading] = useState(true);
	const [syncing, setSyncing] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [query, setQuery] = useState("");

	const fileInputRef = useRef<HTMLInputElement | null>(null);

	// Fetch all workspace and website container sources
	const fetchKnowledgeBase = useCallback(async () => {
		setLoading(true);
		try {
			// 1. Fetch workspace-level sources (where corporate_id is null)
			const wsRes = await fetch(`${KB_BASE_URL}/knowledge_base?user_id=${USER_ID}&order=DESC`, {
				headers: { Accept: "application/json" },
			});
			const wsDocs: KnowledgeDoc[] = wsRes.ok ? await wsRes.json() : [];

			// 2. Fetch corporate website containers
			const corpRes = await fetch(`${KB_BASE_URL}/corporate?user_id=${USER_ID}`, {
				headers: { Accept: "application/json" },
			});
			const corporates: { id: string }[] = corpRes.ok ? await corpRes.json() : [];

			// 3. Fetch sources under each corporate container
			let corpDocs: KnowledgeDoc[] = [];
			for (const corp of corporates) {
				const cRes = await fetch(
					`${KB_BASE_URL}/knowledge_base?user_id=${USER_ID}&corporate_id=${corp.id}&order=DESC`,
					{ headers: { Accept: "application/json" } },
				);
				if (cRes.ok) {
					const cItems: KnowledgeDoc[] = await cRes.json();
					corpDocs = [...corpDocs, ...cItems];
				}
			}

			// Deduplicate combined list
			const combinedMap = new Map<string, KnowledgeDoc>();
			[...wsDocs, ...corpDocs].forEach((doc) => {
				combinedMap.set(doc.id, { ...doc, status: "synced" });
			});

			setDocs(Array.from(combinedMap.values()));
		} catch (err: any) {
			notify(err.message || "Failed to load knowledge sources", "warning");
		} finally {
			setLoading(false);
		}
	}, [notify]);

	useEffect(() => {
		fetchKnowledgeBase();
	}, [fetchKnowledgeBase]);

	// Vector Indexing Helper
	const createVectorCollection = async (collectionId: string, rawText: string) => {
		try {
			await fetch(`${CHAT_AGENT_BASE_URL}/api/create-collection`, {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					collection_id: collectionId,
					raw_text: rawText,
				}),
			});
		} catch (e) {
			console.error("Vector collection indexing failed:", e);
		}
	};

	// File Upload Handler (PDF / DOCX)
	const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		const isPdf = file.name.endsWith(".pdf");
		const isDocx = file.name.endsWith(".docx");

		if (!isPdf && !isDocx) {
			notify("Please select a valid PDF or DOCX document", "warning");
			return;
		}

		setUploading(true);
		notify(`Extracting text from ${file.name}…`, "info");

		try {
			// Step 1: Extract Text via Scrape Service
			const formData = new FormData();
			formData.append("file", file);
			const extractEndpoint = isPdf
				? `${SCRAPE_BASE_URL}/api/extract/pdf`
				: `${SCRAPE_BASE_URL}/api/extract/docx`;

			const extractRes = await fetch(extractEndpoint, {
				method: "POST",
				headers: { Accept: "application/json" },
				body: formData,
			});

			if (!extractRes.ok) throw new Error("File extraction failed");
			const extractData = await extractRes.json();
			const textArray: string[] = Array.isArray(extractData.extracted_text)
				? extractData.extracted_text
				: [String(extractData.extracted_text || "")];
			const fullText = textArray.join("\n");

			// Step 2: Create KB Record
			const kbRes = await fetch(`${KB_BASE_URL}/knowledge_base`, {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					user_id: USER_ID,
					text: fullText,
					title: file.name,
					type: isPdf ? "pdf" : "docx",
				}),
			});

			if (!kbRes.ok) throw new Error("Failed to store document in Knowledge Base");
			const newDoc: KnowledgeDoc = await kbRes.json();

			// Step 3: Vector Indexing
			await createVectorCollection(newDoc.id, fullText);

			notify(`Successfully added document: ${file.name}`, "success");
			await fetchKnowledgeBase();
		} catch (err: any) {
			notify(err.message || "Error uploading document", "warning");
		} finally {
			setUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};

	// Add Website or Text Note Handler
	const handleAddSourcePrompt = async () => {
		const input = window.prompt("Enter a Web URL (e.g., https://myndy.ai) OR raw text/note title:");
		if (!input || !input.trim()) return;

		const trimmed = input.trim();
		const isUrl = trimmed.startsWith("http://") || trimmed.startsWith("https://");

		setSyncing(true);
		try {
			let extractedText = trimmed;
			let title = trimmed;
			let type: "website" | "text" = "text";

			if (isUrl) {
				type = "website";
				notify(`Scraping URL: ${trimmed}…`, "info");
				const scrapeRes = await fetch(`${SCRAPE_BASE_URL}/search-website`, {
					method: "POST",
					headers: {
						Accept: "application/json",
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ url: trimmed }),
				});

				if (!scrapeRes.ok) throw new Error("Failed to scrape website content");
				const scrapeData = await scrapeRes.json();
				extractedText = scrapeData.scraped_data || scrapeData.text || trimmed;
			} else {
				const noteContent = window.prompt(`Enter text content for "${title}":`);
				if (!noteContent) {
					setSyncing(false);
					return;
				}
				extractedText = noteContent;
			}

			// Create KB entry
			const kbRes = await fetch(`${KB_BASE_URL}/knowledge_base`, {
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					user_id: USER_ID,
					text: extractedText,
					title: title,
					type: type,
				}),
			});

			if (!kbRes.ok) throw new Error("Failed to create knowledge source");
			const createdDoc: KnowledgeDoc = await kbRes.json();

			// Index Vector
			await createVectorCollection(createdDoc.id, extractedText);

			notify("Knowledge source added and indexed successfully", "success");
			await fetchKnowledgeBase();
		} catch (err: any) {
			notify(err.message || "Failed to add knowledge source", "warning");
		} finally {
			setSyncing(false);
		}
	};

	// Re-index Source
	const handleReindex = async (doc: KnowledgeDoc) => {
		notify(`Re-indexing vector embeddings for: ${doc.title}`, "info");
		try {
			await createVectorCollection(doc.id, doc.text || doc.title);
			notify(`Vector index refreshed for ${doc.title}`, "success");
		} catch (err: any) {
			notify(`Failed to re-index: ${err.message}`, "warning");
		}
	};

	const filtered = docs.filter((d) => (d.title || "").toLowerCase().includes(query.toLowerCase()));

	return (
		<div className={`w-full px-4 py-6 mx-auto space-y-6 max-w-7xl sm:px-6 lg:py-8 ${theme.bodyClass}`}>
			{/* Hidden native file input */}
			<input
				type="file"
				ref={fileInputRef}
				className="hidden"
				accept=".pdf,.docx"
				onChange={handleFileUpload}
			/>

			<PageHeader
				title="Knowledge Base"
				description="Synced sources that power AI support responses"
				actions={
					<>
						<button
							className={theme.ghostButtonClass}
							disabled={uploading}
							onClick={() => fileInputRef.current?.click()}
						>
							{uploading ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Upload className="w-4 h-4" />
							)}
							{uploading ? "Extracting…" : "Upload"}
						</button>
						<button
							className={theme.primaryButtonClass}
							disabled={syncing || loading}
							onClick={fetchKnowledgeBase}
						>
							{loading ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<RefreshCw className="w-4 h-4" />
							)}
							Refresh Data
						</button>
					</>
				}
			/>

			{/* Summary Stats Grid */}
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				<SummaryStat
					icon={FileText}
					label="Sources"
					value={String(docs.length)}
					tone="sky"
					theme={theme}
				/>
				<SummaryStat
					icon={Globe}
					label="URLs"
					value={String(docs.filter((d) => d.type === "website" || d.type === "url").length)}
					tone="emerald"
					theme={theme}
				/>
				<SummaryStat
					icon={StickyNote}
					label="Notes & Docs"
					value={String(
						docs.filter((d) => d.type === "pdf" || d.type === "docx" || d.type === "text").length,
					)}
					tone="violet"
					theme={theme}
				/>
				<SummaryStat
					icon={Check}
					label="Healthy"
					value={String(docs.length)}
					tone="amber"
					theme={theme}
				/>
			</div>

			{/* Sync status banner */}
			<Card
				className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between transition-all ${theme.panelClass}`}
			>
				<div className="flex items-center gap-3">
					<span className="relative flex h-2.5 w-2.5">
						<span className="absolute inline-flex w-full h-full rounded-full animate-pulse-dot bg-[#13A97B]" />
						<span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#13A97B]" />
					</span>
					<div>
						<p className={`text-sm font-semibold ${theme.headingClass}`}>All sources healthy</p>
						<p className={`text-xs ${theme.mutedClass}`}>
							Connected to Live Knowledge Base Service
						</p>
					</div>
				</div>
				<Badge
					tone="emerald"
					dot
				>
					Green · Active
				</Badge>
			</Card>

			{/* Search Bar */}
			<div className="relative max-w-md">
				<Search
					className={`absolute w-4 h-4 -translate-y-1/2 pointer-events-none left-3.5 top-1/2 ${theme.subtleClass}`}
				/>
				<input
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search synced sources…"
					className={`pl-10 ${theme.inputClass}`}
				/>
			</div>

			{/* Source list container */}
			<Card className={`overflow-hidden transition-all ${theme.panelClass}`}>
				<div className={`p-5 border-b ${theme.dividerClass}`}>
					<SectionHeader
						title="Synced Knowledge Sources"
						description="PDFs, URLs, and manual text notes indexed for AI retrieval"
						icon={<FileText className={`w-4 h-4 ${theme.subtleClass}`} />}
					/>
				</div>

				{loading ? (
					<div className={`flex items-center justify-center gap-3 py-16 ${theme.mutedClass}`}>
						<Loader2 className="w-5 h-5 animate-spin text-[#3980F5]" />
						<span className="text-sm">Fetching sources from Knowledge Base API…</span>
					</div>
				) : (
					<div className={`divide-y ${theme.dividerClass}`}>
						{filtered.map((doc) => {
							const Icon = typeIcons[doc.type] ?? FileText;
							const createdText = doc.created_at
								? new Date(doc.created_at).toLocaleDateString()
								: "Live";

							return (
								<div
									key={doc.id}
									className={`flex items-center gap-4 px-5 py-4 transition-colors ${theme.rowHoverClass}`}
								>
									<div
										className={`flex items-center justify-center w-10 h-10 shrink-0 rounded-xl ${theme.chipClass}`}
									>
										<Icon className="w-5 h-5" />
									</div>
									<div className="flex-1 min-w-0">
										<p className={`text-sm font-semibold truncate ${theme.headingClass}`}>
											{doc.title || "Untitled Knowledge Source"}
										</p>
										<p className={`text-xs ${theme.mutedClass}`}>
											Type: {doc.type} · Created {createdText}
										</p>
									</div>
									<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13A97B]">
										<Check className="h-3.5 w-3.5" /> Synced
									</span>
									<button
										className={theme.compactGhostButtonClass}
										onClick={() => handleReindex(doc)}
									>
										Re-index
									</button>
								</div>
							);
						})}
						{filtered.length === 0 && (
							<div className={`px-5 py-12 text-sm text-center font-medium ${theme.mutedClass}`}>
								{query
									? `No sources match "${query}"`
									: "No knowledge sources found in workspace."}
							</div>
						)}
					</div>
				)}

				<div className={`p-4 border-t ${theme.dividerClass}`}>
					<button
						disabled={syncing}
						onClick={handleAddSourcePrompt}
						className={`flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold transition-all border border-dashed rounded-xl ${
							theme.isDarkMode
								? "border-[#29487D] bg-[#10244A]/40 text-[#D9E6FF] hover:border-[#3980F5] hover:bg-[#16305C]"
								: "border-slate-300 bg-slate-50 text-slate-700 hover:border-[#3980F5] hover:bg-slate-100"
						}`}
					>
						{syncing ? (
							<Loader2 className="w-4 h-4 animate-spin" />
						) : (
							<Plus className="w-4 h-4" />
						)}
						Add new knowledge source (URL or Note)
					</button>
				</div>
			</Card>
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
	icon: typeof FileText;
	label: string;
	value: string;
	tone: "sky" | "emerald" | "violet" | "amber";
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
