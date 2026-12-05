'use client'

import React from 'react'
import { Activity } from 'lucide-react'

interface SpotPricesCardProps {
    underlyings: string[]
    spotPrices: Record<string, number>
    onSpotPriceChange: (symbol: string, price: number) => void
}

export default function SpotPricesCard({
    underlyings,
    spotPrices,
    onSpotPriceChange,
}: SpotPricesCardProps) {
    if (underlyings.length === 0) return null

    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Activity size={14} className="text-[#38D996]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A5B7B3]">
                        Underlying Spot Prices
                    </span>
                </div>
                <span className="text-[11px] text-[#708482]">
                    Used for ATM strike benchmarking & SPAN 16-scenario test
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {underlyings.map(sym => {
                    const price = spotPrices[sym] ?? 0
                    return (
                        <div
                            key={sym}
                            className="flex flex-col gap-1 p-2.5 rounded-lg bg-[#18282C] border border-[rgba(184,206,194,0.08)]"
                        >
                            <span className="text-[11px] font-semibold text-[#B8CEC2] tracking-wide">
                                {sym}
                            </span>
                            <div className="flex items-center gap-1">
                                <span className="text-xs text-[#708482]">₹</span>
                                <input
                                    type="number"
                                    step="any"
                                    value={price || ''}
                                    onChange={e => onSpotPriceChange(sym, parseFloat(e.target.value) || 0)}
                                    placeholder="Spot Price"
                                    className="w-full bg-[#0F1719] text-[#F7FAF9] text-xs font-medium px-2 py-1 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

