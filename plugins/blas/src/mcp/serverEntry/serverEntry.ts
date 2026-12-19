#!/usr/bin/env node
import { LOG_PREFIX } from '../../constants/plugin.js';
import { startServer } from '../server/index.js';

startServer().catch((error: unknown) => {
  console.error(`${LOG_PREFIX} MCP server failed to start:`, error);
  process.exit(1);
});
