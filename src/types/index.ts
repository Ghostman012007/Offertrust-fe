export type UserRole = 
  | 'CANDIDATE' 
  | 'HR' 
  | 'COMPANY_ADMIN' 
  | 'PLACEMENT_COORDINATOR' 
  | 'SUPER_ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  organizationId?: string | null;
  institutionId?: string | null;
  organization?: {
    id: string;
    legalName: string;
    verificationStatus: string;
    verifiedDomains: string;
    isBlacklisted: boolean;
  };
}

export interface Offer {
  id: string;
  uniqueOfferCode: string;
  candidateId: string;
  organizationId: string;
  roleTitle: string;
  location: string;
  ctcTotalInr: number | null;
  fixedPayInr: number | null;
  variablePayInr: number | null;
  joiningBonusInr?: number | null;
  esopsInr?: number | null;
  ctcNote?: string;
  documentKey?: string | null;
  documentSha256?: string | null;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
  candidateStatus: 'OFFERED' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN' | 'JOINED';
  aiFraudScore: number;
  aiFlagsJson?: string | null;
  createdAt: string;
  organization: {
    id?: string;
    legalName: string;
    verificationStatus?: string;
    isBlacklisted?: boolean;
  };
  candidate?: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface ConsentGrant {
  id: string;
  candidateId: string;
  offerId: string;
  requestingHrId: string;
  requestingOrgId: string;
  status: 'PENDING' | 'APPROVED' | 'DENIED' | 'REVOKED' | 'EXPIRED';
  scopeJson: string;
  purposeNote: string;
  grantedAt?: string;
  expiresAt?: string;
  revokedAt?: string;
  createdAt: string;
  requestingOrg: {
    id: string;
    legalName: string;
  };
  requestingHr?: {
    fullName: string;
    email: string;
  };
  offer?: {
    id?: string;
    uniqueOfferCode: string;
    roleTitle: string;
    organization?: {
      legalName: string;
    };
  };
}

export interface FraudReport {
  id: string;
  reporterId: string;
  targetType: 'CANDIDATE' | 'HR' | 'COMPANY' | 'OFFER';
  targetId: string;
  category: 'FAKE_OFFER' | 'SALARY_TAMPERING' | 'IMPERSONATION' | 'GHOSTING_RETRACT';
  description: string;
  evidenceKeys: string;
  status: 'OPEN' | 'UNDER_INVESTIGATION' | 'CONFIRMED' | 'DISMISSED';
  decisionReason?: string;
  decidedAt?: string;
  createdAt: string;
  reporter: {
    fullName: string;
    email: string;
    role: string;
  };
}

export interface BlacklistEntry {
  id: string;
  entityType: string;
  entityId: string;
  activeStatus: 'ACTIVE' | 'UNDER_APPEAL' | 'OVERTURNED';
  reasonSummary: string;
  appealText?: string;
  appealDecisionNote?: string;
  createdAt: string;
  fraudReport?: FraudReport;
}
