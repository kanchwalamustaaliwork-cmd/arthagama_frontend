import type { Metadata } from 'next'
import MarginCalculatorView from '@/src/views/MarginCalculatorView'

export const metadata: Metadata = {
    title: 'Margin Calculator — Member Dashboard | Arthagama',
    description: 'Calculate SPAN margin, exposure margin, and hedging benefit for your derivative portfolios.',
}

export default function DashboardMarginCalculatorPage() {
    return <MarginCalculatorView variant="dashboard" />
}

