"use server";

import { updateLeadOpportunity } from "@/lib/data/opportunities";
import type { PipelineStage } from "@/lib/data/pipeline";

export async function movePipelineOpportunityAction(
  opportunityId: string,
  stage: PipelineStage,
) {
  return updateLeadOpportunity(opportunityId, {
    stage,
  });
}
