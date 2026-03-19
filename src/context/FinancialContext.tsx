import { createContext, useContext, useState, type ReactNode } from 'react';
import type { FinancialStatus } from '../utils/financialModels';

interface FinancialState {
    // User Configuration / Inputs
    creditPrincipalDue: number; // The target meant to be paid in 60 days
    historicalAverageSales: number;

    // Dynamic State
    currentReservedCash: number;
    availableBalance: number;
    totalSalesThisMonth: number;

    // Mode
    appMode: FinancialStatus;
    lapseCycle?: 1 | 2; // If in RECOVERY mode

    // Actions
    addSale: (amount: number, margin: number) => void;
    setMode: (mode: FinancialStatus, cycle?: 1 | 2) => void;
    resetMonth: () => void;
    updateBalances: (reservedAdd: number, availableAdd: number) => void;
}

const FinancialContext = createContext<FinancialState | undefined>(undefined);

export const FinancialProvider = ({ children }: { children: ReactNode }) => {
    // Default Defaults
    const [creditPrincipalDue] = useState(1000000); // 10 Lac default
    const [historicalAverageSales] = useState(1200000); // 12 Lac default

    const [currentReservedCash, setCurrentReservedCash] = useState(0);
    const [availableBalance, setAvailableBalance] = useState(500000); // Start with some own cash
    const [totalSalesThisMonth, setTotalSalesThisMonth] = useState(0);

    const [appMode, setAppMode] = useState<FinancialStatus>('NORMAL');
    const [lapseCycle, setLapseCycle] = useState<1 | 2 | undefined>(undefined);

    const addSale = (_amount: number, _margin: number) => {
        // Placeholder for interface compatibility if we ever use it
    };

    // We need to actually update the state, so let's expose a method to update balances
    const updateBalances = (reservedAdd: number, availableAdd: number) => {
        setCurrentReservedCash(prev => prev + reservedAdd);
        setAvailableBalance(prev => prev + availableAdd);
        setTotalSalesThisMonth(prev => prev + reservedAdd + availableAdd);
    };

    const setMode = (mode: FinancialStatus, cycle?: 1 | 2) => {
        setAppMode(mode);
        setLapseCycle(cycle);
    };

    const resetMonth = () => {
        setCurrentReservedCash(0);
        setTotalSalesThisMonth(0);
        // Available balance persists? Or resets? Usually persists.
    };

    return (
        <FinancialContext.Provider value={{
            creditPrincipalDue,
            historicalAverageSales,
            currentReservedCash,
            availableBalance,
            totalSalesThisMonth,
            appMode,
            lapseCycle,
            addSale,
            setMode,
            resetMonth,
            updateBalances
        }}>
            {children}
        </FinancialContext.Provider>
    );
};

export const useFinancial = () => {
    const context = useContext(FinancialContext);
    if (!context) {
        throw new Error('useFinancial must be used within a FinancialProvider');
    }
    return context;
};
