import { ANALYSIS_AXES } from '../../../../../constants/analysisAxes.js';
import {
  FACTS_COMPARISON_NOTHING_COMPARED_CODE,
  FACTS_COMPARISON_NOTHING_COMPARED_NEXT_ACTION,
} from '../../../../../constants/facts.js';
import type { ToolDiagnostic } from '../../../../../types/toolEnvelope.js';

/**
 * Build the diagnostic for a comparison in which no candidate record was compared.
 *
 * @param projectRoot Absolute project root the call was given.
 * @param candidateRecords How many records the candidate carried.
 * @returns A diagnostic that withholds a confirmation from the empty comparison.
 */
export function buildNothingComparedDiagnostic(
  projectRoot: string,
  candidateRecords: number,
): ToolDiagnostic {
  return {
    code: FACTS_COMPARISON_NOTHING_COMPARED_CODE,
    message: `None of the candidate's ${candidateRecords} record(s) reached the comparison, so nothing was confirmed or contradicted.`,
    path: projectRoot,
    affects: ANALYSIS_AXES,
    nextAction: FACTS_COMPARISON_NOTHING_COMPARED_NEXT_ACTION,
  };
}
