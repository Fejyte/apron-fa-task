export type BusinessType = 'Company' | 'Sole Trader' | 'Charity';

export interface ApplicantDetails {
  firstName: string;
  lastName: string;
  dob: string;
  vatNumber?: string;
}

export interface Address {
  addressLine1: string;
  city: string;
  postcode: string;
}

export interface PlatformLink {
  platform: string;
  url: string;
}

export interface ApplicationData {
  businessType: BusinessType | null;
  applicantDetails: ApplicantDetails | null;
  residentialAddress: Address | null;
  businessCategory: string | null;
  businessSubcategory: string | null;
  description: string | null;
  annualTurnover: string | null;
  sendMoneyCountries: string[];
  monthlyVolume: string | null;
  platforms: PlatformLink[];
}

export type GateStatus = 'match' | 'mismatch' | 'not_found' | 'error' | 'pending';

export interface Gate1Result {
  status: GateStatus;
  hmrcAddress?: Address;
  submittedAddress?: Address;
}

export interface PlatformResult {
  platform: string;
  url: string;
  passed: boolean;
  reason: string;
  ageStatus: 'confirmed' | 'unconfirmed' | 'failed' | 'unavailable';
  accountAgeProxy: string | null;
  lastActivity: string | null;
  rawSignals: any;
}

export interface Gate2Result {
  tier: 'high' | 'medium' | 'none';
  passCount: number;
  results: PlatformResult[];
}

export interface Gate3Result {
  outcome: 'accept' | 'manual_review' | 'reject';
  confidence: 'high' | 'medium' | 'low';
  flags: string[];
  analystBrief: string;
  resolvedAt?: 'gate_1' | 'gate_2' | 'gate_3';
}
