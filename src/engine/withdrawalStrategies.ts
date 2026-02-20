import { calculateIncomeTax, taxYears } from './taxCalculator';

export interface StrategyParams {
    targetIncome: number;
    payeSalary: number;
    isaBalance: number;
    pensionBalance: number; // Total uncrystallised
    giaBalance: number;
    taxYear: string;
    optimizeSalarySacrifice?: boolean;
    sippNetContribution?: number; // User contributes net, it's grossed up by 20%
}

export interface StrategyResult {
    payeNet: number;
    payeTax: number;
    suggestedSalarySacrifice: number;
    isaWithdrawal: number;
    pensionTaxFree: number;
    pensionTaxable: number;
    pensionTax: number;
    giaWithdrawal: number;
    giaCapitalGainsTax: number;
    giaDividendTax: number;
    giaTax: number; // Total of the two above
    sippGrossContribution: number;
    totalNetIncome: number;
    totalTax: number;
    shortfall: number;
}

// A simple blend strategy that leverages basic rate bands and uses ISA for the rest
export function calculateBlendStrategy(params: StrategyParams): StrategyResult {
    let remainingTarget = params.targetIncome;
    let totalTax = 0;

    let effectivePayeSalary = params.payeSalary;
    let suggestedSalarySacrifice = 0;
    const config = taxYears[params.taxYear];

    // SIPP gross up
    const sippNet = params.sippNetContribution || 0;
    const sippGross = sippNet * 1.25; // 20% relief at source
    remainingTarget += sippNet;

    if (params.optimizeSalarySacrifice && config) {
        const basicRateThreshold = config.personalAllowance + config.basicRateLimit;
        if (effectivePayeSalary > basicRateThreshold) {
            suggestedSalarySacrifice = effectivePayeSalary - basicRateThreshold;
            effectivePayeSalary = basicRateThreshold;
        }
    }

    // 1. Calculate PAYE net
    const payeTaxRes = calculateIncomeTax(effectivePayeSalary, params.taxYear, sippGross);
    const payeTax = payeTaxRes.tax;
    const payeNet = effectivePayeSalary - payeTax;
    totalTax += payeTax;

    remainingTarget -= payeNet;

    let isaWithdrawal = 0;
    let pensionTaxFree = 0;
    let pensionTaxable = 0;
    let pensionTax = 0;
    let giaWithdrawal = 0;
    let giaTax = 0;

    if (remainingTarget > 0) {
        // 2. Can we use Pension up to Personal Allowance or Basic Rate?
        const configForPension = taxYears[params.taxYear];
        const targetIncomeForBasicRate = configForPension ? configForPension.personalAllowance + configForPension.basicRateLimit : 50270;

        if (effectivePayeSalary < targetIncomeForBasicRate && params.pensionBalance > 0) {
            const headroom = targetIncomeForBasicRate - effectivePayeSalary;
            // Pension withdrawal involves 25% tax free, 75% taxable
            const maxTaxableDraw = headroom;
            const maxTotalDraw = maxTaxableDraw / 0.75;

            let draw = Math.min(params.pensionBalance, maxTotalDraw);
            const neededTaxableAndTaxFree = remainingTarget;
            draw = Math.min(draw, neededTaxableAndTaxFree / 0.85);

            pensionTaxable = draw * 0.75;
            pensionTaxFree = draw * 0.25;

            const taxWithPension = calculateIncomeTax(effectivePayeSalary + pensionTaxable, params.taxYear);
            pensionTax = taxWithPension.tax - payeTax; // marginal tax on pension
            totalTax += pensionTax;

            const pensionNet = pensionTaxFree + (pensionTaxable - pensionTax);
            remainingTarget -= pensionNet;
        }
    }

    let giaCapitalGainsTax = 0;
    let giaDividendTax = 0;

    // 3. Fill with GIA before ISA
    if (remainingTarget > 0 && params.giaBalance > 0) {
        const calculateGiaTax = (draw: number) => {
            const assumedGain = draw * 0.5;
            const assumedDiv = draw * 0.5;

            const extendedBasicRateLimit = config.basicRateLimit + sippGross;
            const totalIncomeThreshold = config.personalAllowance + extendedBasicRateLimit;
            const currentIncome = effectivePayeSalary + pensionTaxable;

            let remainingBasicBand = Math.max(0, totalIncomeThreshold - currentIncome);

            const taxableDiv = Math.max(0, assumedDiv - config.dividendAllowance);
            const divBasic = Math.min(taxableDiv, remainingBasicBand);
            const divHigher = taxableDiv - divBasic;
            const divTax = (divBasic * 0.0875) + (divHigher * 0.3375);

            remainingBasicBand -= divBasic;

            const taxableGain = Math.max(0, assumedGain - config.cgtAllowance);
            const gainBasic = Math.min(taxableGain, remainingBasicBand);
            const gainHigher = taxableGain - gainBasic;
            const cgt = (gainBasic * 0.10) + (gainHigher * 0.20);

            return { tax: cgt + divTax, cgt, divTax };
        };

        let drawNeeded = remainingTarget;
        for (let i = 0; i < 4; i++) {
            let res = calculateGiaTax(drawNeeded);
            let net = drawNeeded - res.tax;
            if (Math.abs(net - remainingTarget) > 0.01 && drawNeeded <= params.giaBalance) {
                drawNeeded += (remainingTarget - net);
            }
        }

        giaWithdrawal = Math.min(drawNeeded, params.giaBalance);
        let res = calculateGiaTax(giaWithdrawal);
        giaCapitalGainsTax = res.cgt;
        giaDividendTax = res.divTax;
        giaTax = res.tax;
        totalTax += giaTax;

        remainingTarget -= (giaWithdrawal - giaTax);
    }

    // 4. Fill the rest with ISA exactly without tax
    if (remainingTarget > 0 && params.isaBalance > 0) {
        isaWithdrawal = Math.min(remainingTarget, params.isaBalance);
        remainingTarget -= isaWithdrawal;
    }

    const totalNetIncome = payeNet + (pensionTaxFree + pensionTaxable - pensionTax) + isaWithdrawal + (giaWithdrawal - giaTax) - sippNet;

    return {
        payeNet,
        payeTax,
        suggestedSalarySacrifice,
        isaWithdrawal,
        pensionTaxFree,
        pensionTaxable,
        pensionTax,
        giaWithdrawal,
        giaCapitalGainsTax,
        giaDividendTax,
        giaTax,
        sippGrossContribution: sippGross,
        totalNetIncome,
        totalTax,
        shortfall: Math.max(0, params.targetIncome - totalNetIncome)
    };
}
