import { useState, type FC } from 'react';
import { useLedger } from '../context/LedgerContext';
import { TrendSidebar } from './TrendSidebar';
import { CreditLineChart } from './CreditLineChart'; // New
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Dashboard: FC = () => {
    const {
        getCurrentMonthName,
        getNextMonthPrediction,
        recordMonth,
        resetSimulation,
        navigateMonth
    } = useLedger();

    const [purchaseInput, setPurchaseInput] = useState(1000000);
    const [salesInput, setSalesInput] = useState(800000);

    const safeLimit = getNextMonthPrediction();
    const currentMonthName = getCurrentMonthName();

    const handleSimulate = (e: React.FormEvent) => {
        e.preventDefault();
        recordMonth(purchaseInput, salesInput);
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '4rem' }}>
            {/* Header - Full Width for Alignment */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>AI-Chan 🚀</h1>
                <button className="btn" style={{ fontSize: '0.8rem', opacity: 0.7 }} onClick={resetSimulation}>Reset Plan</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
                {/* Left Column: Charts & Planner */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* 1. The Big Chart */}
                    <CreditLineChart />

                    <div className="card" style={{ borderTop: '4px solid var(--color-accent)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <button onClick={() => navigateMonth(-1)} className="btn-icon" style={{ background: 'transparent', border: '1px solid #334155', borderRadius: '4px', padding: '0.2rem', cursor: 'pointer', color: 'white' }}>
                                    <ChevronLeft size={20} />
                                </button>
                                <h2 style={{ margin: 0 }}>{currentMonthName}</h2>
                                <button onClick={() => navigateMonth(1)} className="btn-icon" style={{ background: 'transparent', border: '1px solid #334155', borderRadius: '4px', padding: '0.2rem', cursor: 'pointer', color: 'white' }}>
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                            <span className="badge status-growth">Limit: ₹{safeLimit.toLocaleString()}</span>
                        </div>

                        <form onSubmit={handleSimulate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'end' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Purchase (Input)</label>
                                <input
                                    className="input"
                                    type="number"
                                    value={purchaseInput}
                                    onChange={e => setPurchaseInput(Number(e.target.value))}
                                    style={{ fontSize: '1.2rem', padding: '0.8rem' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Sales (Input)</label>
                                <input
                                    className="input"
                                    type="number"
                                    value={salesInput}
                                    onChange={e => setSalesInput(Number(e.target.value))}
                                    style={{ fontSize: '1.2rem', padding: '0.8rem' }}
                                />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <button type="submit" className="btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
                                    Simulate Effect
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right Column: Detailed Annual Ledger Sidebar */}
                <div>
                    <TrendSidebar />
                </div>
            </div>
        </div>
    );
};
