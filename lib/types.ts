export type EntityType = "phc" | "pfi" | "personal";
export type ActiveView = EntityType | "all";
export type TransactionKind = "income" | "expense" | "cogs";

export interface Transaction {
  id: string;
  type: TransactionKind;
  category: string;
  subcategory?: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  entity: EntityType;
  accountId?: string;
  cleared?: boolean;
}

export interface PaymentAccount {
  id: string;
  abbr: string; // e.g. "BofA", "Amex", "Chase"
  last4: string; // last 4 digits
  type: "bank" | "credit";
  startingBalance?: number;
  reconciledThrough?: string; // YYYY-MM-DD
}

export interface CategoryRule {
  id: string;
  pattern: string; // matched against transaction description, case-insensitive
  type: TransactionKind;
  category: string;
  subcategory?: string;
  enabled: boolean;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  interestRate: number;
  minimumPayment: number;
}

export const ENTITIES: Array<{
  id: EntityType;
  label: string;
  short: string;
  activeBg: string;
  accentText: string;
}> = [
  { id: "phc", label: "Performance Hearing Center", short: "PHC", activeBg: "bg-blue-600", accentText: "text-blue-400" },
  { id: "pfi", label: "Philip Fernandes Insurance", short: "PF Insurance", activeBg: "bg-purple-600", accentText: "text-purple-400" },
  { id: "personal", label: "Personal Household", short: "Personal", activeBg: "bg-emerald-600", accentText: "text-emerald-400" },
];
