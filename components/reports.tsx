"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, Scale } from "lucide-react";
import type { ActiveView, Debt, PaymentAccount, Transaction, TransactionKind } from "@/lib/types";
import { ENTITIES } from "@/lib/types";
import { cn } from "@/lib/utils";

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

const today = new Date().toISOString().split("T")[0];
const startOfMonth = today.slice(0, 8) + "01";

export function Reports() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);

  const [activeView, setActiveView] = useState<ActiveView>("all");
  const [balanceView, setBalanceView] = useState<ActiveView>("all");
  const [startDate, setStartDate] = useState(startOfMonth);
  const [endDate, setEndDate] = useState(today);
  const [asOfDate, setAsOfDate] = useState(today);

  useEffect(() => {
    const t = localStorage.getItem("ft-transactions");
    const a = localStorage.getItem("ft-accounts");
    const d = localStorage.getItem("ft-debts");
    if (t) setTransactions(JSON.parse(t));
    if (a) setAccounts(JSON.parse(a));
    if (d) setDebts(JSON.parse(d));
  }, []);

  // ─── P&L ──────────────────────────────────────────────────────────────────

  const plTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (activeView !== "all" && (t.entity ?? "personal") !== activeView) return false;
      if (startDate && t.date < startDate) return false;
      if (endDate && t.date > endDate) return false;
      return true;
    });
  }, [transactions, activeView, startDate, endDate]);

  const plGroups = useMemo(() => {
    function groupBy(type: TransactionKind) {
      const map: Record<string, { total: number; subcats: Record<string, number> }> = {};
      plTransactions.filter((t) => t.type === type).forEach((t) => {
        if (!map[t.category]) map[t.category] = { total: 0, subcats: {} };
        map[t.category].total += t.amount;
        const sub = t.subcategory ?? "(Uncategorized)";
        map[t.category].subcats[sub] = (map[t.category].subcats[sub] ?? 0) + t.amount;
      });
      return Object.entries(map)
        .map(([category, { total, subcats }]) => ({
          category,
          total,
          subcats: Object.entries(subcats)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value),
        }))
        .sort((a, b) => b.total - a.total);
    }
    return { income: groupBy("income"), cogs: groupBy("cogs"), expense: groupBy("expense") };
  }, [plTransactions]);

  const plTotals = useMemo(() => {
    const income = plGroups.income.reduce((s, g) => s + g.total, 0);
    const cogs = plGroups.cogs.reduce((s, g) => s + g.total, 0);
    const expenses = plGroups.expense.reduce((s, g) => s + g.total, 0);
    const grossProfit = income - cogs;
    const netIncome = grossProfit - expenses;
    return { income, cogs, grossProfit, expenses, netIncome };
  }, [plGroups]);

  // ─── Balance sheet ────────────────────────────────────────────────────────

  const accountBalances = useMemo(() => {
    return accounts.map((acct) => {
      const delta = transactions
        .filter((t) =>
          t.accountId === acct.id &&
          t.date <= asOfDate &&
          (balanceView === "all" || (t.entity ?? "personal") === balanceView)
        )
        .reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
      return { account: acct, balance: (acct.startingBalance ?? 0) + delta };
    });
  }, [accounts, transactions, asOfDate, balanceView]);

  const assets = useMemo(
    () => accountBalances.filter((b) => b.account.type === "bank"),
    [accountBalances]
  );
  const accountLiabilities = useMemo(
    () => accountBalances.filter((b) => b.account.type === "credit"),
    [accountBalances]
  );

  // Debts have no entity attribution, so they're only folded in for the combined ("all") view.
  const visibleDebts = balanceView === "all" ? debts : [];

  const totalAssets = assets.reduce((s, b) => s + b.balance, 0);
  const totalAccountLiabilities = accountLiabilities.reduce((s, b) => s + b.balance, 0);
  const totalDebts = visibleDebts.reduce((s, d) => s + d.balance, 0);
  const totalLiabilities = totalAccountLiabilities + totalDebts;
  const netWorth = totalAssets - totalLiabilities;

  return (
    <div className="space-y-6">
      <Tabs defaultValue="pl" className="w-full">
        <TabsList className="bg-gray-900 border border-gray-800 mb-4">
          <TabsTrigger value="pl" className="flex items-center gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <TrendingUp className="h-4 w-4" />
            P&amp;L
          </TabsTrigger>
          <TabsTrigger value="balance" className="flex items-center gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Scale className="h-4 w-4" />
            Balance Sheet
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pl" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="pt-6 flex flex-wrap gap-4 items-end">
              <div>
                <Label className="text-gray-400 text-xs">Entity</Label>
                <Select value={activeView} onValueChange={(v) => setActiveView(v as ActiveView)}>
                  <SelectTrigger className="bg-gray-950 border-gray-700 text-white mt-1 w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="all" className="text-white focus:bg-gray-700">All Entities</SelectItem>
                    {ENTITIES.map((e) => (
                      <SelectItem key={e.id} value={e.id} className="text-white focus:bg-gray-700">
                        {e.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-400 text-xs">Start date</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-gray-950 border-gray-700 text-white mt-1" />
              </div>
              <div>
                <Label className="text-gray-400 text-xs">End date</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-gray-950 border-gray-700 text-white mt-1" />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Income</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold text-emerald-400">{fmt(plTotals.income)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">COGS</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold text-amber-400">{fmt(plTotals.cogs)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Gross Profit</CardTitle></CardHeader>
              <CardContent>
                <p className={cn("text-2xl font-bold", plTotals.grossProfit >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {fmt(plTotals.grossProfit)}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Expenses</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold text-red-400">{fmt(plTotals.expenses)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Net Income</CardTitle></CardHeader>
              <CardContent>
                <p className={cn("text-2xl font-bold", plTotals.netIncome >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {fmt(plTotals.netIncome)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <PLBreakdown title="Income" groups={plGroups.income} accent="text-emerald-400" />
            <PLBreakdown title="COGS" groups={plGroups.cogs} accent="text-amber-400" />
            <PLBreakdown title="Expenses" groups={plGroups.expense} accent="text-red-400" />
          </div>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="pt-6 flex flex-wrap gap-4 items-end">
              <div>
                <Label className="text-gray-400 text-xs">Entity</Label>
                <Select value={balanceView} onValueChange={(v) => setBalanceView(v as ActiveView)}>
                  <SelectTrigger className="bg-gray-950 border-gray-700 text-white mt-1 w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="all" className="text-white focus:bg-gray-700">All Entities</SelectItem>
                    {ENTITIES.map((e) => (
                      <SelectItem key={e.id} value={e.id} className="text-white focus:bg-gray-700">
                        {e.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-400 text-xs">As of date</Label>
                <Input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)} className="bg-gray-950 border-gray-700 text-white mt-1" />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Total Assets</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold text-emerald-400">{fmt(totalAssets)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Total Liabilities</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold text-red-400">{fmt(totalLiabilities)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Net Worth</CardTitle></CardHeader>
              <CardContent>
                <p className={cn("text-2xl font-bold", netWorth >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {fmt(netWorth)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader><CardTitle className="text-white text-base">Assets (Bank Accounts)</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {assets.length === 0 && <p className="text-gray-500 text-sm">No bank accounts.</p>}
                {assets.map(({ account, balance }) => (
                  <div key={account.id} className="flex justify-between text-sm">
                    <span className="text-gray-300">{account.abbr} ••••{account.last4}</span>
                    <span className="text-emerald-400 font-medium">{fmt(balance)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader><CardTitle className="text-white text-base">Liabilities</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {accountLiabilities.map(({ account, balance }) => (
                  <div key={account.id} className="flex justify-between text-sm">
                    <span className="text-gray-300">{account.abbr} ••••{account.last4}</span>
                    <span className="text-red-400 font-medium">{fmt(balance)}</span>
                  </div>
                ))}
                {visibleDebts.length > 0 && (
                  <>
                    <Separator className="my-2 bg-gray-700" />
                    <p className="text-xs text-gray-500">Tracked debts (current balances, not historical):</p>
                    {visibleDebts.map((d) => (
                      <div key={d.id} className="flex justify-between text-sm">
                        <span className="text-gray-300">{d.name}</span>
                        <span className="text-red-400 font-medium">{fmt(d.balance)}</span>
                      </div>
                    ))}
                  </>
                )}
                {balanceView !== "all" && debts.length > 0 && (
                  <p className="text-xs text-gray-500">Tracked debts aren't assigned to an entity, so they're excluded from this filtered view.</p>
                )}
                {accountLiabilities.length === 0 && visibleDebts.length === 0 && (
                  <p className="text-gray-500 text-sm">No liabilities.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PLBreakdown({
  title,
  groups,
  accent,
}: {
  title: string;
  groups: { category: string; total: number; subcats: { name: string; value: number }[] }[];
  accent: string;
}) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader><CardTitle className="text-white text-base">{title} by Category</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {groups.length === 0 && <p className="text-gray-500 text-sm">No {title.toLowerCase()} in range.</p>}
        {groups.map((g) => (
          <div key={g.category}>
            <div className="flex justify-between text-sm">
              <span className="text-gray-200 font-medium">{g.category}</span>
              <span className={cn("font-medium", accent)}>{fmt(g.total)}</span>
            </div>
            {g.subcats.length > 1 && (
              <div className="ml-3 mt-1 space-y-0.5">
                {g.subcats.map((s) => (
                  <div key={s.name} className="flex justify-between text-xs text-gray-500">
                    <span>{s.name}</span>
                    <span>{fmt(s.value)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
