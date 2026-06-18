"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import type { PaymentAccount, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

const today = new Date().toISOString().split("T")[0];

export function Reconciliation() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [accountId, setAccountId] = useState<string>("");
  const [statementDate, setStatementDate] = useState(today);
  const [statementBalance, setStatementBalance] = useState("");
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("ft-transactions");
    const a = localStorage.getItem("ft-accounts");
    const parsedTx: Transaction[] = t ? JSON.parse(t) : [];
    const parsedAccts: PaymentAccount[] = a ? JSON.parse(a) : [];
    setTransactions(parsedTx);
    setAccounts(parsedAccts);
    if (parsedAccts.length > 0) setAccountId(parsedAccts[0].id);
  }, []);

  const account = useMemo(() => accounts.find((a) => a.id === accountId), [accounts, accountId]);

  const candidateTxns = useMemo(() => {
    if (!account) return [];
    return transactions
      .filter((t) => t.accountId === account.id && t.date <= statementDate)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions, account, statementDate]);

  // Seed checked set with already-cleared transactions whenever the account or date changes.
  useEffect(() => {
    setCheckedIds(new Set(candidateTxns.filter((t) => t.cleared).map((t) => t.id)));
    setConfirmed(false);
  }, [accountId, statementDate, candidateTxns.length]);

  const clearedTotal = useMemo(() => {
    const startingBalance = account?.startingBalance ?? 0;
    const delta = candidateTxns
      .filter((t) => checkedIds.has(t.id))
      .reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
    return startingBalance + delta;
  }, [account, candidateTxns, checkedIds]);

  const enteredBalance = parseFloat(statementBalance) || 0;
  const difference = enteredBalance - clearedTotal;
  const isBalanced = Math.abs(difference) < 0.005 && statementBalance.trim() !== "";

  function toggleChecked(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function confirmReconciliation() {
    if (!account || !isBalanced) return;
    const updatedTx = transactions.map((t) =>
      t.accountId === account.id && t.date <= statementDate
        ? { ...t, cleared: checkedIds.has(t.id) }
        : t
    );
    const updatedAccts = accounts.map((a) =>
      a.id === account.id ? { ...a, reconciledThrough: statementDate } : a
    );
    localStorage.setItem("ft-transactions", JSON.stringify(updatedTx));
    localStorage.setItem("ft-accounts", JSON.stringify(updatedAccts));
    setTransactions(updatedTx);
    setAccounts(updatedAccts);
    setConfirmed(true);
  }

  return (
    <div className="space-y-4">
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="pt-6 flex flex-wrap gap-4 items-end">
          <div>
            <Label className="text-gray-400 text-xs">Account</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger className="bg-gray-950 border-gray-700 text-white mt-1 w-56">
                <SelectValue placeholder="Select account…" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id} className="text-white focus:bg-gray-700">
                    {a.abbr} ••••{a.last4}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Statement ending date</Label>
            <Input type="date" value={statementDate} onChange={(e) => setStatementDate(e.target.value)}
              className="bg-gray-950 border-gray-700 text-white mt-1" />
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Statement ending balance</Label>
            <Input type="number" value={statementBalance} onChange={(e) => setStatementBalance(e.target.value)}
              placeholder="0.00" className="bg-gray-950 border-gray-700 text-white mt-1" />
          </div>
          {account?.reconciledThrough && (
            <Badge variant="outline" className="border-gray-700 text-gray-400">
              Last reconciled through {account.reconciledThrough}
            </Badge>
          )}
        </CardContent>
      </Card>

      {account && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Cleared Balance</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-white">{fmt(clearedTotal)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Statement Balance</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-white">{fmt(enteredBalance)}</p></CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-400">Difference</CardTitle></CardHeader>
              <CardContent>
                <p className={cn("text-xl font-bold", isBalanced ? "text-emerald-400" : "text-red-400")}>
                  {fmt(difference)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader><CardTitle className="text-white text-base">Transactions through {statementDate}</CardTitle></CardHeader>
            <CardContent className="space-y-1">
              {candidateTxns.length === 0 && <p className="text-gray-500 text-sm">No transactions for this account in range.</p>}
              {candidateTxns.map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-1.5 border-b border-gray-800 last:border-0">
                  <Checkbox
                    checked={checkedIds.has(t.id)}
                    onCheckedChange={() => toggleChecked(t.id)}
                    className="border-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                  />
                  <span className="text-xs text-gray-500 w-24">{t.date}</span>
                  <span className="text-sm text-gray-200 flex-1 truncate">{t.description}</span>
                  <span className={cn("text-sm font-medium", t.type === "income" ? "text-emerald-400" : "text-red-400")}>
                    {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Button
            onClick={confirmReconciliation}
            disabled={!isBalanced}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40"
          >
            <Check className="h-4 w-4 mr-1" />
            Confirm Reconciliation
          </Button>
          {confirmed && (
            <p className="text-sm text-emerald-400">
              Reconciled through {statementDate}. Cleared transactions updated.
            </p>
          )}
        </>
      )}
    </div>
  );
}
