import { describe, it, expect } from 'vitest';
import { calculateIncomeTax } from './taxCalculator';

describe('taxCalculator (2025-26 & 2026-27)', () => {
    it('calculates 0 tax for income below personal allowance 2026-27', () => {
        const result = calculateIncomeTax(10000, '2026-27');
        expect(result.tax).toBe(0);
        expect(result.effectivePA).toBe(12570);
    });

    it('calculates 0 tax for income below personal allowance', () => {
        const result = calculateIncomeTax(10000);
        expect(result.tax).toBe(0);
        expect(result.effectivePA).toBe(12570);
        expect(result.marginalRate).toBe(0);
    });

    it('calculates 20% tax on basic rate band', () => {
        const result = calculateIncomeTax(40000); // 40000 - 12570 = 27430 taxable. 27430 * 0.2 = 5486
        expect(result.tax).toBe(5486);
        expect(result.marginalRate).toBe(0.20);
    });

    it('calculates 40% tax on higher rate band', () => {
        const result = calculateIncomeTax(60000);
        // PA = 12570
        // Basic band = 37700 @ 20% = 7540
        // remaining = 60000 - 12570 - 37700 = 9730 @ 40% = 3892
        // total = 11432
        expect(result.tax).toBe(11432);
        expect(result.marginalRate).toBe(0.40);
    });

    it('tapers personal allowance correctly over 100k', () => {
        const result = calculateIncomeTax(110000);
        // Taper: (110000 - 100000) / 2 = 5000 reduction.
        // effective PA = 12570 - 5000 = 7570
        expect(result.effectivePA).toBe(7570);
        expect(result.marginalRate).toBe(0.60); // In the 60% trap zone
    });

    it('removes personal allowance entirely over 125,140 and calculates 45% additional rate', () => {
        const result = calculateIncomeTax(150000);
        // Taper: (150000 - 100000) / 2 = 25000 > 12570, so effective PA = 0
        expect(result.effectivePA).toBe(0);
        // Basic: 37700 @ 20% = 7540
        // Higher threshold = 125,140, so higher band is 125,140 - 37700 = 87440 @ 40% = 34976
        // Additional: 150000 - 125140 = 24860 @ 45% = 11187
        // Total = 7540 + 34976 + 11187 = 53703
        expect(result.tax).toBe(53703);
        expect(result.marginalRate).toBe(0.45);
    });
});
