export type FinancialStatus = 'NORMAL' | 'GROWTH' | 'DEFENSIVE' | 'RECOVERY';

export interface SaleSplit {
  reserved: number;
  available: number;
  isHardWallHit: boolean;
}

export interface CreditPrediction {
  predictedSales: number;
  safeCreditLimit: number; // The 80% capped value
  growthFactor: number;
}

export const calculateSafetyValve = (
  saleAmount: number,
  creditPrincipalDue: number,
  currentReservedCash: number
): SaleSplit => {
  // Goal: Principal Protection. "Hard Wall" Rule.
  // Logic: Reserve whatever is needed from this Sale to meet the Principal.
  // If we need 5 Lac and Sell 1 Lac, reserve 1 Lac (100%).
  // If we need 50k and Sell 1 Lac, reserve 50k, available 50k.

  const remainingNeeded = Math.max(0, creditPrincipalDue - currentReservedCash);

  let amountToReserve = saleAmount;

  if (amountToReserve > remainingNeeded) {
    amountToReserve = remainingNeeded;
  }

  // If Hard Wall already hit (remainingNeeded == 0), reserve 0.

  const available = saleAmount - amountToReserve;

  return {
    reserved: amountToReserve,
    available: available,
    isHardWallHit: (currentReservedCash + amountToReserve) >= creditPrincipalDue
  };
};

/**
 * The "Growth Predictor" Logic
 * Seasonal Sales Velocity Model
 * 
 * @param historicalMonthSales Sales from same month last year
 * @param last3MonthsSalesCurrent Sum of last 3 months sales (this year)
 * @param last3MonthsSalesHistorical Sum of same 3 months sales (last year)
 */
export const calculateGrowthCredit = (
  historicalMonthSales: number,
  last3MonthsSalesCurrent: number,
  last3MonthsSalesHistorical: number
): CreditPrediction => {
  if (last3MonthsSalesHistorical === 0) {
    // Avoid division by zero, assume flat growth if no history
    return {
      predictedSales: historicalMonthSales,
      safeCreditLimit: historicalMonthSales * 0.8,
      growthFactor: 0
    };
  }

  const growthFactor = (last3MonthsSalesCurrent - last3MonthsSalesHistorical) / last3MonthsSalesHistorical;

  // Predicted Sales = HistoricalBase * (1 + GrowthFactor)
  const predictedSales = historicalMonthSales * (1 + growthFactor);

  // Safe Credit Formula = 80% of Predicted
  const safeCreditLimit = predictedSales * 0.80;

  return {
    predictedSales,
    safeCreditLimit,
    growthFactor
  };
};

/**
 * The "Lapse Adjustment" Logic (Recovery Mode)
 * 
 * @param historicalAverageSales Average monthly sales
 * @param lapseCycle 1 for first month after lapse, 2 for second
 */
export const calculateRecoveryLimit = (
  historicalAverageSales: number,
  lapseCycle: 1 | 2
): number => {
  if (lapseCycle === 1) {
    return historicalAverageSales * 0.50;
  }
  return historicalAverageSales * 0.75;
};

/**
 * Interest Drag Analysis
 */
export const calculateInterestDrag = (
  lateAmount: number,
  interestRate: number = 0.02
): number => {
  return lateAmount * interestRate;
};
