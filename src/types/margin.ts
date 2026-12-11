export type OptionKind = 'CE' | 'PE' | 'FUT'
export type TradeSide = 'BUY' | 'SELL'
export type ExchangeType = 'NFO' | 'BFO' | 'MCX'

export interface TradeLeg {
    id?: string
    exchange: ExchangeType
    underlying: string
    kind: OptionKind
    side: TradeSide
    lots: number
    lot_size: number
    qty: number
    expiry: string // YYYY-MM-DD
    entry_date: string // YYYY-MM-DD
    entry_price: number
    strike?: number | null
}

export interface MarginSettings {
    interest_rate: number
    as_of?: string | null
    default_volatility: number
    use_margin_file: boolean
    include_long_premium: boolean
}

export interface MarginCalculationRequest {
    legs: Omit<TradeLeg, 'id'>[]
    spot_prices: Record<string, number>
    volatilities?: Record<string, number>
    settings?: Partial<MarginSettings>
}

export interface MarginGroupResponse {
    underlying: string
    exchange: ExchangeType | string
    expiry?: string | null
    entry_date: string
    is_expiry_day: boolean
    standalone_sum: number
    span: number
    hedge_benefit: number
    hedge_benefit_pct: number
    exposure: number
    expiry_day_elm: number
    long_premium: number
    short_premium: number
    premium_receivable: number
    worst_scenario_index: number
    total: number
    notes: string[]
}

export interface UnresolvedLegResponse {
    exchange: string
    underlying: string
    kind: string
    expiry: string
    strike?: number | null
    qty: number
}

export interface MarginReportResponse {
    span: number
    standalone_sum: number
    hedge_benefit: number
    hedge_benefit_pct: number
    exposure: number
    expiry_day_elm: number
    long_premium: number
    short_premium: number
    premium_receivable: number
    total: number
    as_of: string
    groups: MarginGroupResponse[]
    unresolved_legs: UnresolvedLegResponse[]
    notes: string[]
}

export interface PopularUnderlying {
    symbol: string
    name: string
    exchange: ExchangeType
    lot_size: number
    default_spot: number
    default_vol: number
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
    exchange: ExchangeType
    legs: PresetStrategyLeg[]
}

export interface MarginDefaultsResponse {
    settings: MarginSettings
    popular_underlyings: PopularUnderlying[]
    preset_strategies: PresetStrategy[]
}

export interface SpanFileCacheInfo {
    name: string
    source: string
    cached_files: string[]
    latest_file?: string | null
    latest_date?: string | null
    size_bytes?: number | null
    status: string
}

export interface SpanFilesStatusResponse {
    files: SpanFileCacheInfo[]
}

export interface SpanFilesRefreshResultItem {
    name: string
    ok: boolean
    symbols?: number
    file_date?: string
    error?: string
}

export interface SpanFilesRefreshResponse {
    results: SpanFilesRefreshResultItem[]
    status: SpanFilesStatusResponse
}
