import './index.css';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <>
      <header>
        <h1>UK Tax & Withdrawal Modeler</h1>
        <p style={{ color: 'var(--secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Test alternative strategies, blend your PAYE salary with portfolio withdrawals, and optimize your lifetime extraction.
        </p>
      </header>
      <main>
        <Dashboard />
      </main>
    </>
  );
}

export default App;
