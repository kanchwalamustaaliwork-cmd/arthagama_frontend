'use client'

import React from 'react'
import { Sparkles, Layers } from 'lucide-react'
import type { PresetStrategy, PopularUnderlying } from '@/src/types/margin'

interface PresetsBarProps {
    presets: PresetStrategy[]
    popularUnderlyings: PopularUnderlying[]
    activeUnderlying: string
    onSelectUnderlying: (symbol: string) => void
    onLoadPreset: (presetId: string) => void
}

export default function PresetsBar({
    presets,
    popularUnderlyings,
    activeUnderlying,
    onSelectUnderlying,
    onLoadPreset,
}: PresetsBarProps) {
    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] p-4 flex flex-col gap-4">
            {/* Top row: Underlying Quick Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#A5B7B3]">
                    <Layers size={14} className="text-[#B8CEC2]" />
                    <span>Underlying:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {popularUnderlyings.map(u => {
                            const isSelected = u.symbol === activeUnderlying
                            return (
                                <button
                                    key={u.symbol}
                                    type="button"
                                    onClick={() => onSelectUnderlying(u.symbol)}
                                    className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                                        isSelected
                                            ? 'bg-[#244147] text-[#F7FAF9] border border-[rgba(184,206,194,0.4)] shadow-sm'
                                            : 'bg-[#18282C] text-[#A5B7B3] hover:text-[#F7FAF9] hover:bg-[#20353A] border border-[rgba(184,206,194,0.08)]'
                                    }`}
                                >
                                    {u.symbol}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Preset Strategies Quick Buttons */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#A5B7B3] flex items-center gap-1">
                        <Sparkles size={13} className="text-[#F3B84D]" />
                        <span>Presets:</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {presets.map(p => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => onLoadPreset(p.id)}
                                title={p.description}
                                className="px-2.5 py-1 text-xs rounded-md bg-[#18282C] hover:bg-[#20353A] text-[#B8CEC2] hover:text-[#F7FAF9] border border-[rgba(184,206,194,0.15)] transition-all font-medium"
                            >
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

