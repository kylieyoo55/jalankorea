// Daftar layar penuh (di luar tab). Pindah layar: go({ r: 'lesson', n: 16 }).
export type Route =
  | { r: 'tabs' }
  | { r: 'lesson'; n: number }
  | { r: 'test'; n: number; skip?: boolean }
  | { r: 'practice' }
  | { r: 'situations' }
  | { r: 'episode'; no: number }
  | { r: 'mock'; id: string; retry?: boolean };
export type Go = (r: Route) => void;
