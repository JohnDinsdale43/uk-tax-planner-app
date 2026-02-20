import type { StrategyParams } from '../engine/withdrawalStrategies';

interface Props {
    params: StrategyParams;
    setParams: (p: StrategyParams) => void;
}

export default function ScenarioEditor({ params, setParams }: Props) {
    const handleChange = (field: keyof StrategyParams, value: any) => {
        setParams({ ...params, [field]: value });
    };

    return (
        <div className="glass-card">
            <h2>Scenario Parameters</h2>
            <p style={{ color: 'var(--secondary)', fontSize: '0.875rem', margin: '0 0 1.5rem 0' }}>
                Adjust your inputs to see how the optimized blend strategy adapts.
            </p>

            <div className="input-group">
                <label>Tax Year</label>
                <select value={params.taxYear} onChange={e => handleChange('taxYear', e.target.value)}>
                    <option value="2024-25">2024-25</option>
                    <option value="2025-26">2025-26</option>
                </select>
            </div>

            <div className="input-group">
                <label>Target Net Extraction (£)</label>
                <input
                    type="number"
                    value={params.targetIncome}
                    onChange={e => handleChange('targetIncome', Number(e.target.value))}
                />
            </div>

            <div className="input-group">
                <label>Ongoing PAYE Salary (£ gross)</label>
                <input
                    type="number"
                    value={params.payeSalary}
                    onChange={e => handleChange('payeSalary', Number(e.target.value))}
                />
            </div>

            <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                <input
                    type="checkbox"
                    id="opt-salary"
                    checked={!!params.optimizeSalarySacrifice}
                    onChange={e => handleChange('optimizeSalarySacrifice', e.target.checked)}
                    style={{ width: 'auto' }}
                />
                <label htmlFor="opt-salary" style={{ margin: 0, cursor: 'pointer' }}>Optimize Salary Sacrifice (to restore allowances)</label>
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Portfolio Balances</h3>

            <div className="input-group">
                <label>ISA Balance (£)</label>
                <input
                    type="number"
                    value={params.isaBalance}
                    onChange={e => handleChange('isaBalance', Number(e.target.value))}
                />
            </div>

            <div className="input-group">
                <label>SIPP Net Contribution (£ into pension)</label>
                <input
                    type="number"
                    value={params.sippNetContribution || 0}
                    onChange={e => handleChange('sippNetContribution', Number(e.target.value))}
                />
            </div>

            <div className="input-group">
                <label>Pension Balance (£ uncrystallised)</label>
                <input
                    type="number"
                    value={params.pensionBalance}
                    onChange={e => handleChange('pensionBalance', Number(e.target.value))}
                />
            </div>

            <div className="input-group">
                <label>GIA Balance (£)</label>
                <input
                    type="number"
                    value={params.giaBalance}
                    onChange={e => handleChange('giaBalance', Number(e.target.value))}
                />
            </div>
        </div>
    );
}
