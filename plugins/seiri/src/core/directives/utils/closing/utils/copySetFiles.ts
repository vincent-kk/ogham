import {
  copyFileSync,
  ensureDirectorySync,
  portableDirname,
  portableJoin,
} from '@ogham/cross-platform';

import { DIRECTIVE_LOG_FILES } from '../../../../../constants/directives.js';
import { listDirectiveFiles } from '../../listDirectiveFiles.js';

/**
 * Copy the documents of a set into a directory, keeping their relative paths.
 * @param directory Validated set directory.
 * @param target Directory to fill; it is created when missing.
 * @throws For copy failures such as missing permissions; files copied before the failure stay in the target.
 */
export function copySetFiles(directory: string, target: string): void {
  const records: string[] = Object.values(DIRECTIVE_LOG_FILES);
  ensureDirectorySync(target);
  for (const { name } of listDirectiveFiles(directory)) {
    if (records.includes(name)) continue;
    const destination = portableJoin(target, `./${name}`);
    ensureDirectorySync(portableDirname(destination));
    copyFileSync(portableJoin(directory, `./${name}`), destination);
  }
}
