import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { createServer } from './createServer.js';

/**
 * Connect the server to stdio.
 *
 * @returns Resolves once connected; a connection failure propagates to the entry point.
 */
export async function startServer(): Promise<void> {
  await createServer().connect(new StdioServerTransport());
}
