'use client'

import React from 'react'
import { ShieldCheck, TrendingDown, Clock, Wallet, ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { MarginReportResponse } from '@/src/types/margin'

interface MarginSummaryCardsProps {
    report: MarginReportResponse | null
    loading: boolean
}

function formatINR(val: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(val)
}

export default function MarginSummaryCards({ report, loading }: MarginSummaryCardsProps) {
    const total = report?.total ?? 0
    const span = report?.span ?? 0
    const hedgeBenefit = report?.hedge_benefit ?? 0
    const hedgeBenefitPct = report?.hedge_benefit_pct ?? 0
    const exposure = report?.exposure ?? 0
    const expiryDayElm = report?.expiry_day_elm ?? 0
    const longPremium = report?.long_premium ?? 0
    const premiumReceivable = report?.premium_receivable ?? 0
    const isCredit = premiumReceivable >= 0

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Margin Card (Primary) */}
            <div className="relative overflow-hidden rounded-xl border border-[rgba(184,206,194,0.25)] bg-gradient-to-br from-[#18282C] via-[#101A1D] to-[#0F1719] p-5 shadow-lg">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[rgba(184,206,194,0.15)] to-transparent pointer-events-none" />
                <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#A5B7B3] font-medium flex items-center gap-1.5">
                        <Wallet size={14} className="text-[#B8CEC2]" />
                        Total Margin Required
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[rgba(184,206,194,0.15)] text-[#B8CEC2] border border-[rgba(184,206,194,0.3)]">
                        {longPremium > 0 ? 'SPAN + ELM + PREM' : 'SPAN + ELM'}
                    </span>
                </div>
                <div className="text-2xl lg:text-3xl font-bold tracking-tight text-[#F7FAF9]">
                    {loading ? (
                        <div className="h-8 w-32 bg-[rgba(184,206,194,0.1)] animate-pulse rounded" />
                    ) : (
                        formatINR(total)
                    )}
                </div>
                <p className="mt-2 text-xs text-[#708482]">
                    {longPremium > 0
                        ? `Includes ${formatINR(longPremium)} long option premium`
                        : 'Total capital blocked for this strategy'}
                </p>
            </div>

            {/* SPAN Margin Card */}
            <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#18282C] p-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#A5B7B3] font-medium flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-[#5FAFD7]" />
                        SPAN Margin
                    </span>
                    {hedgeBenefit > 0 ? (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[rgba(56,217,150,0.12)] text-[#38D996] border border-[rgba(56,217,150,0.25)]">
                            -{hedgeBenefitPct.toFixed(1)}% Hedged
                        </span>
                    ) : (
                        <span className="text-[11px] text-[#708482]">16 scenarios</span>
                    )}
                </div>
                <div className="text-xl lg:text-2xl font-bold text-[#F7FAF9]">
                    {loading ? (
                        <div className="h-7 w-28 bg-[rgba(184,206,194,0.1)] animate-pulse rounded" />
                    ) : (
                        formatINR(span)
                    )}
                </div>
                <p className="mt-2 text-xs text-[#708482]">
                    {hedgeBenefit > 0
                        ? `Hedge benefit saved ${formatINR(hedgeBenefit)}`
                        : 'Worst-case scenario portfolio loss simulation'}
                </p>
            </div>

            {/* Exposure & ELM Margin Card */}
            <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#18282C] p-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#A5B7B3] font-medium flex items-center gap-1.5">
                        <TrendingDown size={14} className="text-[#F3B84D]" />
                        Exposure + Expiry ELM
                    </span>
                    {expiryDayElm > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#F3B84D] bg-[rgba(243,184,77,0.1)] px-1.5 py-0.5 rounded border border-[rgba(243,184,77,0.2)]">
                            <Clock size={10} /> +2% Expiry
                        </span>
                    )}
                </div>
                <div className="text-xl lg:text-2xl font-bold text-[#F7FAF9]">
                    {loading ? (
                        <div className="h-7 w-28 bg-[rgba(184,206,194,0.1)] animate-pulse rounded" />
                    ) : (
                        formatINR(exposure + expiryDayElm)
                    )}
                </div>
                <div className="mt-2 text-xs text-[#708482] flex items-center gap-2">
                    <span>Exposure: {formatINR(exposure)}</span>
                    {expiryDayElm > 0 && <span>• ELM: {formatINR(expiryDayElm)}</span>}
                </div>
            </div>

            {/* Premium Receivable / Payable */}
            <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#18282C] p-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#A5B7B3] font-medium flex items-center gap-1.5">
                        {isCredit ? (
                            <ArrowDownRight size={14} className="text-[#38D996]" />
                        ) : (
                            <ArrowUpRight size={14} className="text-[#E35D6A]" />
                        )}
                        Net Premium
                    </span>
                    <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isCredit
                                ? 'bg-[rgba(56,217,150,0.12)] text-[#38D996] border border-[rgba(56,217,150,0.25)]'
                                : 'bg-[rgba(227,93,106,0.12)] text-[#E35D6A] border border-[rgba(227,93,106,0.25)]'
                        }`}
                    >
                        {isCredit ? 'RECEIVABLE' : 'PAYABLE'}
                    </span>
                </div>
                <div
                    className={`text-xl lg:text-2xl font-bold ${
                        isCredit ? 'text-[#38D996]' : 'text-[#E35D6A]'
                    }`}
                >
                    {loading ? (
                        <div className="h-7 w-28 bg-[rgba(184,206,194,0.1)] animate-pulse rounded" />
                    ) : (
                        `${isCredit ? '+' : ''}${formatINR(premiumReceivable)}`
                    )}
                </div>
                <p className="mt-2 text-xs text-[#708482]">
                    {isCredit
                        ? 'Net cash credited from options sold'
                        : 'Net cash debited for bought options premium'}
                </p>
            </div>
        </div>
    )
}
