import { createContext, useContext, useState, type ReactNode } from 'react';
import {
    type SimulationMonth,
    calculateMonthOutcome,
    calculateNextMonthLimit
} from '../utils/repaymentLogic';
import { HISTORIC_SALES, type MonthlySalesData } from '../utils/dummyData';

const DEFAULT_START_INDEX = 22; // Feb '26

interface LedgerState {
    months: SimulationMonth[]; // The history chain
    combinedHistory: MonthlySalesData[]; // Merged History + Simulation
    currentMonthIndex: number;

    // Actions
    recordMonth: (purchase: number, sales: number) => void;
    navigateMonth: (direction: -1 | 1) => void;
    resetSimulation: () => void;

    // Selectors
    getCurrentMonthName: () => string;
    getNextMonthPrediction: () => number;
}

const LedgerContext = createContext<LedgerState | undefined>(undefined);

// Helper to calculate running shortfall from history up to a specific index
const calculateHistoricShortfall = (upToIndex: number): number => {
    let runningShortfall = 0;

    // Safety check
    if (upToIndex < 0) return 0;
    const loopLimit = Math.min(upToIndex, HISTORIC_SALES.length - 1);

    for (let i = 0; i <= loopLimit; i++) {
        const data = HISTORIC_SALES[i];
        const purchase = data.purchase || 0;
        const sales = data.sales;

        const monthlyDeficit = Math.max(0, purchase - sales);
        const monthlySurplus = Math.max(0, sales - purchase);

        // Carry forward logic
        let nextShortfall = runningShortfall + monthlyDeficit;
        if (monthlySurplus > 0) {
            nextShortfall = Math.max(0, nextShortfall - monthlySurplus);
        }

        runningShortfall = nextShortfall;
    }
    return runningShortfall;
};

export const LedgerProvider = ({ children }: { children: ReactNode }) => {
    const [months, setMonths] = useState<SimulationMonth[]>([]);
    const [currentMonthIndex, setCurrentMonthIndex] = useState(DEFAULT_START_INDEX);

    // Initial state for UI
    const getCurrentMonthName = () => {
        if (currentMonthIndex >= HISTORIC_SALES.length) return 'End of Year';
        return HISTORIC_SALES[currentMonthIndex].month;
    };

    // Robust lookup for "Cumulative Shortfall at end of Month X"
    // seamlessly handling Historic vs. Simulated data
    const getCumulativeShortfallForIndex = (targetIdx: number): number => {
        if (targetIdx < 0) return 0;

        // 1. Try to find in 'months' by Month Name (ID) matching History
        // This links the "Simulated" month to its original Index 
        const targetConfig = HISTORIC_SALES[targetIdx];
        if (targetConfig) {
            const simulated = months.find(m => m.id === targetConfig.month);
            if (simulated) return simulated.shortfall; // Assumption: months stores CUMULATIVE shortfall
        }

        // 2. Fallback: Calculate from history
        return calculateHistoricShortfall(targetIdx);
    };

    const getNextMonthPrediction = () => {
        if (currentMonthIndex >= HISTORIC_SALES.length) return 0;

        const historic = HISTORIC_SALES[currentMonthIndex].sales;

        // Get the cumulative debt from the previous month
        const prevShortfall = getCumulativeShortfallForIndex(currentMonthIndex - 1);

        return calculateNextMonthLimit(historic, prevShortfall);
    };

    const recordMonth = (purchase: number, sales: number) => {
        // 1. Get previous state
        const prevShortfall = getCumulativeShortfallForIndex(currentMonthIndex - 1);

        // 2. Calculate THIS month's outcome
        const { shortfall: monthlyDeficit, surplus: monthlySurplus } = calculateMonthOutcome(purchase, sales);

        // 3. Calculate NEW Cumulative Shortfall
        let newCumulativeShortfall = prevShortfall + monthlyDeficit;
        if (monthlySurplus > 0) {
            newCumulativeShortfall = Math.max(0, newCumulativeShortfall - monthlySurplus);
        }

        // 4. Calculate impact on NEXT month (just for the record/UI prediction)
        const nextIdx = currentMonthIndex + 1;
        let nextLimit = 0;
        if (nextIdx < HISTORIC_SALES.length) {
            const nextHistoric = HISTORIC_SALES[nextIdx].sales;
            nextLimit = calculateNextMonthLimit(nextHistoric, newCumulativeShortfall);
        }

        const newMonth: SimulationMonth = {
            id: getCurrentMonthName(),
            historicSales: HISTORIC_SALES[currentMonthIndex].sales,
            purchaseAmount: purchase, // Recorded as purchase
            actualSales: sales,       // Recorded as sales
            repaymentTarget: purchase,
            shortfall: newCumulativeShortfall, // STORE CUMULATIVE
            surplus: monthlySurplus,
            nextMonthSafeLimit: nextLimit
        };

        // Upsert: Remove existing entry for this month if it exists, then add new
        const otherMonths = months.filter(m => m.id !== newMonth.id);
        setMonths([...otherMonths, newMonth]);

        // Auto-advance only if we are at the "end" of our planning? 
        // Or always? User asked for toggle, so maybe they want to stay?
        // Standard behavior: Advance. User can click back if needed.
        setCurrentMonthIndex(nextIdx);
    };

    const navigateMonth = (direction: -1 | 1) => {
        const newIdx = currentMonthIndex + direction;
        if (newIdx >= 0 && newIdx < HISTORIC_SALES.length) {
            setCurrentMonthIndex(newIdx);
        }
    };

    const resetSimulation = () => {
        setMonths([]);
        setCurrentMonthIndex(DEFAULT_START_INDEX);
    };

    // Calculate Combined History (Memoized-ish)
    // We strictly map 1:1 by index or ID
    const combinedHistory = HISTORIC_SALES.map((historic) => {
        // Do we have a simulation for this month?
        // Check by ID (Month Name)
        const simulated = months.find(m => m.id === historic.month);
        if (simulated) {
            return {
                ...historic,
                purchase: simulated.purchaseAmount,
                sales: simulated.actualSales
            };
        }
        return historic;
    });

    return (
        <LedgerContext.Provider value={{
            months,
            combinedHistory,
            currentMonthIndex,
            recordMonth,
            navigateMonth,
            resetSimulation,
            getCurrentMonthName,
            getNextMonthPrediction
        }}>
            {children}
        </LedgerContext.Provider>
    );
};

export const useLedger = () => {
    const context = useContext(LedgerContext);
    if (!context) {
        throw new Error('useLedger must be used within a LedgerProvider');
    }
    return context;
};
