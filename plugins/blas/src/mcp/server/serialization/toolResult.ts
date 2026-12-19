import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/**
 * Wrap a handler's return value as a compact JSON tool result.
 *
 * @param value - Any JSON-serializable handler output.
 * @returns A single text content block holding the JSON.
 */
export function toolResult(value: unknown): CallToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(value) }] };
}
