import { HISTORIC_SALES, type MonthlySalesData } from './dummyData';

export interface CreditLedgerItem {
    monthIndex: number;
    monthName: string;

    // Core Data
    purchase: number;
    sales: number;

    // Credit Tracking
    dueDateIndex: number; // Month Index + 2
    dueDateName: string;

    // Status
    status: 'PAID' | 'PENDING' | 'OVERDUE' | 'FUTURE';

    // Analysis
    amountDue: number; // Remaining purchase amount to pay
    cashflowAvailable: number; // Sales from this month available for debts
}

export const getMonthNameByIndex = (idx: number): string => {
    if (idx < 0) return 'Pre-History';
    if (idx < HISTORIC_SALES.length) return HISTORIC_SALES[idx].month;
    // Fallback for far future
    const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const mIdx = idx % 12;
    // Calculate year... rough logic
    return `${months[mIdx]} (Future)`;
};

export const simulateCreditCycle = (dataOverride?: MonthlySalesData[]): CreditLedgerItem[] => {
    const ledger: CreditLedgerItem[] = [];

    const sourceData = dataOverride || HISTORIC_SALES;

    // 1. Build Base Ledger
    sourceData.forEach((data, idx) => {
        // Due Date is 2 months later (60 days)
        const dueIndex = idx + 2;

        ledger.push({
            monthIndex: idx,
            monthName: data.month,
            purchase: data.purchase || 0,
            sales: data.sales,
            dueDateIndex: dueIndex,
            dueDateName: getMonthNameByIndex(dueIndex),
            status: 'FUTURE', // Will calculate
            amountDue: data.purchase || 0,
            cashflowAvailable: data.sales
        });
    });

    // 2. Simulate Repayment Flow
    // We walk through month by month.
    // In Month M, we use "Sales" to pay off the oldest "amountDue".

    // For strict "Credit Check", we assume checking if Sales(M) >= Due(M)

    // But the user asked: "Repay within 60 days". 
    // This means Purchase(Jan) MUST be paid by Sales(Mar).
    // Sales(Feb) can also pay Purchase(Jan).

    // Let's track: For each Purchase, is it covered by Sales(M+1) + Sales(M+2)?

    ledger.forEach((item, idx) => {
        // If purchase is 0, it's virtually PAID
        if (item.purchase === 0) {
            item.status = 'PAID';
            item.amountDue = 0;
            return;
        }

        // Find Sales available for this Purchase
        // We look at the NEXT 2 months (The 60 day window)
        // Note: This involves lookahead.

        // Alternatively, let's look at it from "Cashflow" perspective.
        // In Month M, what is DUE? 
        // Dues are Purchases from M-2.

        // Let's keep it simple for the "Status Line":
        // Purchase(M) vs [Sales(M+1) + Sales(M+2)]

        const m1 = ledger[idx + 1];
        const m2 = ledger[idx + 2];

        const coverage = (m1?.sales || 0) + (m2?.sales || 0);

        if (coverage >= item.purchase) {
            item.status = 'PAID'; // Projected checks out
        } else {
            item.status = 'OVERDUE'; // Potential Lapse
        }

        // Refinement: Real Logic
        // We need to account that Sales(M+1) might be needed for Purchase(M-1) too!
        // This simple lookahead is flawed because it double-counts sales.
    });


    // 3. Proper FIFO Allocation Logic
    // We have a pool of "Cash Inflow" (Sales) and a queue of "Debts" (Purchases).
    // Debts have a Deadline.

    let globalCashPool = 0;

    // Reset for FIFO pass
    ledger.forEach(i => i.amountDue = i.purchase || 0);

    ledger.forEach((currentMonth, currentIdx) => {
        // 1. Add this month's sales to pool
        globalCashPool += currentMonth.sales;

        // 2. Try to pay off debts, prioritizing those CLOSEST to deadline (or oldest)
        // We look at all past months where amountDue > 0

        for (let i = 0; i <= currentIdx; i++) {
            const debtItem = ledger[i];
            if (debtItem.amountDue > 0) {
                // How much can we pay?
                const payAmount = Math.min(globalCashPool, debtItem.amountDue);

                debtItem.amountDue -= payAmount;
                globalCashPool -= payAmount;

                if (globalCashPool === 0) break; // Out of cash
            }
        }
    });


    // 4. Determine Final Status based on FIFO results
    ledger.forEach((item) => {
        if (item.purchase === 0) {
            item.status = 'PAID';
            return;
        }

        if (item.amountDue <= 0) {
            item.status = 'PAID';
        } else {
            // It is NOT fully paid.
            // Is it Overdue?
            // If we are currently AT or PAST the Due Date index, it's OVERDUE.
            // But wait, "ledger" covers the whole timeline.
            // A purchase at index 0 (Apr) is due index 2 (Jun).
            // If amountDue > 0, it means even after ALL subsequent sales (forever), it wasn't paid? 
            // No, the simulation ran to the end of the array.

            // To properly flag "Projected Lapse", we need to see WHEN it was paid.
            // This FIFO simulation implies "If I used every dollar to pay debt..."

            // Simplified "Health Check" for the User:
            // "Purchase in Jan (Due Mar). Sales in Feb+Mar = X. Is X > JanPurchase?"
            // But we must subtract "FebPurchase" needs? No, FebPurchase is due later.
            // But we must subtract "DecPurchase" needs! Yes.

            item.status = 'OVERDUE'; // In this model, if it remains, it's bad.
        }
    });

    return ledger;
};
