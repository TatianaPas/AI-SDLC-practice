export type Organization = {
  id: number;
  name: string;
  website?: string;
  industry?: string;
  notes?: string;
  contacts?: Contact[];
  deals?: Deal[];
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
};
