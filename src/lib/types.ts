export type EmailCategory =
  | 'new-lead'
  | 'booked-appointment'
  | 'customer-support'
  | 'failed-payment';

export interface EmailItem {
  id: string;
  category: EmailCategory;
  from: string;
  fromName: string;
  subject: string;
  preview: string;
  body: string;
  aiDraftReply: string;
  action: string;
  timestamp: string;
  status: 'processed' | 'processing' | 'queued';
  confidence: number;
}

export interface SmartlistLead {
  id: string;
  name: string;
  email: string;
  smartlist: '01_Hot_Prospects' | 'Myndy_free';
  template: 'A' | 'B';
  delivered: boolean;
  opened: boolean;
  clicked: boolean;
  lastActivity: string;
  phone: string;
  dndStatus: 'clean' | 'flagged' | 'removed';
}

export interface KnowledgeDoc {
  id: string;
  name: string;
  type: 'pdf' | 'url' | 'text';
  size: string;
  syncedAt: string;
  status: 'synced' | 'syncing' | 'error';
  chunks: number;
}

export interface PaymentAlert {
  id: string;
  customer: string;
  email: string;
  phone: string;
  amount: number;
  plan: string;
  attempts: number;
  lastFailure: string;
  reason: string;
  status: 'contacted' | 'pending' | 'escalated';
  carrierFee: boolean;
}

export interface MetricCard {
  id: string;
  label: string;
  value: string;
  sub: string;
  trend: { value: string; up: boolean } | null;
  icon: string;
  accent: string;
}
