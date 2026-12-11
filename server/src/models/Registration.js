import mongoose from 'mongoose';

const { Schema } = mongoose;

const answerSchema = new Schema(
  {
    fieldId: { type: String, required: true },
    label: { type: String, required: true }, // snapshot, so old answers still make sense if the form changes
    type: { type: String, required: true },
    value: { type: Schema.Types.Mixed },
  },
  { _id: false },
);

const registrationSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true }, // public, e.g. REG-3F9A1C02BE
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    // Stored here too so the org dashboard can count registrations without joining events.
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    ticketCategory: {
      id: { type: Schema.Types.ObjectId, required: true },
      name: { type: String, required: true },
    },
    // Copied out of the answers so search and email are simple.
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },
    answers: { type: [answerSchema], default: [] },
  },
  { timestamps: true },
);

registrationSchema.index({ event: 1, createdAt: -1 });
registrationSchema.index({ organization: 1, createdAt: -1 });
// One registration per email per event.
registrationSchema.index({ event: 1, email: 1 }, { unique: true });

export const Registration = mongoose.model('Registration', registrationSchema);
