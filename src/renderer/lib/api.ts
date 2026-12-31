import type { RipApi } from '../../shared/types';
import { createMockApi } from './mockApi';

declare global {
  interface Window {
    ripApi?: RipApi;
  }
}

/** The real bridge inside Electron, simulated data in a plain browser (`npm run dev`). */
export const api: RipApi = window.ripApi ?? createMockApi();
