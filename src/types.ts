export type DisciplineTrack = 'human' | 'veterinary' | 'dentistry';

export type ImagingModality =
  | 'CT'
  | 'MRI'
  | 'X-Ray'
  | 'Ultrasound'
  | 'Angiography';

export type BodyRegion =
  | 'Head & Brain'
  | 'Chest & Thorax'
  | 'Abdomen & Pelvis'
  | 'Spine & MSK'
  | 'Cardiac & Vascular'
  | 'Dental & Maxillofacial';

export type StructureCategory = 'Organ' | 'Bone' | 'Vessel' | 'Soft Tissue' | 'Fluid / Air' | 'Neural';

export interface AnatomicalStructure {
  id: string;
  name: string;
  category: StructureCategory;
  /** Percentage coordinate on the image (0–100) */
  x: number;
  y: number;
  /** Optimal slice range where this structure is most visible */
  sliceMin: number;
  sliceMax: number;
  /** Short clinical pearl shown when highlighted */
  description: string;
  normalAppearance: string;
  pathologyNote: string;
  estimatedHU: number;
  /** Optional relative contour polygon points (percent 0–100) */
  regionRadius?: number;
}

export interface PathologyMarker {
  id: string;
  label: string;
  x: number;
  y: number;
  finding: string;
  differential: string;
  severity: 'elevated' | 'critical';
}

export interface CineFrame {
  url: string;
  label: string;
  level: string;
  summary: string;
  isPrimary?: boolean;
}

export interface Study {
  id: string;
  title: string;
  subtitle: string;
  track: DisciplineTrack;
  modality: ImagingModality;
  region: BodyRegion;
  plane: 'Axial' | 'Sagittal' | 'Coronal' | 'PA' | 'Panoramic' | 'Dynamic';
  imageUrl?: string;
  cineFrames?: CineFrame[];
  svgFallbackKind?: 'coronary' | 'echo' | 'vet-thorax' | 'vet-abdomen' | 'cbct-molar' | 'shoulder-mri';
  aspectClass: 'aspect-square' | 'aspect-[3/4]' | 'aspect-[16/9]' | 'aspect-[4/3]';
  sliceCount: number;
  defaultSlice: number;
  sequenceInfo: string;
  difficulty: 'Foundations' | 'Intermediate' | 'Advanced';
  clinicalContext: string;
  pixelSpacingMm: number; // used for caliper ruler measurement scaling
  defaultWindow: { brightness: number; contrast: number; preset: string };
  structures: AnatomicalStructure[];
  pathologies: PathologyMarker[];
  teachingPoints: string[];
  sliceLevelNames: string[];
}

export interface ClinicalCaseLab {
  name: string;
  value: string;
  reference: string;
  unit: string;
  flag: 'Normal' | 'Elevated' | 'Low' | 'Critical';
}

export interface CasePathologyFinding {
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
}

export interface ClinicalCase {
  id: string;
  title: string;
  specialty: string;
  difficulty: 'Foundations' | 'Intermediate' | 'Advanced';
  patientSummary: string;
  chiefComplaint: string;
  history: string;
  vitals: { label: string; value: string; unit: string; flag: 'Normal' | 'Elevated' | 'Low' }[];
  labs: ClinicalCaseLab[];
  studyId: string;
  keyFindingIds: string[];
  /** Authentic pathological radiology scan paired with this clinical case */
  pathologyImageUrl: string;
  pathologyLabel: string;
  pathologySummary: string;
  pathologyFindings: CasePathologyFinding[];
  /** Optional explicit normal image URL override (e.g., RUQ FAST normal) */
  normalImageOverrideUrl?: string;
  normalImageOverrideLabel?: string;
  imagingPrompt: string;
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    rationale: string;
  }[];
  finalReport: {
    impression: string;
    nextSteps: string[];
    takeaways: string[];
  };
}

export interface QuizQuestion {
  id: string;
  studyId: string;
  modality: ImagingModality;
  region: BodyRegion;
  type: 'identify' | 'pinpoint' | 'interpretation';
  prompt: string;
  targetStructureId?: string;
  /** Target area for pinpoint questions (percentage coordinates) */
  targetX?: number;
  targetY?: number;
  toleranceRadius?: number;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  pearl: string;
}

export interface QuizProgressRecord {
  questionId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  lastReviewed: number;
  nextDue: number;
  correctCount: number;
  incorrectCount: number;
}

export type ActiveRoute = 'library' | 'us' | 'ct' | 'mri' | 'angio' | 'xray' | 'abdomen' | 'viewer' | 'simulators' | 'cases' | 'quiz';
export type SimulatorTab = 'ultrasound' | 'angiography' | 'arthroscopy';
