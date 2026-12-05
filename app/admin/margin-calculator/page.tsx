import type { Metadata } from 'next'
import MarginCalculatorView from '@/src/views/MarginCalculatorView'

export const metadata: Metadata = {
    title: 'Margin Calculator — Admin Portal | Arthagama',
    description: 'Admin derivatives margin engine, SPAN parameters testing, and strategy simulation.',
}

export default function AdminMarginCalculatorPage() {
    return <MarginCalculatorView variant="admin" />
}

