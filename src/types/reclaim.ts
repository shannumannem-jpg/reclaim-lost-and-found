export type ReportType = 'lost' | 'found';

export type CategoryId =
  | 'bags'
  | 'bottles'
  | 'keys'
  | 'glasses'
  | 'electronics'
  | 'umbrella'
  | 'other';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type MatchConfidence = 'strong' | 'worth_checking' | 'low';

export type RecoveryStage =
  | 'possible_match'
  | 'ownership_check'
  | 'handoff_planned'
  | 'returned'
  | 'cancelled';

export interface VerificationQuestion {
  id: string;
  prompt: string;
  expectedClue: string;
}

export interface ReportItem {
  id: string;
  code: string;
  type: ReportType;
  title: string;
  category: CategoryId;
  color: string;
  brandOrMaterial: string;
  visibleFeatures: string[];
  description: string;
  approxArea: string;
  areaZone: string;
  dateLabel: string;
  isoDate: string;
  timeOfDay: TimeOfDay;
  photoUrl?: string;
  photoAlt: string;
  privateClues: string[];
  verificationQuestions: VerificationQuestion[];
  reporterAlias: string;
  createdAtLabel: string;
  withheldSummary: string;
  notifyOnMatch?: boolean;
}

export interface MatchSignal {
  label: string;
  detail: string;
  strength: 'high' | 'medium' | 'low';
}

export interface MatchResult {
  item: ReportItem;
  score: number;
  confidence: MatchConfidence;
  summary: string;
  signals: MatchSignal[];
  cautionNote: string;
}

export interface ClaimAnswer {
  questionId: string;
  prompt: string;
  answer: string;
}

export interface SafeMessage {
  id: string;
  sender: 'claimant' | 'finder' | 'system';
  authorLabel: string;
  text: string;
  timeLabel: string;
}

export interface HandoffPlan {
  spotName: string;
  spotNote: string;
  dateLabel: string;
  timeWindow: string;
  agreedByClaimant: boolean;
  agreedByFinder: boolean;
}

export interface ClaimCase {
  id: string;
  targetReportId: string;
  sourceReportId?: string;
  stage: RecoveryStage;
  answers: ClaimAnswer[];
  extraProof: string;
  finderDecision: 'pending' | 'approved' | 'needs_clarification' | 'declined';
  messages: SafeMessage[];
  handoff?: HandoffPlan;
  flaggedReason?: string;
  updatedAtLabel: string;
}

export type ViewRoute =
  | { name: 'home' }
  | { name: 'report-lost' }
  | { name: 'report-found' }
  | {
      name: 'search';
      initialQuery?: string;
      initialType?: ReportType | 'all';
      initialCategory?: CategoryId | 'all';
      sourceReportId?: string;
      justSubmitted?: boolean;
    }
  | { name: 'item-detail'; itemId: string; sourceReportId?: string }
  | { name: 'ownership-check'; itemId: string; sourceReportId?: string; caseId?: string }
  | { name: 'recovery'; caseId: string };
