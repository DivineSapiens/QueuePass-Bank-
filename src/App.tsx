import { LiveTokenScreen } from './components/LiveTokenScreen';
import { QRScanScreen } from './components/QRScanScreen';
import { ServiceCounterScreen } from './components/ServiceCounterScreen';
import { TellerDashboardScreen } from './components/TellerDashboardScreen';
import { TurnAlertScreen } from './components/TurnAlertScreen';
import { QueueProvider, useQueue } from './context/QueueContext';

function QueuePassRouter() {
  const { route } = useQueue();

  switch (route) {
    case 'qr-scan':
      return <QRScanScreen />;
    case 'service-counter':
      return <ServiceCounterScreen />;
    case 'live-token':
      return <LiveTokenScreen />;
    case 'turn-alert':
      return <TurnAlertScreen />;
    case 'teller-dashboard':
      return <TellerDashboardScreen />;
  }
}

export default function App() {
  return (
    <QueueProvider>
      <QueuePassRouter />
    </QueueProvider>
  );
}
