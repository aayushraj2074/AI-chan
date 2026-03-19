/**
 * REPAYMENT & LEDGER LOGIC (v4: Monthly Planner)
 */

export interface SimulationMonth {
    id: string; // 'Jan', 'Feb'
    historicSales: number; // The "Reference" from last year
    purchaseAmount: number; // User Input: "I bought this much"
    actualSales: number; // User Input: "I sold this much"

    // Calculated
    repaymentTarget: number; // Usually same as purchaseAmount
    shortfall: number; // If Sales < Purchase
    surplus: number; // If Sales > Purchase

    // Next Month Impact
    nextMonthSafeLimit: number;
}

/**
 * Calculates the status of a completed month.
 */
export const calculateMonthOutcome = (
    purchaseAmount: number,
    actualSales: number
): { shortfall: number; surplus: number } => {
    const balance = actualSales - purchaseAmount;
    if (balance < 0) {
        return { shortfall: Math.abs(balance), surplus: 0 };
    }
    return { shortfall: 0, surplus: balance };
};

/**
 * Predicts the Safe Buying Limit for the NEXT month.
 * Formula: (Historic Sales * Growth * Safety) - Previous Shortfall.
 */
export const calculateNextMonthLimit = (
    nextMonthHistoricSales: number,
    previousShortfall: number,
    growthFactor: number = 1.1, // 10% Growth Default
    safetyFactor: number = 0.8
): number => {
    const predictedSales = nextMonthHistoricSales * growthFactor;
    const baseLimit = predictedSales * safetyFactor;

    // The previous shortfall reduces the limit 1:1 to force recovery
    const adjustedLimit = Math.max(0, baseLimit - previousShortfall);

    return adjustedLimit;
};
