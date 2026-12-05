'use client'

import React, { useState } from 'react'
import { Sliders, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import type { MarginSettings } from '@/src/types/margin'

interface AdvancedSettingsDrawerProps {
    settings: MarginSettings
    onUpdateSettings: (updates: Partial<MarginSettings>) => void
    onResetSettings: () => void
}

export default function AdvancedSettingsDrawer({
    settings,
    onUpdateSettings,
    onResetSettings,
}: AdvancedSettingsDrawerProps) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] overflow-hidden">
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold text-[#A5B7B3] hover:text-[#F7FAF9] transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Sliders size={14} className="text-[#B8CEC2]" />
                    <span>Advanced Risk & SPAN Model Parameters</span>
                </div>
                <div className="flex items-center gap-2 text-[#708482]">
                    <span>{isOpen ? 'Hide Parameters' : 'Show Parameters'}</span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
            </button>

            {isOpen && (
                <div className="px-5 py-4 border-t border-[rgba(184,206,194,0.08)] bg-[#0F1719]/40 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
                        {/* Risk-free interest rate */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Risk-Free Rate (%)
                            </label>
                            <input
                                type="number"
                                step="0.25"
                                value={(settings.interest_rate * 100).toFixed(2)}
                                onChange={e =>
                                    onUpdateSettings({
                                        interest_rate: (parseFloat(e.target.value) || 0) / 100,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Default 6.75% (RBI MIBOR / T-bill rate)
                            </span>
                        </div>

                        {/* Price move % */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Price Scan Range (± %)
                            </label>
                            <input
                                type="number"
                                step="1"
                                value={settings.price_move_pct}
                                onChange={e =>
                                    onUpdateSettings({
                                        price_move_pct: parseFloat(e.target.value) || 0,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Default 12% max simulated underlying swing
                            </span>
                        </div>

                        {/* Volatility shift */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Volatility Shift (± %)
                            </label>
                            <input
                                type="number"
                                step="5"
                                value={(settings.volatility_change * 100).toFixed(0)}
                                onChange={e =>
                                    onUpdateSettings({
                                        volatility_change: (parseFloat(e.target.value) || 0) / 100,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Default ±25% IV expansion/contraction
                            </span>
                        </div>

                        {/* Extreme move weight */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Extreme Move Weight (%)
                            </label>
                            <input
                                type="number"
                                step="5"
                                value={(settings.extreme_move_weight * 100).toFixed(0)}
                                onChange={e =>
                                    onUpdateSettings({
                                        extreme_move_weight: (parseFloat(e.target.value) || 0) / 100,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Default 35% loss weighting for 2x moves
                            </span>
                        </div>

                        {/* Exposure % */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Exposure Margin (%)
                            </label>
                            <input
                                type="number"
                                step="0.5"
                                value={settings.exposure_pct}
                                onChange={e =>
                                    onUpdateSettings({
                                        exposure_pct: parseFloat(e.target.value) || 0,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Flat 2% margin on short options & futures
                            </span>
                        </div>

                        {/* Expiry day extra % */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Expiry Day ELM (%)
                            </label>
                            <input
                                type="number"
                                step="0.5"
                                value={settings.expiry_day_extra_pct}
                                onChange={e =>
                                    onUpdateSettings({
                                        expiry_day_extra_pct: parseFloat(e.target.value) || 0,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Extra 2% on short index options on expiry day
                            </span>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="button"
                            onClick={onResetSettings}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#A5B7B3] hover:text-[#F7FAF9] hover:bg-[#18282C] rounded transition-all"
                        >
                            <RotateCcw size={12} /> Reset to Exchange Defaults
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

