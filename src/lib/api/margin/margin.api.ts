import { apiGet, apiPost } from '@/src/api/axios'
import { MARGIN_ENDPOINTS } from './endpoints'
import type {
    MarginCalculationRequest,
    MarginDefaultsResponse,
    MarginReportResponse,
} from '@/src/types/margin'

export const DEFAULT_POPULAR_UNDERLYINGS = [
    { symbol: 'NIFTY', name: 'Nifty 50 Index', lot_size: 65, default_spot: 24200, is_index: true },
    { symbol: 'BANKNIFTY', name: 'Nifty Bank Index', lot_size: 15, default_spot: 51500, is_index: true },
    { symbol: 'FINNIFTY', name: 'Nifty Financial Services', lot_size: 25, default_spot: 23400, is_index: true },
    { symbol: 'MIDCPNIFTY', name: 'Nifty Midcap Select', lot_size: 50, default_spot: 12800, is_index: true },
    { symbol: 'SENSEX', name: 'BSE Sensex Index', lot_size: 10, default_spot: 79800, is_index: true },
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', lot_size: 250, default_spot: 2850, is_index: false },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', lot_size: 550, default_spot: 1650, is_index: false },
    { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', lot_size: 175, default_spot: 3500, is_index: false },
    { symbol: 'INFY', name: 'Infosys Ltd', lot_size: 400, default_spot: 1420, is_index: false },
]

export const DEFAULT_PRESET_STRATEGIES = [
    {
        id: 'iron_condor',
        name: 'Iron Condor',
        description: 'Neutral 4-leg defined-risk strategy: Sell OTM Call + Buy further OTM Call, Sell OTM Put + Buy further OTM Put.',
        underlying: 'NIFTY',
        legs: [
            { kind: 'CE' as const, side: 'SELL' as const, strike_offset: 350, qty_multiplier: 1, sample_price: 6.70 },
            { kind: 'PE' as const, side: 'SELL' as const, strike_offset: -700, qty_multiplier: 1, sample_price: 3.55 },
            { kind: 'CE' as const, side: 'BUY' as const, strike_offset: 900, qty_multiplier: 1, sample_price: 1.70 },
            { kind: 'PE' as const, side: 'BUY' as const, strike_offset: -1050, qty_multiplier: 1, sample_price: 1.75 },
        ],
    },
    {
        id: 'short_straddle',
        name: 'Short Straddle',
        description: 'Neutral non-directional strategy: Sell ATM Call and Sell ATM Put.',
        underlying: 'NIFTY',
        legs: [
            { kind: 'CE' as const, side: 'SELL' as const, strike_offset: 0, qty_multiplier: 1, sample_price: 120.0 },
            { kind: 'PE' as const, side: 'SELL' as const, strike_offset: 0, qty_multiplier: 1, sample_price: 115.0 },
        ],
    },
    {
        id: 'bull_call_spread',
        name: 'Bull Call Spread',
        description: 'Moderately bullish defined-risk strategy: Buy ATM/ITM Call and Sell OTM Call.',
        underlying: 'NIFTY',
        legs: [
            { kind: 'CE' as const, side: 'BUY' as const, strike_offset: 0, qty_multiplier: 1, sample_price: 135.0 },
            { kind: 'CE' as const, side: 'SELL' as const, strike_offset: 300, qty_multiplier: 1, sample_price: 45.0 },
        ],
    },
    {
        id: 'bear_put_spread',
        name: 'Bear Put Spread',
        description: 'Moderately bearish defined-risk strategy: Buy ATM/ITM Put and Sell OTM Put.',
        underlying: 'NIFTY',
        legs: [
            { kind: 'PE' as const, side: 'BUY' as const, strike_offset: 0, qty_multiplier: 1, sample_price: 130.0 },
            { kind: 'PE' as const, side: 'SELL' as const, strike_offset: -300, qty_multiplier: 1, sample_price: 42.0 },
        ],
    },
]

export const DEFAULT_SETTINGS = {
    interest_rate: 0.0675,
    price_move_pct: 12.0,
    volatility_change: 0.25,
    extreme_move_weight: 0.35,
    exposure_pct: 2.0,
    expiry_day_extra_pct: 2.0,
    expiry_day_time_left_in_days: 0.25,
    backup_volatility: null,
    index_names: ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'NIFTYNXT50', 'SENSEX', 'BANKEX'],
}

export const marginApi = {
    /**
     * Calculate portfolio margin for the given positions and spot prices.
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
}

