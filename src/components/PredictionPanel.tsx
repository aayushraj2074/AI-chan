import { useState, useEffect } from 'react';
import { calculateGrowthCredit } from '../utils/financialModels';
import { useFinancial } from '../context/FinancialContext';

export const PredictionPanel: React.FC = () => {
    const { historicalAverageSales } = useFinancial();

    // Simulation Inputs
    // Simulation Inputs
    // Defaulting to "Real World" Data derived from our dataset:
    // FY24-25 (Nov-Jan) Sales: 749,649 + 236,851 + 655,259 = 1,641,759 (Wait, checking data...)
    // Let's use the exact values from dummyData.ts for accuracy in the default state.
    // Nov'24(844651) + Dec'24(332429) + Jan'25(405341) = 1,582,421
    // Nov'25(822483) + Dec'25(405073) + Jan'26(602926) = 1,830,482

    const [histLastYear, setHistLastYear] = useState(1582421);
    const [currLast3Months, setCurrLast3Months] = useState(1830482);

    const [prediction, setPrediction] = useState<any>(null);

    useEffect(() => {
        const pred = calculateGrowthCredit(
            historicalAverageSales, // Using average as "historical base" for this demo
            currLast3Months,
            histLastYear
        );
        setPrediction(pred);
    }, [historicalAverageSales, histLastYear, currLast3Months]);

    return (
        <div className="card">
            <h2 style={{ marginTop: 0 }}>Growth Predictor</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Last Year (3M Sales)</label>
                    <input className="input" type="number" value={histLastYear} onChange={e => setHistLastYear(Number(e.target.value))} />
                </div>
                <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>This Year (3M Sales)</label>
                    <input className="input" type="number" value={currLast3Months} onChange={e => setCurrLast3Months(Number(e.target.value))} />
                </div>
            </div>

            {prediction && (
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>Growth Factor:</span>
                        <span style={{ color: prediction.growthFactor >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                            {(prediction.growthFactor * 100).toFixed(1)}%
                        </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>Predicted Sales:</span>
                        <span>₹{prediction.predictedSales.toLocaleString()}</span>
                    </div>
                    <div style={{ borderTop: '1px solid #334155', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                        <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Safe Credit Limit (80% Cap)</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-accent)' }}>
                            ₹{prediction.safeCreditLimit.toLocaleString()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
