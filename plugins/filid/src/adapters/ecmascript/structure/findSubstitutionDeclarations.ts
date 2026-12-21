import { join } from 'node:path';

import { COMPILER_CONFIGURATION_FILENAMES } from './ecmascriptConventions.js';
import { readCompilerConfiguration } from './compilerConfiguration/readCompilerConfiguration.js';

/**
 * Whether a parsed compiler configuration declares at least one `compilerOptions.paths` key.
 * @param configuration Parsed configuration value.
 * @returns True when `paths` is an object with a key.
 */
function declaresPaths(configuration: unknown): boolean {
  const options = (configuration as { compilerOptions?: { paths?: unknown } })
    ?.compilerOptions;
  const paths = options?.paths;
  return (
    typeof paths === 'object' && paths !== null && Object.keys(paths).length > 0
  );
}

/**
 * Find the compiler configuration files directly under a project root that declare specifier substitutions.
 * `extends` is not followed and nested directories are not visited.
 * @param projectRoot Absolute project root.
 * @returns Absolute paths of the files that declare at least one `paths` key.
 */
export function findSubstitutionDeclarations(projectRoot: string): string[] {
  return COMPILER_CONFIGURATION_FILENAMES.map((filename) =>
    join(projectRoot, filename),
  ).filter((path) => declaresPaths(readCompilerConfiguration(path)));
}
