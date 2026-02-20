import type { StrategyResult, StrategyParams } from '../engine/withdrawalStrategies';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface Props {
    params: StrategyParams;
    results: StrategyResult;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function ResultsPanel({ params, results }: Props) {
    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(val);

    const pieData = [
        { name: 'PAYE Net', value: results.payeNet },
        { name: 'ISA Draw', value: results.isaWithdrawal },
        { name: 'Pension Tax-Free', value: results.pensionTaxFree },
        { name: 'Pension Net Taxable', value: results.pensionTaxable - results.pensionTax },
        { name: 'GIA Net Draw', value: results.giaWithdrawal - results.giaTax }
    ].filter(d => d.value > 0);

    const effectiveRate = results.totalNetIncome + results.totalTax > 0
        ? ((results.totalTax / (results.totalNetIncome + results.totalTax)) * 100).toFixed(1)
        : "0.0";

    return (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h2>Strategy Outcomes</h2>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px' }}>
                    <div className="stat-label">Total Net Income</div>
                    <div className="stat-value">{formatCurrency(results.totalNetIncome)}</div>
                    {results.shortfall > 0 && <div style={{ color: 'var(--danger)', fontSize: '0.875rem', fontWeight: 600, marginTop: '0.25rem' }}>Shortfall: {formatCurrency(results.shortfall)}</div>}
                    {results.shortfall === 0 && <div style={{ color: 'var(--success)', fontSize: '0.875rem', fontWeight: 600, marginTop: '0.25rem' }}>Target Achieved!</div>}
                </div>
                <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px' }}>
                    <div className="stat-label">Total Tax Paid</div>
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatCurrency(results.totalTax)}</div>
                    <div style={{ color: 'var(--secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Effective Rate: {effectiveRate}%</div>
                </div>
            </div>

            <h3 style={{ marginTop: '2rem' }}>Income Composition</h3>
            <div style={{ width: '100%', height: 280, marginTop: '-1rem' }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={95}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                            isAnimationActive={true}
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip
                            formatter={(value: any) => formatCurrency(Number(value))}
                            contentStyle={{ backgroundColor: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}
                            itemStyle={{ color: '#e2e8f0' }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '0.875rem', color: '#cbd5e1' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
                {results.suggestedSalarySacrifice > 0 && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--success)' }}>Optimal Salary Sacrifice</h4>
                        <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
                            Sacrifice <strong>{formatCurrency(results.suggestedSalarySacrifice)}</strong> into your pension to drop into the Basic Rate band. This restores your £1,000 Personal Savings Allowance and unlocks lower dividend tax rates.
                        </div>
                    </div>
                )}

                <h4 style={{ margin: '0 0 1rem 0', color: '#cbd5e1' }}>Tax Breakdown</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--secondary)' }}>PAYE Tax Paid</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(results.payeTax)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--secondary)' }}>Pension Marginal Tax</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(results.pensionTax)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--secondary)' }}>SIPP Gross Contribution</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(results.sippGrossContribution || 0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--secondary)' }}>GIA Capital Gains Tax</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(results.giaCapitalGainsTax || 0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--secondary)' }}>GIA Dividend Tax</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(results.giaDividendTax || 0)}</span>
                </div>
            </div>
        </div>
    );
}
