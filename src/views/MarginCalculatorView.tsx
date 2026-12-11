'use client'

import React, { useMemo } from 'react'
import { Calculator, AlertCircle, Sparkles, BookOpen, CheckCircle2 } from 'lucide-react'
import { useMarginCalculator } from '@/src/hooks/margin/useMarginCalculator'
import MarginSummaryCards from '@/src/components/margin/MarginSummaryCards'
import PresetsBar from '@/src/components/margin/PresetsBar'
import SpotPricesCard from '@/src/components/margin/SpotPricesCard'
import LegsTable from '@/src/components/margin/LegsTable'
import ExpiryBreakdownTable from '@/src/components/margin/ExpiryBreakdownTable'
import AdvancedSettingsDrawer from '@/src/components/margin/AdvancedSettingsDrawer'

interface MarginCalculatorViewProps {
    variant?: 'public' | 'dashboard' | 'admin'
}

export default function MarginCalculatorView({ variant = 'public' }: MarginCalculatorViewProps) {
    const {
        legs,
        spotPrices,
        volatilities,
        settings,
        report,
        loading,
        error,
        popularUnderlyings,
        presetStrategies,
        spanFiles,
        spanFilesLoading,
        addLeg,
        updateLeg,
        removeLeg,
        duplicateLeg,
        clearLegs,
        setSpotPrice,
        setVolatility,
        updateSettings,
        resetSettings,
        loadPresetStrategy,
        calculateMargin,
        refreshSpanFiles,
    } = useMarginCalculator()

    // Determine distinct underlyings present in legs
    const activeUnderlyings = useMemo(() => {
        const set = new Set<string>()
        legs.forEach(l => {
            if (l.underlying) set.add(l.underlying.toUpperCase())
        })
        return Array.from(set)
    }, [legs])

    const primaryUnderlying = activeUnderlyings[0] || 'NIFTY'

    const handleSelectUnderlying = (symbol: string) => {
        if (legs.length === 0) {
            addLeg({ underlying: symbol })
        } else {
            loadPresetStrategy('iron_condor', symbol)
        }
    }

    return (
        <div className={`w-full ${variant === 'public' ? 'min-h-screen pb-24' : 'pb-12'}`}>
            {/* Header Section */}
            {variant === 'public' ? (
                <div className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 px-5 sm:px-8 max-w-7xl mx-auto text-center">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[radial-gradient(ellipse,_var(--tw-gradient-stops))] from-[rgba(184,206,194,0.12)] via-transparent to-transparent pointer-events-none" />

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#18282C] text-[#B8CEC2] border border-[rgba(184,206,194,0.2)] mb-5 shadow-sm">
                        <Sparkles size={12} className="text-[#38D996]" />
                        Exchange-Grade SPAN Engine
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F7FAF9] font-serif max-w-4xl mx-auto leading-tight">
                        F&amp;O Margin <span className="text-[#B8CEC2] italic font-normal">Calculator</span>
                    </h1>

                    <p className="mt-4 text-sm sm:text-base text-[#A5B7B3] max-w-2xl mx-auto font-sans leading-relaxed">
                        Calculate SPAN margin, exposure margin (ELM), expiry-day add-ons, and portfolio hedge netting across NFO, BFO, and MCX options and futures.
                    </p>
                </div>
            ) : (
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-lg bg-[#244147] border border-[rgba(184,206,194,0.2)] text-[#B8CEC2]">
                                <Calculator size={18} />
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold text-[#F7FAF9] tracking-tight">
                                Margin Calculator
                            </h1>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-[rgba(56,217,150,0.12)] text-[#38D996] border border-[rgba(56,217,150,0.25)] font-medium">
                                SPAN ENGINE
                            </span>
                        </div>
                        <p className="text-xs text-[#708482] mt-1">
                            16-scenario SPAN simulation, exchange margin files &amp; ELM risk engine for NFO, BFO &amp; MCX
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => calculateMargin()}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#38D996] hover:bg-[#2fc485] text-[#0F1719] transition-all shadow-md disabled:opacity-50"
                        >
                            <Calculator size={14} />
                            {loading ? 'Calculating…' : 'Calculate Margin'}
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content Container */}
            <div className={`mx-auto flex flex-col gap-6 ${variant === 'public' ? 'max-w-7xl px-4 sm:px-6' : 'w-full'}`}>
                {/* 1. Margin Summary Cards */}
                <MarginSummaryCards report={report} loading={loading} />

                {/* Error Banner */}
                {error && (
                    <div className="rounded-xl border border-[rgba(227,93,106,0.3)] bg-[rgba(227,93,106,0.08)] p-4 flex items-start gap-3">
                        <AlertCircle size={16} className="text-[#E35D6A] mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-[#F7FAF9]">
                            <span className="font-semibold text-[#E35D6A]">Notice: </span>
                            {error}
                        </div>
                    </div>
                )}

                {/* 2. Strategy Presets & Underlying Selector */}
                <PresetsBar
                    presets={presetStrategies}
                    popularUnderlyings={popularUnderlyings}
                    activeUnderlying={primaryUnderlying}
                    onSelectUnderlying={handleSelectUnderlying}
                    onLoadPreset={loadPresetStrategy}
                />

                {/* 3. Spot Prices, Annualized Volatilities & Evaluation Date */}
                <SpotPricesCard
                    underlyings={activeUnderlyings}
                    popularUnderlyings={popularUnderlyings}
                    spotPrices={spotPrices}
                    volatilities={volatilities}
                    defaultVolatility={settings.default_volatility}
                    asOf={settings.as_of}
                    onSpotPriceChange={setSpotPrice}
                    onVolatilityChange={setVolatility}
                    onAsOfChange={asOf => updateSettings({ as_of: asOf })}
                />

                {/* 4. Position Legs Interactive Table */}
                <LegsTable
                    legs={legs}
                    popularUnderlyings={popularUnderlyings}
                    onAddLeg={addLeg}
                    onUpdateLeg={updateLeg}
                    onRemoveLeg={removeLeg}
                    onDuplicateLeg={duplicateLeg}
                    onClearLegs={clearLegs}
                    onCalculate={calculateMargin}
                    loading={loading}
                />

                {/* 5. Portfolio Breakdown Table & Notes */}
                <ExpiryBreakdownTable report={report} />

                {/* 6. Model Settings & Exchange SPAN Files Drawer */}
                <AdvancedSettingsDrawer
                    settings={settings}
                    spanFiles={spanFiles}
                    spanFilesLoading={spanFilesLoading}
                    onUpdateSettings={updateSettings}
                    onResetSettings={resetSettings}
                    onRefreshSpanFiles={refreshSpanFiles}
                />

                {/* 7. Educational Methodology Info */}
                <div className="rounded-xl border border-[rgba(184,206,194,0.1)] bg-[#101A1D]/80 p-5 mt-2">
                    <div className="flex items-center gap-2 mb-3">
                        <BookOpen size={16} className="text-[#B8CEC2]" />
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F7FAF9]">
                            How Arthagama Margin Is Calculated
                        </h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#A5B7B3] leading-relaxed">
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2 size={15} className="text-[#38D996] mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="font-semibold text-[#F7FAF9] block mb-0.5">
                                    16-Scenario SPAN &amp; Exchange Files
                                </span>
                                Options use NSE&apos;s 16-scenario Black-Scholes risk array methodology (6-sigma 2-day PSR with NSE floors &amp; 35% extreme move weights); futures &amp; MCX use downloaded exchange margin/SPAN files.
                            </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2 size={15} className="text-[#38D996] mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="font-semibold text-[#F7FAF9] block mb-0.5">
                                    Exposure Margin &amp; Expiry-Day ELM
                                </span>
                                Applies NSE/SEBI ELM rates (2% index, 3.5% stock, deep-OTM &amp; long-maturity tiers) plus the 2% expiry-day ELM add-on for short index options expiring on the evaluation date.
                            </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2 size={15} className="text-[#38D996] mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="font-semibold text-[#F7FAF9] block mb-0.5">
                                    Portfolio Hedging &amp; Netting Benefit
                                </span>
                                All legs on the same underlying and exchange are netted together across strikes and expiries (with calendar spread charges), capturing full SPAN hedge benefit plus long option premiums.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
