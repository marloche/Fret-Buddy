import { DEFAULT_PATH, type PathState } from '../../logic/path';
import { sharedStored } from '../../store';

/** Where you are on the path. Shared, because the session timer updates it too. */
export const usePath = sharedStored<PathState>('path', DEFAULT_PATH);
