import { useLedger } from '../context/LedgerContext';
import { useState, useMemo } from 'react';

export const TrendSidebar = () => {
    const { currentMonthIndex, combinedHistory } = useLedger();

    // Helper to calculate the running state up to each month
    const calculateRunningState = () => {
        let runningShortfall = 0;

        return combinedHistory.map((data) => {
            // "Actual" purchase/sales if available in data (past months)
            // For future months, we assume purchase = 0 for planning (or user input in real app)
            // But here we are calculating the "Recommended Limit" based on previous history.

            // Logic:
            // 1. Prediction for this month = Sales * Growth * Safety
            // 2. Adjusted Limit = Prediction - Previous Shortfall

            // Standard Prediction (FY25 vs FY26 growth ~15.7%)
            // If it's a projected month, we simply use the sales value as the "limit" base
            // Otherwise we use the standard helper.

            // For visualization simplicity in this "Outlook" sidebar:
            // We want to show: What WAS/IS the limit for this month?

            // 2024-25 Data is essentially "History". 
            // 2025-26 Data is the "Active Year".

            // Let's focus on the FUTURE/Current predictions. 
            // If Purchase > Sales, that is a Deficit (Shortfall).
            // That Shortfall reduces the NEXT month's limit.

            const purchase = data.purchase || 0;
            const sales = data.sales;

            // Did we over-buy?
            const monthlyDeficit = Math.max(0, purchase - sales);
            const monthlySurplus = Math.max(0, sales - purchase);

            // Base Safe Limit (80% of Sales)
            // For Projected months, 'sales' is already the prediction.
            const baseLimit = sales * 0.8;

            // Adjusted Limit for THIS month (reduced by PREVIOUS shortfall)
            const adjustedLimit = Math.max(0, baseLimit - runningShortfall);

            // Carry forward new shortfall?
            // If we actually bought (purchase > 0), the shortfall is real.
            // If purchase is 0 (future), we assume we stick to the limit, so no *new* shortfall, 
            // but the *existing* shortfall might remain if not covered? 
            // Actually, in this simple model, a shortfall is a "Debt Principal" that needs clearing.
            // If we have a surplus, it clears the debt.

            // Ledger Update for NEXT month
            let nextShortfall = runningShortfall + monthlyDeficit;
            if (monthlySurplus > 0) {
                nextShortfall = Math.max(0, nextShortfall - monthlySurplus);
            }

            const state = {
                data,
                baseLimit,
                adjustedLimit,
                prevShortfall: runningShortfall,
                monthlyDeficit,
                monthlySurplus
            };

            // Update for next iteration
            runningShortfall = nextShortfall;

            return state;
        });
    };

    const monthlyStates = calculateRunningState();

    const [selectedYear, setSelectedYear] = useState<'FY24-25' | 'FY25-26' | 'FY26-27'>('FY25-26');

    // Filter for Display
    const displayedStates = useMemo(() => {
        let startIdx = 0;
        let endIdx = 12;

        if (selectedYear === 'FY25-26') {
            startIdx = 12;
            endIdx = 24;
        } else if (selectedYear === 'FY26-27') {
            startIdx = 24;
            endIdx = 36;
        }

        // We slice the FULL calculated state to ensure debt carry-over is correct
        // but we only show the relevant year.
        return monthlyStates.slice(startIdx, endIdx);
    }, [monthlyStates, selectedYear]);

    return (
        <div className="card" style={{ height: '100%', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
                <h3 style={{ margin: 0 }}>📅 Annual Outlook</h3>
            </div>

            {/* Year Toggles */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                {(['FY24-25', 'FY25-26', 'FY26-27'] as const).map(year => (
                    <button
                        key={year}
                        onClick={() => setSelectedYear(year)}
                        style={{
                            flex: 1,
                            padding: '0.4rem',
                            borderRadius: '4px',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            background: selectedYear === year ? 'var(--color-accent)' : '#334155',
                            color: 'white',
                            fontWeight: selectedYear === year ? 'bold' : 'normal'
                        }}
                    >
                        {year}
                    </button>
                ))}
            </div>

            {/* Year Slider Removed */}

            <div style={{ display: 'grid', gap: '0.8rem', overflowY: 'auto', paddingRight: '0.5rem', flex: 1, maxHeight: '680px' }}>
                {displayedStates.map((state, i) => {
                    // Need to recover original index for "isCurrent" check
                    // Logic: index in displayed + startOffset
                    const startOffset = selectedYear === 'FY24-25' ? 0 : selectedYear === 'FY25-26' ? 12 : 24;
                    const originalIdx = startOffset + i;

                    const { data, adjustedLimit, prevShortfall } = state;
                    const isPast = originalIdx < currentMonthIndex;
                    const isCurrent = originalIdx === currentMonthIndex;
                    const isProjected = !!data.isProjected;

                    return (
                        <div key={originalIdx} style={{
                            padding: '0.8rem',
                            borderRadius: '6px',
                            background: isCurrent ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                            border: isCurrent ? '1px solid var(--color-accent)' :
                                isProjected ? '1px dashed #475569' : '1px solid transparent',
                            opacity: isPast ? 0.5 : 1
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold' }}>
                                    {data.month}
                                    {isProjected && <span style={{ fontSize: '0.6rem', marginLeft: '0.5rem', color: 'var(--color-accent)' }}>PROJ</span>}
                                </span>
                                {isCurrent && <span className="badge status-growth" style={{ fontSize: '0.7rem' }}>PLANNING</span>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: '0.5rem', gap: '0.5rem' }}>
                                <div>
                                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block' }}>
                                        {isProjected ? 'Est. Sales' : 'Sales'}
                                    </span>
                                    <span style={{ fontSize: '0.9rem' }}>₹{data.sales.toLocaleString()}</span>
                                </div>
                                <div>
                                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block' }}>Safe Purchase</span>
                                    <span style={{
                                        fontSize: '0.9rem',
                                        color: prevShortfall > 0 ? 'var(--color-danger)' : 'var(--color-success)',
                                        textDecoration: prevShortfall > 0 ? 'underline' : 'none'
                                    }} title={prevShortfall > 0 ? `Reduced by debt: ₹${prevShortfall.toLocaleString()}` : 'Full limit available'}>
                                        ₹{adjustedLimit.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {data.purchase > 0 && (
                                <div style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#64748b' }}>
                                    Bought: ₹{data.purchase.toLocaleString()}
                                    {state.monthlyDeficit > 0 && (
                                        <span style={{ color: 'var(--color-danger)', marginLeft: '0.3rem' }}>
                                            (Over: ₹{state.monthlyDeficit.toLocaleString()})
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
