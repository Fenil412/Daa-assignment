import mongoose, { Schema, Document } from 'mongoose';

export type LandmarkType = 'traffic' | 'construction' | 'accident' | 'ev_charger' | 'closure' | 'slowdown';

export interface LandmarkDocument extends Document {
  name: string;
  type: LandmarkType;
  latitude: number;
  longitude: number;
  radiusMeters: number; // area of effect
  severity?: number; // 0..1 multiplier for slowdown
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const LandmarkSchema = new Schema<LandmarkDocument>(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    radiusMeters: { type: Number, default: 50 },
    severity: { type: Number, default: 0.5 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const LandmarkModel = mongoose.models.Landmark || mongoose.model<LandmarkDocument>('Landmark', LandmarkSchema);
