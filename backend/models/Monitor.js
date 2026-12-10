import mongoose from 'mongoose';

const pingLogSchema = new mongoose.Schema({
  status: { type: String, enum: ['UP', 'DOWN'], required: true },
  statusCode: { type: Number, default: 0 },
  responseTime: { type: Number, required: true }, // in ms
  checkedAt: { type: Date, default: Date.now },
});

const monitorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    currentStatus: { type: String, enum: ['PENDING', 'UP', 'DOWN'], default: 'PENDING' },
    lastChecked: { type: Date, default: null },
    history: [pingLogSchema], // Stores the latest 20 checks for latency charts
  },
  { timestamps: true }
);

export default mongoose.model('Monitor', monitorSchema);