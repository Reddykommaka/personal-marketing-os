import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database, Json } from "@/lib/supabase/database.types";

type Workflow =
  Database["public"]["Tables"]["workflows"]["Row"];

type WorkflowRunInsert =
  Database["public"]["Tables"]["workflow_runs"]["Insert"];

type WorkflowRunStatus =
  Database["public"]["Enums"]["workflow_run_status"];

export type AutomationEvent = {
  type: string;
  data: Record<string, unknown>;
};

type AutomationAction = {
  type?: string;
  title?: string;
  description?: string | null;
  metadata?: Record<string, unknown>;
};

type AutomationCondition = {
  field?: string;
  operator?: string;
  value?: unknown;
};

function toJson(value: unknown): Json {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => toJson(item));
  }

  if (typeof value === "object") {
    const result: Record<string, Json> = {};

    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      result[key] = toJson(item);
    }

    return result;
  }

  return String(value);
}

function matchesConditions(
  conditions: unknown,
  event: AutomationEvent,
) {
  if (!Array.isArray(conditions) || conditions.length === 0) {
    return true;
  }

  return conditions.every((condition) => {
    if (
      !condition ||
      typeof condition !== "object" ||
      Array.isArray(condition)
    ) {
      return true;
    }

    const item = condition as AutomationCondition;

    if (!item.field) {
      return true;
    }

    const actualValue = event.data[item.field];

    switch (item.operator) {
      case "equals":
      case "eq":
        return actualValue === item.value;

      case "not_equals":
      case "neq":
        return actualValue !== item.value;

      case "contains":
        return String(actualValue ?? "")
          .toLowerCase()
          .includes(String(item.value ?? "").toLowerCase());

      case "not_contains":
        return !String(actualValue ?? "")
          .toLowerCase()
          .includes(String(item.value ?? "").toLowerCase());

      case "exists":
        return (
          actualValue !== undefined &&
          actualValue !== null
        );

      case "not_exists":
        return (
          actualValue === undefined ||
          actualValue === null
        );

      case "greater_than":
      case "gt":
        return (
          Number(actualValue) > Number(item.value)
        );

      case "greater_than_or_equal":
      case "gte":
        return (
          Number(actualValue) >= Number(item.value)
        );

      case "less_than":
      case "lt":
        return (
          Number(actualValue) < Number(item.value)
        );

      case "less_than_or_equal":
      case "lte":
        return (
          Number(actualValue) <= Number(item.value)
        );

      default:
        return true;
    }
  });
}

function getActions(workflow: Workflow): AutomationAction[] {
  if (!Array.isArray(workflow.actions)) {
    return [];
  }

  const actions = workflow.actions.filter((action) => {
    if (
      !action ||
      typeof action !== "object" ||
      Array.isArray(action)
    ) {
      return false;
    }

    const value = action as Record<string, unknown>;

    return (
      typeof value.type === "string" &&
      value.type.trim().length > 0
    );
  });

  return actions as unknown as AutomationAction[];
}

async function executeAction(
  action: AutomationAction,
  event: AutomationEvent,
  workflow: Workflow,
) {
  const actionType = action.type ?? "ACTIVITY";

  switch (actionType) {
    case "ACTIVITY":
    case "CREATE_ACTIVITY":
    case "LOG_ACTIVITY": {
      await createActivity({
        lead_id:
          typeof event.data.lead_id === "string"
            ? event.data.lead_id
            : null,
        opportunity_id:
          typeof event.data.opportunity_id === "string"
            ? event.data.opportunity_id
            : null,
        type: "AUTOMATION_ACTION",
        title:
          action.title ??
          `${workflow.name} executed`,
        description:
          action.description ??
          `Automation "${workflow.name}" executed an action.`,
        metadata: {
          workflow_id: workflow.id,
          workflow_name: workflow.name,
          action_type: actionType,
          trigger_type: event.type,
          event_data: toJson(event.data),
          action_metadata: toJson(
            action.metadata ?? {},
          ),
        },
      });

      return {
        success: true,
        action_type: actionType,
      };
    }

    case "NOOP":
    case "LOG":
    default:
      return {
        success: true,
        action_type: actionType,
        message:
          "Action recorded. External integrations can be connected to this action type.",
      };
  }
}

async function getMatchingWorkflows(
  event: AutomationEvent,
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(
      "Unable to verify the current user.",
    );
  }

  if (!user) {
    throw new Error(
      "You must be signed in to run automations.",
    );
  }

  const { data, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("owner_id", user.id)
    .eq("enabled", true)
    .eq("trigger_type", event.type);

  if (error) {
    throw new Error(
      `Failed to load matching workflows: ${error.message}`,
    );
  }

  return {
    supabase,
    user,
    workflows: data,
  };
}

export async function runWorkflow(
  workflow: Workflow,
  event: AutomationEvent,
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to run workflows.");
  }

  if (workflow.owner_id !== user.id) {
    throw new Error("You do not have access to this workflow.");
  }

  if (!workflow.enabled) {
    return {
      workflow_id: workflow.id,
      status: "SKIPPED",
      reason: "Workflow is disabled.",
    };
  }

  if (workflow.trigger_type !== event.type) {
    return {
      workflow_id: workflow.id,
      status: "SKIPPED",
      reason: "Trigger type does not match.",
    };
  }

  if (!matchesConditions(workflow.conditions, event)) {
    return {
      workflow_id: workflow.id,
      status: "SKIPPED",
      reason: "Workflow conditions did not match.",
    };
  }

  const startedAt = new Date().toISOString();

  const runStatusRunning =
    "RUNNING" as WorkflowRunStatus;

  const runStatusSuccess =
    "SUCCESS" as WorkflowRunStatus;

  const runStatusFailed =
    "FAILED" as WorkflowRunStatus;

  const runInsert: WorkflowRunInsert = {
    owner_id: user.id,
    workflow_id: workflow.id,
    status: runStatusRunning,
    trigger_data: toJson(event.data),
    result_data: {},
    error_message: null,
    started_at: startedAt,
    completed_at: null,
  };

  const { data: run, error: runError } =
    await supabase
      .from("workflow_runs")
      .insert(runInsert)
      .select()
      .single();

  if (runError) {
    throw new Error(
      `Failed to create workflow run: ${runError.message}`,
    );
  }

  try {
    const actions = getActions(workflow);
    const results: Json[] = [];

    for (const action of actions) {
      const result = await executeAction(
        action,
        event,
        workflow,
      );

      results.push(toJson(result));
    }

    const completedAt = new Date().toISOString();

    const resultData: Json = {
      success: true,
      workflow_id: workflow.id,
      workflow_name: workflow.name,
      trigger_type: event.type,
      actions_total: actions.length,
      actions_executed: results.length,
      results,
    };

    const {
      data: completedRun,
      error: completeError,
    } = await supabase
      .from("workflow_runs")
      .update({
        status: runStatusSuccess,
        result_data: resultData,
        error_message: null,
        completed_at: completedAt,
      })
      .eq("id", run.id)
      .eq("owner_id", user.id)
      .select()
      .single();

    if (completeError) {
      throw new Error(
        `Failed to complete workflow run: ${completeError.message}`,
      );
    }

    await createActivity({
      lead_id:
        typeof event.data.lead_id === "string"
          ? event.data.lead_id
          : null,
      opportunity_id:
        typeof event.data.opportunity_id === "string"
          ? event.data.opportunity_id
          : null,
      type: "WORKFLOW_RUN_COMPLETED",
      title: "Automation completed",
      description:
        `${workflow.name} completed successfully.`,
      metadata: {
        workflow_id: workflow.id,
        workflow_run_id: completedRun.id,
        trigger_type: event.type,
        actions_executed: results.length,
      },
    });

    return completedRun;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown automation error.";

    await supabase
      .from("workflow_runs")
      .update({
        status: runStatusFailed,
        result_data: toJson({
          success: false,
          workflow_id: workflow.id,
          trigger_type: event.type,
        }),
        error_message: message,
        completed_at: new Date().toISOString(),
      })
      .eq("id", run.id)
      .eq("owner_id", user.id);

    await createActivity({
      lead_id:
        typeof event.data.lead_id === "string"
          ? event.data.lead_id
          : null,
      opportunity_id:
        typeof event.data.opportunity_id === "string"
          ? event.data.opportunity_id
          : null,
      type: "WORKFLOW_RUN_FAILED",
      title: "Automation failed",
      description:
        `${workflow.name} failed: ${message}`,
      metadata: {
        workflow_id: workflow.id,
        workflow_run_id: run.id,
        trigger_type: event.type,
        error: message,
      },
    });

    throw new Error(
      `Workflow "${workflow.name}" failed: ${message}`,
    );
  }
}
