import { useMemo } from 'react';
import { useLedger } from '../context/LedgerContext';
import { simulateCreditCycle } from '../utils/CreditSimulationEngine';

export const RepaymentAdvisor = () => {
    const { combinedHistory } = useLedger();
    const ledger = useMemo(() => simulateCreditCycle(combinedHistory), [combinedHistory]);

    // Find first "OVERDUE" or "RISK" item
    const criticalItem = ledger.find(item => item.status === 'OVERDUE');

    // Calculate Total Outstanding (Global)
    const totalOutstanding = ledger.reduce((acc, item) => acc + (item.amountDue || 0), 0);

    // Calculate "Next 60 Days" Outlook
    // Let's assume we are currently in "Feb 2026" (Index 22) based on our data flow
    // In a real app, this would be Date.now()
    const currentSimulatedIndex = 22;

    const upcomingDues = ledger
        .filter(item => item.dueDateIndex > currentSimulatedIndex && item.dueDateIndex <= currentSimulatedIndex + 2)
        .reduce((acc, item) => acc + item.amountDue, 0);

    return (
        <div className="card" style={{ borderLeft: criticalItem ? '4px solid var(--color-danger)' : '4px solid var(--color-success)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {criticalItem ? (
                            <>
                                <span style={{ color: 'var(--color-danger)' }}>⚠️ Action Required</span>
                            </>
                        ) : (
                            <>
                                <span style={{ color: 'var(--color-success)' }}>✅ Credit Healthy</span>
                            </>
                        )}
                    </h2>
                    <p style={{ margin: '0.5rem 0 0 0', color: '#94a3b8' }}>
                        {criticalItem
                            ? `Lapse Risk Detected: Purchase from ${criticalItem.monthName}`
                            : 'You are on track to repay all upcoming credits within 60 days.'}
                    </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Total Outstanding Principal</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>₹{totalOutstanding.toLocaleString()}</div>
                </div>
            </div>

            {/* Action Plan */}
            <div style={{ marginTop: '1.5rem', background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#cbd5e1' }}>
                    {criticalItem ? 'Recovery Plan (Urgent)' : '60-Day Outlook'}
                </h4>

                {criticalItem ? (
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Unpaid Purchase:</span>
                            <span style={{ color: 'var(--color-danger)' }}>₹{criticalItem.amountDue.toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Due By:</span>
                            <span>{criticalItem.dueDateName}</span>
                        </div>
                        <div style={{ borderTop: '1px dashed #475569', paddingTop: '0.5rem', marginTop: '0.2rem', color: 'var(--color-accent)' }}>
                            <strong>Advice:</strong> Reduce purchase in current month by at least
                            <span style={{ fontWeight: 'bold', marginLeft: '0.3rem' }}>₹{(criticalItem.amountDue * 0.5).toLocaleString()}</span>
                            to free up cashflow.
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Upcoming Dues (Next 60 Days)</div>
                            <div style={{ fontSize: '1.1rem' }}>₹{upcomingDues.toLocaleString()}</div>
                        </div>
                        <div style={{ height: '30px', width: '1px', background: '#334155' }}></div>
                        <div style={{ flex: 1, color: 'var(--color-success)' }}>
                            No immediate lapse risks found. Maintain current sales velocity.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
