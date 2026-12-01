import mongoose from 'mongoose';

const diaryEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Stored as the writer's local calendar day, "YYYY-MM-DD"
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    content: { type: String, default: '', maxlength: 100_000 },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

// Exactly one entry per user per day
diaryEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('DiaryEntry', diaryEntrySchema);
