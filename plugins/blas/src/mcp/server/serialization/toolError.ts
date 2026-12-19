import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/**
 * Wrap a thrown error as a tool result the model can act on.
 *
 * @param error - Anything thrown; an `Error` contributes its message.
 * @returns An error result holding the message as text.
 */
export function toolError(error: unknown): CallToolResult {
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: error instanceof Error ? error.message : String(error),
      },
    ],
  };
}
