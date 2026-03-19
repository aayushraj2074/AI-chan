export interface MonthlySalesData {
    month: string;
    sales: number;
    purchase: number;
    isProjected?: boolean;
}

export const HISTORIC_SALES: MonthlySalesData[] = [
    // FY 2024-25
    { month: "Apr '24", purchase: 1323935, sales: 1379972 },
    { month: "May '24", purchase: 865639, sales: 867339 },
    { month: "Jun '24", purchase: 750769, sales: 931843 },
    { month: "Jul '24", purchase: 209943, sales: 519047 },
    { month: "Aug '24", purchase: 167067, sales: 280070 },
    { month: "Sep '24", purchase: 270391, sales: 502454 },
    { month: "Oct '24", purchase: 736102, sales: 911728 },
    { month: "Nov '24", purchase: 749649, sales: 844651 },
    { month: "Dec '24", purchase: 236851, sales: 332429 },
    { month: "Jan '25", purchase: 655259, sales: 405341 },
    { month: "Feb '25", purchase: 1205067, sales: 881014 },
    { month: "Mar '25", purchase: 1533219, sales: 1593976 },

    // FY 2025-26
    { month: "Apr '25", purchase: 2158064, sales: 1474019 },
    { month: "May '25", purchase: 955719, sales: 1701943 },
    { month: "Jun '25", purchase: 476539, sales: 934147 },
    { month: "Jul '25", purchase: 275637, sales: 397799 },
    { month: "Aug '25", purchase: 650483, sales: 453182 },
    { month: "Sep '25", purchase: 607664, sales: 502846 },
    { month: "Oct '25", purchase: 600294, sales: 1015553 },
    { month: "Nov '25", purchase: 664623, sales: 822483 },
    { month: "Dec '25", purchase: 264743, sales: 405073 },
    { month: "Jan '26", purchase: 818129, sales: 602926 },
    // Projected based on ~15.7% growth (Nov-Jan YoY)
    { month: "Feb '26", purchase: 0, sales: 1019068, isProjected: true }, // 881014 * 1.1567
    { month: "Mar '26", purchase: 0, sales: 1843752, isProjected: true }, // 1593976 * 1.1567

    // FY 2026-27 (Projected Base: ~15% Growth over FY 25-26)
    // Using a conservative 15% growth for planning
    { month: "Apr '26", purchase: 0, sales: 1695121, isProjected: true },
    { month: "May '26", purchase: 0, sales: 1957234, isProjected: true },
    { month: "Jun '26", purchase: 0, sales: 1074269, isProjected: true },
    { month: "Jul '26", purchase: 0, sales: 457468, isProjected: true },
    { month: "Aug '26", purchase: 0, sales: 521159, isProjected: true },
    { month: "Sep '26", purchase: 0, sales: 578272, isProjected: true },
    { month: "Oct '26", purchase: 0, sales: 1167885, isProjected: true },
    { month: "Nov '26", purchase: 0, sales: 945855, isProjected: true },
    { month: "Dec '26", purchase: 0, sales: 465833, isProjected: true },
    { month: "Jan '27", purchase: 0, sales: 693364, isProjected: true },
    { month: "Feb '27", purchase: 0, sales: 1171928, isProjected: true },
    { month: "Mar '27", purchase: 0, sales: 2120314, isProjected: true },
];
