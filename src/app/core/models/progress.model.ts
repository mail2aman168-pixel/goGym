import { IsoDate, IsoDateTime } from './common.model';

export interface WeightEntry {
  date: IsoDate;
  kg: number;
  sample?: boolean;
}

export interface MeasurementEntry {
  date: IsoDate;
  /** All values in centimetres; any may be omitted. */
  chest?: number;
  waist?: number;
  hips?: number;
  arms?: number;
  thighs?: number;
  bodyFatPct?: number;
  sample?: boolean;
}

export type MeasurementKey = 'chest' | 'waist' | 'hips' | 'arms' | 'thighs' | 'bodyFatPct';

/** Metadata only — the image blob lives in IndexedDB under the same id. */
export interface ProgressPhoto {
  id: string;
  date: IsoDate;
  note?: string;
  pose: 'front' | 'side' | 'back';
  createdAt: IsoDateTime;
}

export interface BodyGoal {
  startWeightKg: number | null;
  targetWeightKg: number | null;
  targetDate: IsoDate | null;
}
