'use client'

import React from 'react'
import { Activity, Calendar } from 'lucide-react'
import type { PopularUnderlying } from '@/src/types/margin'

interface SpotPricesCardProps {
    underlyings: string[]
    popularUnderlyings: PopularUnderlying[]
    spotPrices: Record<string, number>
    volatilities: Record<string, number>
    defaultVolatility: number
    asOf?: string | null
    onSpotPriceChange: (symbol: string, price: number) => void
    onVolatilityChange: (symbol: string, vol: number) => void
    onAsOfChange: (asOf: string | null) => void
}

export default function SpotPricesCard({
    underlyings,
    popularUnderlyings,
    spotPrices,
    volatilities,
    defaultVolatility,
    asOf,
    onSpotPriceChange,
    onVolatilityChange,
    onAsOfChange,
}: SpotPricesCardProps) {
    if (underlyings.length === 0) return null

    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                    <Activity size={14} className="text-[#38D996]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A5B7B3]">
                        Underlying Market Data (Spot &amp; Volatility)
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-[11px] text-[#A5B7B3]">
                        <Calendar size={12} className="text-[#B8CEC2]" />
                        <span>Evaluation Date:</span>
                        <input
                            type="date"
                            value={asOf ?? ''}
                            onChange={e => onAsOfChange(e.target.value ? e.target.value : null)}
                            className="bg-[#0F1719] text-[#F7FAF9] text-xs px-2 py-1 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                        />
                    </label>
                    <span className="hidden sm:inline text-[11px] text-[#708482]">
                        Spot &amp; annualized volatility feed the 16-scenario SPAN model
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {underlyings.map(sym => {
                    const price = spotPrices[sym] ?? 0
                    const vol = volatilities[sym] ?? defaultVolatility
                    const matched = popularUnderlyings.find(u => u.symbol === sym)
                    return (
                        <div
                            key={sym}
                            className="flex flex-col gap-2 p-3 rounded-lg bg-[#18282C] border border-[rgba(184,206,194,0.08)]"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-[#B8CEC2] tracking-wide">
                                    {sym}
                                </span>
                                {matched && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0F1719] text-[#708482] border border-[rgba(184,206,194,0.1)]">
                                        {matched.exchange}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <span className="block text-[10px] text-[#708482] mb-0.5">
                                        Spot (₹)
                                    </span>
                                    <input
                                        type="number"
                                        step="any"
                                        min="0"
                                        value={price || ''}
                                        onChange={e =>
                                            onSpotPriceChange(sym, parseFloat(e.target.value) || 0)
                                        }
                                        placeholder="Spot"
                                        className="w-full bg-[#0F1719] text-[#F7FAF9] text-xs font-medium px-2 py-1 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <span className="block text-[10px] text-[#708482] mb-0.5">
                                        Annual Vol (%)
                                    </span>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0.1"
                                        value={Number((vol * 100).toFixed(2)) || ''}
                                        onChange={e =>
                                            onVolatilityChange(
                                                sym,
                                                (parseFloat(e.target.value) || 0) / 100
                                            )
                                        }
                                        placeholder="15.0"
                                        className="w-full bg-[#0F1719] text-[#F7FAF9] text-xs font-medium px-2 py-1 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
