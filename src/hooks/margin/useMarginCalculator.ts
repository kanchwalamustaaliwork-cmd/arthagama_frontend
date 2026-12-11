'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    marginApi,
    DEFAULT_SETTINGS,
    DEFAULT_POPULAR_UNDERLYINGS,
    DEFAULT_PRESET_STRATEGIES,
} from '@/src/lib/api/margin/margin.api'
import type {
    ExchangeType,
    TradeLeg,
    MarginSettings,
    MarginReportResponse,
    PopularUnderlying,
    PresetStrategy,
    OptionKind,
    TradeSide,
    SpanFileCacheInfo,
} from '@/src/types/margin'

function generateId(): string {
    return Math.random().toString(36).substring(2, 9)
}

function formatDate(d: Date): string {
    return d.toISOString().split('T')[0]
}

function getDefaultDates(): { entryDate: string; expiryDate: string } {
    const today = new Date()
    const expiry = new Date(today)
    expiry.setDate(today.getDate() + 7)
    return {
        entryDate: formatDate(today),
        expiryDate: formatDate(expiry),
    }
}

export function useMarginCalculator() {
    const [popularUnderlyings, setPopularUnderlyings] = useState<PopularUnderlying[]>(DEFAULT_POPULAR_UNDERLYINGS)
    const [presetStrategies, setPresetStrategies] = useState<PresetStrategy[]>(DEFAULT_PRESET_STRATEGIES)
    const [settings, setSettings] = useState<MarginSettings>(DEFAULT_SETTINGS)

    const defaultDates = useMemo(() => getDefaultDates(), [])

    const [spotPrices, setSpotPrices] = useState<Record<string, number>>(() => {
        const init: Record<string, number> = {}
        DEFAULT_POPULAR_UNDERLYINGS.forEach(u => {
            init[u.symbol] = u.default_spot
        })
        return init
    })

    const [volatilities, setVolatilities] = useState<Record<string, number>>(() => {
        const init: Record<string, number> = {}
        DEFAULT_POPULAR_UNDERLYINGS.forEach(u => {
            init[u.symbol] = u.default_vol
        })
        return init
    })

    const [legs, setLegs] = useState<TradeLeg[]>(() => [
        {
            id: generateId(),
            exchange: 'NFO',
            underlying: 'NIFTY',
            kind: 'CE',
            side: 'SELL',
            lots: 1,
            lot_size: 75,
            qty: 75,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 6.70,
            strike: 24550,
        },
        {
            id: generateId(),
            exchange: 'NFO',
            underlying: 'NIFTY',
            kind: 'PE',
            side: 'SELL',
            lots: 1,
            lot_size: 75,
            qty: 75,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 3.55,
            strike: 23150,
        },
        {
            id: generateId(),
            exchange: 'NFO',
            underlying: 'NIFTY',
            kind: 'CE',
            side: 'BUY',
            lots: 1,
            lot_size: 75,
            qty: 75,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 1.70,
            strike: 25100,
        },
        {
            id: generateId(),
            exchange: 'NFO',
            underlying: 'NIFTY',
            kind: 'PE',
            side: 'BUY',
            lots: 1,
            lot_size: 75,
            qty: 75,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 1.75,
            strike: 22800,
        },
    ])

    const [report, setReport] = useState<MarginReportResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [spanFiles, setSpanFiles] = useState<SpanFileCacheInfo[]>([])
    const [spanFilesLoading, setSpanFilesLoading] = useState(false)

    // Fetch defaults and span file cache status on mount
    useEffect(() => {
        let active = true
        marginApi.getDefaults().then(res => {
            if (!active) return
            if (res.popular_underlyings?.length) {
                setPopularUnderlyings(res.popular_underlyings)
                setSpotPrices(prev => {
                    const next = { ...prev }
                    res.popular_underlyings.forEach(u => {
                        if (next[u.symbol] === undefined) {
                            next[u.symbol] = u.default_spot
                        }
                    })
                    return next
                })
                setVolatilities(prev => {
                    const next = { ...prev }
                    res.popular_underlyings.forEach(u => {
                        if (next[u.symbol] === undefined) {
                            next[u.symbol] = u.default_vol ?? 0.15
                        }
                    })
                    return next
                })
            }
            if (res.preset_strategies?.length) {
                setPresetStrategies(res.preset_strategies)
            }
            if (res.settings) {
                setSettings(res.settings)
            }
        }).catch(() => {
            // Keep initial defaults
        })

        marginApi.getSpanFilesStatus().then(res => {
            if (active && res.files) {
                setSpanFiles(res.files)
            }
        }).catch(() => {
            // Non-blocking
        })

        return () => {
            active = false
        }
    }, [])

    const refreshSpanFiles = useCallback(async () => {
        setSpanFilesLoading(true)
        try {
            const res = await marginApi.refreshSpanFiles()
            if (res.status?.files) {
                setSpanFiles(res.status.files)
            }
            return res
        } finally {
            setSpanFilesLoading(false)
        }
    }, [])

    const addLeg = useCallback((initial?: Partial<TradeLeg>) => {
        const symbol = (initial?.underlying ?? 'NIFTY').trim().toUpperCase()
        const matched = popularUnderlyings.find(u => u.symbol === symbol)
        const exchange: ExchangeType = initial?.exchange ?? matched?.exchange ?? 'NFO'
        const lotSize = initial?.lot_size ?? matched?.lot_size ?? 50
        const lots = initial?.lots ?? 1
        const spot = spotPrices[symbol] ?? matched?.default_spot ?? 24000
        const strike = Math.round(spot / 50) * 50

        setSpotPrices(prev => (prev[symbol] === undefined ? { ...prev, [symbol]: spot } : prev))
        setVolatilities(prev => (
            prev[symbol] === undefined
                ? { ...prev, [symbol]: matched?.default_vol ?? settings.default_volatility }
                : prev
        ))

        const kind = initial?.kind ?? 'CE'
        const newLeg: TradeLeg = {
            id: generateId(),
            exchange,
            underlying: symbol,
            kind,
            side: initial?.side ?? 'BUY',
            lots,
            lot_size: lotSize,
            qty: initial?.qty ?? lots * lotSize,
            expiry: initial?.expiry ?? defaultDates.expiryDate,
            entry_date: initial?.entry_date ?? defaultDates.entryDate,
            entry_price: initial?.entry_price ?? (kind === 'FUT' ? spot : 50.0),
            strike: kind === 'FUT' ? null : (initial?.strike ?? strike),
        }
        setLegs(prev => [...prev, newLeg])
    }, [popularUnderlyings, spotPrices, defaultDates, settings.default_volatility])

    const updateLeg = useCallback((id: string, updates: Partial<TradeLeg>) => {
        setLegs(prev => prev.map(leg => {
            if (leg.id !== id) return leg
            const updated: TradeLeg = { ...leg, ...updates }

            if (updates.underlying !== undefined) {
                const sym = updates.underlying.trim().toUpperCase()
                updated.underlying = sym
                if (sym !== leg.underlying) {
                    const matched = popularUnderlyings.find(u => u.symbol === sym)
                    if (matched) {
                        updated.exchange = matched.exchange
                        updated.lot_size = matched.lot_size
                        updated.qty = updated.lots * matched.lot_size
                    }
                    setSpotPrices(sp => (sp[sym] === undefined ? { ...sp, [sym]: matched?.default_spot ?? 0 } : sp))
                    setVolatilities(vp => (
                        vp[sym] === undefined
                            ? { ...vp, [sym]: matched?.default_vol ?? settings.default_volatility }
                            : vp
                    ))
                }
            }

            if (updates.lots !== undefined || updates.lot_size !== undefined) {
                const safeLots = Math.max(1, Math.round(updated.lots || 1))
                const safeLotSize = Math.max(1, Math.round(updated.lot_size || 1))
                updated.lots = safeLots
                updated.lot_size = safeLotSize
                updated.qty = safeLots * safeLotSize
            } else if (updates.qty !== undefined) {
                const safeQty = Math.max(1, Math.round(updates.qty || 1))
                updated.qty = safeQty
                if (updated.lot_size > 0) {
                    updated.lots = Math.max(1, Math.round(safeQty / updated.lot_size))
                }
            }

            if (updates.kind === 'FUT') {
                updated.strike = null
            } else if (updates.kind && leg.kind === 'FUT' && !updated.strike) {
                const spot = spotPrices[updated.underlying] ?? 24000
                updated.strike = Math.round(spot / 50) * 50
            }

            return updated
        }))
    }, [popularUnderlyings, spotPrices, settings.default_volatility])

    const removeLeg = useCallback((id: string) => {
        setLegs(prev => prev.filter(leg => leg.id !== id))
    }, [])

    const duplicateLeg = useCallback((id: string) => {
        setLegs(prev => {
            const idx = prev.findIndex(l => l.id === id)
            if (idx === -1) return prev
            const target = prev[idx]
            const copy: TradeLeg = {
                ...target,
                id: generateId(),
            }
            const next = [...prev]
            next.splice(idx + 1, 0, copy)
            return next
        })
    }, [])

    const clearLegs = useCallback(() => {
        setLegs([])
        setReport(null)
        setError(null)
    }, [])

    const setSpotPrice = useCallback((symbol: string, price: number) => {
        const upper = symbol.trim().toUpperCase()
        setSpotPrices(prev => ({ ...prev, [upper]: price }))
    }, [])

    const setVolatility = useCallback((symbol: string, vol: number) => {
        const upper = symbol.trim().toUpperCase()
        setVolatilities(prev => ({ ...prev, [upper]: vol }))
    }, [])

    const updateSettings = useCallback((updates: Partial<MarginSettings>) => {
        setSettings(prev => ({ ...prev, ...updates }))
    }, [])

    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS)
    }, [])

    const loadPresetStrategy = useCallback((presetId: string, customSymbol?: string) => {
        const preset = presetStrategies.find(p => p.id === presetId)
        if (!preset) return

        const symbol = (customSymbol ?? preset.underlying).trim().toUpperCase()
        const matched = popularUnderlyings.find(u => u.symbol === symbol)
        const exchange: ExchangeType = matched?.exchange ?? preset.exchange ?? 'NFO'
        const lotSize = matched?.lot_size ?? 50
        const spot = spotPrices[symbol] ?? matched?.default_spot ?? 24000
        const step = spot < 1000 ? 10 : spot < 5000 ? 50 : 100
        const atmStrike = Math.round(spot / step) * step

        const newLegs: TradeLeg[] = preset.legs.map(leg => {
            const isOption = leg.kind !== 'FUT'
            const strike = isOption
                ? (leg.strike_offset !== undefined && leg.strike_offset !== null
                    ? atmStrike + leg.strike_offset
                    : atmStrike)
                : null
            const lots = leg.qty_multiplier || 1

            return {
                id: generateId(),
                exchange,
                underlying: symbol,
                kind: leg.kind as OptionKind,
                side: leg.side as TradeSide,
                lots,
                lot_size: lotSize,
                qty: lotSize * lots,
                expiry: defaultDates.expiryDate,
                entry_date: defaultDates.entryDate,
                entry_price: leg.kind === 'FUT' ? spot : leg.sample_price,
                strike,
            }
        })

        setLegs(newLegs)
        setReport(null)
        setError(null)
    }, [presetStrategies, popularUnderlyings, spotPrices, defaultDates])

    const calculateMargin = useCallback(async () => {
        if (legs.length === 0) {
            setError('Please add at least one position leg.')
            return
        }

        const evalDate = settings.as_of || undefined
        for (let i = 0; i < legs.length; i++) {
            const leg = legs[i]
            const sym = leg.underlying.trim().toUpperCase()
            if (!sym) {
                setError(`Leg #${i + 1} requires an underlying symbol.`)
                return
            }
            if (leg.kind !== 'FUT' && (leg.strike === undefined || leg.strike === null || isNaN(leg.strike) || leg.strike <= 0)) {
                setError(`Leg #${i + 1} (${sym} ${leg.kind}) requires a valid strike price (> 0).`)
                return
            }
            if (!leg.lot_size || leg.lot_size <= 0 || !leg.lots || leg.lots <= 0) {
                setError(`Leg #${i + 1} (${sym}) requires valid lots and lot size (> 0).`)
                return
            }
            if (spotPrices[sym] === undefined || spotPrices[sym] <= 0) {
                setError(`Please enter a valid spot price (> 0) for ${sym}.`)
                return
            }
            const vol = volatilities[sym] ?? settings.default_volatility
            if (!vol || vol <= 0) {
                setError(`Please enter a valid annualized volatility (> 0) for ${sym}.`)
                return
            }
            const effectiveDate = evalDate || leg.entry_date
            if (effectiveDate > leg.expiry) {
                setError(`Leg #${i + 1} evaluation date (${effectiveDate}) cannot be after expiry date (${leg.expiry}).`)
                return
            }
        }

        setLoading(true)
        setError(null)

        try {
            const payload = {
                legs: legs.map(({ id, ...rest }) => ({
                    ...rest,
                    qty: rest.lots * rest.lot_size,
                })),
                spot_prices: spotPrices,
                volatilities,
                settings,
            }
            const data = await marginApi.calculate(payload)
            setReport(data)
        } catch (err: any) {
            const detail = err.response?.data?.detail
            if (typeof detail === 'string') {
                setError(detail)
            } else if (Array.isArray(detail)) {
                setError(detail.map((d: any) => d.msg ?? JSON.stringify(d)).join('; '))
            } else {
                setError(err.message || 'Failed to calculate margin. Please verify inputs.')
            }
        } finally {
            setLoading(false)
        }
    }, [legs, spotPrices, volatilities, settings])

    useEffect(() => {
        calculateMargin()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return {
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
    }
}
