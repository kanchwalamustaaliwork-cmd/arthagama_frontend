'use client'

import React, { useState } from 'react'
import { Sliders, ChevronDown, ChevronUp, RotateCcw, RefreshCw, Database } from 'lucide-react'
import type { MarginSettings, SpanFileCacheInfo } from '@/src/types/margin'

interface AdvancedSettingsDrawerProps {
    settings: MarginSettings
    spanFiles: SpanFileCacheInfo[]
    spanFilesLoading: boolean
    onUpdateSettings: (updates: Partial<MarginSettings>) => void
    onResetSettings: () => void
    onRefreshSpanFiles: () => Promise<unknown>
}

export default function AdvancedSettingsDrawer({
    settings,
    spanFiles,
    spanFilesLoading,
    onUpdateSettings,
    onResetSettings,
    onRefreshSpanFiles,
}: AdvancedSettingsDrawerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [refreshMsg, setRefreshMsg] = useState<string | null>(null)

    const handleRefresh = async () => {
        setRefreshMsg(null)
        try {
            await onRefreshSpanFiles()
            setRefreshMsg('SPAN & margin file cache checked/updated.')
        } catch {
            setRefreshMsg('Could not refresh remote files; using cached files if present.')
        }
    }

    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] overflow-hidden">
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold text-[#A5B7B3] hover:text-[#F7FAF9] transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Sliders size={14} className="text-[#B8CEC2]" />
                    <span>Model Settings &amp; Exchange SPAN Files</span>
                </div>
                <div className="flex items-center gap-2 text-[#708482]">
                    <span>{isOpen ? 'Hide Settings' : 'Show Settings'}</span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
            </button>

            {isOpen && (
                <div className="px-5 py-4 border-t border-[rgba(184,206,194,0.08)] bg-[#0F1719]/40 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                        {/* Risk-free interest rate */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Risk-Free Rate (%)
                            </label>
                            <input
                                type="number"
                                step="0.25"
                                value={Number((settings.interest_rate * 100).toFixed(2))}
                                onChange={e =>
                                    onUpdateSettings({
                                        interest_rate: (parseFloat(e.target.value) || 0) / 100,
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Default 6.75% (MIBOR-equivalent)
                            </span>
                        </div>

                        {/* Default annualized volatility */}
                        <div>
                            <label className="block text-[#A5B7B3] mb-1 font-medium">
                                Default Annualized Vol (%)
                            </label>
                            <input
                                type="number"
                                step="0.5"
                                min="0.1"
                                value={Number((settings.default_volatility * 100).toFixed(2))}
                                onChange={e =>
                                    onUpdateSettings({
                                        default_volatility: Math.max(0.001, (parseFloat(e.target.value) || 15) / 100),
                                    })
                                }
                                className="w-full bg-[#18282C] text-[#F7FAF9] px-3 py-1.5 rounded border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#708482] mt-0.5 block">
                                Fallback when per-symbol vol is unset (15%)
                            </span>
                        </div>

                        {/* Use Exchange Margin Files */}
                        <div className="flex flex-col justify-center">
                            <label className="inline-flex items-center gap-2 text-[#F7FAF9] font-medium cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.use_margin_file}
                                    onChange={e =>
                                        onUpdateSettings({ use_margin_file: e.target.checked })
                                    }
                                    className="rounded border-[rgba(184,206,194,0.3)] bg-[#18282C]"
                                />
                                <span>Use Published Margin Files</span>
                            </label>
                            <span className="text-[10px] text-[#708482] mt-1 block">
                                Uses NSE futures &amp; MCX SPAN files when available
                            </span>
                        </div>

                        {/* Include Long Option Premium */}
                        <div className="flex flex-col justify-center">
                            <label className="inline-flex items-center gap-2 text-[#F7FAF9] font-medium cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.include_long_premium}
                                    onChange={e =>
                                        onUpdateSettings({ include_long_premium: e.target.checked })
                                    }
                                    className="rounded border-[rgba(184,206,194,0.3)] bg-[#18282C]"
                                />
                                <span>Include Long Option Premium</span>
                            </label>
                            <span className="text-[10px] text-[#708482] mt-1 block">
                                Adds long leg premium paid to total capital required
                            </span>
                        </div>
                    </div>

                    {/* Cached SPAN / Margin Files Status */}
                    <div className="rounded-lg border border-[rgba(184,206,194,0.1)] bg-[#101A1D] p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#B8CEC2]">
                                <Database size={13} className="text-[#38D996]" />
                                <span>Exchange SPAN &amp; Margin File Cache</span>
                            </div>
                            <button
                                type="button"
                                onClick={handleRefresh}
                                disabled={spanFilesLoading}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium bg-[#18282C] hover:bg-[#244147] text-[#F7FAF9] border border-[rgba(184,206,194,0.2)] disabled:opacity-50 transition-all"
                            >
                                <RefreshCw size={11} className={spanFilesLoading ? 'animate-spin' : ''} />
                                {spanFilesLoading ? 'Refreshing…' : 'Download / Refresh SPAN Files'}
                            </button>
                        </div>

                        {spanFiles.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                                {spanFiles.map((file, idx) => (
                                    <div
                                        key={idx}
                                        className="p-2.5 rounded bg-[#0F1719] border border-[rgba(184,206,194,0.08)]"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-[#F7FAF9]">
                                                {file.name}
                                            </span>
                                            <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] ${
                                                    file.status === 'cached'
                                                        ? 'bg-[rgba(56,217,150,0.12)] text-[#38D996]'
                                                        : 'bg-[rgba(243,184,77,0.12)] text-[#F3B84D]'
                                                }`}
                                            >
                                                {file.status}
                                            </span>
                                        </div>
                                        <div className="text-[#708482] mt-1 truncate">
                                            {file.latest_file
                                                ? `Latest: ${file.latest_file}`
                                                : 'No cached file yet'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {refreshMsg && (
                            <p className="text-[11px] text-[#B8CEC2]">{refreshMsg}</p>
                        )}
                    </div>

                    <div className="flex justify-end">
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
