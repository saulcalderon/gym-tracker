/**
 * Discardable one-time history seed from Second Brain gym notes.
 * Safe to delete this file and scripts/seed-history.ts after running.
 */

export type SeedSet = {
  reps: number;
  weightKg: number;
  isDropMark?: boolean;
};

export type SeedExercise = {
  name: string;
  sets: SeedSet[];
};

export type SeedSession = {
  dayTemplate: string;
  startedAt: string;
  note?: string;
  exercises: SeedExercise[];
};

export type SeedBodyCheckIn = {
  recordedAt: string;
  weightLb: number;
  bodyFatPercent?: number;
};

/** Deliberate Routine order (not inferred from history). */
export const DAY_TEMPLATE_ORDER = [
  "Back / arms / forearms",
  "Legs & calves",
  "Chest & triceps",
  "Shoulders & abs",
  "Glutes & hamstrings",
] as const;

export const CATALOG_EXERCISES = [
  "Assisted pull-up",
  "Barbell military press",
  "Barbell row",
  "Barbell squat",
  "Bulgarian split squat",
  "Cable forearm curl",
  "Cable lateral raise",
  "Cable rear delt arc",
  "Cable tricep pushdown",
  "Cable wrist curl",
  "Dumbbell lateral raise",
  "Hammer curl",
  "Hip thrust",
  "Incline dumbbell press",
  "Lat pulldown",
  "Leg extension",
  "Low cable fly",
  "Machine abductor",
  "Machine chest press",
  "Machine crunch",
  "Overhead cable tricep extension",
  "Pullover",
  "Romanian deadlift",
  "Seated 45° curl",
  "Seated calf raise",
  "Seated hammer curl",
  "Seated leg curl",
  "Seated long-head curl",
  "Seated row",
  "Spider curl",
  "Standing calf raise",
  "Unilateral spider curl",
] as const;

export const SESSIONS: SeedSession[] = [
  {
    dayTemplate: "Back / arms / forearms",
    startedAt: "2026-06-14T18:00:00-06:00",
    exercises: [
      {
        name: "Seated row",
        sets: [
          { reps: 12, weightKg: 45 },
          { reps: 6, weightKg: 59 },
          { reps: 8, weightKg: 50 },
        ],
      },
      {
        name: "Lat pulldown",
        sets: [
          { reps: 8, weightKg: 45 },
          { reps: 10, weightKg: 39 },
          { reps: 10, weightKg: 39, isDropMark: true },
        ],
      },
      {
        name: "Barbell row",
        sets: [
          { reps: 12, weightKg: 30 },
          { reps: 10, weightKg: 38 },
          { reps: 8, weightKg: 38 },
        ],
      },
      {
        name: "Hammer curl",
        sets: [
          { reps: 14, weightKg: 8 },
          { reps: 8, weightKg: 12 },
          { reps: 10, weightKg: 12 },
        ],
      },
      {
        name: "Seated long-head curl",
        sets: [
          { reps: 5, weightKg: 12 },
          { reps: 6, weightKg: 10 },
          { reps: 5, weightKg: 10 },
        ],
      },
      {
        name: "Unilateral spider curl",
        sets: [
          { reps: 8, weightKg: 9 },
          { reps: 8, weightKg: 9 },
          { reps: 6, weightKg: 9 },
        ],
      },
      {
        name: "Cable wrist curl",
        sets: [
          { reps: 10, weightKg: 37.5 },
          { reps: 9, weightKg: 42 },
        ],
      },
    ],
  },
  {
    dayTemplate: "Legs & calves",
    startedAt: "2026-06-15T18:00:00-06:00",
    note: "Ate cereal and fruit; almost no energy by the end",
    exercises: [
      {
        name: "Barbell squat",
        sets: [
          { reps: 8, weightKg: 60 },
          { reps: 9, weightKg: 80 },
          { reps: 8, weightKg: 80 },
        ],
      },
      {
        name: "Machine abductor",
        sets: [
          { reps: 20, weightKg: 32 },
          { reps: 15, weightKg: 45 },
          { reps: 5, weightKg: 54 },
        ],
      },
      {
        name: "Leg extension",
        sets: [
          { reps: 14, weightKg: 41 },
          { reps: 10, weightKg: 50 },
          { reps: 3, weightKg: 50 },
        ],
      },
      {
        name: "Standing calf raise",
        sets: [
          { reps: 12, weightKg: 27 },
          { reps: 9, weightKg: 45 },
        ],
      },
    ],
  },
  {
    dayTemplate: "Chest & triceps",
    startedAt: "2026-06-17T18:00:00-06:00",
    note: "Tosh cookies wrecked me",
    exercises: [
      {
        name: "Incline dumbbell press",
        sets: [
          { reps: 10, weightKg: 16 },
          { reps: 8, weightKg: 18 },
          { reps: 6, weightKg: 18 },
        ],
      },
      {
        name: "Machine chest press",
        sets: [
          { reps: 10, weightKg: 32 },
          { reps: 8, weightKg: 45 },
          { reps: 8, weightKg: 41 },
        ],
      },
      {
        name: "Low cable fly",
        sets: [
          { reps: 12, weightKg: 7.9 },
          { reps: 8, weightKg: 10.2 },
          { reps: 4, weightKg: 12, isDropMark: true },
        ],
      },
      {
        name: "Overhead cable tricep extension",
        sets: [
          { reps: 12, weightKg: 10.2 },
          { reps: 8, weightKg: 14.7 },
          { reps: 5, weightKg: 17, isDropMark: true },
        ],
      },
      {
        name: "Cable tricep pushdown",
        sets: [
          { reps: 10, weightKg: 14.7 },
          { reps: 8, weightKg: 12.5 },
        ],
      },
    ],
  },
  {
    dayTemplate: "Shoulders & abs",
    startedAt: "2026-06-18T18:00:00-06:00",
    exercises: [
      {
        name: "Barbell military press",
        sets: [
          { reps: 12, weightKg: 18 },
          { reps: 8, weightKg: 20 },
          { reps: 10, weightKg: 20 },
        ],
      },
      {
        name: "Dumbbell lateral raise",
        sets: [
          { reps: 12, weightKg: 7 },
          { reps: 8, weightKg: 9 },
          { reps: 10, weightKg: 9 },
        ],
      },
      {
        name: "Cable lateral raise",
        sets: [
          { reps: 10, weightKg: 3.5 },
          { reps: 4, weightKg: 5.7, isDropMark: true },
          { reps: 5, weightKg: 5.7, isDropMark: true },
        ],
      },
    ],
  },
  {
    dayTemplate: "Glutes & hamstrings",
    startedAt: "2026-06-20T18:00:00-06:00",
    exercises: [
      {
        name: "Hip thrust",
        sets: [
          { reps: 12, weightKg: 40 },
          { reps: 10, weightKg: 60 },
          { reps: 8, weightKg: 80 },
        ],
      },
      {
        name: "Bulgarian split squat",
        sets: [
          { reps: 10, weightKg: 6 },
          { reps: 10, weightKg: 0 },
          { reps: 8, weightKg: 0 },
        ],
      },
      {
        name: "Romanian deadlift",
        sets: [
          { reps: 10, weightKg: 34 },
          { reps: 8, weightKg: 34 },
          { reps: 6, weightKg: 34 },
        ],
      },
      {
        name: "Seated leg curl",
        sets: [
          { reps: 12, weightKg: 60 },
          { reps: 8, weightKg: 80 },
          { reps: 6, weightKg: 60, isDropMark: true },
        ],
      },
    ],
  },
  {
    dayTemplate: "Back / arms / forearms",
    startedAt: "2026-06-22T18:00:00-06:00",
    exercises: [
      {
        name: "Assisted pull-up",
        sets: [
          { reps: 10, weightKg: 45 },
          { reps: 8, weightKg: 41 },
          { reps: 7, weightKg: 41 },
        ],
      },
      {
        name: "Seated row",
        sets: [
          { reps: 12, weightKg: 41 },
          { reps: 12, weightKg: 45 },
          { reps: 10, weightKg: 45 },
        ],
      },
      {
        name: "Pullover",
        sets: [
          { reps: 12, weightKg: 32 },
          { reps: 6, weightKg: 36, isDropMark: true },
          { reps: 6, weightKg: 32 },
        ],
      },
      {
        name: "Barbell row",
        sets: [
          { reps: 10, weightKg: 34 },
          { reps: 8, weightKg: 34 },
        ],
      },
      {
        name: "Spider curl",
        sets: [
          { reps: 10, weightKg: 26 },
          { reps: 6, weightKg: 30 },
          { reps: 4, weightKg: 30 },
        ],
      },
      {
        name: "Seated hammer curl",
        sets: [
          { reps: 9, weightKg: 8 },
          { reps: 6, weightKg: 10 },
          { reps: 6, weightKg: 10 },
        ],
      },
      {
        name: "Seated 45° curl",
        sets: [
          { reps: 4, weightKg: 12 },
          { reps: 8, weightKg: 10 },
          { reps: 4, weightKg: 10 },
        ],
      },
      {
        name: "Cable forearm curl",
        sets: [
          { reps: 12, weightKg: 47 },
          { reps: 10, weightKg: 36 },
          { reps: 10, weightKg: 36 },
        ],
      },
    ],
  },
  {
    dayTemplate: "Legs & calves",
    startedAt: "2026-06-25T18:00:00-06:00",
    exercises: [
      {
        name: "Barbell squat",
        sets: [
          { reps: 9, weightKg: 60 },
          { reps: 9, weightKg: 80 },
          { reps: 6, weightKg: 85 },
        ],
      },
      {
        name: "Machine abductor",
        sets: [
          { reps: 12, weightKg: 50 },
          { reps: 10, weightKg: 54 },
          { reps: 8, weightKg: 56 },
        ],
      },
      {
        name: "Seated leg curl",
        sets: [
          { reps: 16, weightKg: 27 },
          { reps: 9, weightKg: 36 },
          { reps: 8, weightKg: 36, isDropMark: true },
        ],
      },
      {
        name: "Leg extension",
        sets: [
          { reps: 11, weightKg: 50 },
          { reps: 13, weightKg: 45 },
          { reps: 10, weightKg: 50 },
        ],
      },
      {
        name: "Seated calf raise",
        sets: [
          { reps: 9, weightKg: 31 },
          { reps: 9, weightKg: 36 },
        ],
      },
    ],
  },
  {
    dayTemplate: "Shoulders & abs",
    startedAt: "2026-07-01T18:00:00-06:00",
    exercises: [
      {
        name: "Barbell military press",
        sets: [
          { reps: 10, weightKg: 20 },
          { reps: 10, weightKg: 20 },
          { reps: 6, weightKg: 22 },
        ],
      },
      {
        name: "Dumbbell lateral raise",
        sets: [
          { reps: 10, weightKg: 9 },
          { reps: 10, weightKg: 9 },
          { reps: 9, weightKg: 9 },
        ],
      },
      {
        name: "Cable lateral raise",
        sets: [
          { reps: 10, weightKg: 3.5 },
          { reps: 4, weightKg: 5.7, isDropMark: true },
          { reps: 5, weightKg: 5.7, isDropMark: true },
        ],
      },
      {
        name: "Cable rear delt arc",
        sets: [
          { reps: 10, weightKg: 3.5 },
          { reps: 7, weightKg: 5.7 },
          { reps: 7, weightKg: 5.7 },
        ],
      },
      {
        name: "Machine crunch",
        sets: [
          { reps: 17, weightKg: 45 },
          { reps: 12, weightKg: 54 },
          { reps: 11, weightKg: 59 },
        ],
      },
    ],
  },
];

export const BODY_CHECK_INS: SeedBodyCheckIn[] = [
  { recordedAt: "2026-06-14T08:00:00-06:00", weightLb: 165.6, bodyFatPercent: 17.2 },
  { recordedAt: "2026-06-15T08:00:00-06:00", weightLb: 165.6, bodyFatPercent: 17.4 },
  { recordedAt: "2026-06-16T08:00:00-06:00", weightLb: 167, bodyFatPercent: 17.8 },
  { recordedAt: "2026-06-17T08:00:00-06:00", weightLb: 168.2, bodyFatPercent: 17.5 },
  { recordedAt: "2026-06-18T08:00:00-06:00", weightLb: 170, bodyFatPercent: 17.8 },
  { recordedAt: "2026-06-19T08:00:00-06:00", weightLb: 168, bodyFatPercent: 18.5 },
  { recordedAt: "2026-06-20T08:00:00-06:00", weightLb: 169.4, bodyFatPercent: 18 },
  { recordedAt: "2026-06-22T08:00:00-06:00", weightLb: 168.4, bodyFatPercent: 17.6 },
  { recordedAt: "2026-06-23T08:00:00-06:00", weightLb: 168.4, bodyFatPercent: 17.6 },
  { recordedAt: "2026-06-25T08:00:00-06:00", weightLb: 169, bodyFatPercent: 18 },
  { recordedAt: "2026-07-02T08:00:00-06:00", weightLb: 166.4, bodyFatPercent: 17.3 },
  { recordedAt: "2026-07-03T08:00:00-06:00", weightLb: 165.8, bodyFatPercent: 17.3 },
];
