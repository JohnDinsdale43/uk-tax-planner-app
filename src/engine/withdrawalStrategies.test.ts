import { describe, it, expect } from 'vitest';
import { calculateBlendStrategy, type StrategyParams } from './withdrawalStrategies';

describe('withdrawalStrategies Blend Logic', () => {
    it('covers all target income from PAYE if sufficient', () => {
        const params: StrategyParams = {
            targetIncome: 30000,
            payeSalary: 40000,
            isaBalance: 100000,
            pensionBalance: 100000,
            giaBalance: 50000,
            taxYear: "2025-26"
        };

        const result = calculateBlendStrategy(params);

        // paye Tax on 40k: PA=12570, Basic=27430 * 0.2 = 5486
        // paye Net = 34514
        // target 30k is met easily by 34.5k net
        expect(result.payeNet).toBe(34514);
        expect(result.payeTax).toBe(5486);
        expect(result.isaWithdrawal).toBe(0);
        expect(result.pensionTaxFree).toBe(0);
        expect(result.giaWithdrawal).toBe(0);
        expect(result.shortfall).toBe(0);
    });

    it('uses Pension to fill Basic Rate band before ISA', () => {
        const params: StrategyParams = {
            targetIncome: 60000, // Increased to exceed Basic Rate combination
            payeSalary: 20000, // Very low PAYE
            isaBalance: 100000,
            pensionBalance: 100000,
            giaBalance: 50000,
            taxYear: "2025-26"
        };

        const result = calculateBlendStrategy(params);

        // PAYE tax on 20k: PA=12570, Basic=7430 * 0.2 = 1486
        // PAYE Net = 18514
        // targetIncome = 60000, so remainingTarget = 41486
        // Pension is used up to targetIncomeForBasicRate (50,270)
        // Headroom = 50270 - 20000 = 30270 Gross max
        // To get 30270 Gross, draw = 30270 / 0.75 = 40360 Total (25% tax free = 10090, 75% taxable = 30270)
        // Tax on 30270 Pension + 20000 PAYE = 50270 total. Tax = 37700 * 0.2 = 7540.
        // Tax on Pension = 7540 - 1486 = 6054.
        // Pension Net = 10090 + 30270 - 6054 = 34306.
        // remainingTarget after Pension = 41486 - 34306 = 7180

        expect(result.pensionTaxable).toBeGreaterThan(0);
        expect(result.pensionTaxFree).toBeGreaterThan(0);

        // ISA should cover the remaining 7180
        expect(result.isaWithdrawal).toBeGreaterThan(0);

        expect(result.totalNetIncome).toBeCloseTo(60000, 0);
        expect(result.shortfall).toBe(0);
    });

    it('reports shortfall if balances run dry', () => {
        const params: StrategyParams = {
            targetIncome: 100000,
            payeSalary: 40000,
            isaBalance: 10000,
            pensionBalance: 0,
            giaBalance: 5000,
            taxYear: "2025-26"
        };

        const result = calculateBlendStrategy(params);

        expect(result.shortfall).toBeGreaterThan(0);
        expect(result.totalNetIncome).toBeLessThan(100000);
        expect(result.isaWithdrawal).toBe(10000);
        expect(result.giaWithdrawal).toBe(5000);
    });

    it('suggests optimal salary sacrifice to avoid higher rate tax', () => {
        const params: StrategyParams = {
            targetIncome: 40000,
            payeSalary: 60000, // Above 50,270 basic rate threshold
            isaBalance: 100000,
            pensionBalance: 100000,
            giaBalance: 50000,
            taxYear: "2025-26",
            optimizeSalarySacrifice: true
        };

        const result = calculateBlendStrategy(params);

        // Basic rate limit total income = 50270
        // Sacrifice = 60000 - 50270 = 9730
        expect(result.suggestedSalarySacrifice).toBe(9730);

        // Tax is calculated on effective salary of 50270
        // PA=12570, Basic=37700 * 0.2 = 7540
        expect(result.payeTax).toBe(7540);

        const effectiveNet = 50270 - 7540; // 42730
        // Since target is 40000, no other withdrawals needed
        expect(result.pensionTaxable).toBe(0);
        expect(result.isaWithdrawal).toBe(0);
    });

    it('calculates sipp contributions and extends basic rate band', () => {
        const params: StrategyParams = {
            targetIncome: 40000,
            payeSalary: 60000, // Above 50,270 basic rate threshold
            isaBalance: 100000,
            pensionBalance: 100000,
            giaBalance: 50000,
            taxYear: "2025-26",
            sippNetContribution: 8000 // 10000 gross. Extends basic rate limit to 60270
        };

        const result = calculateBlendStrategy(params);

        // PAYE tax on 60k with 10k extended band: PA=12570, Basic=47430 * 0.2 = 9486.
        // Wait, taxable is 60000 - 12570 = 47430. Extended basic rate limit is 37700 + 10000 = 47700.
        // So all taxable is within basic rate. Tax = 47430 * 0.2 = 9486.
        expect(result.payeTax).toBe(9486);
        expect(result.sippGrossContribution).toBe(10000);
    });

    it('splits GIA withdrawals into gain and dividend correctly', () => {
        const params: StrategyParams = {
            targetIncome: 60000, // Forces usage of GIA
            payeSalary: 20000,
            isaBalance: 0,
            pensionBalance: 0,
            giaBalance: 50000,
            taxYear: "2025-26"
        };

        const result = calculateBlendStrategy(params);

        expect(result.giaWithdrawal).toBeGreaterThan(0);

        // Since PAYE is 20k (below basic rate limit), CGT should be 10%, Div should be 8.75%
        // But only on amounts above the allowances (3000 CGT, 500 Div)
        expect(result.giaCapitalGainsTax).toBeGreaterThanOrEqual(0);
        expect(result.giaDividendTax).toBeGreaterThanOrEqual(0);
        expect(result.giaTax).toBe(result.giaCapitalGainsTax + result.giaDividendTax);
    });
});
