import type { Metadata } from 'next'
import MarginCalculatorView from '@/src/views/MarginCalculatorView'

export const metadata: Metadata = {
    title: 'F&O Margin Calculator — Arthagama',
    description:
        'Exchange-grade SPAN and Exposure Margin Calculator for multi-leg option and futures strategies on NIFTY, BANKNIFTY, FINNIFTY, and equity derivatives.',
    keywords: [
        'margin calculator',
        'SPAN margin',
        'options margin calculator',
        'futures margin',
        'Arthagama trading',
        'NIFTY options margin',
        'hedging margin benefit',
    ],
}

export default function PublicMarginCalculatorPage() {
    return <MarginCalculatorView variant="public" />
}

