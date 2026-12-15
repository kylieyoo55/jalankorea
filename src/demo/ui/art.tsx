// Gambar karakter dan ilustrasi (file di public/chars dan public/art, dari Canva).
import { NPC, isNpc } from '../data/characters';
import type { Char, Speaker } from '../data/types';

export const charSrc = (c: Char | string) => `/chars/${c}.webp`;
export type Pose = 'wave' | 'thumbs' | 'think' | 'cheer' | 'sad' | 'grad';

/** Karakter; pose = gambar ekspresi. */
export const Ch = ({ c, cls = '', alt = '', pose }: { c: Char | string; cls?: string; alt?: string; pose?: Pose }) =>
  <img src={pose ? `/art/${pose}-${c}.webp` : charSrc(c)} alt={alt} draggable={false} className={`select-none object-contain ${cls}`} />;

/** Ilustrasi benda/ikon. */
export const Art = ({ n, cls = '', alt = '' }: { n: string; cls?: string; alt?: string }) =>
  <img src={`/art/${n}.webp`} alt={alt} draggable={false} className={`select-none object-contain ${cls}`} />;

/** Gambar pembicara: karakter, atau tokoh pendukung (gambar 3D). */
export const SpeakerPic = ({ who, cls = '' }: { who: Speaker; cls?: string }) =>
  isNpc(who) ? <img src={`/art/npc/${NPC[who].pic}.webp`} alt="" draggable={false} className={`select-none object-contain ${cls}`} /> : <Ch c={who} cls={cls} />;
