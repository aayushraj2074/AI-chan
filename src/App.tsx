
import { FinancialProvider } from './context/FinancialContext';
import { LedgerProvider } from './context/LedgerContext';
import { Dashboard } from './components/Dashboard';

function App() {
  return (
    <FinancialProvider>
      <LedgerProvider>
        <Dashboard />
      </LedgerProvider>
    </FinancialProvider>
  );
}

export default App;
