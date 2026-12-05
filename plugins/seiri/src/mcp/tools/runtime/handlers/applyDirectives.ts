import { lstatSync, rmSync } from 'node:fs';

import {
  canonicalizeTargetPathSync,
  portableIsAbsolute,
  projectRoot,
  resolveContainedPath,
} from '@ogham/cross-platform';

import { DIRECTIVES_DIR } from '../../../../constants/files.js';
import { TASK_NAME_PATTERN } from '../../../../constants/gates.js';
import {
  inspectDirectiveSet,
  readDirectiveBindings,
  summarizeDirectiveSet,
  updateDirectiveBinding,
} from '../../../../core/directives/index.js';
import { ensureSeiriDir, findRepoRoot } from '../../../../core/index.js';
import { loadIntervention } from '../../../../core/infra/configLoader/index.js';
import type {
  DirectiveBinding,
  DirectiveInspection,
  DirectivesRequest,
  DirectivesResult,
} from '../../../../types/directives.js';

import { acceptBinding } from './utils/acceptBinding.js';
import { appendRecord } from './utils/appendRecord.js';
import { closeRecord } from './utils/closeRecord.js';

/**
 * Manage a local directive set without deriving actor identity inside MCP.
 * @param workspace Absolute path inside the checkout that owns the set.
 * @param request Operation and its arguments: `op` and `set` are required; `scope` defaults to the main actor's session; `log`, `text`, `kind` and `origin` belong to `append`; `through` belongs to `close`; `userConfirmed` belongs to `close`.
 * @param now Clock value in epoch milliseconds, stamped on appended entries.
 * @returns File summary with the set inspection for bind and status, bind acceptance or dial warning, the append or close outcome, or the resulting binding state.
 * @throws For invalid requests or when a requested mutation cannot be applied.
 */
export function applyDirectives(
  workspace: string,
  request: DirectivesRequest,
  now: number,
): DirectivesResult {
  const { op, set, scope = 'session' } = request;
  if (
    !op ||
    !set ||
    !TASK_NAME_PATTERN.test(set) ||
    !portableIsAbsolute(workspace)
  )
    throw new Error(
      'directives requires an absolute project_root, a kebab-case set, and directives_op',
    );
  const suppliedRoot = projectRoot(workspace);
  const canonicalRoot = canonicalizeTargetPathSync(suppliedRoot, suppliedRoot);
  lstatSync(canonicalRoot);
  const root = findRepoRoot(canonicalRoot);
  const summary = summarizeDirectiveSet(root, set);
  if (!summary) throw new Error('Directive set does not exist');

  if (op === 'bind') {
    if (scope !== 'session' && scope !== 'all')
      throw new Error('Invalid directive scope');
    if (!summary.files.length)
      throw new Error('Cannot bind an empty directive set');
    return acceptBinding(root, summary, requireInspection(root, set), scope);
  }

  if (op === 'append')
    return appendRecord(root, set, request.log, request.text, now, {
      kind: request.kind,
      origin: request.origin,
    });

  if (op === 'close')
    return closeRecord(root, set, request.through, request.userConfirmed);

  if (op === 'status') {
    const bindings = readDirectiveBindings(root);
    const binding = Object.hasOwn(bindings, set) ? bindings[set] : undefined;
    const inspection = requireInspection(root, set);
    const dial = loadIntervention(root).effective;
    return dial === 'off' || dial === 'advisory'
      ? { ...summary, ...inspection, status: 'dial_low', op, dial, binding }
      : { ...summary, ...inspection, status: 'ok', op, binding };
  }

  const directory = ensureSeiriDir(root);
  let binding: DirectiveBinding | undefined;
  const updated = updateDirectiveBinding(root, set, (current) => {
    if (op === 'remove') {
      rmSync(resolveContainedPath(directory, DIRECTIVES_DIR, set), {
        recursive: true,
        force: true,
      });
      return undefined;
    }
    if (!current) throw new Error('Directive set has no binding');
    binding = { ...current, enabled: op === 'on' };
    return binding;
  });
  if (!updated)
    throw new Error('Directive set is unavailable or its binding lock is held');
  return { ...summary, status: 'ok', op, binding };
}

/** Inspect a set that exists, failing as the other operations do when it is gone. */
function requireInspection(root: string, set: string): DirectiveInspection {
  const inspection = inspectDirectiveSet(root, set);
  if (!inspection) throw new Error('Directive set does not exist');
  return inspection;
}
