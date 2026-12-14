import { lazy } from 'react';

// The only learner-side file allowed to reference src/studio (see .oxlintrc.json).
// Content tools load separately so learners never download them. Keep every import here dynamic.
export const Studio = lazy(() => import('@/studio/Studio').then((m) => ({ default: m.Studio })));
export const StudioHome = lazy(() => import('@/studio/Studio').then((m) => ({ default: m.StudioHome })));
export const LexiconEditor = lazy(() => import('@/studio/LexiconEditor').then((m) => ({ default: m.LexiconEditor })));
export const RecordingStation = lazy(() => import('@/studio/RecordingStation').then((m) => ({ default: m.RecordingStation })));
