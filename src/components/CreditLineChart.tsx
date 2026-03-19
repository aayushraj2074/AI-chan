import { useState, useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLedger } from '../context/LedgerContext';

export const CreditLineChart = () => {
    const { combinedHistory } = useLedger();
    const [selectedYear, setSelectedYear] = useState<'FY24-25' | 'FY25-26' | 'FY26-27'>('FY25-26');

    // Split Data by Year
    // FY24-25: Indices 0-11
    // FY25-26: Indices 12-23
    // FY26-27: Indices 24-35
    const dataSeries = useMemo(() => {
        let rawData = [];
        if (selectedYear === 'FY24-25') {
            rawData = combinedHistory.slice(0, 12);
        } else if (selectedYear === 'FY25-26') {
            rawData = combinedHistory.slice(12, 24);
        } else {
            rawData = combinedHistory.slice(24, 36);
        }

        return rawData.map(d => ({
            name: d.month.split(' ')[0], // "Apr"
            Purchase: d.purchase || 0,
            Sales: d.sales,
            SafeLimit: d.sales * 0.8, // Simple baseline for visualization
            isProjected: !!d.isProjected
        }));
    }, [selectedYear]);

    return (
        <div className="card" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ margin: 0 }}>Credit Trajectory 📈</h2>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        Purchase vs Sales Performance ({selectedYear})
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', background: '#1e293b', padding: '0.3rem', borderRadius: '8px' }}>
                    {['FY24-25', 'FY25-26', 'FY26-27'].map(yr => (
                        <button
                            key={yr}
                            onClick={() => setSelectedYear(yr as any)}
                            style={{
                                background: selectedYear === yr ? 'var(--color-accent)' : 'transparent',
                                color: selectedYear === yr ? 'white' : '#94a3b8',
                                border: 'none',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontWeight: selectedYear === yr ? 'bold' : 'normal'
                            }}
                        >
                            {yr === 'FY26-27' ? 'FY26-27 (Proj)' : yr}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ height: 350, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dataSeries}>
                        <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorPurchase" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" tickFormatter={val => `₹${val / 1000}k`} />
                        <Tooltip
                            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                            itemStyle={{ fontSize: '0.9rem' }}
                            formatter={(val: number | string | Array<number | string> | undefined) => {
                                if (val === undefined) return '';
                                const num = Number(val);
                                return isNaN(num) ? String(val) : `₹${num.toLocaleString()}`;
                            }}
                        />
                        <Legend />

                        <Area
                            type="monotone"
                            dataKey="Sales"
                            stroke="#10b981"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorSales)"
                        />
                        <Area
                            type="monotone"
                            dataKey="Purchase"
                            stroke="#ef4444"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorPurchase)"
                        />
                        <Line
                            type="monotone"
                            dataKey="SafeLimit"
                            stroke="#3b82f6"
                            strokeDasharray="5 5"
                            strokeWidth={2}
                            dot={false}
                            name="Credit Ceiling (Est)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};
