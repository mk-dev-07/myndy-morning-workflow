import { useCallback, useEffect, useRef, useState } from "react";

export const FIELD_IDS = {
	category: "IiW2d5XMPCjvbnk4huUE",
	aiDraftReply: "Owm3eS4Sy1Ph08Mz38lc",
	confidenceScore: "cg9oy1MVd0zqofYCToPa",
	failedPaymentAmount: "UjPzUJfE33X9sn4MFuot",
	approvalUrl: "cTyJiO9fNSkdlvCCkQ0s",
	originalEmail: "tBh9k2NpmcQV4l5wLcd7",
} as const;

type CustomFields = Record<string, string | number | boolean | null | undefined>;

export interface GhlContact {
	id: string;
	contactName?: string;
	firstName?: string;
	lastName?: string;
	name?: string;
	email?: string;
	dateAdded?: string;
	customFields?: CustomFields;
	originalEmail?: string;
}

export type StreamCategory =
	| "new-lead"
	| "booked-appointment"
	| "customer-support"
	| "failed-payment"
	| "other";

export interface StreamEmail {
	id: string;
	contactName: string;
	email: string;
	dateAdded: string;
	category: string;
	categoryKey: StreamCategory;
	aiDraftReply: string;
	confidenceScore: number;
	failedPaymentAmount: number | null;
	approvalUrl: string;
	originalEmail: string;
}

export interface UseEmailStreamState {
	emails: StreamEmail[];
	loading: boolean;
	error: string | null;
	page: number;
	hasMore: boolean;
	loadingMore: boolean;
	approvingId: string | null;
}

const CATEGORY_MAP: Record<string, StreamCategory> = {
	"new lead": "new-lead",
	"booked appointment": "booked-appointment",
	booked: "booked-appointment",
	"customer support": "customer-support",
	support: "customer-support",
	"failed payment": "failed-payment",
	"failed-payment": "failed-payment",
};

function normalizeCategory(raw: string): StreamCategory {
	return CATEGORY_MAP[raw.trim().toLowerCase()] ?? "other";
}

function pickName(c: GhlContact): string {
	return (
		c.contactName ||
		c.name ||
		[c.firstName, c.lastName].filter(Boolean).join(" ").trim() ||
		"Unknown Contact"
	);
}

function num(v: string | number | boolean | null | undefined): number {
	const n = typeof v === "number" ? v : parseFloat(String(v));
	return Number.isFinite(n) ? n : 0;
}

function str(v: string | number | boolean | null | undefined): string {
	return v == null ? "" : String(v);
}

export function transformContact(c: GhlContact): StreamEmail {
	const cfArray = Array.isArray(c.customFields) ? c.customFields : [];
	const cfMap: Record<string, any> = {};

	cfArray.forEach((field: any) => {
		if (field && field.id) {
			cfMap[field.id] = field.value;
		}
	});

	const category = str(cfMap[FIELD_IDS.category]);

	return {
		id: c.id,
		contactName: pickName(c),
		email: str(c.email),
		dateAdded: str(c.dateAdded),
		category,
		categoryKey: normalizeCategory(category),
		aiDraftReply: str(cfMap[FIELD_IDS.aiDraftReply]),
		confidenceScore: num(cfMap[FIELD_IDS.confidenceScore]),
		failedPaymentAmount: (() => {
			const raw = cfMap[FIELD_IDS.failedPaymentAmount];
			if (raw == null || raw === "") return null;
			return num(raw);
		})(),
		approvalUrl: str(cfMap[FIELD_IDS.approvalUrl]),
		originalEmail: str(cfMap[FIELD_IDS.originalEmail]),
	};
}

interface FetchResult {
	contacts?: GhlContact[];
}

export function useEmailStream() {
	const [state, setState] = useState<UseEmailStreamState>({
		emails: [],
		loading: true,
		error: null,
		page: 1,
		hasMore: true,
		loadingMore: false,
		approvingId: null,
	});

	const pageRef = useRef(1);
	const abortedRef = useRef(false);

	const fetchPage = useCallback(async (page: number, append: boolean) => {
		const url = `https://services.leadconnectorhq.com/contacts/search`;

		const res = await fetch(url, {
			method: "POST",
			headers: {
				Accept: "application/json",
				"Content-Type": "application/json",
				Version: "2021-07-28",
				Authorization: `Bearer ${import.meta.env.VITE_GHL_API_KEY}`,
			},
			body: JSON.stringify({
				locationId: import.meta.env.VITE_LOCATIONID,
				page: page,
				pageLimit: 100,
			}),
		});

		if (!res.ok) throw new Error(`Request failed (${res.status})`);
		const rawText = await res.text();

		const json = JSON.parse(rawText) as FetchResult | GhlContact[];
		const rawContacts: GhlContact[] = Array.isArray(json) ? json : (json.contacts ?? []);
		const items = rawContacts.map(transformContact);

		if (abortedRef.current) return;

		const hasMore = items.length >= 100;

		setState((prev) => ({
			...prev,
			emails: append ? [...prev.emails, ...items] : items,
			loading: false,
			loadingMore: false,
			error: null,
			page,
			hasMore,
		}));
	}, []);

	const load = useCallback(async () => {
		abortedRef.current = false;
		pageRef.current = 1;
		setState((prev) => ({ ...prev, loading: true, error: null }));
		try {
			await fetchPage(1, false);
		} catch (err) {
			if (abortedRef.current) return;
			setState((prev) => ({
				...prev,
				loading: false,
				error: err instanceof Error ? err.message : "Failed to load emails",
			}));
		}
	}, [fetchPage]);

	const loadMore = useCallback(async () => {
		if (state.loadingMore || !state.hasMore) return;
		const nextPage = pageRef.current + 1;
		pageRef.current = nextPage;
		setState((prev) => ({ ...prev, loadingMore: true }));
		try {
			await fetchPage(nextPage, true);
		} catch (err) {
			if (abortedRef.current) return;
			setState((prev) => ({
				...prev,
				loadingMore: false,
				error: err instanceof Error ? err.message : "Failed to load more",
			}));
		}
	}, [fetchPage, state.loadingMore, state.hasMore]);

	const approveAndSend = useCallback(
		async (email: StreamEmail, finalText: string): Promise<boolean> => {
			if (!email.approvalUrl) return false;
			setState((prev) => ({ ...prev, approvingId: email.id }));
			try {
				const res = await fetch(email.approvalUrl, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ action: "send", finalText }),
				});
				if (!res.ok) throw new Error(`Approval failed (${res.status})`);

				await load();
				setState((prev) => ({ ...prev, approvingId: null }));
				return true;
			} catch (error) {
				console.error("Approve & Send Error:", error);
				setState((prev) => ({ ...prev, approvingId: null }));
				return false;
			}
		},
		[load],
	);

	const requestRevision = useCallback(
		async (
			email: StreamEmail,
			feedback: string = "Please make this sound more professional.",
		): Promise<boolean> => {
			if (!email.approvalUrl) return false;
			setState((prev) => ({ ...prev, approvingId: email.id }));
			try {
				const res = await fetch(email.approvalUrl, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ action: "revise", feedback }),
				});
				if (!res.ok) throw new Error(`Revision failed (${res.status})`);

				await load();
				setState((prev) => ({ ...prev, approvingId: null }));
				return true;
			} catch (error) {
				console.error("Revision Error:", error);
				setState((prev) => ({ ...prev, approvingId: null }));
				return false;
			}
		},
		[load],
	);

	useEffect(() => {
		load();
		return () => {
			abortedRef.current = true;
		};
	}, [load]);

	return { ...state, load, loadMore, approveAndSend, requestRevision };
}
