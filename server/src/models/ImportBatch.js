import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  fileName: String, fileType: { type: String, enum: ['csv', 'xlsx', 'json'] },
  kind: { type: String, enum: ['receivables', 'payables', 'bank'], required: true },
  accountKey: String,
  sourceSystem: { type: String, enum: ['csv', 'excel', 'tally_export'], required: true },
  status: { type: String, enum: ['inspected', 'validated', 'committing', 'committed', 'failed'], default: 'inspected' },
  dateFormat: { type: String, enum: ['auto', 'dmy'], default: 'auto' },
  defaultExpectedToDueDate: { type: Boolean, default: false },
  commitFingerprint: String, commitSummary: mongoose.Schema.Types.Mixed,
  headers: [String], rawRows: [mongoose.Schema.Types.Mixed], mapping: mongoose.Schema.Types.Mixed,
  previewRows: [mongoose.Schema.Types.Mixed], rowIssues: [mongoose.Schema.Types.Mixed],
  counts: { accepted: Number, needsReview: Number, rejected: Number, committed: Number },
}, { timestamps: true, optimisticConcurrency: true });
schema.index({ workspaceId: 1, createdAt: -1 });
schema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60, partialFilterExpression: { status: { $in: ['inspected', 'validated', 'failed'] } } },
);

export default mongoose.model('ImportBatch', schema);
