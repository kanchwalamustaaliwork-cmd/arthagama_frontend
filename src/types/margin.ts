export type OptionKind = 'CE' | 'PE' | 'FUT'
export type TradeSide = 'BUY' | 'SELL'

export interface TradeLeg {
    id?: string
    underlying: string
    kind: OptionKind
    side: TradeSide
    qty: number
    expiry: string // YYYY-MM-DD
    entry_date: string // YYYY-MM-DD
    entry_price: number
    strike?: number | null
}

export interface MarginSettings {
    interest_rate: number
    price_move_pct: number
    volatility_change: number
    extreme_move_weight: number
    exposure_pct: number
    expiry_day_extra_pct: number
    expiry_day_time_left_in_days: number
    backup_volatility?: number | null
    index_names: string[]
}

export interface MarginCalculationRequest {
    legs: TradeLeg[]
    spot_prices: Record<string, number>
    settings?: Partial<MarginSettings>
}

export interface MarginGroupResponse {
    underlying: string
    expiry: string
    entry_date: string
    is_expiry_day: boolean
    span: number
    exposure: number
    expiry_day_elm: number
    premium_receivable: number
    total: number
}

export interface MarginReportResponse {
    span: number
    exposure: number
    expiry_day_elm: number
    premium_receivable: number
    total: number
    groups: MarginGroupResponse[]
    notes: string[]
}

export interface PopularUnderlying {
    symbol: string
    name: string
    lot_size: number
    default_spot: number
    is_index: boolean
}

export interface PresetStrategyLeg {
    kind: OptionKind
    side: TradeSide
    strike_offset?: number | null
    qty_multiplier: number
    sample_price: number
}

export interface PresetStrategy {
    id: string
    name: string
    description: string
    underlying: string
    legs: PresetStrategyLeg[]
}

export interface MarginDefaultsResponse {
    settings: MarginSettings
    popular_underlyings: PopularUnderlying[]
    preset_strategies: PresetStrategy[]
}
