export interface TaxYearConfig {
    personalAllowance: number;
    basicRateLimit: number;
    higherRateLimit: number;
    personalAllowanceTaperThreshold: number;
    dividendAllowance: number;
    cgtAllowance: number;
}

export const taxYears: Record<string, TaxYearConfig> = {
    "2024-25": {
        personalAllowance: 12570,
        basicRateLimit: 37700,
        higherRateLimit: 125140, // Actually additional rate threshold is 125,140
        personalAllowanceTaperThreshold: 100000,
        dividendAllowance: 500,
        cgtAllowance: 3000
    },
    "2025-26": {
        personalAllowance: 12570,
        basicRateLimit: 37700,
        higherRateLimit: 125140,
        personalAllowanceTaperThreshold: 100000,
        dividendAllowance: 500,
        cgtAllowance: 3000
    },
    "2026-27": {
        personalAllowance: 12570,
        basicRateLimit: 37700,
        higherRateLimit: 125140,
        personalAllowanceTaperThreshold: 100000,
        dividendAllowance: 500,
        cgtAllowance: 3000
    }
};

export interface IncomeTaxResult {
    tax: number;
    effectivePA: number;
    marginalRate: number;
}

export function calculateIncomeTax(totalIncome: number, year: string = "2025-26", sippGrossContribution: number = 0): IncomeTaxResult {
    const config = taxYears[year];
    if (!config) throw new Error("Invalid year");

    // Adjusted Net Income for PA Taper is reduced by gross pension contributions
    const adjustedNetIncome = Math.max(0, totalIncome - sippGrossContribution);

    let paTaper = 0;
    if (adjustedNetIncome > config.personalAllowanceTaperThreshold) {
        paTaper = Math.min(config.personalAllowance, (adjustedNetIncome - config.personalAllowanceTaperThreshold) / 2);
    }
    const effectivePA = Math.max(0, config.personalAllowance - paTaper);

    let taxableIncome = Math.max(0, totalIncome - effectivePA);
    let tax = 0;
    let marginalRate = 0;

    if (taxableIncome > 0) {
        marginalRate = 0.20;
    }

    // SIPP contributions extend the basic rate limit
    const extendedBasicRateLimit = config.basicRateLimit + sippGrossContribution;

    const basicBand = Math.min(taxableIncome, extendedBasicRateLimit);
    tax += basicBand * 0.20;
    taxableIncome -= basicBand;

    if (taxableIncome > 0) {
        marginalRate = 0.40;
        const higherBand = Math.min(taxableIncome, config.higherRateLimit - config.basicRateLimit);
        // The higher rate band is technically shifted up too, but the gap remains the same 
        // until the additional rate threshold, which ALSO extends.
        tax += higherBand * 0.40;
        taxableIncome -= higherBand;
    }

    if (taxableIncome > 0) {
        marginalRate = 0.45;
        tax += taxableIncome * 0.45;
    }

    // Traps logic: if taking £1 more income means 60% marginal due to paTaper
    if (adjustedNetIncome > config.personalAllowanceTaperThreshold && adjustedNetIncome < config.personalAllowanceTaperThreshold + (config.personalAllowance * 2)) {
        marginalRate = 0.60;
    }

    return { tax, effectivePA, marginalRate };
}
