import { useState, useEffect } from 'react';
import StepsChart from './components/StepsChart';

function App() {
  const [stepData, setStepData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState('user1');
  const [users, setUsers] = useState(['user1']);

  const [entryCount, setEntryCount] = useState(0);

  const [currentSession, setCurrentSession] = useState({
    steps: 0,
    distance: 0,
    time: '00:00'
  });

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL}/steps?userId=${selectedUser}`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setStepData(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }

    loadData();
    const id = setInterval(loadData, 5000);
    return () => clearInterval(id);
  }, [selectedUser]);

  useEffect(() => {
    if (stepData.length > 0) {
      const count = stepData.length;
      setEntryCount(count);

      const latestEntry = stepData[stepData.length - 1];
      setCurrentSession({
        steps: latestEntry.steps,
        distance: latestEntry.steps * 0.782 / 1000,
        time: calculateSessionTime(latestEntry.timestamp)
      });
    } else {
      setEntryCount(0);
      setCurrentSession({ steps: 0, distance: 0, time: '00:00' });
    }
  }, [stepData]);

  const calculateSessionTime = (timestamp) => {
    const now = new Date();
    const entryTime = new Date(timestamp);
    const diffMs = now - entryTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffSecs = Math.floor((diffMs % 60000) / 1000);
    return `${diffMins.toString().padStart(2, '0')}:${diffSecs.toString().padStart(2, '0')}`;
  };

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Timestamp,Steps,Distance (km),User ID,Synced\n"
      + stepData.map(entry =>
        `"${new Date(entry.timestamp).toLocaleString()}",${entry.steps},${(entry.steps * 0.782 / 1000).toFixed(2)},${entry.userId || 'user1'},${entry.synced || true}`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `step_data_${selectedUser}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className='font-GoogleSans'>
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading step data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='font-GoogleSans'>
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500 text-lg mb-4">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='font-GoogleSans'>
      <div className="min-h-screen bg-gray-100 flex">
        <aside className="w-64 bg-white shadow-md hidden md:block">
          <div className="p-6 font-bold text-xl border-b">Step Tracker Admin</div>
          <nav className="p-4 space-y-4">
            <a href="/" className="block text-gray-700 hover:text-indigo-600 font-medium">Dashboard</a>
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Users</h3>
              {users.map(user => (
                <button
                  key={user}
                  onClick={() => setSelectedUser(user)}
                  className={`block w-full text-left px-2 py-1 rounded ${selectedUser === user
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  {user}
                </button>
              ))}
            </div>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <header className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">Step Tracker Dashboard</h1>
              <p className="text-gray-600">Monitoring user: <span className="font-medium">{selectedUser}</span></p>
            </div>
            <button
              onClick={exportData}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Data
            </button>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-indigo-500">
              <h3 className="text-sm font-medium text-gray-500">Current Session Steps</h3>
              <p className="text-3xl font-bold text-gray-800">{currentSession.steps}</p>
              <p className="text-sm text-gray-600 mt-1">Steps for today</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
              <h3 className="text-sm font-medium text-gray-500">Current Distance</h3>
              <p className="text-3xl font-bold text-gray-800">{currentSession.distance.toFixed(2)} km</p>
              <p className="text-sm text-gray-600 mt-1">≈ {(currentSession.distance * 0.621371).toFixed(2)} miles</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
              <h3 className="text-sm font-medium text-gray-500">Goal Progress</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-gray-800">{Math.min(currentSession.steps, 5000)}/5000</p>
                <span className="text-sm font-medium text-gray-600">
                  {Math.round((currentSession.steps / 5000) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((currentSession.steps / 5000) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-medium mb-4">Steps Over Time</h2>
              <StepsChart data={stepData} />
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium">Recent Step Entries</h2>
                <span className="text-sm text-gray-500">{entryCount} entries</span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Steps</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Distance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {stepData.slice(-10).reverse().map((entry) => (
                      <tr key={entry._id || entry.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(entry.timestamp)
                            .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true })
                            .replace(":", ".")
                            .replace(" ", "")}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {entry.steps.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(entry.steps * 0.782 / 1000).toFixed(2)} km
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.steps >= 5000
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                            }`}>
                            {entry.steps >= 5000 ? 'Goal Achieved' : 'In Progress'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;