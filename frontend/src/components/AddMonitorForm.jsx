import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function AddMonitorForm({ onMonitorAdded }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await axiosClient.post('/monitors', { name, url });
      onMonitorAdded(data);
      setName('');
      setUrl('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add endpoint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 mb-6"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Service Name (e.g. Portfolio API)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <input
          type="text"
          placeholder="https://api.example.com/health"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="flex-[1.5] bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm px-5 py-2.5 rounded-lg transition cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {loading ? 'Pinging...' : 'Add Monitor'}
        </button>
      </div>
      {error && <p className="text-rose-400 text-xs mt-2">{error}</p>}
    </form>
  );
}