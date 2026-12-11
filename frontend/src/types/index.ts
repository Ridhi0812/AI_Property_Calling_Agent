
export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
}

export interface Campaign {
  id: number;
  name: string;
  property_location?: string | null;
  property_type?: string | null;
  property_details?: string | null;
  budget?: string | null;
  status: string;
  created_at?: string;
}

export interface Lead {
  id: number;
  campaign_id: number;
  name?: string | null;
  phone: string;
  consent_status: string;
  status: string;
  budget?: string | null;
  preferred_location?: string | null;
  property_type?: string | null;
  required_sqft?: number | null;
  buying_timeline?: string | null;
  purpose?: string | null;
  notes?: string | null;
  do_not_call: boolean;
  call_attempts: number;
}

export interface Call {
  id: number;
  lead_id: number;
  campaign_id: number;
  status: string;
  outcome?: string | null;
  transcript?: string | null;
  duration_seconds?: number;
  created_at?: string;
}

export interface DashboardStats {
  campaigns: number;
  total_leads: number;
  interested: number;
  not_interested: number;
  callbacks: number;
  pending: number;
  unreachable: number;
  calls: number;
}
