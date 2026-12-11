import { apiGet, apiPost } from '@/src/api/axios'
import { MARGIN_ENDPOINTS } from './endpoints'
import type {
    MarginCalculationRequest,
    MarginDefaultsResponse,
    MarginReportResponse,
    MarginSettings,
    PopularUnderlying,
    PresetStrategy,
    SpanFilesRefreshResponse,
    SpanFilesStatusResponse,
} from '@/src/types/margin'

export const DEFAULT_POPULAR_UNDERLYINGS: PopularUnderlying[] = [
    { symbol: 'NIFTY', name: 'Nifty 50 Index', exchange: 'NFO', lot_size: 75, default_spot: 24200, default_vol: 0.15, is_index: true },
    { symbol: 'BANKNIFTY', name: 'Nifty Bank Index', exchange: 'NFO', lot_size: 30, default_spot: 51500, default_vol: 0.16, is_index: true },
    { symbol: 'FINNIFTY', name: 'Nifty Financial Services', exchange: 'NFO', lot_size: 65, default_spot: 23400, default_vol: 0.15, is_index: true },
    { symbol: 'MIDCPNIFTY', name: 'Nifty Midcap Select', exchange: 'NFO', lot_size: 120, default_spot: 12800, default_vol: 0.17, is_index: true },
    { symbol: 'SENSEX', name: 'BSE Sensex Index', exchange: 'BFO', lot_size: 20, default_spot: 79800, default_vol: 0.15, is_index: true },
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NFO', lot_size: 500, default_spot: 2850, default_vol: 0.22, is_index: false },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NFO', lot_size: 550, default_spot: 1650, default_vol: 0.20, is_index: false },
    { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NFO', lot_size: 175, default_spot: 3500, default_vol: 0.21, is_index: false },
    { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NFO', lot_size: 400, default_spot: 1420, default_vol: 0.22, is_index: false },
    { symbol: 'GOLD', name: 'MCX Gold (1 kg)', exchange: 'MCX', lot_size: 100, default_spot: 72000, default_vol: 0.15, is_index: false },
    { symbol: 'SILVER', name: 'MCX Silver (30 kg)', exchange: 'MCX', lot_size: 30, default_spot: 88000, default_vol: 0.22, is_index: false },
    { symbol: 'CRUDEOIL', name: 'MCX Crude Oil (100 bbl)', exchange: 'MCX', lot_size: 100, default_spot: 6200, default_vol: 0.30, is_index: false },
    { symbol: 'NATURALGAS', name: 'MCX Natural Gas', exchange: 'MCX', lot_size: 1250, default_spot: 210, default_vol: 0.40, is_index: false },
    { symbol: 'COPPER', name: 'MCX Copper', exchange: 'MCX', lot_size: 2500, default_spot: 850, default_vol: 0.20, is_index: false },
]

export const DEFAULT_PRESET_STRATEGIES: PresetStrategy[] = [
    {
        id: 'iron_condor',
        name: 'Iron Condor',
        description: 'Neutral 4-leg defined-risk strategy: Sell OTM Call + Buy further OTM Call, Sell OTM Put + Buy further OTM Put.',
        underlying: 'NIFTY',
        exchange: 'NFO',
        legs: [
            { kind: 'CE', side: 'SELL', strike_offset: 350, qty_multiplier: 1, sample_price: 6.70 },
            { kind: 'PE', side: 'SELL', strike_offset: -700, qty_multiplier: 1, sample_price: 3.55 },
            { kind: 'CE', side: 'BUY', strike_offset: 900, qty_multiplier: 1, sample_price: 1.70 },
            { kind: 'PE', side: 'BUY', strike_offset: -1050, qty_multiplier: 1, sample_price: 1.75 },
        ],
    },
    {
        id: 'short_straddle',
        name: 'Short Straddle',
        description: 'Neutral non-directional strategy: Sell ATM Call and Sell ATM Put.',
        underlying: 'NIFTY',
        exchange: 'NFO',
        legs: [
            { kind: 'CE', side: 'SELL', strike_offset: 0, qty_multiplier: 1, sample_price: 120.0 },
            { kind: 'PE', side: 'SELL', strike_offset: 0, qty_multiplier: 1, sample_price: 115.0 },
        ],
    },
    {
        id: 'bull_call_spread',
        name: 'Bull Call Spread',
        description: 'Moderately bullish defined-risk strategy: Buy ATM/ITM Call and Sell OTM Call.',
        underlying: 'NIFTY',
        exchange: 'NFO',
        legs: [
            { kind: 'CE', side: 'BUY', strike_offset: 0, qty_multiplier: 1, sample_price: 135.0 },
            { kind: 'CE', side: 'SELL', strike_offset: 300, qty_multiplier: 1, sample_price: 45.0 },
        ],
    },
    {
        id: 'bear_put_spread',
        name: 'Bear Put Spread',
        description: 'Moderately bearish defined-risk strategy: Buy ATM/ITM Put and Sell OTM Put.',
        underlying: 'NIFTY',
        exchange: 'NFO',
        legs: [
            { kind: 'PE', side: 'BUY', strike_offset: 0, qty_multiplier: 1, sample_price: 130.0 },
            { kind: 'PE', side: 'SELL', strike_offset: -300, qty_multiplier: 1, sample_price: 42.0 },
        ],
    },
    {
        id: 'hedged_future',
        name: 'Hedged Future',
        description: 'Short Futures hedged with a Long ATM Call to capture SPAN hedge netting.',
        underlying: 'RELIANCE',
        exchange: 'NFO',
        legs: [
            { kind: 'FUT', side: 'SELL', strike_offset: null, qty_multiplier: 1, sample_price: 2850.0 },
            { kind: 'CE', side: 'BUY', strike_offset: 0, qty_multiplier: 1, sample_price: 65.0 },
        ],
    },
]

export const DEFAULT_SETTINGS: MarginSettings = {
    interest_rate: 0.0675,
    as_of: null,
    default_volatility: 0.15,
    use_margin_file: true,
    include_long_premium: true,
}

export const marginApi = {
    /**
     * Calculate portfolio margin for the given positions, spot prices, and volatilities.
     */
    calculate: async (payload: MarginCalculationRequest): Promise<MarginReportResponse> => {
        const response = await apiPost<MarginReportResponse>(MARGIN_ENDPOINTS.calculate, payload)
        return response.data
    },

    /**
     * Get defaults, recognized underlyings and strategy presets.
     */
    getDefaults: async (): Promise<MarginDefaultsResponse> => {
        try {
            const response = await apiGet<MarginDefaultsResponse>(MARGIN_ENDPOINTS.defaults)
            return response.data
        } catch {
            return {
                settings: DEFAULT_SETTINGS,
                popular_underlyings: DEFAULT_POPULAR_UNDERLYINGS,
                preset_strategies: DEFAULT_PRESET_STRATEGIES,
            }
        }
    },

    /**
     * Get cached NSE/MCX SPAN and margin file status.
     */
    getSpanFilesStatus: async (): Promise<SpanFilesStatusResponse> => {
        const response = await apiGet<SpanFilesStatusResponse>(MARGIN_ENDPOINTS.spanFilesStatus)
        return response.data
    },

    /**
     * Refresh NSE/MCX SPAN and margin file caches.
     */
    refreshSpanFiles: async (): Promise<SpanFilesRefreshResponse> => {
        const response = await apiPost<SpanFilesRefreshResponse>(MARGIN_ENDPOINTS.spanFilesRefresh, {})
        return response.data
    },
}
