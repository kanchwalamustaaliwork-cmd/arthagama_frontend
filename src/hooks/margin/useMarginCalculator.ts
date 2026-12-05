'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    marginApi,
    DEFAULT_SETTINGS,
    DEFAULT_POPULAR_UNDERLYINGS,
    DEFAULT_PRESET_STRATEGIES,
} from '@/src/lib/api/margin/margin.api'
import type {
    TradeLeg,
    MarginSettings,
    MarginReportResponse,
    PopularUnderlying,
    PresetStrategy,
    OptionKind,
    TradeSide,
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
    expiry.setDate(today.getDate() + 7) // default 1-week expiry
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

    // Spot prices map: e.g. { NIFTY: 24200, BANKNIFTY: 51500 }
    const [spotPrices, setSpotPrices] = useState<Record<string, number>>(() => {
        const init: Record<string, number> = {}
        DEFAULT_POPULAR_UNDERLYINGS.forEach(u => {
            init[u.symbol] = u.default_spot
        })
        return init
    })

    // Initial legs: A default Iron Condor on NIFTY
    const [legs, setLegs] = useState<TradeLeg[]>(() => [
        {
            id: generateId(),
            underlying: 'NIFTY',
            kind: 'CE',
            side: 'SELL',
            qty: 65,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 6.70,
            strike: 24550,
        },
        {
            id: generateId(),
            underlying: 'NIFTY',
            kind: 'PE',
            side: 'SELL',
            qty: 65,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 3.55,
            strike: 23150,
        },
        {
            id: generateId(),
            underlying: 'NIFTY',
            kind: 'CE',
            side: 'BUY',
            qty: 65,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 1.70,
            strike: 25100,
        },
        {
            id: generateId(),
            underlying: 'NIFTY',
            kind: 'PE',
            side: 'BUY',
            qty: 65,
            expiry: defaultDates.expiryDate,
            entry_date: defaultDates.entryDate,
            entry_price: 1.75,
            strike: 22800,
        },
    ])

    const [report, setReport] = useState<MarginReportResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Fetch defaults on mount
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
        return () => {
            active = false
        }
    }, [])

    const addLeg = useCallback((initial?: Partial<TradeLeg>) => {
        const symbol = initial?.underlying ?? 'NIFTY'
        const matched = popularUnderlyings.find(u => u.symbol === symbol)
        const lotSize = matched?.lot_size ?? 50
        const spot = spotPrices[symbol] ?? 24000
        const strike = Math.round(spot / 50) * 50

        const newLeg: TradeLeg = {
            id: generateId(),
            underlying: symbol,
            kind: initial?.kind ?? 'CE',
            side: initial?.side ?? 'BUY',
            qty: initial?.qty ?? lotSize,
            expiry: initial?.expiry ?? defaultDates.expiryDate,
            entry_date: initial?.entry_date ?? defaultDates.entryDate,
            entry_price: initial?.entry_price ?? 50.0,
            strike: initial?.strike ?? strike,
        }
        setLegs(prev => [...prev, newLeg])
    }, [popularUnderlyings, spotPrices, defaultDates])

    const updateLeg = useCallback((id: string, updates: Partial<TradeLeg>) => {
        setLegs(prev => prev.map(leg => {
            if (leg.id !== id) return leg
            const updated = { ...leg, ...updates }
            // If underlying changed, update lot size accordingly
            if (updates.underlying && updates.underlying !== leg.underlying) {
                const matched = popularUnderlyings.find(u => u.symbol === updates.underlying)
                if (matched) {
                    updated.qty = matched.lot_size
                }
            }
            return updated
        }))
    }, [popularUnderlyings])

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

    const updateSettings = useCallback((updates: Partial<MarginSettings>) => {
        setSettings(prev => ({ ...prev, ...updates }))
    }, [])

    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS)
    }, [])

    const loadPresetStrategy = useCallback((presetId: string, customSymbol?: string) => {
        const preset = presetStrategies.find(p => p.id === presetId)
        if (!preset) return

        const symbol = customSymbol ?? preset.underlying
        const matched = popularUnderlyings.find(u => u.symbol === symbol)
        const lotSize = matched?.lot_size ?? 50
        const spot = spotPrices[symbol] ?? 24000
        const atmStrike = Math.round(spot / 50) * 50

        const newLegs: TradeLeg[] = preset.legs.map(leg => {
            const strike = leg.strike_offset !== undefined && leg.strike_offset !== null
                ? atmStrike + leg.strike_offset
                : (leg.kind !== 'FUT' ? atmStrike : null)

            return {
                id: generateId(),
                underlying: symbol,
                kind: leg.kind as OptionKind,
                side: leg.side as TradeSide,
                qty: lotSize * (leg.qty_multiplier || 1),
                expiry: defaultDates.expiryDate,
                entry_date: defaultDates.entryDate,
                entry_price: leg.sample_price,
                strike,
            }
        })

        setLegs(newLegs)
        setReport(null)
        setError(null)
    }, [presetStrategies, popularUnderlyings, spotPrices, defaultDates])

    // Calculate margin via API
    const calculateMargin = useCallback(async () => {
        if (legs.length === 0) {
            setError('Please add at least one position leg.')
            return
        }

        // Validate each leg
        for (let i = 0; i < legs.length; i++) {
            const leg = legs[i]
            if (leg.kind !== 'FUT' && (leg.strike === undefined || leg.strike === null || isNaN(leg.strike))) {
                setError(`Leg #${i + 1} (${leg.underlying} ${leg.kind}) requires a strike price.`)
                return
            }
            if (spotPrices[leg.underlying] === undefined || spotPrices[leg.underlying] <= 0) {
                setError(`Please enter a valid spot price for ${leg.underlying}.`)
                return
            }
            if (leg.entry_date > leg.expiry) {
                setError(`Leg #${i + 1} entry date cannot be after expiry date.`)
                return
            }
        }

        setLoading(true)
        setError(null)

        try {
            const payload = {
                legs: legs.map(({ id, ...rest }) => rest),
                spot_prices: spotPrices,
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
    }, [legs, spotPrices, settings])

    // Auto-calculate on initial load if we have legs
    useEffect(() => {
        calculateMargin()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return {
        legs,
        spotPrices,
        settings,
        report,
        loading,
        error,
        popularUnderlyings,
        presetStrategies,
        addLeg,
        updateLeg,
        removeLeg,
        duplicateLeg,
        clearLegs,
        setSpotPrice,
        updateSettings,
        resetSettings,
        loadPresetStrategy,
        calculateMargin,
    }
}

