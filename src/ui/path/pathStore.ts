import { DEFAULT_PATH, upgradeSongs, type PathState } from '../../logic/path';
import { load, save, sharedStored } from '../../store';

const saved = load<Partial<PathState> | null>('path', null);
if (saved && !saved.edition) save('path', upgradeSongs(saved));

/** Where you are on the path. Shared, because the session timer updates it too. */
export const usePath = sharedStored<PathState>('path', DEFAULT_PATH);
