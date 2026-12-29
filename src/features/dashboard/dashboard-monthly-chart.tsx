'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

/**
 * AUD-08: o Recharts (~100 kB) vive só aqui, carregado por `next/dynamic` no
 * `DashboardOverview`. Assim ele não entra no bundle da landing: o visitante
 * deslogado, que é a maioria do tráfego, nunca baixa a biblioteca de gráficos.
 */

type MonthlyData = {
    month: string;
    count: number;
};

type DashboardMonthlyChartProps = {
    data: MonthlyData[];
};

export default function DashboardMonthlyChart({ data }: DashboardMonthlyChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis
                    dataKey="month"
                    tick={{ fill: 'var(--foreground-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'var(--foreground-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                />
                <Tooltip
                    cursor={{ fill: 'var(--surface-subtle)' }}
                    contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        borderRadius: '0.5rem',
                        fontSize: '0.75rem',
                        color: 'var(--foreground)',
                    }}
                    formatter={(value) => [`${value ?? 0} ordens`, 'Total']}
                />
                <Bar
                    dataKey="count"
                    fill="var(--foreground-muted)"
                    activeBar={{ fill: 'var(--primary)' }}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={28}
                />
            </BarChart>
        </ResponsiveContainer>
    );
}
