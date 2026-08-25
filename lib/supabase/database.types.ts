export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          email: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          website: string | null;
          email: string | null;
          phone: string | null;
          location: string | null;
          industry: string | null;
          business_type: string | null;
          social_links: Json;
          notes: string | null;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          website?: string | null;
          email?: string | null;
          phone?: string | null;
          location?: string | null;
          industry?: string | null;
          business_type?: string | null;
          social_links?: Json;
          notes?: string | null;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          website?: string | null;
          email?: string | null;
          phone?: string | null;
          location?: string | null;
          industry?: string | null;
          business_type?: string | null;
          social_links?: Json;
          notes?: string | null;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contacts: {
        Row: {
          id: string;
          owner_id: string;
          company_id: string | null;
          name: string;
          email: string | null;
          phone: string | null;
          job_title: string | null;
          social_links: Json;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          company_id?: string | null;
          name: string;
          email?: string | null;
          phone?: string | null;
          job_title?: string | null;
          social_links?: Json;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          company_id?: string | null;
          name?: string;
          email?: string | null;
          phone?: string | null;
          job_title?: string | null;
          social_links?: Json;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          owner_id: string;
          company_id: string | null;
          contact_id: string | null;
          source_id: string | null;
          name: string;
          company_name: string | null;
          website: string | null;
          email: string | null;
          phone: string | null;
          location: string | null;
          industry: string | null;
          business_type: string | null;
          social_links: Json;
          services_potentially_needed: string[];
          notes: string | null;
          status: LeadStatus;
          priority: LeadPriority;
          lead_score: number;
          opportunity_score: number;
          opportunity_temperature: OpportunityTemperature;
          created_at: string;
          last_contacted_at: string | null;
          next_followup_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          company_id?: string | null;
          contact_id?: string | null;
          source_id?: string | null;
          name: string;
          company_name?: string | null;
          website?: string | null;
          email?: string | null;
          phone?: string | null;
          location?: string | null;
          industry?: string | null;
          business_type?: string | null;
          social_links?: Json;
          services_potentially_needed?: string[];
          notes?: string | null;
          status?: LeadStatus;
          priority?: LeadPriority;
          lead_score?: number;
          opportunity_score?: number;
          opportunity_temperature?: OpportunityTemperature;
          created_at?: string;
          last_contacted_at?: string | null;
          next_followup_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          company_id?: string | null;
          contact_id?: string | null;
          source_id?: string | null;
          name?: string;
          company_name?: string | null;
          website?: string | null;
          email?: string | null;
          phone?: string | null;
          location?: string | null;
          industry?: string | null;
          business_type?: string | null;
          social_links?: Json;
          services_potentially_needed?: string[];
          notes?: string | null;
          status?: LeadStatus;
          priority?: LeadPriority;
          lead_score?: number;
          opportunity_score?: number;
          opportunity_temperature?: OpportunityTemperature;
          created_at?: string;
          last_contacted_at?: string | null;
          next_followup_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      lead_sources: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          description?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      lead_analysis: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string;
          verified_information: Json;
          ai_inferences: Json;
          prospect_summary: string | null;
          business_problems: string[];
          opportunities: string[];
          recommended_services: string[];
          recommended_offer: string | null;
          recommended_outreach_angle: string | null;
          next_action: string | null;
          analyzed_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id: string;
          verified_information?: Json;
          ai_inferences?: Json;
          prospect_summary?: string | null;
          business_problems?: string[];
          opportunities?: string[];
          recommended_services?: string[];
          recommended_offer?: string | null;
          recommended_outreach_angle?: string | null;
          next_action?: string | null;
          analyzed_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string;
          verified_information?: Json;
          ai_inferences?: Json;
          prospect_summary?: string | null;
          business_problems?: string[];
          opportunities?: string[];
          recommended_services?: string[];
          recommended_offer?: string | null;
          recommended_outreach_angle?: string | null;
          next_action?: string | null;
          analyzed_at?: string;
        };
        Relationships: [];
      };
      lead_scores: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string;
          website_opportunity: number;
          seo_opportunity: number;
          marketing_opportunity: number;
          automation_opportunity: number;
          business_fit: number;
          potential_value: number;
          total_score: number | null;
          calculated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id: string;
          website_opportunity?: number;
          seo_opportunity?: number;
          marketing_opportunity?: number;
          automation_opportunity?: number;
          business_fit?: number;
          potential_value?: number;
          total_score?: number | null;
          calculated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string;
          website_opportunity?: number;
          seo_opportunity?: number;
          marketing_opportunity?: number;
          automation_opportunity?: number;
          business_fit?: number;
          potential_value?: number;
          total_score?: number | null;
          calculated_at?: string;
        };
        Relationships: [];
      };
      opportunities: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          name: string;
          status: OpportunityStatus;
          stage: LeadStatus;
          value: number;
          probability: number;
          expected_close_date: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          name: string;
          status?: OpportunityStatus;
          stage?: LeadStatus;
          value?: number;
          probability?: number;
          expected_close_date?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          name?: string;
          status?: OpportunityStatus;
          stage?: LeadStatus;
          value?: number;
          probability?: number;
          expected_close_date?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      requirements: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          client_id: string | null;
          business_goal: string | null;
          problem: string | null;
          desired_outcome: string | null;
          services_required: string[];
          budget: string | null;
          timeline: string | null;
          target_audience: string | null;
          competitors: string[];
          existing_tools: string[];
          existing_website: string | null;
          existing_marketing: string | null;
          required_integrations: string[];
          technical_requirements: string | null;
          content_requirements: string | null;
          design_requirements: string | null;
          special_instructions: string | null;
          missing_information: string[];
          source_conversation: string | null;
          structured_by_ai: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          client_id?: string | null;
          business_goal?: string | null;
          problem?: string | null;
          desired_outcome?: string | null;
          services_required?: string[];
          budget?: string | null;
          timeline?: string | null;
          target_audience?: string | null;
          competitors?: string[];
          existing_tools?: string[];
          existing_website?: string | null;
          existing_marketing?: string | null;
          required_integrations?: string[];
          technical_requirements?: string | null;
          content_requirements?: string | null;
          design_requirements?: string | null;
          special_instructions?: string | null;
          missing_information?: string[];
          source_conversation?: string | null;
          structured_by_ai?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          client_id?: string | null;
          business_goal?: string | null;
          problem?: string | null;
          desired_outcome?: string | null;
          services_required?: string[];
          budget?: string | null;
          timeline?: string | null;
          target_audience?: string | null;
          competitors?: string[];
          existing_tools?: string[];
          existing_website?: string | null;
          existing_marketing?: string | null;
          required_integrations?: string[];
          technical_requirements?: string | null;
          content_requirements?: string | null;
          design_requirements?: string | null;
          special_instructions?: string | null;
          missing_information?: string[];
          source_conversation?: string | null;
          structured_by_ai?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          opportunity_id: string | null;
          title: string;
          description: string | null;
          status: TaskStatus;
          priority: LeadPriority;
          due_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          opportunity_id?: string | null;
          title: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: LeadPriority;
          due_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          opportunity_id?: string | null;
          title?: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: LeadPriority;
          due_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      followups: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string;
          last_contacted_at: string | null;
          next_contact_at: string;
          followup_count: number;
          response: string | null;
          status: string;
          priority: LeadPriority;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id: string;
          last_contacted_at?: string | null;
          next_contact_at: string;
          followup_count?: number;
          response?: string | null;
          status?: string;
          priority?: LeadPriority;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string;
          last_contacted_at?: string | null;
          next_contact_at?: string;
          followup_count?: number;
          response?: string | null;
          status?: string;
          priority?: LeadPriority;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      interactions: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          contact_id: string | null;
          channel: string;
          direction: string;
          subject: string | null;
          content: string | null;
          occurred_at: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          contact_id?: string | null;
          channel: string;
          direction: string;
          subject?: string | null;
          content?: string | null;
          occurred_at?: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          contact_id?: string | null;
          channel?: string;
          direction?: string;
          subject?: string | null;
          content?: string | null;
          occurred_at?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          channel: string;
          message_type: string;
          subject: string | null;
          body: string;
          personalization_data: Json;
          approved: boolean;
          sent_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          channel: string;
          message_type: string;
          subject?: string | null;
          body: string;
          personalization_data?: Json;
          approved?: boolean;
          sent_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          channel?: string;
          message_type?: string;
          subject?: string | null;
          body?: string;
          personalization_data?: Json;
          approved?: boolean;
          sent_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          company_id: string | null;
          name: string;
          email: string | null;
          phone: string | null;
          status: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          company_id?: string | null;
          name: string;
          email?: string | null;
          phone?: string | null;
          status?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          company_id?: string | null;
          name?: string;
          email?: string | null;
          phone?: string | null;
          status?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          owner_id: string;
          client_id: string | null;
          name: string;
          description: string | null;
          status: ProjectStatus;
          start_date: string | null;
          due_date: string | null;
          budget: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          client_id?: string | null;
          name: string;
          description?: string | null;
          status?: ProjectStatus;
          start_date?: string | null;
          due_date?: string | null;
          budget?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          client_id?: string | null;
          name?: string;
          description?: string | null;
          status?: ProjectStatus;
          start_date?: string | null;
          due_date?: string | null;
          budget?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      project_tasks: {
        Row: {
          id: string;
          owner_id: string;
          project_id: string;
          title: string;
          description: string | null;
          status: TaskStatus;
          priority: LeadPriority;
          due_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          project_id: string;
          title: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: LeadPriority;
          due_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          project_id?: string;
          title?: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: LeadPriority;
          due_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proposals: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          title: string;
          status: ProposalStatus;
          problem: string | null;
          goals: string | null;
          proposed_solution: string | null;
          scope: string | null;
          deliverables: string[];
          timeline: string | null;
          pricing: number;
          terms: string | null;
          next_steps: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          title: string;
          status?: ProposalStatus;
          problem?: string | null;
          goals?: string | null;
          proposed_solution?: string | null;
          scope?: string | null;
          deliverables?: string[];
          timeline?: string | null;
          pricing?: number;
          terms?: string | null;
          next_steps?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          title?: string;
          status?: ProposalStatus;
          problem?: string | null;
          goals?: string | null;
          proposed_solution?: string | null;
          scope?: string | null;
          deliverables?: string[];
          timeline?: string | null;
          pricing?: number;
          terms?: string | null;
          next_steps?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proposal_items: {
        Row: {
          id: string;
          owner_id: string;
          proposal_id: string;
          name: string;
          description: string | null;
          quantity: number;
          unit_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          proposal_id: string;
          name: string;
          description?: string | null;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          proposal_id?: string;
          name?: string;
          description?: string | null;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          owner_id: string;
          client_id: string | null;
          project_id: string | null;
          amount: number;
          currency: string;
          status: string;
          payment_date: string | null;
          reference: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          client_id?: string | null;
          project_id?: string | null;
          amount: number;
          currency?: string;
          status?: string;
          payment_date?: string | null;
          reference?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          client_id?: string | null;
          project_id?: string | null;
          amount?: number;
          currency?: string;
          status?: string;
          payment_date?: string | null;
          reference?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          base_price: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          base_price?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          description?: string | null;
          base_price?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      offers: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          service_ids: string[];
          price: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          service_ids?: string[];
          price?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          description?: string | null;
          service_ids?: string[];
          price?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      activities: {
        Row: {
          id: string;
          owner_id: string;
          lead_id: string | null;
          opportunity_id: string | null;
          type: string;
          title: string;
          description: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          lead_id?: string | null;
          opportunity_id?: string | null;
          type: string;
          title: string;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          lead_id?: string | null;
          opportunity_id?: string | null;
          type?: string;
          title?: string;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      workflows: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          trigger_type: string;
          trigger_config: Json;
          conditions: Json;
          actions: Json;
          enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          trigger_type: string;
          trigger_config?: Json;
          conditions?: Json;
          actions?: Json;
          enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          description?: string | null;
          trigger_type?: string;
          trigger_config?: Json;
          conditions?: Json;
          actions?: Json;
          enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      workflow_runs: {
        Row: {
          id: string;
          owner_id: string;
          workflow_id: string;
          status: WorkflowRunStatus;
          trigger_data: Json;
          result_data: Json;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          workflow_id: string;
          status?: WorkflowRunStatus;
          trigger_data?: Json;
          result_data?: Json;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          workflow_id?: string;
          status?: WorkflowRunStatus;
          trigger_data?: Json;
          result_data?: Json;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      content_items: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          content_type: string;
          status: ContentStatus;
          content: string | null;
          channel: string | null;
          scheduled_at: string | null;
          published_at: string | null;
          tags: string[];
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          content_type: string;
          status?: ContentStatus;
          content?: string | null;
          channel?: string | null;
          scheduled_at?: string | null;
          published_at?: string | null;
          tags?: string[];
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          title?: string;
          content_type?: string;
          status?: ContentStatus;
          content?: string | null;
          channel?: string | null;
          scheduled_at?: string | null;
          published_at?: string | null;
          tags?: string[];
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      analytics_events: {
        Row: {
          id: string;
          owner_id: string;
          event_name: string;
          entity_type: string | null;
          entity_id: string | null;
          value: number | null;
          metadata: Json;
          occurred_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          event_name: string;
          entity_type?: string | null;
          entity_id?: string | null;
          value?: number | null;
          metadata?: Json;
          occurred_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          event_name?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          value?: number | null;
          metadata?: Json;
          occurred_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          id: string;
          owner_id: string;
          key: string;
          value: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          key: string;
          value?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          key?: string;
          value?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
    Enums: {
      content_status: ContentStatus;
      lead_priority: LeadPriority;
      lead_status: LeadStatus;
      opportunity_status: OpportunityStatus;
      opportunity_temperature: OpportunityTemperature;
      project_status: ProjectStatus;
      proposal_status: ProposalStatus;
      task_status: TaskStatus;
      workflow_run_status: WorkflowRunStatus;
    };
    CompositeTypes: {};
  };
};

export type ContentStatus =
  | "IDEA"
  | "DRAFT"
  | "REVIEW"
  | "SCHEDULED"
  | "PUBLISHED"
  | "ARCHIVED";

export type LeadPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type LeadStatus =
  | "NEW"
  | "RESEARCHING"
  | "QUALIFIED"
  | "CONTACTED"
  | "RESPONDED"
  | "DISCOVERY"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "WON"
  | "LOST"
  | "NURTURE";

export type OpportunityStatus = "OPEN" | "WON" | "LOST" | "ON_HOLD";

export type OpportunityTemperature = "HOT" | "WARM" | "NURTURE" | "LOW";

export type ProjectStatus =
  | "ONBOARDING"
  | "PLANNING"
  | "DESIGN"
  | "DEVELOPMENT"
  | "REVIEW"
  | "DELIVERY"
  | "COMPLETED"
  | "ON_HOLD";

export type ProposalStatus =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";

export type WorkflowRunStatus =
  | "PENDING"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";
