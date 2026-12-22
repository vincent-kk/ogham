export const ECMASCRIPT_ADAPTER_ID = 'ecmascript';

export const SOURCE_EXTENSIONS = [
  '.cjs',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.mts',
  '.ts',
  '.tsx',
] as const;

/** Declaration fallback extensions, tried only after source files and source indexes. */
export const DECLARATION_EXTENSIONS = ['.d.ts', '.d.mts', '.d.cts'] as const;

export const MODULE_ENTRY_BASENAMES = ['index'] as const;
export const EXECUTABLE_ENTRY_BASENAMES = ['main'] as const;

/** Manifest whose `exports`/`main`/`bin` declare a package's public surface. */
export const MANIFEST_ENTRY_FILENAME = 'package.json';

/** Compiler configuration files whose `compilerOptions.paths` substitute import specifiers. */
export const COMPILER_CONFIGURATION_FILENAMES = [
  'tsconfig.json',
  'jsconfig.json',
] as const;

export const EXCLUDED_DIRECTORY_NAMES = new Set([
  '.git',
  '.next',
  'bridge',
  'build',
  'coverage',
  'dist',
  'node_modules',
  'public',
]);

export const FRAMEWORK_PACKAGES = {
  next: 'next',
  '@remix-run/react': 'remix',
  nuxt: 'nuxt',
  '@sveltejs/kit': 'sveltekit',
} as const;

export const FRAMEWORK_ENTRY_BASENAMES = {
  next: new Set([
    'default',
    'error',
    'layout',
    'loading',
    'not-found',
    'page',
    'route',
    'template',
  ]),
  remix: new Set(['root']),
  nuxt: new Set(['app', 'error']),
  sveltekit: new Set(['+error', '+layout', '+page', '+server']),
} as const;

/**
 * How deeply `${…}` template expressions nest before the scanner stops and
 * reports the template as lost track, instead of recursing until the stack
 * overflows.
 */
export const MAX_TEMPLATE_NESTING = 64;
