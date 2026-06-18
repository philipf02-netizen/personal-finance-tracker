# Personal Finance Tracker

A personal/small-business budget tracker with a debt payoff planner.
**Next.js 15 / React 19** app using the App Router, Radix UI + Tailwind for
UI, and Recharts for charts. **No backend, no database** — it's a fully
client-side SPA. All data lives in the browser's `localStorage`, loaded on
mount and written back on every change.

Main feature code lives in `components/budget-tracker.tsx` (large, handles
CRUD, CSV/PDF bank statement import with auto-categorization, filtering,
bulk edit, and charts). `components/debt-planner.tsx` is a separate,
unrelated feature.

## Data shapes

```ts
interface Transaction {
  id: string                       // UUID
  type: "income" | "expense"
  category: string
  subcategory?: string
  description: string
  amount: number
  date: string                     // YYYY-MM-DD
  entity: "phc" | "pfi" | "personal"
  accountId?: string                // -> PaymentAccount.id
}

interface PaymentAccount {
  id: string
  abbr: string                      // bank abbreviation
  last4: string
  type: "bank" | "credit"
}
```

Categories aren't a typed entity — they're flat string lists (built-in
defaults + user-added custom ones) plus a `Record<category, string[]>` map
for subcategories.

### localStorage keys

| Key | Contents |
|---|---|
| `ft-transactions` | `Transaction[]` |
| `ft-accounts` | `PaymentAccount[]` |
| `ft-custom-expense-cats` | user-added expense categories |
| `ft-custom-income-cats` | user-added income categories |
| `ft-custom-expense-subcats` | user-added expense subcategories |
| `ft-custom-income-subcats` | user-added income subcategories |

## Multi-entity structure

Every transaction belongs to one of three entities, letting one household
track two businesses plus personal finances in a single tool:

- `phc` — Performance Hearing Center
- `pfi` — Philip Fernandes Insurance
- `personal` — Personal/household

## Roadmap

Planned work, not yet implemented:

1. **P&L and balance sheet reports tab** — new reporting view derived from
   existing transaction data.
2. **`startingBalance` field on `PaymentAccount`** — needed so balance
   sheet calculations can compute running/current balances.
3. **Persistent, user-editable categorization rules** — replace the
   hardcoded keyword/regex matching used during CSV/PDF import with rules
   stored in localStorage that users can view and edit.
4. **Reconciliation flow** — add a `cleared` field on `Transaction` and a
   `reconciledThrough` (date) field per account to support marking
   transactions as reconciled against bank statements.
