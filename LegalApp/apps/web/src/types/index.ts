// ─── Core Domain Types ────────────────────────────────────────────────────────

export type UserRole =
  | "super_admin"
  | "tenant_admin"
  | "attorney"
  | "investigator"
  | "compliance_officer"
  | "paralegal"
  | "auditor"
  | "police_officer"
  | "judge"
  | "client";

export type TenantType =
  | "law_firm"
  | "government_agency"
  | "police_department"
  | "cybercrime_unit"
  | "corporate_legal"
  | "compliance_team"
  | "arbitration_firm"
  | "judiciary"
  | "investigation_agency";

export type CaseStatus =
  | "active"
  | "pending"
  | "hearing_scheduled"
  | "under_review"
  | "closed"
  | "archived"
  | "appeal";

export type EvidenceType =
  | "document"
  | "image"
  | "video"
  | "audio"
  | "email"
  | "whatsapp"
  | "mobile_backup"
  | "network_log"
  | "financial_record"
  | "social_media"
  | "cctv_footage"
  | "forensic_report";

export type EvidenceStatus =
  | "uploaded"
  | "processing"
  | "analyzed"
  | "verified"
  | "flagged"
  | "admitted"
  | "rejected";

export type InvestigationStatus =
  | "open"
  | "active"
  | "under_analysis"
  | "report_generated"
  | "closed";

export type ComplianceFramework =
  | "DPDP"
  | "AML"
  | "SEBI"
  | "RBI"
  | "IRDAI"
  | "IT_ACT"
  | "POCSO"
  | "IPC"
  | "CrPC"
  | "PMLA";

// ─── User & Auth Types ────────────────────────────────────────────────────────

export interface User {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  barCouncilId?: string;
  designation?: string;
  department?: string;
  mfaEnabled: boolean;
  lastLogin: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  type: TenantType;
  domain: string;
  logoUrl?: string;
  plan: "starter" | "professional" | "enterprise" | "government";
  activeUsers: number;
  storageUsedGB: number;
  storageQuotaGB: number;
  features: string[];
  createdAt: string;
  isActive: boolean;
}

// ─── Case Management Types ────────────────────────────────────────────────────

export interface LegalCase {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  status: CaseStatus;
  priority: "critical" | "high" | "medium" | "low";
  caseType:
    | "civil"
    | "criminal"
    | "arbitration"
    | "investigation"
    | "compliance"
    | "corporate";
  court?: string;
  filingDate: string;
  nextHearingDate?: string;
  assignedAttorneys: User[];
  clients: ClientInfo[];
  evidenceCount: number;
  documentsCount: number;
  tasksCount: number;
  aiRiskScore: number;
  tags: string[];
  jurisdictions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ClientInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization?: string;
  type: "individual" | "corporation" | "government";
}

export interface Hearing {
  id: string;
  caseId: string;
  date: string;
  time: string;
  court: string;
  judge?: string;
  type: "preliminary" | "evidence" | "arguments" | "judgment" | "bail";
  status: "scheduled" | "completed" | "adjourned" | "cancelled";
  notes?: string;
  aiSummary?: string;
  nextDate?: string;
}

// ─── eDiscovery Types ─────────────────────────────────────────────────────────

export interface DiscoveryDocument {
  id: string;
  projectId: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  custodian: string;
  dateCreated: string;
  dateReceived: string;
  status: "ingesting" | "processing" | "review" | "produced" | "withheld";
  aiRelevanceScore: number;
  aiPrivilegeScore: number;
  aiSentimentScore: number;
  isHotDocument: boolean;
  isDuplicate: boolean;
  nearDuplicateGroup?: string;
  emailThread?: string;
  tags: string[];
  issues: string[];
  reviewerAssigned?: string;
  reviewStatus: "unreviewed" | "responsive" | "non_responsive" | "privileged" | "needs_review";
  redactionApplied: boolean;
  extractedEntities: ExtractedEntity[];
  ocrText?: string;
}

export interface ExtractedEntity {
  type: "person" | "organization" | "location" | "date" | "money" | "phone" | "email";
  value: string;
  confidence: number;
  positions: Array<{ page: number; x: number; y: number; w: number; h: number }>;
}

export interface DiscoveryProject {
  id: string;
  name: string;
  caseId?: string;
  status: "active" | "processing" | "review" | "production" | "closed";
  totalDocuments: number;
  reviewedDocuments: number;
  responsiveDocuments: number;
  privilegedDocuments: number;
  storageGB: number;
  createdAt: string;
  deadline?: string;
}

// ─── Evidence Types ───────────────────────────────────────────────────────────

export interface DigitalEvidence {
  id: string;
  caseId?: string;
  investigationId?: string;
  fileName: string;
  fileType: EvidenceType;
  fileSizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  status: EvidenceStatus;
  hash: { md5: string; sha256: string; sha512: string };
  blockchainTxId?: string;
  chainOfCustody: CustodyEvent[];
  metadata: EvidenceMetadata;
  aiAnalysis?: EvidenceAIAnalysis;
  tags: string[];
  isAdmissible?: boolean;
  courtReferenceId?: string;
}

export interface CustodyEvent {
  id: string;
  action: "collected" | "transferred" | "analyzed" | "produced" | "returned";
  performedBy: string;
  timestamp: string;
  location?: string;
  notes?: string;
  signature: string;
}

export interface EvidenceMetadata {
  deviceModel?: string;
  serialNumber?: string;
  gpsCoordinates?: { lat: number; lng: number; altitude?: number };
  captureDateTime?: string;
  ipAddress?: string;
  macAddress?: string;
  hashVerified: boolean;
  exifData?: Record<string, string>;
}

export interface EvidenceAIAnalysis {
  summary: string;
  keyFindings: string[];
  entities: ExtractedEntity[];
  riskLevel: "critical" | "high" | "medium" | "low";
  classificationTags: string[];
  faceDetected?: boolean;
  deepfakeConfidence?: number;
  textExtracted?: string;
  audioTranscript?: string;
  objectsDetected?: string[];
  sentimentScore?: number;
  analysisCompletedAt: string;
}

// ─── Investigation Types ──────────────────────────────────────────────────────

export interface Investigation {
  id: string;
  title: string;
  description: string;
  status: InvestigationStatus;
  type:
    | "cybercrime"
    | "financial_fraud"
    | "corporate"
    | "criminal"
    | "compliance"
    | "intelligence";
  priority: "critical" | "high" | "medium" | "low";
  assignedInvestigators: string[];
  subjects: Subject[];
  evidenceLinks: string[];
  riskScore: number;
  aiInsights: string[];
  startDate: string;
  targetDate?: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  type: "individual" | "organization" | "ip_address" | "account" | "vehicle";
  identifiers: Record<string, string>;
  riskScore: number;
  connections: Connection[];
  tags: string[];
}

export interface Connection {
  subjectId: string;
  relationshipType: string;
  strength: number;
  evidenceCount: number;
  lastSeen: string;
}

// ─── AI Types ────────────────────────────────────────────────────────────────

export interface AIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  citations?: LegalCitation[];
  confidence?: number;
  sources?: string[];
}

export interface LegalCitation {
  id: string;
  title: string;
  court: string;
  year: number;
  citation: string;
  relevanceScore: number;
  snippet: string;
  url?: string;
}

export interface AISearchResult {
  id: string;
  title: string;
  court: string;
  year: number;
  citation: string;
  summary: string;
  relevanceScore: number;
  keyPoints: string[];
  fullTextUrl?: string;
}

// ─── Compliance Types ─────────────────────────────────────────────────────────

export interface ComplianceControl {
  id: string;
  framework: ComplianceFramework;
  controlId: string;
  title: string;
  description: string;
  status: "compliant" | "non_compliant" | "partial" | "not_applicable" | "under_review";
  riskLevel: "critical" | "high" | "medium" | "low";
  lastAssessedAt?: string;
  nextReviewDate?: string;
  assignedTo?: string;
  evidence: string[];
  aiRecommendations: string[];
}

// ─── Dashboard Types ──────────────────────────────────────────────────────────

export interface DashboardMetrics {
  activeCases: number;
  activeInvestigations: number;
  pendingEvidenceReview: number;
  complianceScore: number;
  discoveryDocumentsPending: number;
  upcomingHearings: number;
  aiInsightsGenerated: number;
  criticalAlerts: number;
  storageUsedGB: number;
  teamMembers: number;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type:
    | "hearing"
    | "evidence"
    | "document"
    | "communication"
    | "transaction"
    | "alert"
    | "milestone";
  severity?: "critical" | "high" | "medium" | "low" | "info";
  linkedEntities: string[];
  source: string;
}

// ─── Notification Types ───────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type:
    | "hearing_reminder"
    | "evidence_alert"
    | "ai_insight"
    | "compliance_breach"
    | "task_assigned"
    | "document_ready"
    | "critical_finding";
  title: string;
  message: string;
  priority: "critical" | "high" | "medium" | "low";
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  linkedCaseId?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface FilterOptions {
  search?: string;
  status?: string[];
  priority?: string[];
  dateFrom?: string;
  dateTo?: string;
  assignedTo?: string[];
  tags?: string[];
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
