import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { PROJECT_ROOT_ARG_DESCRIPTION } from '@ogham/cross-platform';
import { z } from 'zod';

import { LEVELS } from '../../../constants/levels.js';
import { PLUGIN_NAME } from '../../../constants/plugin.js';
import { ToolName } from '../../../constants/toolNames.js';
import { VERSION } from '../../../version.js';
import { handleSettings } from '../../tools/index.js';
import { wrapHandler } from '../serialization/wrapHandler.js';

/**
 * Assemble the blas MCP server.
 *
 * One tool: the settings surface. There is deliberately no tool for reading,
 * searching or analysing text — the host provides those, and every schema
 * registered here is context spent whether or not it is called.
 *
 * @returns A server with the settings tool registered and not yet connected.
 */
export function createServer(): McpServer {
  const server = new McpServer({ name: PLUGIN_NAME, version: VERSION });

  server.registerTool(
    ToolName.SETTINGS,
    {
      description:
        'Unified blas settings surface. action: open opens the browser page and waits for saved | closed | pending; prefer open when a browser is available. status, manifest, plan and sync are the headless fallback. plan previews the rule file sync would write; sync requires the revision plan returned.',
      inputSchema: {
        action: z
          .enum(['open', 'status', 'manifest', 'plan', 'sync'])
          .describe(
            'Settings action to perform. open starts or resumes the browser settings page. plan previews the same change sync would apply.',
          ),
        project_root: z
          .string()
          .optional()
          .describe(PROJECT_ROOT_ARG_DESCRIPTION),
        wait_seconds: z
          .number()
          .optional()
          .describe(
            'open only: bounded wait for the save event (default 300, max 600).',
          ),
        scope: z
          .enum(['user', 'project'])
          .nullish()
          .describe(
            'plan and sync: scope to deploy to and store the choices in; required.',
          ),
        level: z
          .enum(LEVELS)
          .nullish()
          .describe('plan and sync: revision level; required.'),
        tastes: z
          .array(z.string())
          .nullish()
          .describe(
            'plan and sync: taste keys from the manifest; required, and an empty array selects none.',
          ),
        revision: z
          .string()
          .nullish()
          .describe(
            'sync: revision returned by plan; required. A stale revision writes nothing.',
          ),
      },
    },
    wrapHandler(handleSettings),
  );

  return server;
}
