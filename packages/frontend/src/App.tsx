import { useState, useEffect } from 'react';
import { init, retrieveLaunchParams } from '@telegram-apps/sdk';

function App() {
  const [initData, setInitData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      // Initialize Telegram SDK
      init();
      
      // Get launch parameters
      const launchParams = retrieveLaunchParams();
      setInitData(launchParams.initData);
    } catch (error) {
      console.error('Failed to initialize Telegram SDK:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  if (isLoading) {
    return <div className="loading">Initializing...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Kartu Keluarga Management</h1>
      </header>
      <main className="main">
        <p>Welcome to District Resident Management System</p>
        {initData && (
          <div className="user-info">
            <p>User ID: {initData.user?.id}</p>
            <p>Username: {initData.user?.username || 'N/A'}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
