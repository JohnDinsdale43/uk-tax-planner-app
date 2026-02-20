import { useState, useMemo } from 'react';
import ScenarioEditor from './ScenarioEditor';
import ResultsPanel from './ResultsPanel';
import { calculateBlendStrategy, type StrategyParams, type StrategyResult } from '../engine/withdrawalStrategies';

export default function Dashboard() {
    const [params, setParams] = useState<StrategyParams>({
        targetIncome: 60000,
        payeSalary: 40000,
        isaBalance: 150000,
        pensionBalance: 300000,
        giaBalance: 50000,
        taxYear: "2025-26"
    });

    const results: StrategyResult = useMemo(() => {
        return calculateBlendStrategy(params);
    }, [params]);

    return (
        <div className="grid-2 fade-in">
            <ScenarioEditor params={params} setParams={setParams} />
            <ResultsPanel params={params} results={results} />
        </div>
    );
}
