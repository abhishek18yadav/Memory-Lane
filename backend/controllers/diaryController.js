import DiaryEntry from '../models/DiaryEntry.js';
import { isFutureDateKey, isValidDateKey } from '../utils/date.js';

function validateDate(req, res) {
  const { date } = req.params;
  if (!isValidDateKey(date)) {
    res.status(400).json({ message: 'Date must be in YYYY-MM-DD format.' });
    return null;
  }
  if (isFutureDateKey(date)) {
    res.status(400).json({ message: "You can't write in the future." });
    return null;
  }
  return date;
}

/** GET /api/diary/dates - every date that has a non-empty entry (for calendar dots) */
export async function listDates(req, res, next) {
  try {
    const entries = await DiaryEntry.find(
      { userId: req.user._id, content: { $ne: '' } },
      { date: 1, _id: 0 }
    ).lean();
    res.json({ dates: entries.map((e) => e.date) });
  } catch (err) {
    next(err);
  }
}

/** GET /api/diary/:date */
export async function getEntry(req, res, next) {
  try {
    const date = validateDate(req, res);
    if (!date) return;

    const entry = await DiaryEntry.findOne({ userId: req.user._id, date }).lean();
    res.json({
      entry: entry
        ? { date: entry.date, content: entry.content, updatedAt: entry.updatedAt }
        : { date, content: '', updatedAt: null },
    });
  } catch (err) {
    next(err);
  }
}

/** PUT /api/diary/:date  body: { content } - create or update (upsert) */
export async function upsertEntry(req, res, next) {
  try {
    const date = validateDate(req, res);
    if (!date) return;

    const { content } = req.body;
    if (typeof content !== 'string') {
      return res.status(400).json({ message: 'Content must be text.' });
    }
    if (content.length > 100_000) {
      return res.status(400).json({ message: 'This page is too long (max 100,000 characters).' });
    }

    const entry = await DiaryEntry.findOneAndUpdate(
      { userId: req.user._id, date },
      { $set: { content } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    res.json({ entry: { date: entry.date, content: entry.content, updatedAt: entry.updatedAt } });
  } catch (err) {
    next(err);
  }
}
