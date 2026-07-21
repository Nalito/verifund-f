export type CampaignCategory =
  | "HEALTH"
  | "EDUCATION"
  | "EMERGENCY"
  | "BUSINESS"
  | "COMMUNITY"
  | "DISASTER_RELIEF"
  | "RELIGION"
  | "OTHER";

export type CampaignStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "REJECTED";

export interface Campaign {
  id: string;
  name: string;
  campaignTitle: string;
  images: string[];
  story: string;
  amountNeeded: number;
  amountRaised: number;
  amountSpent: number;
  category: CampaignCategory;
  supportingDocuments: string[];
  verificationDeadline: string;
  location: string;
  status: CampaignStatus;
  createdAt: string;
}
