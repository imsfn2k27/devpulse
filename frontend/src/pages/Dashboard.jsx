import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Navbar from '../components/Navbar';
import AddMonitorForm from '../components/AddMonitorForm';
import MonitorCard from '../components/MonitorCard';
import LatencyChart from '../components/LatencyChart';

export default function Dashboard() {
  const [monitors, setMonitors] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [pingingId, setPingingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMonitors = async () => {
    try {
      const { data } = await axiosClient.get('/monitors');
      setMonitors(data);
      if (data.length > 0 && !selectedId) {
        setSelectedId(data[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch monitors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
    // Auto-refresh dashboard every 60 seconds to pick up cron worker updates
    const interval = setInterval(fetchMonitors, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleMonitorAdded = (newMonitor) => {
    setMonitors((prev) => [newMonitor, ...prev]);
    setSelectedId(newMonitor._id);
  };

  const handleManualPing = async (id) => {
    setPingingId(id);
    try {
      const { data } = await axiosClient.post(`/monitors/${id}/ping`);
      setMonitors((prev) => prev.map((m) => (m._id === id ? data : m)));
    } catch (error) {
      console.error('Manual ping failed:', error);
    } finally {
      setPingingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/monitors/${id}`);
      const updated = monitors.filter((m) => m._id !== id);
      setMonitors(updated);
      if (selectedId === id) {
        setSelectedId(updated[0]?._id || null);
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const selectedMonitor = monitors.find((m) => m._id === selectedId);

  return (
    <div className="min-h-screen pb-12">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 pt-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Endpoint Monitors</h1>
          <p className="text-sm text-slate-400">
            Automated health checks run every 5 minutes. Click any card to inspect latency trends.
          </p>
        </div>

        <AddMonitorForm onMonitorAdded={handleMonitorAdded} />

        {loading ? (
          <p className="text-slate-400 text-sm">Loading monitors...</p>
        ) : monitors.length === 0 ? (
          <div className="text-center py-14 border border-dashed border-slate-800 rounded-xl">
            <p className="text-slate-400 text-sm">
              No endpoints monitored yet. Add your portfolio or an API URL above to start tracking.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {monitors.map((monitor) => (
                <MonitorCard
                  key={monitor._id}
                  monitor={monitor}
                  isSelected={monitor._id === selectedId}
                  onSelect={(m) => setSelectedId(m._id)}
                  onPing={handleManualPing}
                  onDelete={handleDelete}
                  pingingId={pingingId}
                />
              ))}
            </div>

            {selectedMonitor && selectedMonitor.history.length > 0 && (
              <LatencyChart
                history={selectedMonitor.history}
                name={selectedMonitor.name}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}