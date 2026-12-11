'use client'

import React from 'react'
import { Plus, Trash2, Copy, RefreshCw } from 'lucide-react'
import type {
    ExchangeType,
    TradeLeg,
    PopularUnderlying,
    OptionKind,
} from '@/src/types/margin'

interface LegsTableProps {
    legs: TradeLeg[]
    popularUnderlyings: PopularUnderlying[]
    onAddLeg: () => void
    onUpdateLeg: (id: string, updates: Partial<TradeLeg>) => void
    onRemoveLeg: (id: string) => void
    onDuplicateLeg: (id: string) => void
    onClearLegs: () => void
    onCalculate: () => void
    loading: boolean
}

export default function LegsTable({
    legs,
    popularUnderlyings,
    onAddLeg,
    onUpdateLeg,
    onRemoveLeg,
    onDuplicateLeg,
    onClearLegs,
    onCalculate,
    loading,
}: LegsTableProps) {
    return (
        <div className="rounded-xl border border-[rgba(184,206,194,0.12)] bg-[#101A1D] overflow-hidden">
            {/* Datalist for quick selection + custom symbol entry */}
            <datalist id="margin-underlyings-list">
                {popularUnderlyings.map(u => (
                    <option key={u.symbol} value={u.symbol}>
                        {u.name} ({u.exchange})
                    </option>
                ))}
            </datalist>

            {/* Header toolbar */}
            <div className="flex flex-wrap items-center justify-between px-5 py-4 border-b border-[rgba(184,206,194,0.1)] gap-3">
                <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold text-[#F7FAF9] tracking-wide">
                        Position Legs ({legs.length})
                    </h3>
                    <span className="text-xs text-[#708482]">
                        Configure NFO, BFO &amp; MCX options and futures contracts
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onAddLeg}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#244147] hover:bg-[#2E5560] text-[#F7FAF9] border border-[rgba(184,206,194,0.2)] transition-all shadow-sm"
                    >
                        <Plus size={14} /> Add Leg
                    </button>
                    {legs.length > 0 && (
                        <button
                            type="button"
                            onClick={onClearLegs}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#708482] hover:text-[#E35D6A] hover:bg-[rgba(227,93,106,0.1)] transition-all"
                        >
                            Clear All
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-[rgba(184,206,194,0.08)] bg-[#0F1719]/50 text-[11px] font-semibold uppercase tracking-wider text-[#708482]">
                            <th className="py-3 px-4">Side</th>
                            <th className="py-3 px-3">Exch</th>
                            <th className="py-3 px-3">Underlying</th>
                            <th className="py-3 px-3">Type</th>
                            <th className="py-3 px-3">Strike</th>
                            <th className="py-3 px-3">Lots</th>
                            <th className="py-3 px-3">Lot Size</th>
                            <th className="py-3 px-3">Expiry Date</th>
                            <th className="py-3 px-3">Premium / Price (₹)</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(184,206,194,0.06)] text-xs text-[#F7FAF9]">
                        {legs.length === 0 ? (
                            <tr>
                                <td colSpan={10} className="py-10 text-center text-[#708482]">
                                    <p className="text-sm">No position legs added yet.</p>
                                    <p className="text-xs mt-1">
                                        Click &ldquo;Add Leg&rdquo; above or choose a strategy preset from the bar.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            legs.map((leg, index) => {
                                const isBuy = leg.side === 'BUY'
                                const isFut = leg.kind === 'FUT'

                                return (
                                    <tr
                                        key={leg.id || index}
                                        className="hover:bg-[#18282C]/60 transition-colors"
                                    >
                                        {/* BUY / SELL Toggle Badge */}
                                        <td className="py-3 px-4 whitespace-nowrap">
                                            <div className="inline-flex rounded-lg p-0.5 bg-[#0F1719] border border-[rgba(184,206,194,0.12)]">
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateLeg(leg.id!, { side: 'BUY' })}
                                                    className={`px-2 py-1 text-[11px] font-bold rounded-md transition-all ${
                                                        isBuy
                                                            ? 'bg-[#38D996] text-[#0F1719] shadow-sm'
                                                            : 'text-[#708482] hover:text-[#A5B7B3]'
                                                    }`}
                                                >
                                                    BUY
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateLeg(leg.id!, { side: 'SELL' })}
                                                    className={`px-2 py-1 text-[11px] font-bold rounded-md transition-all ${
                                                        !isBuy
                                                            ? 'bg-[#E35D6A] text-[#F7FAF9] shadow-sm'
                                                            : 'text-[#708482] hover:text-[#A5B7B3]'
                                                    }`}
                                                >
                                                    SELL
                                                </button>
                                            </div>
                                        </td>

                                        {/* Exchange */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <select
                                                value={leg.exchange}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, {
                                                        exchange: e.target.value as ExchangeType,
                                                    })
                                                }
                                                className="bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                            >
                                                <option value="NFO">NFO</option>
                                                <option value="BFO">BFO</option>
                                                <option value="MCX">MCX</option>
                                            </select>
                                        </td>

                                        {/* Underlying (searchable / custom input) */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <input
                                                type="text"
                                                list="margin-underlyings-list"
                                                value={leg.underlying}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, {
                                                        underlying: e.target.value.toUpperCase(),
                                                    })
                                                }
                                                placeholder="NIFTY"
                                                className="w-28 bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2.5 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none uppercase"
                                            />
                                        </td>

                                        {/* Type (CE / PE / FUT) */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <select
                                                value={leg.kind}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, {
                                                        kind: e.target.value as OptionKind,
                                                    })
                                                }
                                                className="bg-[#0F1719] text-[#F7FAF9] font-semibold text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                            >
                                                <option value="CE">CE (Call)</option>
                                                <option value="PE">PE (Put)</option>
                                                <option value="FUT">FUT (Futures)</option>
                                            </select>
                                        </td>

                                        {/* Strike */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            {isFut ? (
                                                <span className="text-[#708482] italic text-xs pl-2">
                                                    N/A (Future)
                                                </span>
                                            ) : (
                                                <input
                                                    type="number"
                                                    step="any"
                                                    min="0"
                                                    value={leg.strike ?? ''}
                                                    onChange={e =>
                                                        onUpdateLeg(leg.id!, {
                                                            strike: parseFloat(e.target.value) || 0,
                                                        })
                                                    }
                                                    className="w-24 bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                                    placeholder="Strike"
                                                />
                                            )}
                                        </td>

                                        {/* Lots */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                min="1"
                                                value={leg.lots || ''}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, {
                                                        lots: parseInt(e.target.value, 10) || 1,
                                                    })
                                                }
                                                className="w-16 bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                            />
                                        </td>

                                        {/* Lot Size + computed total qty */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <div className="flex items-center gap-1.5">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={leg.lot_size || ''}
                                                    onChange={e =>
                                                        onUpdateLeg(leg.id!, {
                                                            lot_size: parseInt(e.target.value, 10) || 1,
                                                        })
                                                    }
                                                    className="w-20 bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                                />
                                                <span className="text-[10px] text-[#708482]">
                                                    ({leg.qty} qty)
                                                </span>
                                            </div>
                                        </td>

                                        {/* Expiry Date */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <input
                                                type="date"
                                                value={leg.expiry}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, { expiry: e.target.value })
                                                }
                                                className="bg-[#0F1719] text-[#F7FAF9] text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                            />
                                        </td>

                                        {/* Entry Price / Premium */}
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                step="0.05"
                                                min="0"
                                                value={leg.entry_price || ''}
                                                onChange={e =>
                                                    onUpdateLeg(leg.id!, {
                                                        entry_price: parseFloat(e.target.value) || 0,
                                                    })
                                                }
                                                className="w-24 bg-[#0F1719] text-[#F7FAF9] font-medium text-xs rounded px-2 py-1.5 border border-[rgba(184,206,194,0.15)] focus:border-[#B8CEC2] focus:outline-none"
                                                placeholder="Price"
                                            />
                                        </td>

                                        {/* Actions */}
                                        <td className="py-3 px-4 whitespace-nowrap text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => onDuplicateLeg(leg.id!)}
                                                    title="Duplicate Leg"
                                                    className="p-1.5 rounded text-[#708482] hover:text-[#B8CEC2] hover:bg-[#18282C] transition-colors"
                                                >
                                                    <Copy size={13} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveLeg(leg.id!)}
                                                    title="Delete Leg"
                                                    className="p-1.5 rounded text-[#708482] hover:text-[#E35D6A] hover:bg-[rgba(227,93,106,0.1)] transition-colors"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Bottom action bar */}
            <div className="flex items-center justify-between px-5 py-3 bg-[#0F1719]/60 border-t border-[rgba(184,206,194,0.08)]">
                <span className="text-xs text-[#708482]">
                    Total {legs.length} leg{legs.length === 1 ? '' : 's'} configured
                </span>
                <button
                    type="button"
                    onClick={onCalculate}
                    disabled={loading || legs.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#38D996] hover:bg-[#2fc485] text-[#0F1719] transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    {loading ? 'Calculating SPAN Margin…' : 'Calculate Margin'}
                </button>
            </div>
        </div>
    )
}
