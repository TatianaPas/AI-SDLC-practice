export type Organization = {
  id: number;
  name: string;
  website?: string;
  industry?: string;
  notes?: string;
  contacts?: Contact[];
  deals?: Deal[];
  added_by_id?: string;
  added_by_name?: string;
};

export type Contact = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  job_title?: string;
  organization_id?: number;
  organization_name?: string;
  organization?: Organization;
  status: "Lead" | "Qualified" | "Customer";
  added_by_name?: string;
};

export type Deal = {
  id: number;
  name: string;
  organization_id: number;
  organization_name?: string;
  contact_id?: number;
  stage: "New" | "Qualified" | "Proposal" | "Negotiation" | "Won" | "Lost";
  value: number;
  probability: number;
  expected_close_date: string;
  actual_close_date?: string;
  position: number;
  late?: boolean;
  added_by_name?: string;
};

export type Activity = {
  id: number;
  type: "Note" | "Call" | "Email";
  contact_id?: number;
  deal_id?: number;
  description: string;
  happened_at: string;
  follow_up_date?: string;
  done: boolean;
  kind?: "activity";
  added_by_name?: string;
};

export type SearchResult = {
  type: "organization" | "contact" | "deal";
  id: number;
  name: string;
};

export type DeletePreview = {
  name: string;
  counts: Record<string, number>;
};

export type TimelineItem =
  | (Activity & {
      kind: "activity";
      changed_at?: string;
      text?: undefined;
    })
  | {
      kind: "stage";
      id?: number;
      changed_at: string;
      text: string;
      description?: undefined;
      type?: undefined;
      follow_up_date?: undefined;
      done?: undefined;
      happened_at?: undefined;
    };

export type ContactDetail = Contact & {
  deals?: Deal[];
  timeline?: TimelineItem[];
};

export type DealDetail = Deal & {
  organization?: Organization;
  contact?: Contact;
  timeline?: TimelineItem[];
};

export type DashboardData = {
  current_month: string;
  monthly_revenue: number[];
  monthly_won_counts: number[];
  months: string[];
  won_revenue: number;
  won_deals: number;
  open_pipeline_value: number;
  weighted_pipeline_value: number;
  late_deals: number;
  funnel: Record<Deal["stage"], number>;
  followups: Activity[];
};

export type PipelineColumn = {
  stage: Deal["stage"];
  open_value: number;
  weighted_value: number;
  cards: Deal[];
};
