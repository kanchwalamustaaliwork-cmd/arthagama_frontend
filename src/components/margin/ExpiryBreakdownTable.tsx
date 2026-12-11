'use client'

import React from 'react'
import { Calendar, Info, AlertTriangle } from 'lucide-react'
import type { MarginReportResponse } from '@/src/types/margin'

interface ExpiryBreakdownTableProps {
    report: MarginReportResponse | null
}

function formatINR(val: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(val)
}

export default function ExpiryBreakdownTable({ report }: ExpiryBreakdownTableProps) {
    if (!report || (report.groups.length === 0 && report.unresolved_legs.length === 0)) return null

    return (
        <div className="flex flex-col gap-4">
            {report.groups.length > 0 && (
                <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-[rgba(184,206,194,0.1)]">
                        <div className="flex items-center gap-2">
                            <Calendar size={15} className="text-[#B8CEC2]" />
                            <h4 className="text-sm font-semibold text-[#F7FAF9]">
                                Portfolio Breakdown (by Exchange &amp; Underlying)
                            </h4>
                        </div>
                        <span className="text-xs text-[#708482]">
                            {report.groups.length} commodity group{report.groups.length === 1 ? '' : 's'}
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-[rgba(184,206,194,0.08)] bg-[#0F1719]/40 text-[11px] font-semibold uppercase tracking-wider text-[#708482]">
                                    <th className="py-3 px-4">Underlying</th>
                                    <th className="py-3 px-3">Nearest Expiry</th>
                                    <th className="py-3 px-3 text-right">Standalone (₹)</th>
                                    <th className="py-3 px-3 text-right">SPAN Netted (₹)</th>
                                    <th className="py-3 px-3 text-right">Hedge Benefit</th>
                                    <th className="py-3 px-3 text-right">Exposure (₹)</th>
                                    <th className="py-3 px-3 text-right">Expiry ELM (₹)</th>
                                    <th className="py-3 px-3 text-right">Net Prem (₹)</th>
                                    <th className="py-3 px-4 text-right font-bold text-[#F7FAF9]">Group Total (₹)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[rgba(184,206,194,0.06)] text-[#F7FAF9]">
                                {report.groups.map((group, idx) => {
                                    const isCredit = group.premium_receivable >= 0
                                    return (
                                        <tr key={idx} className="hover:bg-[#18282C]/50 transition-colors">
                                            <td className="py-3 px-4 whitespace-nowrap font-medium">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded bg-[#18282C] text-[#B8CEC2] border border-[rgba(184,206,194,0.15)] font-semibold text-[11px]">
                                                        {group.underlying}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-[#0F1719] text-[#708482] border border-[rgba(184,206,194,0.1)] text-[10px]">
                                                        {group.exchange}
                                                    </span>
                                                    {group.is_expiry_day && (
                                                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(243,184,77,0.12)] text-[#F3B84D] border border-[rgba(243,184,77,0.25)]">
                                                            EXPIRY DAY
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-[#A5B7B3]">
                                                {group.expiry ?? '-'}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-right font-mono text-[#708482]">
                                                {formatINR(group.standalone_sum)}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-right font-mono">
                                                {formatINR(group.span)}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-right font-mono">
                                                {group.hedge_benefit > 0 ? (
                                                    <span className="text-[#38D996]">
                                                        -{formatINR(group.hedge_benefit)} ({group.hedge_benefit_pct.toFixed(1)}%)
                                                    </span>
                                                ) : (
                                                    <span className="text-[#708482]">—</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-right font-mono">
                                                {formatINR(group.exposure)}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap text-right font-mono">
                                                {group.expiry_day_elm > 0 ? (
                                                    <span className="text-[#F3B84D]">
                                                        {formatINR(group.expiry_day_elm)}
                                                    </span>
                                                ) : (
                                                    <span className="text-[#708482]">₹0.00</span>
                                                )}
                                            </td>
                                            <td
                                                className={`py-3 px-3 whitespace-nowrap text-right font-mono ${
                                                    isCredit ? 'text-[#38D996]' : 'text-[#E35D6A]'
                                                }`}
                                            >
                                                {isCredit ? '+' : ''}
                                                {formatINR(group.premium_receivable)}
                                            </td>
                                            <td className="py-3 px-4 whitespace-nowrap text-right font-mono font-bold text-[#F7FAF9]">
                                                {formatINR(group.total)}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Unresolved legs warning */}
            {report.unresolved_legs && report.unresolved_legs.length > 0 && (
                <div className="rounded-xl border border-[rgba(227,93,106,0.3)] bg-[rgba(227,93,106,0.08)] p-4 flex items-start gap-3">
                    <AlertTriangle size={16} className="text-[#E35D6A] mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-[#F7FAF9]/90 space-y-1">
                        <span className="font-semibold text-[#E35D6A]">
                            {report.unresolved_legs.length} Unresolved Leg(s):
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-[#A5B7B3]">
                            {report.unresolved_legs.map((leg, i) => (
                                <li key={i}>
                                    {leg.exchange} {leg.underlying} {leg.kind}
                                    {leg.strike ? ` ${leg.strike}` : ''} ({leg.expiry}) qty {leg.qty}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Notes alert */}
            {report.notes && report.notes.length > 0 && (
                <div className="rounded-xl border border-[rgba(243,184,77,0.2)] bg-[rgba(243,184,77,0.06)] p-4 flex items-start gap-3">
                    <Info size={16} className="text-[#F3B84D] mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-[#F7FAF9]/90 space-y-1">
                        <span className="font-semibold text-[#F3B84D]">Calculation Notes:</span>
                        <ul className="list-disc list-inside space-y-0.5 text-[#A5B7B3]">
                            {report.notes.map((note, i) => (
                                <li key={i}>{note}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    )
}
