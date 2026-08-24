import { useEffect, useState } from "react";
import {
	Bot,
	Cpu,
	Database,
	Gauge,
	Loader2,
	Mic,
	Plus,
	RefreshCw,
	Save,
	Sparkles,
	Trash2,
	type LucideIcon,
} from "lucide-react";
import { Card, PageHeader, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { adminTheme, useAdminTheme } from "@/lib/theme";
import { useTheme } from "@/components/contexts/ThemeContext";

const API_CONFIG = {
	baseUrl: "https://aibuilder.myndy.ai",
	agentId: "agent_1787323579_L8O11AaNigDtLLQcCOpvEg",
	userId: "6877e8dbf5934fcd3a5a91c9",
	workspaceId: "6877e8dbf5934fcd3a5a91c9",
};

const AGENT_ENDPOINT = `${API_CONFIG.baseUrl}/v1/aibuilder/agents/${API_CONFIG.agentId}?user_id=${API_CONFIG.userId}&user_workspace_id=${API_CONFIG.workspaceId}`;

export function AgentPage() {
	const { notify } = useToast();
	const theme = useAdminTheme();

	const [rawAgent, setRawAgent] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	// Form State
	const [name, setName] = useState("");
	const [greeting, setGreeting] = useState("");
	const [listenModel, setListenModel] = useState("nova-3");
	const [thinkingModel, setThinkingModel] = useState("gpt-5.5");
	const [speakModel, setSpeakModel] = useState("aura-2-harmonia-en");
	const [temperature, setTemperature] = useState(0.5);
	const [prompt, setPrompt] = useState("");
	const [knowledgeBaseIds, setKnowledgeBaseIds] = useState<string[]>([]);
	const [newKbId, setNewKbId] = useState("");

	const fetchAgentConfig = async () => {
		setLoading(true);
		try {
			const response = await fetch(AGENT_ENDPOINT, {
				headers: { Accept: "application/json" },
			});

			if (!response.ok) {
				throw new Error(`Failed to load agent: ${response.statusText}`);
			}

			const data = await response.json();
			setRawAgent(data);

			setName(data.name || "");
			setGreeting(
				data.deepgram_config?.greeting || data.conversation_config?.agent?.first_message || "",
			);
			setListenModel(data.deepgram_config?.listen?.model || "nova-3");
			setThinkingModel(
				data.deepgram_config?.think?.model ||
					data.conversation_config?.agent?.prompt?.llm ||
					"gpt-5.5",
			);
			setSpeakModel(data.deepgram_config?.speak?.model || "aura-2-harmonia-en");
			setTemperature(data.conversation_config?.agent?.prompt?.temperature ?? 0.5);
			setPrompt(
				data.conversation_config?.agent?.prompt?.prompt || data.deepgram_config?.think?.prompt || "",
			);
			setKnowledgeBaseIds(data.knowledge_base_ids || []);
		} catch (err: any) {
			notify(err.message || "Error fetching agent configuration", "warning");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchAgentConfig();
	}, []);

	const handleSave = async () => {
		if (!rawAgent) return;
		setSaving(true);

		try {
			const updatedDeepgramConfig = {
				...rawAgent.deepgram_config,
				greeting: greeting,
				listen: {
					...rawAgent.deepgram_config?.listen,
					model: listenModel,
				},
				think: {
					...rawAgent.deepgram_config?.think,
					model: thinkingModel,
					prompt: prompt,
					temperature: temperature,
				},
				speak: {
					...rawAgent.deepgram_config?.speak,
					model: speakModel,
				},
			};

			const updatedConversationConfig = {
				...rawAgent.conversation_config,
				agent: {
					...rawAgent.conversation_config?.agent,
					first_message: greeting,
					prompt: {
						...rawAgent.conversation_config?.agent?.prompt,
						llm: thinkingModel,
						temperature: temperature,
						prompt: prompt,
					},
				},
			};

			const payload = {
				name,
				knowledge_base_ids: knowledgeBaseIds,
				deepgram_config: updatedDeepgramConfig,
				conversation_config: updatedConversationConfig,
			};

			const response = await fetch(AGENT_ENDPOINT, {
				method: "PUT",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(errorData.detail || `Save failed with status ${response.status}`);
			}

			const updatedData = await response.json();
			setRawAgent(updatedData);
			notify("Agent configuration saved successfully", "success");
		} catch (err: any) {
			notify(`Save error: ${err.message}`, "warning");
		} finally {
			setSaving(false);
		}
	};

	const handleAddKb = () => {
		if (!newKbId.trim()) return;
		if (knowledgeBaseIds.includes(newKbId.trim())) {
			notify("Knowledge base ID already added", "warning");
			return;
		}
		setKnowledgeBaseIds((prev) => [...prev, newKbId.trim()]);
		setNewKbId("");
	};

	const handleRemoveKb = (idToRemove: string) => {
		setKnowledgeBaseIds((prev) => prev.filter((id) => id !== idToRemove));
	};

	const handleDiscard = () => {
		if (rawAgent) {
			setName(rawAgent.name || "");
			setGreeting(
				rawAgent.deepgram_config?.greeting ||
					rawAgent.conversation_config?.agent?.first_message ||
					"",
			);
			setListenModel(rawAgent.deepgram_config?.listen?.model || "nova-3");
			setThinkingModel(rawAgent.deepgram_config?.think?.model || "gpt-5.5");
			setSpeakModel(rawAgent.deepgram_config?.speak?.model || "aura-2-harmonia-en");
			setTemperature(rawAgent.conversation_config?.agent?.prompt?.temperature ?? 0.5);
			setPrompt(
				rawAgent.conversation_config?.agent?.prompt?.prompt ||
					rawAgent.deepgram_config?.think?.prompt ||
					"",
			);
			setKnowledgeBaseIds(rawAgent.knowledge_base_ids || []);
			notify("Changes discarded — reverted to live saved state", "info");
		}
	};

	if (loading) {
		return (
			<div className={`flex items-center justify-center w-full gap-3 h-96 ${theme.mutedClass}`}>
				<Loader2 className="w-6 h-6 animate-spin text-sky-500" />
				<span>Loading agent configuration from API...</span>
			</div>
		);
	}

	const tempPct = (temperature / 1) * 100;

	return (
		<div className={`w-full max-w-5xl px-4 py-6 mx-auto space-y-6 sm:px-6 lg:py-8 ${theme.bodyClass}`}>
			<PageHeader
				title="Agent Settings"
				description="Configuration for the Myndy AI Agent"
				actions={
					<>
						<button
							className={theme.ghostButtonClass}
							onClick={fetchAgentConfig}
						>
							<RefreshCw className="w-4 h-4" />
							Refresh
						</button>
						<button
							className={theme.primaryButtonClass}
							disabled={saving}
							onClick={handleSave}
						>
							{saving ? (
								<>
									<Loader2 className="w-4 h-4 animate-spin" />
									Saving...
								</>
							) : (
								<>
									<Save className="w-4 h-4" />
									Save Changes
								</>
							)}
						</button>
					</>
				}
			/>

			{/* Agent status banner */}
			<Card
				className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between transition-all ${theme.panelClass}`}
			>
				<div className="flex items-center gap-3">
					<div className="flex items-center justify-center w-10 h-10 text-white shadow-lg rounded-xl bg-gradient-to-br from-[#1F44B3] to-[#3980F5] shadow-[#3980F5]/20">
						<Bot className="w-5 h-5" />
					</div>
					<div>
						<p className={`text-sm font-semibold ${theme.headingClass}`}>
							{name || "Myndy Agent"} — Live
						</p>
						<p className={`text-xs ${theme.mutedClass}`}>
							{thinkingModel} · {speakModel} · Temp {temperature.toFixed(2)}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Badge
						tone="emerald"
						dot
					>
						Online
					</Badge>
					<span className={`font-mono text-xs ${theme.subtleClass}`}>
						{API_CONFIG.agentId.slice(0, 16)}...
					</span>
				</div>
			</Card>

			{/* Agent Name */}
			<Card className={`p-5 transition-all ${theme.panelClass}`}>
				<SectionHeader
					title="Agent Name"
					description="Display name for this AI agent"
					icon={<Bot className={`w-4 h-4 ${theme.subtleClass}`} />}
				/>
				<input
					type="text"
					value={name}
					onChange={(e) => setName(e.target.value)}
					className={`mt-4 ${theme.inputClass}`}
				/>
			</Card>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* First Message / Greeting */}
				<Card className={`p-5 transition-all ${theme.panelClass}`}>
					<SectionHeader
						title="First Message / Greeting"
						description="Played when a user connects (synced across text & voice)"
						icon={<Sparkles className={`w-4 h-4 ${theme.subtleClass}`} />}
					/>
					<textarea
						value={greeting}
						onChange={(e) => setGreeting(e.target.value)}
						rows={5}
						className={`w-full p-3 mt-4 text-sm resize-none rounded-xl outline-none transition border ${theme.fieldSkinClass}`}
					/>
					<p className={`mt-2 text-xs ${theme.subtleClass}`}>{greeting.length} characters</p>
				</Card>

				{/* Model config */}
				<Card className={`p-5 transition-all ${theme.panelClass}`}>
					<SectionHeader
						title="Model & Voice Configuration"
						description="ASR, Thinking (LLM), and TTS models"
						icon={<Cpu className={`w-4 h-4 ${theme.subtleClass}`} />}
					/>
					<div className="mt-4 space-y-4">
						<Field
							label="Listen Model (ASR)"
							icon={Mic}
							theme={theme}
						>
							<select
								value={listenModel}
								onChange={(e) => setListenModel(e.target.value)}
								className={theme.inputClass}
							>
								<option value="nova-3">nova-3 (Deepgram)</option>
								<option value="nova-2">nova-2 (Deepgram)</option>
							</select>
						</Field>

						<Field
							label="Thinking Model (LLM)"
							icon={Cpu}
							theme={theme}
						>
							<select
								value={thinkingModel}
								onChange={(e) => setThinkingModel(e.target.value)}
								className={theme.inputClass}
							>
								<option value="gpt-5.5">GPT-5.5 (OpenAI)</option>
								<option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
								<option value="gpt-4o">GPT-4o</option>
								<option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
							</select>
						</Field>

						<Field
							label="Speak Model (TTS)"
							icon={Mic}
							theme={theme}
						>
							<select
								value={speakModel}
								onChange={(e) => setSpeakModel(e.target.value)}
								className={theme.inputClass}
							>
								<option value="aura-2-harmonia-en">aura-2-harmonia-en</option>
								<option value="aura-2-atlas-en">aura-2-atlas-en</option>
								<option value="aura-2-luna-en">aura-2-luna-en</option>
								<option value="aura-2-zeus-en">aura-2-zeus-en</option>
							</select>
						</Field>

						<Field
							label="Temperature"
							icon={Gauge}
							theme={theme}
						>
							<div
								className={`p-4 border rounded-xl ${theme.softPanelClass} ${theme.dividerClass}`}
							>
								<div className="flex items-center justify-between text-xs">
									<span className={theme.mutedClass}>Precise (0.0)</span>
									<span className="font-mono text-lg font-bold text-[#3980F5]">
										{temperature.toFixed(2)}
									</span>
									<span className={theme.mutedClass}>Creative (1.0)</span>
								</div>
								<input
									type="range"
									min={0}
									max={1}
									step={0.05}
									value={temperature}
									onChange={(e) => setTemperature(parseFloat(e.target.value))}
									className="w-full mt-3 accent-[#3980F5]"
									style={{ ["--range-fill" as string]: `${tempPct}%` }}
								/>
							</div>
						</Field>
					</div>
				</Card>
			</div>

			{/* Behavior Guidelines & Prompt */}
			<Card className={`p-5 transition-all ${theme.panelClass}`}>
				<SectionHeader
					title="Behavior Instructions & Prompt"
					description="Combined prompt defining persona, rules, and guidelines (synced to text and voice)"
					icon={<Bot className={`w-4 h-4 ${theme.subtleClass}`} />}
				/>
				<textarea
					value={prompt}
					onChange={(e) => setPrompt(e.target.value)}
					rows={8}
					placeholder="Enter system prompt and behavior guidelines..."
					className={`w-full p-3 mt-4 font-mono text-sm resize-y rounded-xl outline-none transition border ${theme.fieldSkinClass}`}
				/>
			</Card>

			{/* Knowledge Base Associations */}
			<Card className={`p-5 transition-all ${theme.panelClass}`}>
				<SectionHeader
					title="Knowledge Base Associations"
					description="Linked knowledge source UUIDs for RAG context retrieval"
					icon={<Database className={`w-4 h-4 ${theme.subtleClass}`} />}
				/>
				<div className="flex items-center gap-2 mt-4">
					<input
						type="text"
						placeholder="Enter Knowledge Base UUID..."
						value={newKbId}
						onChange={(e) => setNewKbId(e.target.value)}
						className={`flex-1 ${theme.inputClass}`}
					/>
					<button
						className={theme.compactGhostButtonClass}
						onClick={handleAddKb}
					>
						<Plus className="h-3.5 w-3.5" />
						Attach KB
					</button>
				</div>

				<div className="mt-4 space-y-2">
					{knowledgeBaseIds.length === 0 ? (
						<p className={`text-xs font-medium ${theme.mutedClass}`}>
							No knowledge bases attached to this agent.
						</p>
					) : (
						knowledgeBaseIds.map((kbId) => (
							<div
								key={kbId}
								className={`flex items-center justify-between p-3 border rounded-xl ${theme.softPanelClass} ${theme.dividerClass}`}
							>
								<span className="font-mono text-xs font-semibold text-[#3980F5]">{kbId}</span>
								<button
									onClick={() => handleRemoveKb(kbId)}
									className={`transition-colors ${theme.mutedClass} hover:text-rose-500`}
								>
									<Trash2 className="w-4 h-4" />
								</button>
							</div>
						))
					)}
				</div>
			</Card>

			{/* Footer actions */}
			<div className="flex items-center justify-end gap-3 pb-4">
				<button
					className={theme.ghostButtonClass}
					onClick={handleDiscard}
				>
					Discard
				</button>
				<button
					className={theme.primaryButtonClass}
					disabled={saving}
					onClick={handleSave}
				>
					{saving ? (
						<>
							<Loader2 className="w-4 h-4 animate-spin" />
							Saving...
						</>
					) : (
						<>
							<Save className="w-4 h-4" />
							Save Configuration
						</>
					)}
				</button>
			</div>
		</div>
	);
}

function Field({
	label,
	icon: Icon,
	children,
	theme,
}: {
	label: string;
	icon: LucideIcon;
	children: React.ReactNode;
	theme: any;
}) {
	return (
		<div>
			<label
				className={`flex items-center gap-2 text-xs font-semibold tracking-wider uppercase ${theme.mutedClass}`}
			>
				<Icon className="h-3.5 w-3.5" />
				{label}
			</label>
			<div className="mt-2">{children}</div>
		</div>
	);
}
