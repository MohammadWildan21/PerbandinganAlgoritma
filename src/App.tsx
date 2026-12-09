import { useState } from 'react';
import { motion } from 'motion/react';
import { AlgorithmId } from './algorithms/derangement';
import { DynamicBackground } from './components/DynamicBackground';
import { Navigation, PageId } from './components/Navigation';
import { ThemeProvider } from './context/ThemeContext';
import { AlgorithmComparisonView } from './views/AlgorithmComparisonView';
import { AlgorithmVisualizationView } from './views/AlgorithmVisualizationView';
import { ComplexityAnalysisView } from './views/ComplexityAnalysisView';
import { ConclusionView } from './views/ConclusionView';
import { DashboardView } from './views/DashboardView';
import { SecretSantaSimulationView } from './views/SecretSantaSimulationView';
import { TheoryView } from './views/TheoryView';

function AppShell() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmId>('brute-force');

  const handleSelectPage = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectAlgorithmAndGo = (algoId: string) => {
    setSelectedAlgo(algoId as AlgorithmId);
    handleSelectPage('visualization');
  };

  return (
    <div className="relative min-h-screen text-[var(--text-primary)]">
      <DynamicBackground />

      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
        <Navigation activePage={activePage} onSelectPage={handleSelectPage} />

        <main className="flex-1 lg:pl-72">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              {activePage === 'dashboard' && (
                <DashboardView
                  onNavigate={handleSelectPage}
                  onSelectAlgorithmAndGo={handleSelectAlgorithmAndGo}
                />
              )}
              {activePage === 'theory' && <TheoryView />}
              {activePage === 'visualization' && (
                <AlgorithmVisualizationView
                  selectedAlgo={selectedAlgo}
                  onChangeAlgo={setSelectedAlgo}
                />
              )}
              {activePage === 'comparison' && <AlgorithmComparisonView />}
              {activePage === 'simulation' && <SecretSantaSimulationView />}
              {activePage === 'complexity' && <ComplexityAnalysisView />}
              {activePage === 'conclusion' && (
                <ConclusionView
                  onNavigate={handleSelectPage}
                  onSelectAlgorithmAndGo={handleSelectAlgorithmAndGo}
                />
              )}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
