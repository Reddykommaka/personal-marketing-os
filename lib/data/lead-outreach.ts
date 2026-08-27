import { createClient } from "@/lib/supabase/server";
import { generateLeadOutreach } from "@/lib/scoring/lead-outreach";
import { createLeadFollowup } from "@/lib/data/lead-followups";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type Lead = Database["public"]["Tables"]["leads"]["Row"];

export async function generateAndSaveLeadOutreach(lead: Lead) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to generate outreach.");
  }

  if (lead.owner_id !== user.id) {
    throw new Error("You are not allowed to generate outreach for this lead.");
  }

  const { data: intelligence, error: intelligenceError } = await supabase
    .from("lead_analysis")
    .select("*")
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id)
    .order("analyzed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (intelligenceError) {
    throw new Error(
      `Failed to load lead intelligence: ${intelligenceError.message}`,
    );
  }

  if (!intelligence) {
    throw new Error(
      "Analyze the lead before generating personalized outreach.",
    );
  }

  const outreach = generateLeadOutreach({
    name: lead.name,
    company_name: lead.company_name,
    website: lead.website,
    email: lead.email,
    phone: lead.phone,
    industry: lead.industry,
    business_type: lead.business_type,
    services_potentially_needed: lead.services_potentially_needed,
    opportunity_score: lead.opportunity_score,
    lead_score: lead.lead_score,
    recommended_services: intelligence.recommended_services,
    recommended_offer: intelligence.recommended_offer,
    recommended_outreach_angle: intelligence.recommended_outreach_angle,
    next_action: intelligence.next_action,
  });

  const drafts = [
    {
      owner_id: user.id,
      lead_id: lead.id,
      channel: "EMAIL",
      message_type: "INITIAL_OUTREACH",
      subject: outreach.email_subject,
      body: outreach.email_body,
      personalization_data: outreach.personalization_data,
      approved: false,
    },
    {
      owner_id: user.id,
      lead_id: lead.id,
      channel: "WHATSAPP",
      message_type: "INITIAL_OUTREACH",
      subject: null,
      body: outreach.whatsapp_body,
      personalization_data: outreach.personalization_data,
      approved: false,
    },
    {
      owner_id: user.id,
      lead_id: lead.id,
      channel: "LINKEDIN",
      message_type: "INITIAL_OUTREACH",
      subject: null,
      body: outreach.linkedin_body,
      personalization_data: outreach.personalization_data,
      approved: false,
    },
    {
      owner_id: user.id,
      lead_id: lead.id,
      channel: outreach.recommended_channel,
      message_type: "FOLLOW_UP",
      subject: null,
      body: outreach.followup_body,
      personalization_data: outreach.personalization_data,
      approved: false,
    },
  ];

  const { data, error } = await supabase
    .from("messages")
    .insert(drafts)
    .select();

  if (error) {
    throw new Error(`Failed to save outreach drafts: ${error.message}`);
  }

  const followupResult = await createLeadFollowup(lead.id, 3);

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "OUTREACH_GENERATED",
    title: "Outreach drafts generated",
    description: "Personalized outreach drafts were generated for the lead.",
    metadata: {
      recommended_channel: outreach.recommended_channel,
      draft_count: data.length,
      first_action: outreach.first_action,
    },
  });

  if (followupResult.created) {
    await createActivity({
      lead_id: lead.id,
      opportunity_id: null,
      type: "FOLLOWUP_SCHEDULED",
      title: "Follow-up scheduled",
      description: "A follow-up was scheduled after outreach generation.",
      metadata: {
        next_contact_at: followupResult.followup.next_contact_at,
        followup_count: followupResult.followup.followup_count,
        status: followupResult.followup.status,
        priority: followupResult.followup.priority,
      },
    });
  }

  return {
    drafts: data,
    recommended_channel: outreach.recommended_channel,
    first_action: outreach.first_action,
    followup: followupResult.followup,
  };
}

export async function getLeadOutreach(leadId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view outreach.");
  }

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load outreach drafts: ${error.message}`);
  }

  return data;
}

export async function approveLeadMessage(messageId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to approve outreach.");
  }

  const { data: message, error: messageError } = await supabase
    .from("messages")
    .select("*")
    .eq("id", messageId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (messageError) {
    throw new Error(`Failed to load message: ${messageError.message}`);
  }

  if (!message) {
    throw new Error("Outreach message not found.");
  }

  if (message.sent_at) {
    throw new Error("This message has already been marked as sent.");
  }

  const { data, error } = await supabase
    .from("messages")
    .update({ approved: true })
    .eq("id", messageId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to approve outreach: ${error.message}`);
  }

  if (message.lead_id) {
    await createActivity({
      lead_id: message.lead_id,
      opportunity_id: null,
      type: "OUTREACH_APPROVED",
      title: "Outreach approved",
      description: `${message.channel} outreach was approved for sending.`,
      metadata: {
        message_id: message.id,
        channel: message.channel,
        message_type: message.message_type,
      },
    });
  }

  return data;
}

export async function markLeadMessageSent(messageId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to mark outreach as sent.");
  }

  const { data: message, error: messageError } = await supabase
    .from("messages")
    .select("*")
    .eq("id", messageId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (messageError) {
    throw new Error(`Failed to load message: ${messageError.message}`);
  }

  if (!message) {
    throw new Error("Outreach message not found.");
  }

  if (!message.approved) {
    throw new Error("Approve the outreach before marking it as sent.");
  }

  if (message.sent_at) {
    throw new Error("This message has already been marked as sent.");
  }

  const sentAt = new Date().toISOString();

  const { data, error } = await supabase
    .from("messages")
    .update({ sent_at: sentAt })
    .eq("id", messageId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to mark outreach as sent: ${error.message}`);
  }

  if (message.lead_id) {
    const { error: interactionError } = await supabase
      .from("interactions")
      .insert({
        owner_id: user.id,
        lead_id: message.lead_id,
        contact_id: null,
        channel: message.channel,
        direction: "OUTBOUND",
        subject: message.subject,
        content: message.body,
        occurred_at: sentAt,
        metadata: {
          message_id: message.id,
          message_type: message.message_type,
          manually_confirmed: true,
        },
      });

    if (interactionError) {
      throw new Error(
        `Message was marked sent, but interaction logging failed: ${interactionError.message}`,
      );
    }

    await createActivity({
      lead_id: message.lead_id,
      opportunity_id: null,
      type: "OUTREACH_SENT",
      title: "Outreach marked as sent",
      description: `${message.channel} outreach was confirmed as sent.`,
      metadata: {
        message_id: message.id,
        channel: message.channel,
        message_type: message.message_type,
        sent_at: sentAt,
        manually_confirmed: true,
      },
    });
  }

  return data;
}
