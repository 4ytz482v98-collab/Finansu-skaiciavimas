import { useState } from 'react';
import './App.css';
import SavingsCalculator from './components/SavingsCalculator';
import InflationCalculator from './components/InflationCalculator';
import LoanCalculator from './components/LoanCalculator';

const TABS = [
  { id: 'savings', label: 'Taupymas', Component: SavingsCalculator },
  { id: 'inflation', label: 'Infliacija', Component: InflationCalculator },
  { id: 'loan', label: 'Paskola', Component: LoanCalculator },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('savings');
  const Active = TABS.find((t) => t.id === activeTab)?.Component ?? SavingsCalculator;

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <polyline points="4,17 9,12 13,15 20,7" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="15,7 20,7 20,12" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="app__title">Finansų skaičiuoklė</h1>
      </header>

      <nav className="tabs" role="tablist" aria-label="Skaičiuoklės">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? 'tabs__btn tabs__btn--active' : 'tabs__btn'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="app__main">
        <Active key={activeTab} />
      </main>

      <footer className="app__footer">
        <p>Tik informaciniais tikslais. Nėra finansinė konsultacija.</p>
      </footer>
    </div>
  );
}
