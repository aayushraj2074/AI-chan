import { HISTORIC_SALES } from '../utils/dummyData';

export const YearlyComparisonChart = () => {
    // We strictly compare Apr-Mar cycles.
    // Cycle 1: Apr '24 - Mar '25 (Indices 0 - 11)
    // Cycle 2: Apr '25 - Mar '26 (Indices 12 - 23)

    const cycle1 = HISTORIC_SALES.slice(0, 12);
    const cycle2 = HISTORIC_SALES.slice(12, 24);


    // Find global max for scaling
    const allSales = [...cycle1, ...cycle2].map(d => d.sales);
    const maxSale = Math.max(...allSales, 1);

    return (
        <div className="card" style={{ marginTop: '1rem', border: '1px solid #334155' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📊 Year-over-Year Growth</span>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <div style={{ width: 10, height: 10, background: '#94a3b8', borderRadius: 2 }}></div> FY 24-25
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <div style={{ width: 10, height: 10, background: 'var(--color-accent)', borderRadius: 2 }}></div> FY 25-26
                    </div>
                </div>
            </h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gap: '0.5rem',
                alignItems: 'end',
                height: '250px',
                paddingTop: '1rem'
            }}>
                {cycle2.map((data2, idx) => {
                    // Match with correct month from Cycle 1
                    const data1 = cycle1[idx];
                    const monthName = data2.month.split(' ')[0]; // Extract "Apr" from "Apr '25"

                    const h1 = (data1.sales / maxSale) * 100;
                    const h2 = (data2.sales / maxSale) * 100;

                    const isProjected = !!data2.isProjected;

                    return (
                        <div key={idx} style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            height: '100%',
                            justifyContent: 'flex-end',
                            gap: '2px'
                        }}>
                            {/* Bar Group */}
                            <div style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'flex-end',
                                gap: '2px',
                                height: '100%'
                            }}>
                                {/* FY 24-25 Bar */}
                                <div
                                    title={`FY24 ${monthName}: ₹${data1.sales.toLocaleString()}`}
                                    style={{
                                        width: '40%',
                                        height: `${h1}%`,
                                        background: '#94a3b8',
                                        borderRadius: '2px 2px 0 0',
                                        opacity: 0.6,
                                        transition: 'height 0.3s ease'
                                    }}
                                />

                                {/* FY 25-26 Bar */}
                                <div
                                    title={`FY25 ${monthName}: ₹${data2.sales.toLocaleString()} ${isProjected ? '(Proj.)' : ''}`}
                                    style={{
                                        width: '40%',
                                        height: `${h2}%`,
                                        background: isProjected
                                            ? `repeating-linear-gradient(
                                                45deg,
                                                var(--color-accent),
                                                var(--color-accent) 5px,
                                                #0ea5e9 5px,
                                                #0ea5e9 10px
                                              )`
                                            : 'var(--color-accent)',
                                        borderRadius: '2px 2px 0 0',
                                        transition: 'height 0.3s ease',
                                        position: 'relative'
                                    }}
                                >
                                    {isProjected && (
                                        <div style={{
                                            position: 'absolute',
                                            top: -15,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            fontSize: '0.6rem',
                                            color: 'var(--color-accent)',
                                            fontWeight: 'bold'
                                        }}>
                                            est.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* X-Axis Label */}
                            <div style={{
                                fontSize: '0.7rem',
                                color: '#cbd5e1',
                                marginTop: '0.5rem',
                                transform: 'rotate(-45deg)',
                                whiteSpace: 'nowrap'
                            }}>
                                {monthName}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
