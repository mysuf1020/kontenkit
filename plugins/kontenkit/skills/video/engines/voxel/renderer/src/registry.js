// Shared pure-JS registry of valid engine enums so render.mjs pre-flight validation and React components stay in sync.
export const VALID_SHOTS = new Set(['wide', 'medium', 'close', 'ecu', 'rendah', 'atas', 'ots', 'insert', 'titik', 'layar']);
export const VALID_MOVES = new Set(['push', 'pull', 'orbit', 'pan', 'zoom', 'static', 'whip', 'track', 'snap']);
export const VALID_MOODS = new Set(['biasa', 'senang', 'sedih', 'marah', 'kaget', 'malu', 'dingin', 'garang', 'sinis', 'sakit', 'datar', 'curiga', 'nyengir', 'nangis']);
export const VALID_REAKSI = new Set(['keringat', 'tanya', 'seru', 'marah']);
export const VALID_LIRIK = new Set(['kiri', 'kanan', 'atas', 'bawah']);
export const VALID_PECAH_JENIS = new Set(['tongkat', 'balok', 'sapu', 'kursi', 'kursiplastik', 'meja', 'bangku', 'krat', 'pot', 'tong', 'papan', 'kaca', 'tembok', 'perancah', 'blok']);
export const VALID_BEKAS_JENIS = new Set(['debu', 'retak', 'lekuk']);
export const VALID_KAMERA = new Set(['hero', 'samping', 'sampingKiri', 'dramatis', 'atas']);
