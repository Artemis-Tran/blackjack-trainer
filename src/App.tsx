import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';

import { TrainerProvider, useTrainer } from './app/AppContext';
import { AppLayout } from './components/AppLayout';
import { ChartPractice } from './pages/ChartPractice';
import { ScenarioPractice } from './pages/ScenarioPractice';
import { TrainingProgress } from './pages/TrainingProgress';

function ScenarioRoute() {
  const { rulesId } = useTrainer();
  return <ScenarioPractice key={rulesId} />;
}

function ChartRoute() {
  const { rulesId } = useTrainer();
  return <ChartPractice key={rulesId} />;
}

export function App() {
  return (
    <TrainerProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/practice/scenario" element={<ScenarioRoute />} />
            <Route path="/practice/chart" element={<ChartRoute />} />
            <Route path="/progress" element={<TrainingProgress />} />
            <Route
              path="*"
              element={<Navigate replace to="/practice/scenario" />}
            />
          </Route>
        </Routes>
      </HashRouter>
    </TrainerProvider>
  );
}
