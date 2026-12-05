import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import {
  DIRECTIVE_HISTORY_KINDS,
  DIRECTIVE_ORIGINS,
} from '../../../constants/directives.js';
import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { ToolName } from '../../../constants/toolNames.js';
import { WORKFLOW_SKILLS } from '../../../constants/workflowChain.js';
import { VERSION } from '../../../version.js';
import { handleGates } from '../../tools/gates/index.js';
import type { RuntimeInput } from '../../tools/runtime/index.js';
import { handleRuntime } from '../../tools/runtime/index.js';
import { handleSettings } from '../../tools/settings/index.js';
import { wrapHandler } from '../serialization/wrapHandler.js';

/**
 * Assemble the seiri MCP server.
 *
 * Three tools, all about state: which rules are deployed, where the dial
 * sits, and whether task gates are met. There is deliberately no tool for
 * reading, searching or analysing code — the harness already provides those,
 * and every schema registered here is context spent whether called or not.
 *
 * Tool name is `runtime`; the participation state machine it drives is
 * `workflow` (`core/sessionSignals/workflow`), which the `Workflow <task>`
 * ACK reports.
 */
export function createServer(): McpServer {
  const server = new McpServer({ name: PLUGIN_NAME, version: VERSION });

  server.registerTool(
    ToolName.SETTINGS,
    {
      description:
        'Unified seiri settings surface. action: open opens the browser page and waits for saved | closed | pending; prefer open when a browser is available. Other actions provide the headless fallback for status, manifest, plan, sync. Never call from a session hook.',
      inputSchema: {
        action: z
          .enum(['open', 'status', 'manifest', 'plan', 'sync'])
          .describe(
            'Settings action to perform. open starts or resumes the browser settings page. plan previews the same change sync would apply.',
          ),
        project_root: z
          .string()
          .optional()
          .describe('Absolute path of the target workspace root.'),
        wait_seconds: z
          .number()
          .optional()
          .describe('Bounded wait for the save event (default 300, max 600).'),
        selections: z
          .record(z.string(), z.boolean())
          .nullish()
          .describe(
            'Rule id to opt-in flag; required for plan and sync. An id left out counts as opted out, which removes its deployed file.',
          ),
        resync: z
          .array(z.string())
          .nullish()
          .describe(
            'Rule ids whose local edits may be discarded. Drifted rules not listed here keep their edits and are reported instead.',
          ),
        revision: z
          .string()
          .nullish()
          .describe(
            'Optional opaque revision returned by plan. A sync carrying a stale revision is skipped so newer user edits are not overwritten.',
          ),
      },
    },
    wrapHandler(handleSettings),
  );

  server.registerTool(
    ToolName.GATES,
    {
      description:
        'Task gate ledgers under .seiri/tasks/<task>/gates.md. status (counts, next unmet gate with its CHECK verbatim, ABANDON list, met_by_agent, all_met) | abandon (append an ABANDON line — reason required) | record (manual gates only: a gate with a CHECK is proven by running that CHECK in Bash, where the PostToolUse hook records evidence). Reads and writes the ledger only — never runs a command, never creates a ledger (write-plan does), never call from a session hook.',
      inputSchema: {
        action: z
          .enum(['status', 'abandon', 'record'])
          .describe('Ledger action to perform.'),
        project_root: z
          .string()
          .optional()
          .describe('Absolute path of the target workspace root.'),
        task: z.string().nullish().describe('kebab-case task directory name'),
        gate_id: z.string().nullish().describe('G<n>'),
        reason: z
          .string()
          .nullish()
          .describe('abandon only; refused when empty'),
        evidence: z
          .string()
          .nullish()
          .describe(
            'record only; what you observed — refused for gates with a CHECK',
          ),
      },
    },
    wrapHandler(handleGates),
  );

  server.registerTool(
    ToolName.RUNTIME,
    {
      description:
        'Seiri workflow participation, intervention dial, and local directive sets. Call a participation action (step, start, resume, pause, finish) only from inside the seiri skill that owns it, after invoking that skill; the skill states when and how. dial reads or moves the intervention valve.',
      inputSchema: {
        action: z
          .enum([
            'step',
            'start',
            'resume',
            'pause',
            'finish',
            'dial',
            'directives',
          ])
          .describe(
            'Participation transition, dial control, or directive management.',
          ),
        project_root: z
          .string()
          .describe(
            'Absolute workspace root; never the MCP server working directory.',
          ),
        task: z
          .string()
          .optional()
          .describe(
            'Kebab-case task name. Required for participation actions.',
          ),
        step: z
          .enum(WORKFLOW_SKILLS)
          .optional()
          .describe(
            'The seiri skill this call runs inside. Required for step.',
          ),
        intent: z
          .enum(['change', 'review'])
          .optional()
          .describe(
            'Required for start and resume; derived from the step otherwise.',
          ),
        dial_op: z
          .enum(['get', 'set', 'clear'])
          .nullish()
          .describe(
            'For dial, default get. set stores a session override; clear drops it.',
          ),
        intervention: z
          .enum(['off', 'advisory', 'standard', 'strict'])
          .nullish()
          .describe('Dial position for dial_op set.'),
        directives_op: z
          .enum(['bind', 'on', 'off', 'status', 'remove', 'append', 'close'])
          .optional()
          .describe(
            'Required for directives. bind connects a set on native PostToolUse; append adds one line to a log; close ends a retrospective.',
          ),
        set: z
          .string()
          .optional()
          .describe('Kebab-case directive set for directives.'),
        scope: z
          .enum(['session', 'all'])
          .optional()
          .describe('Audience for bind. Default: session.'),
        log: z
          .enum(['notepad', 'history'])
          .optional()
          .describe('Record to extend for append.'),
        text: z
          .string()
          .optional()
          .describe(
            'Entry for append; nonblank, at most 4096 characters; shorten or split a longer one.',
          ),
        kind: z
          .enum(DIRECTIVE_HISTORY_KINDS)
          .optional()
          .describe('History line kind; required for append to history.'),
        origin: z
          .enum(DIRECTIVE_ORIGINS)
          .optional()
          .describe('Notepad line source for append; optional.'),
        through: z
          .string()
          .optional()
          .describe(
            'Latest notepad time close clears, as 2026-05-06T07:08:09.010Z.',
          ),
        user_confirmed: z
          .boolean()
          .optional()
          .describe('Set only after the user approved dropping user rules.'),
      },
    },
    wrapHandler((input: RuntimeInput) => handleRuntime(input, Date.now())),
  );
  return server;
}
