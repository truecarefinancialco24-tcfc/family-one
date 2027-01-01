import React, { useMemo, useState } from 'react';
import {
  PiggyBank,
  Plus,
  HeartHandshake,
  TrendingUp,
  TrendingDown,
  Target,
  Trash2,
  CalendarDays,
  X,
} from 'lucide-react';
import { FundGoal, FundTransaction, Language } from '../types/family';

interface FundViewProps {
  lang: Language;
  clanName: string;
  goals: FundGoal[];
  transactions: FundTransaction[];
  onAddGoal: (goal: Omit<FundGoal, 'id' | 'createdAt'>) => void;
  onDeleteGoal: (id: string) => void;
  onAddTransaction: (tx: Omit<FundTransaction, 'id' | 'createdAt'>) => void;
  onDeleteTransaction: (id: string) => void;
}

export function FundView({
  clanName,
  goals,
  transactions,
  onAddGoal,
  onDeleteGoal,
  onAddTransaction,
  onDeleteTransaction,
}: FundViewProps) {
  const [filter, setFilter] = useState<'all' | 'contribution' | 'expense'>('all');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState<'contribution' | 'expense' | null>(null);

  // Goal form
  const [gTitle, setGTitle] = useState('');
  const [gCategory, setGCategory] = useState<FundGoal['category']>('reunion');
  const [gTarget, setGTarget] = useState('');
  const [gDate, setGDate] = useState('');
  const [gNotes, setGNotes] = useState('');

  // Transaction form
  const [tMember, setTMember] = useState('');
  const [tAmount, setTAmount] = useState('');
  const [tGoalId, setTGoalId] = useState('');
  const [tMethod, setTMethod] = useState<NonNullable<FundTransaction['method']>>('GCash');
  const [tNote, setTNote] = useState('');
  const [tDate, setTDate] = useState(() => new Date().toISOString().slice(0, 10));

  const totals = useMemo(() => {
    const contributions = transactions
      .filter((t) => t.type === 'contribution')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      contributions,
      expenses,
      balance: contributions - expenses,
    };
  }, [transactions]);

  const goalTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (!t.goalId) continue;
      const cur = map.get(t.goalId) || 0;
      map.set(t.goalId, t.type === 'contribution' ? cur + t.amount : cur - t.amount);
    }
    return map;
  }, [transactions]);

  const filteredTx = useMemo(() => {
    return transactions
      .filter((t) => (filter === 'all' ? true : t.type === filter))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, filter]);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAmount = Number(gTarget);
    if (!gTitle.trim() || !targetAmount || targetAmount <= 0) return;
    onAddGoal({
      title: gTitle.trim(),
      category: gCategory,
      targetAmount,
      targetDate: gDate || undefined,
      notes: gNotes.trim() || undefined,
    });
    setGTitle('');
    setGTarget('');
    setGDate('');
    setGNotes('');
    setShowGoalModal(false);
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(tAmount);
    if (!showTxModal || !tMember.trim() || !amount || amount <= 0) return;
    onAddTransaction({
      type: showTxModal,
      goalId: tGoalId || undefined,
      memberName: tMember.trim(),
      amount,
      method: tMethod,
      note: tNote.trim() || undefined,
      date: tDate,
    });
    setTMember('');
    setTAmount('');
    setTNote('');
    setShowTxModal(null);
  };

  const goalNameById = new Map(goals.map((g) => [g.id, g.title]));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-[#e5b454]/25 bg-gradient-to-br from-[#171c29] via-[#11151f] to-[#1d170d] p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-1 text-[11px] font-bold text-[#f3d285]">
            <PiggyBank className="h-3.5 w-3.5" />
            Family Support, Savings &amp; Reunion Planner
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold text-white">
            {clanName} Fund &amp; Savings
          </h2>
          <p className="mt-1 text-xs text-slate-300 max-w-xl">
            Transparent family fund for reunion planning, emergency support, medical assistance,
            and shared savings — visible only inside your private family space.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowGoalModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5b454]/40 bg-[#e5b454]/10 px-3.5 py-2.5 text-xs font-bold text-[#f3d285] hover:bg-[#e5b454]/20"
          >
            <Target className="h-4 w-4" />
            New Goal / Plan
          </button>
          <button
            onClick={() => setShowTxModal('contribution')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            Add Savings
          </button>
          <button
            onClick={() => setShowTxModal('expense')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
          >
            <HeartHandshake className="h-4 w-4" />
            Record Support
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-gradient-to-br from-[#a37625] to-[#714f14] p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-amber-100/90">
            <span className="text-[11px] font-semibold">Current Fund Balance</span>
            <PiggyBank className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            ₱{totals.balance.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#127a4d] to-[#0b4f32] p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-emerald-100/90">
            <span className="text-[11px] font-semibold">Total Contributions</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            ₱{totals.contributions.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#9e2c3e] to-[#681a27] p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-rose-100/90">
            <span className="text-[11px] font-semibold">Support &amp; Expenses</span>
            <TrendingDown className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            ₱{totals.expenses.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-blue-100/90">
            <span className="text-[11px] font-semibold">Active Plans / Goals</span>
            <Target className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {goals.length}
          </p>
        </div>
      </div>

      {/* Savings Goals & Reunion Plans */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white">
          Savings Goals &amp; Reunion Plans
        </h3>
        {goals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#2a3347] bg-[#11151f]/60 p-8 text-center">
            <p className="text-sm font-semibold text-white">No goals created yet</p>
            <p className="mt-1 text-xs text-slate-400">
              Create your first goal (e.g., “Grand Family Reunion 2027” or “Emergency Family Support”).
            </p>
            <button
              onClick={() => setShowGoalModal(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10]"
            >
              <Plus className="h-3.5 w-3.5" /> Create First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const raised = Math.max(0, goalTotals.get(g.id) || 0);
              const pct = Math.min(100, Math.round((raised / g.targetAmount) * 100));
              return (
                <div
                  key={g.id}
                  className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-[#e5b454]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#f3d285]">
                        {g.category}
                      </span>
                      <h4 className="mt-1.5 text-sm font-bold text-white">{g.title}</h4>
                    </div>
                    <button
                      onClick={() => onDeleteGoal(g.id)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {g.targetDate && (
                    <p className="flex items-center gap-1 text-[11px] text-slate-400">
                      <CalendarDays className="h-3.5 w-3.5 text-[#e5b454]" />
                      Target: {g.targetDate}
                    </p>
                  )}

                  {g.notes && <p className="text-xs text-slate-400">{g.notes}</p>}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-300">
                        ₱{raised.toLocaleString()}
                      </span>
                      <span className="text-slate-400">
                        of ₱{g.targetAmount.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#1a2030]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#e5b454] to-emerald-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Transparent Ledger */}
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232a3b] p-4">
          <h3 className="text-sm font-bold text-white">Transparent Family Ledger</h3>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'contribution', label: 'Savings / In' },
                { id: 'expense', label: 'Support / Out' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  filter === tab.id
                    ? 'bg-[#e5b454] text-[#090b10]'
                    : 'border border-[#2a3347] bg-[#0d1018] text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredTx.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            No transactions recorded yet. Click <strong>Add Savings</strong> or{' '}
            <strong>Record Support</strong> to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-[#232a3b] bg-[#0d1018] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Member / Recipient</th>
                  <th className="px-4 py-3">Goal / Note</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2637]">
                {filteredTx.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 text-slate-400">{t.date}</td>
                    <td className="px-4 py-3 font-semibold text-white">{t.memberName}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {t.goalId && goalNameById.get(t.goalId) ? (
                        <span className="mr-1.5 rounded bg-[#e5b454]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#f3d285]">
                          {goalNameById.get(t.goalId)}
                        </span>
                      ) : null}
                      {t.note || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{t.method || '—'}</td>
                    <td
                      className={`px-4 py-3 text-right font-bold ${
                        t.type === 'contribution' ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {t.type === 'contribution' ? '+' : '-'}₱{t.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => onDeleteTransaction(t.id)}
                        className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleGoalSubmit}
            className="w-full max-w-md rounded-2xl border border-[#2a3347] bg-[#11151f] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">New Savings / Reunion Goal</h3>
              <button type="button" onClick={() => setShowGoalModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              required
              value={gTitle}
              onChange={(e) => setGTitle(e.target.value)}
              placeholder="e.g. Grand Family Reunion 2027"
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={gCategory}
                onChange={(e) => setGCategory(e.target.value as FundGoal['category'])}
                className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="reunion">Reunion</option>
                <option value="support">Family Support</option>
                <option value="savings">Shared Savings</option>
                <option value="memorial">Memorial</option>
              </select>
              <input
                required
                type="number"
                min={1}
                value={gTarget}
                onChange={(e) => setGTarget(e.target.value)}
                placeholder="Target (₱)"
                className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <input
              type="date"
              value={gDate}
              onChange={(e) => setGDate(e.target.value)}
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <textarea
              rows={2}
              value={gNotes}
              onChange={(e) => setGNotes(e.target.value)}
              placeholder="Notes (location, food budget, emergency details...)"
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#e5b454] py-2.5 text-sm font-bold text-[#090b10]"
            >
              Save Goal
            </button>
          </form>
        </div>
      )}

      {/* Add Transaction Modal */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleTxSubmit}
            className="w-full max-w-md rounded-2xl border border-[#2a3347] bg-[#11151f] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {showTxModal === 'contribution'
                  ? 'Add Family Savings / Contribution'
                  : 'Record Family Support / Expense'}
              </h3>
              <button type="button" onClick={() => setShowTxModal(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              required
              value={tMember}
              onChange={(e) => setTMember(e.target.value)}
              placeholder={
                showTxModal === 'contribution' ? 'Contributor name' : 'Recipient / Purpose'
              }
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                type="number"
                min={1}
                value={tAmount}
                onChange={(e) => setTAmount(e.target.value)}
                placeholder="Amount (₱)"
                className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
              <select
                value={tMethod}
                onChange={(e) =>
                  setTMethod(e.target.value as NonNullable<FundTransaction['method']>)
                }
                className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="GCash">GCash</option>
                <option value="Maya">Maya</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            {goals.length > 0 && (
              <select
                value={tGoalId}
                onChange={(e) => setTGoalId(e.target.value)}
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="">General Family Fund</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            )}
            <input
              type="date"
              value={tDate}
              onChange={(e) => setTDate(e.target.value)}
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <input
              value={tNote}
              onChange={(e) => setTNote(e.target.value)}
              placeholder="Reference # or short note (optional)"
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
            <button
              type="submit"
              className={`w-full rounded-xl py-2.5 text-sm font-bold text-white ${
                showTxModal === 'contribution' ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {showTxModal === 'contribution' ? 'Save Contribution' : 'Save Support Record'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
