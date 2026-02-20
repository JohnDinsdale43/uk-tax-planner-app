# UK Tax Planner & Withdrawal Strategy Modeler

A React (Vite) Single Page Application designed to model withdrawal strategies and optimize tax efficiency for UK taxpayers. 

## Key Capabilities
- **Interactive Dashboard**: Side-by-side comparison of withdrawal strategies and portfolio balances.
- **Tax Rules Engine**: Accurately models exact UK Income Tax bands, personal allowance tapering (the 60% trap), Capital Gains Tax, and Dividend Tax rules for the 2024-25, 2025-26, and 2026-27 tax years.
- **Optimized Withdrawal Algorithm**: Automatically blends PAYE salary with Pension, ISA, and GIA withdrawals to minimize total tax paid and maximize net income extraction.

## Architecture

The application is structured to clearly separate the UI components from the core business logic (tax and withdrawal math), ensuring the complex tax engine can be thoroughly unit-tested in isolation.

```mermaid
graph TD
    %% Styling
    classDef react fill:#61dafb,stroke:#282c34,color:#000
    classDef engine fill:#f7df1e,stroke:#000,color:#000
    classDef output fill:#4ade80,stroke:#14532d,color:#000

    User((User Input)) --> Dashboard

    subgraph "React UI Layer"
        Dashboard[Dashboard.tsx]:::react
        ScenarioEditor[ScenarioEditor.tsx inputs]:::react
        ResultsPanel[ResultsPanel.tsx charts & metrics]:::react
        
        Dashboard --> ScenarioEditor
        Dashboard --> ResultsPanel
    end

    subgraph "Core TypeScript Engine"
        TaxCalc[taxCalculator.ts]:::engine
        WithdrawalStrategy[withdrawalStrategies.ts]:::engine
    end

    ScenarioEditor -- StrategyParams --> WithdrawalStrategy
    WithdrawalStrategy -- Total Income, Tax Year --> TaxCalc
    TaxCalc -- Tax Amount, Marginal Rate --> WithdrawalStrategy
    
    WithdrawalStrategy -- StrategyResult --> ResultsPanel
    ResultsPanel --> Outcome((Visualized Outcome)):::output
```

### Withdrawal Priority Logic

The core optimization algorithm follows a strict priority logic to aggressively target tax-free thresholds before tapping into shielded accounts like an ISA.

```mermaid
flowchart TD
    Start([Start Optimization]) --> Input[Calculate PAYE Net Income]
    Input -- Target Gap Remaining --> SIPP[Gross up SIPP Net Contribution]
    
    SIPP --> ExtendBand[Extend Basic Rate Band limit]
    ExtendBand --> SalarySacrifice{Optimize Salary Sacrifice?}
    
    SalarySacrifice -- Yes --> DropToBasic[Sacrifice salary into pension to drop below Higher Rate]
    SalarySacrifice -- No --> GIA_TaxFree
    DropToBasic --> GIA_TaxFree

    GIA_TaxFree[Utilize GIA Tax-Free Allowances:<br/>£3,000 CGT + £500 Dividend] --> Gap1{Gap Remaining?}
    
    Gap1 -- Yes --> Pension[Utilize Pension up to Basic Rate Limit<br/>75% Taxable / 25% Tax-Free]
    Gap1 -- No --> End
    
    Pension --> Gap2{Gap Remaining?}
    
    Gap2 -- Yes --> GIA_Taxable[Withdraw from remaining GIA.<br/>Apply Marginal CGT & Dividend Tax]
    Gap2 -- No --> End

    GIA_Taxable --> Gap3{Gap Remaining?}
    
    Gap3 -- Yes --> ISA[Withdraw from ISA<br/>100% Tax-Free]
    Gap3 -- No --> End
    
    ISA --> Shortfall{Still Gap?}
    Shortfall -- Yes --> Report[Report Shortfall]
    Shortfall -- No --> End
    
    Report --> End([Return StrategyResult Payload])
```

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev
   ```
3. Run the Vitest test suite:
   ```bash
   npm run test
   ```
