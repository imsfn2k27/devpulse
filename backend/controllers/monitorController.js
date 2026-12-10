import Monitor from '../models/Monitor.js';
import { pingSingleMonitor } from '../services/pingWorker.js';

export const getMonitors = async (req, res) => {
  try {
    const monitors = await Monitor.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(monitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMonitor = async (req, res) => {
  try {
    const { name, url } = req.body;
    if (!name || !url) {
      return res.status(400).json({ message: 'Name and URL are required' });
    }

    // Ensure URL starts with http:// or https://
    const formattedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;

    const monitor = await Monitor.create({
      user: req.user._id,
      name,
      url: formattedUrl,
    });

    // Trigger an immediate initial ping so the dashboard shows live data right away
    const updatedMonitor = await pingSingleMonitor(monitor);
    res.status(201).json(updatedMonitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const triggerManualPing = async (req, res) => {
  try {
    const monitor = await Monitor.findOne({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: 'Monitor not found' });
    }
    const updatedMonitor = await pingSingleMonitor(monitor);
    res.json(updatedMonitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: 'Monitor not found' });
    }
    res.json({ message: 'Monitor removed', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};