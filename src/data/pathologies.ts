import cxrPneumothoraxImg from '../assets/images/path_cxr_pneumothorax_1798625234756.jpg';
import cxrPleuralEffusionImg from '../assets/images/path_cxr_pleural_effusion_1798624610399.jpg';
import cxrPneumoniaImg from '../assets/images/path_cxr_pneumonia_1798626260695.jpg';
import cxrCardiomegalyImg from '../assets/images/path_cxr_cardiomegaly_1798626260105.jpg';
import cxrTensionPtxImg from '../assets/images/path_cxr_tension_ptx_1798626261292.jpg';
import cxrPulmNoduleImg from '../assets/images/path_cxr_pulm_nodule_1798626260162.jpg';
import normalCxrImg from '../assets/images/scan_chest_xray_pa_1798572068603.jpg';
import normalCxrLateralImg from '../assets/images/scan_cxr_lateral_normal_1798626260064.jpg';

import axrSboImg from '../assets/images/path_axr_sbo_1798626214971.jpg';
import axrVolvulusImg from '../assets/images/path_axr_volvulus_clean_1798626231512.jpg';
import axrPneumoperitoneumImg from '../assets/images/path_axr_pneumoperitoneum_1798626216263.jpg';
import normalAxrImg from '../assets/images/scan_abdomen_xray_normal_1798626229623.jpg';

import usFastPositiveImg from '../assets/images/path_us_fast_positive_1798624613635.jpg';
import usPericardialEffusionImg from '../assets/images/path_us_pericardial_effusion_1798625237504.jpg';
import usCarotidPlaqueImg from '../assets/images/path_us_carotid_plaque_1798625237779.jpg';
import usObBreechImg from '../assets/images/path_us_ob_breech_1798625757182.jpg';
import usObTransverseImg from '../assets/images/path_us_ob_transverse_1798625757228.jpg';
import usHydronephrosisImg from '../assets/images/path_us_hydronephrosis_1798625756234.jpg';
import usGallstonesImg from '../assets/images/path_us_gallstones_1798625757258.jpg';
import usCholecystitisImg from '../assets/images/path_us_cholecystitis_1798626167789.jpg';
import usAppendicitisImg from '../assets/images/path_us_appendicitis_1798626169013.jpg';
import usFattyLiverImg from '../assets/images/path_us_fatty_liver_1798626169097.jpg';
import usAscitesImg from '../assets/images/path_us_ascites_1798626169169.jpg';
import usRenalStoneImg from '../assets/images/path_us_renal_stone_1798626182049.jpg';
import usSplenomegalyImg from '../assets/images/path_us_splenomegaly_1798626183835.jpg';

import normalUsRuqImg from '../assets/images/us_ruq_liver_kidney_real_2d_1798595712741.jpg';
import normalUsLuqImg from '../assets/images/us_spleen_luq_real_2d_1798595714011.jpg';
import normalUsPlaxImg from '../assets/images/scan_echo_plax_real_1798595080250.jpg';
import normalUsCarotidImg from '../assets/images/us_carotid_transverse_real_2d_1798595711832.jpg';
import normalUsObCephalicImg from '../assets/images/us_ob_normal_cephalic_1798625756677.jpg';
import normalUsKidneyImg from '../assets/images/us_abdomen_normal_kidney_1798625754956.jpg';

import ctPancreatitisImg from '../assets/images/path_ct_pancreatitis_1798624612042.jpg';
import ctAaaImg from '../assets/images/path_ct_aaa_1798625240414.jpg';
import ctSboImg from '../assets/images/path_ct_sbo_1798626183149.jpg';
import ctPneumoperitoneumImg from '../assets/images/path_ct_pneumoperitoneum_1798626184724.jpg';
import ctAppendicitisImg from '../assets/images/path_ct_appendicitis_1798626199117.jpg';
import ctLiverHccImg from '../assets/images/path_ct_liver_hcc_1798626198451.jpg';
import ctRenalStoneImg from '../assets/images/path_ct_renal_stone_1798626200248.jpg';
import ctCirrhosisAscitesImg from '../assets/images/path_ct_cirrhosis_ascites_1798626199189.jpg';
import normalCtAbdomenImg from '../assets/images/scan_abdomen_ct_axial_1798572068383.jpg';

import mriMcaStrokeImg from '../assets/images/path_brain_mca_stroke_1798624609698.jpg';
import mriAclTearImg from '../assets/images/path_knee_acl_tear_1798624610778.jpg';
import mriLumbarHerniationImg from '../assets/images/path_mri_lumbar_herniation_1798625240321.jpg';
import mriLiverHemangiomaImg from '../assets/images/path_mri_liver_hemangioma_1798626215118.jpg';
import mrcpCbdStoneImg from '../assets/images/path_mrcp_cbd_stone_1798626230461.jpg';
import normalMriBrainImg from '../assets/images/scan_brain_mri_axial_1798572067192.jpg';
import normalMriKneeImg from '../assets/images/scan_knee_mri_sagittal_1798572069047.jpg';
import normalMriLumbarImg from '../assets/images/scan_lumbar_spine_mri_1798572072110.jpg';
import normalMriAbdomenImg from '../assets/images/scan_abdomen_mri_normal_1798626231341.jpg';

import angioLadStenosisImg from '../assets/images/path_angio_lad_stenosis_1798624611513.jpg';
import angioRcaOcclusionImg from '../assets/images/path_angio_rca_occlusion_1798625240612.jpg';
import normalAngioCombinedImg from '../assets/images/scan_coronary_angio_real_1798595079395.jpg';
import normalAngioRcaImg from '../assets/images/angio_rca_lao_real_2d_1798595713760.jpg';

export interface PathologyFindingPin {
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
}

export type PathologyModality = 'US' | 'CT' | 'MRI' | 'Angio' | 'X-Ray';
export type BodyDomain = 'abdomen' | 'chest' | 'cardiac' | 'neuro' | 'msk' | 'obstetrics' | 'vascular';

export interface AbnormalScanEntry {
  id: string;
  modality: PathologyModality;
  domain: BodyDomain;
  studyId: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  normalUrl: string;
  normalLabel: string;
  alt: string;
  severity: 'critical' | 'urgent' | 'high-yield';
  aspectClass: string;
  summary: string;
  keyDifferentials: string[];
  teachingPearl: string;
  findings: PathologyFindingPin[];
  // Modality-specific settings
  usCategory?: 'cardiac' | 'abdomen' | 'obstetrics' | 'vascular';
  usWindowId?: 'plax' | 'a4c' | 'ruq' | 'luq' | 'carotid' | 'ob' | 'kidney';
  recommendedFreq?: '2.5' | '3.5' | '10.0';
  defaultDepth?: number;
  dopplerBox?: { left: number; top: number; width: number; height: number; angle: number };
  dopplerLabel?: string;
  defaultHr?: number;
  defaultResp?: number;
  ctPresetId?: 'soft' | 'liver' | 'lung' | 'bone' | 'brain';
  ctWW?: number;
  ctWL?: number;
  mriSequence?: 't2' | 't1' | 'flair' | 'pd' | 'stir';
  mriCategory?: 'abdomen' | 'neuro-msk';
  xrayRegion?: 'chest' | 'abdomen';
  angioProjectionId?: 'combined' | 'spider' | 'rca-lao';
  cArmAngle?: string;
  mmPerPercent?: number;
}

export const NORMAL_XRAY_BASELINES = {
  cxrPa: normalCxrImg,
  cxrLateral: normalCxrLateralImg,
  axrKub: normalAxrImg,
};

export const NORMAL_MRI_ABDOMEN = normalMriAbdomenImg;

export const ABNORMAL_SCANS: AbnormalScanEntry[] = [
  // ==================== X-RAY — CHEST (CXR) ====================
  {
    id: 'cxr-pneumothorax',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Pneumothorax',
    title: 'Moderate Right-Sided Pneumothorax',
    subtitle: 'PA Upright Chest X-Ray · Visceral Pleural Line Sign',
    imageUrl: cxrPneumothoraxImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'PA chest X-ray demonstrating a moderate right-sided pneumothorax with a crisp visceral pleural line and absent peripheral lung markings',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Air within the right pleural space separates the lung from the chest wall, producing a razor-sharp thin white visceral pleural line with jet-black avascular lucency laterally.',
    keyDifferentials: ['Skin fold artifact', 'Large apical emphysematous bulla', 'Deep sulcus sign (supine)'],
    teachingPearl:
      'Trace laterally beyond the white line — true pneumothorax has zero bronchovascular markings and should never cross outside the rib cage margin.',
    findings: [
      {
        id: 'ptx-line',
        label: 'Visceral Pleural Line',
        x: 38,
        y: 43,
        note: 'Crisp curved radiopaque edge marking the partially collapsed right lung margin.',
      },
      {
        id: 'ptx-air',
        label: 'Avascular Pleural Air',
        x: 24,
        y: 38,
        note: 'Homogeneously dark lateral hemithorax devoid of pulmonary vessel arborization.',
      },
    ],
  },
  {
    id: 'cxr-tension-ptx',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Tension Pneumothorax',
    title: 'Massive Right Tension Pneumothorax',
    subtitle: 'PA Upright Chest X-Ray · Mediastinal Shift Emergency',
    imageUrl: cxrTensionPtxImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'Upright PA chest X-ray showing massive right tension pneumothorax with hyperlucent right hemithorax, collapsed right lung stump, depressed diaphragm, and leftward mediastinal shift',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'One-way valve air trapping fills the entire right pleural cavity under pressure, collapsing the lung into a small hilar stump, depressing the right hemidiaphragm, and displacing the heart and mediastinum leftward.',
    keyDifferentials: ['Giant bulla', 'Post-pneumonectomy hemithorax (shifts toward defect)', 'Simple large pneumothorax'],
    teachingPearl:
      'Tension pneumothorax is a CLINICAL diagnosis — never wait for a chest X-ray to perform immediate needle decompression in a hypotensive patient.',
    findings: [
      {
        id: 'tptx-air',
        label: 'Pressurized Hyperlucent Hemithorax',
        x: 24,
        y: 40,
        note: 'Entire right chest filled with jet-black gas and complete absence of vascular markings.',
      },
      {
        id: 'tptx-stump',
        label: 'Collapsed Lung Stump',
        x: 41,
        y: 50,
        note: 'Right lung compressed medially into a dense compact nub along the right hilum.',
      },
      {
        id: 'tptx-shift',
        label: 'Leftward Mediastinal Shift',
        x: 61,
        y: 62,
        note: 'Cardiomediastinal structures visibly pushed toward the opposite hemithorax.',
      },
      {
        id: 'tptx-diaph',
        label: 'Depressed Right Hemidiaphragm',
        x: 28,
        y: 79,
        note: 'Elevated intrathoracic pressure flattens the right diaphragmatic dome downward.',
      },
    ],
  },
  {
    id: 'cxr-pleural-effusion',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Pleural Effusion',
    title: 'Moderate Right Pleural Effusion',
    subtitle: 'PA Upright Chest X-Ray · Meniscus Sign',
    imageUrl: cxrPleuralEffusionImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'PA chest X-ray showing moderate right-sided pleural effusion with meniscus sign and blunted costophrenic angle',
    severity: 'urgent',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Homogeneous dependent opacity fills the right lower hemithorax with complete blunting of the lateral costophrenic sulcus and a concave upward meniscus.',
    keyDifferentials: ['Lobar consolidation', 'Hemothorax', 'Elevated hemidiaphragm / eventration'],
    teachingPearl:
      'Blunting of the lateral costophrenic angle on an upright PA film typically requires at least 200–250 mL of pleural fluid.',
    findings: [
      {
        id: 'eff-meniscus',
        label: 'Concave Meniscus',
        x: 14,
        y: 59,
        note: 'Upward-curving fluid border tracking along the right lateral chest wall.',
      },
      {
        id: 'eff-cp',
        label: 'Blunted CP Angle',
        x: 17,
        y: 74,
        note: 'Complete obliteration of the normally sharp right costophrenic recess.',
      },
    ],
  },
  {
    id: 'cxr-pneumonia',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Lobar Pneumonia (RUL)',
    title: 'Right Upper Lobe Lobar Pneumonia',
    subtitle: 'PA Upright Chest X-Ray · Air Bronchograms',
    imageUrl: cxrPneumoniaImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'PA chest X-ray showing dense right upper lobe consolidation with crisp horizontal minor fissure cutoff and dark air bronchograms',
    severity: 'urgent',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Dense alveolar consolidation fills the right upper lobe with a crisp straight inferior margin bounded by the horizontal (minor) fissure and internal dark branching air bronchograms.',
    keyDifferentials: ['Lobar atelectasis (volume loss shifts fissure up)', 'Aspiration pneumonia', 'Pulmonary infarct / mass'],
    teachingPearl:
      'Air bronchograms confirm an airspace/alveolar process: fluid fills the alveoli white while adjacent patent conducting airways stay darkly aerated.',
    findings: [
      {
        id: 'pna-opacity',
        label: 'RUL Consolidation',
        x: 26,
        y: 35,
        note: 'Dense homogeneous white alveolar infiltrate occupying the right upper lobe.',
      },
      {
        id: 'pna-abg',
        label: 'Air Bronchograms',
        x: 31,
        y: 38,
        note: 'Dark branching patent bronchi silhouetted against surrounding opacified alveoli.',
      },
      {
        id: 'pna-fissure',
        label: 'Minor Fissure Cutoff',
        x: 25,
        y: 50,
        note: 'Razor-sharp horizontal lower edge localized anatomically by the minor fissure.',
      },
    ],
  },
  {
    id: 'cxr-cardiomegaly',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Cardiomegaly / CHF',
    title: 'Cardiomegaly & Pulmonary Edema (CHF)',
    subtitle: 'PA Upright Chest X-Ray · CTR > 0.55',
    imageUrl: cxrCardiomegalyImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'PA chest X-ray demonstrating marked cardiomegaly with enlarged cardiac silhouette, perihilar vascular congestion, and interstitial pulmonary edema',
    severity: 'urgent',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Cardiothoracic ratio markedly exceeds 50% alongside bilateral perihilar alveolar haze, vascular indistinctness, and upper-lobe pulmonary venous cephalization.',
    keyDifferentials: ['Large pericardial effusion (“water bottle” heart)', 'AP magnification artifact', 'Bilateral atypical pneumonia'],
    teachingPearl:
      'Recall the ABCDE signs of CHF on CXR: Alveolar bat-wing edema, Kerley B lines, Cardiomegaly, Diversion (upper lobe cephalization), and Effusions.',
    findings: [
      {
        id: 'chf-heart',
        label: 'Enlarged Cardiac Silhouette',
        x: 61,
        y: 66,
        note: 'Cardiothoracic ratio clearly > 0.55 spanning well into the left lower hemithorax.',
      },
      {
        id: 'chf-hilum',
        label: 'Perihilar Congestion',
        x: 38,
        y: 52,
        note: 'Ill-defined fuzzy vascular markings radiating symmetrically from both hila.',
      },
      {
        id: 'chf-cp',
        label: 'Early Vascular Cephalization',
        x: 66,
        y: 44,
        note: 'Prominent dilated upper-zone pulmonary veins exceeding lower-zone caliber.',
      },
    ],
  },
  {
    id: 'cxr-pulm-nodule',
    modality: 'X-Ray',
    domain: 'chest',
    xrayRegion: 'chest',
    studyId: 'chest-xray-pa',
    shortLabel: 'Pulmonary Nodule',
    title: 'Solitary Pulmonary Nodule (“Coin Lesion”)',
    subtitle: 'PA Upright Chest X-Ray · Right Mid-Zone',
    imageUrl: cxrPulmNoduleImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'PA chest X-ray revealing a discrete round solitary pulmonary nodule in the right mid-lung field surrounded by normal dark lung',
    severity: 'high-yield',
    aspectClass: 'aspect-[3/4]',
    summary:
      'A well-circumscribed discrete round opacity (~2.5 cm) sits centrally in the right mid-lung zone completely surrounded by normal dark aerated lung parenchyma.',
    keyDifferentials: ['Primary bronchogenic carcinoma', 'Solitary metastasis', 'Benign granuloma / hamartoma', 'Nipple shadow (check marker)'],
    teachingPearl:
      'Always compare to prior chest films first: stability in size over ≥2 years strongly favors benign etiology, whereas growth mandates contrast chest CT workup.',
    findings: [
      {
        id: 'nod-mass',
        label: 'Solitary Round Nodule',
        x: 27,
        y: 47,
        note: 'Discrete ~2.5 cm spherical radiopaque lesion cleanly encircled by aerated lung.',
      },
    ],
  },

  // ==================== X-RAY — ABDOMEN (AXR / UPRIGHT) ====================
  {
    id: 'axr-sbo',
    modality: 'X-Ray',
    domain: 'abdomen',
    xrayRegion: 'abdomen',
    studyId: 'chest-xray-pa',
    shortLabel: 'Bowel Obstruction (AXR)',
    title: 'Small Bowel Obstruction — Air-Fluid Levels',
    subtitle: 'Upright AP Abdominal X-Ray · Step-Ladder Sign',
    imageUrl: axrSboImg,
    normalUrl: normalAxrImg,
    normalLabel: 'Normal AP Abdominal X-Ray (KUB)',
    alt: 'Upright abdominal X-ray demonstrating dilated central small bowel loops with transverse valvulae conniventes and horizontal air-fluid levels',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Multiple markedly dilated central small bowel loops (>3 cm) stack across the abdomen with crisp horizontal step-ladder air-fluid levels and transverse mucosal folds (valvulae conniventes).',
    keyDifferentials: ['Paralytic ileus (air throughout colon & rectum)', 'Large bowel obstruction (>6 cm, peripheral)', 'Gastroenteritis'],
    teachingPearl:
      'Apply the 3–6–9 rule on abdominal films: normal upper diameter is 3 cm for small bowel, 6 cm for colon, and 9 cm for cecum.',
    findings: [
      {
        id: 'axr-sbo-loop',
        label: 'Dilated Small Bowel Loops',
        x: 34,
        y: 35,
        note: 'Centrally stacked distended loops showing complete cross-lumen valvulae conniventes.',
      },
      {
        id: 'axr-sbo-afl',
        label: 'Horizontal Air-Fluid Level',
        x: 63,
        y: 26,
        note: 'Razor-sharp flat gas-fluid interface characteristic of mechanical obstruction on upright view.',
      },
      {
        id: 'axr-sbo-mid',
        label: 'Step-Ladder Fluid Level',
        x: 37,
        y: 47,
        note: 'Second stacked gas-fluid meniscus confirming differential hydrostatic heights.',
      },
    ],
  },
  {
    id: 'axr-volvulus',
    modality: 'X-Ray',
    domain: 'abdomen',
    xrayRegion: 'abdomen',
    studyId: 'chest-xray-pa',
    shortLabel: 'Sigmoid Volvulus',
    title: 'Sigmoid Volvulus (“Coffee Bean Sign”)',
    subtitle: 'AP Supine Abdominal X-Ray · Closed-Loop Obstruction',
    imageUrl: axrVolvulusImg,
    normalUrl: normalAxrImg,
    normalLabel: 'Normal AP Abdominal X-Ray (KUB)',
    alt: 'Supine abdominal X-ray showing massive inverted-U dilated sigmoid colon loop divided by a central white double-wall crease forming the classic coffee bean sign',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Twisting of the redundant sigmoid colon on its mesentery creates a massively distended inverted-U closed gas loop rising out of the pelvis, split longitudinally by an apposed central double-wall crease.',
    keyDifferentials: ['Cecal volvulus (points toward LUQ/RLQ origin)', 'Toxic megacolon', 'Severe fecal impaction / Ogilvie syndrome'],
    teachingPearl:
      'Sigmoid volvulus arises from the pelvis pointing upward with a crisp central double-wall cleft (“coffee bean”), whereas cecal volvulus typically curves as a single kidney-shaped loop.',
    findings: [
      {
        id: 'volv-bean',
        label: 'Distended Inverted-U Loop',
        x: 68,
        y: 45,
        note: 'Enormously gas-distended twisted sigmoid segment rising high out of the pelvis.',
      },
      {
        id: 'volv-cleft',
        label: 'Central Double-Wall Crease',
        x: 62,
        y: 58,
        note: 'Straight white line of apposed inner bowel walls creating the classic coffee bean cleft.',
      },
    ],
  },
  {
    id: 'axr-pneumoperitoneum',
    modality: 'X-Ray',
    domain: 'abdomen',
    xrayRegion: 'abdomen',
    studyId: 'chest-xray-pa',
    shortLabel: 'Free Air Under Diaphragm',
    title: 'Pneumoperitoneum (Free Subdiaphragmatic Air)',
    subtitle: 'Upright CXR / Upper Abdomen · Perforated Viscus',
    imageUrl: axrPneumoperitoneumImg,
    normalUrl: normalCxrImg,
    normalLabel: 'Normal PA Chest X-Ray',
    alt: 'Upright chest and upper abdomen X-ray revealing a sharp jet-black crescent of free intraperitoneal air beneath the thin white right hemidiaphragm',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'A crisp black crescent of free intraperitoneal gas rises beneath the dome of the right hemidiaphragm, cleanly outlining the thin white diaphragmatic stripe above the pale hepatic shadow.',
    keyDifferentials: ['Chilaiditi sign (interposed colon with haustra)', 'Post-laparotomy/laparoscopy benign air', 'Subpulmonic pneumothorax'],
    teachingPearl:
      'True free air under the right diaphragm contains ZERO haustral folds — differentiate from Chilaiditi sign (harmless colon tucked over the liver) by checking for haustra.',
    findings: [
      {
        id: 'free-air-cresc',
        label: 'Subdiaphragmatic Free Air',
        x: 24,
        y: 67,
        note: 'Sharp black crescent of intraperitoneal gas dissecting cleanly beneath the right dome.',
      },
      {
        id: 'free-air-diaph',
        label: 'Elevated Diaphragm Stripe',
        x: 26,
        y: 62,
        note: 'Thin white muscular dome outlined sharply on both sides by air (lung above, free air below).',
      },
    ],
  },

  // ==================== ULTRASOUND — ABDOMEN (9 ABNORMAL) ====================
  {
    id: 'us-fast-positive',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Positive FAST (Free Fluid)',
    title: 'Positive RUQ FAST — Morrison’s Pouch',
    subtitle: '3.5 MHz Curvilinear · Live Respiratory Loop',
    imageUrl: usFastPositiveImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal RUQ / Morrison’s Pouch',
    alt: 'Right upper quadrant FAST ultrasound showing an anechoic black free fluid stripe separating the liver and right kidney in Morrison pouch',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'A crisp black (anechoic) ribbon of free intraperitoneal fluid / hemoperitoneum layers between the right hepatic lobe and Gerota fascia of the right kidney.',
    keyDifferentials: ['Ascites', 'Perinephric fat pad (echogenic/gray)', 'Gallbladder fundus'],
    teachingPearl:
      'In blunt trauma with hypotension, an anechoic stripe in Morrison’s pouch is positive for hemoperitoneum and triggers urgent surgical activation.',
    usCategory: 'abdomen',
    usWindowId: 'ruq',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    defaultResp: 22,
    dopplerBox: { left: 57, top: 44, width: 17, height: 18, angle: 12 },
    dopplerLabel: 'Renal Hilar Flow',
    findings: [
      {
        id: 'fast-fluid',
        label: 'Anechoic Free Fluid',
        x: 46,
        y: 56,
        note: 'Jet-black dependent blood/fluid stripe dissecting directly through Morrison’s pouch.',
      },
    ],
  },
  {
    id: 'us-cholecystitis',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Acute Cholecystitis',
    title: 'Acute Calculous Cholecystitis',
    subtitle: '3.5 MHz Curvilinear · Thickened Wall + Impacted Stone',
    imageUrl: usCholecystitisImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal RUQ / Hepatobiliary Window',
    alt: 'RUQ abdominal ultrasound demonstrating acute cholecystitis with markedly thickened striated gallbladder wall, impacted stone at the neck, and posterior acoustic shadowing',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Distended fluid-filled gallbladder featuring a markedly thickened, striated/layered edematous wall (>3 mm), thin pericholecystic fluid, and a bright calculus impacted in the neck casting a sharp black acoustic shadow.',
    keyDifferentials: ['Uncomplicated cholelithiasis (thin wall <3 mm)', 'Edematous wall from CHF/hypoalbuminemia', 'Gallbladder carcinoma'],
    teachingPearl:
      'The classic triad of acute cholecystitis is impacted stone + wall thickening (>3 mm) + sonographic Murphy sign (maximal tenderness directly over the gallbladder).',
    usCategory: 'abdomen',
    usWindowId: 'ruq',
    recommendedFreq: '3.5',
    defaultDepth: 14,
    defaultResp: 16,
    dopplerBox: { left: 26, top: 34, width: 32, height: 26, angle: 0 },
    dopplerLabel: 'Hyperemic Wall Flow',
    findings: [
      {
        id: 'chole-wall',
        label: 'Thickened Layered Wall (>3 mm)',
        x: 34,
        y: 66,
        note: 'Concentric striated edema encircling the distended gallbladder wall.',
      },
      {
        id: 'chole-stone',
        label: 'Impacted Neck Stone',
        x: 58,
        y: 44,
        note: 'Bright echogenic calculus lodged proximally obstructing cystic duct outflow.',
      },
      {
        id: 'chole-shadow',
        label: 'Posterior Acoustic Shadow',
        x: 54,
        y: 78,
        note: 'Clean jet-black vertical band deep to the calcified impacted stone.',
      },
    ],
  },
  {
    id: 'us-gallstones',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Gallstones (Shadowing)',
    title: 'Cholelithiasis — Gallstones with Shadowing',
    subtitle: '3.5 MHz Curvilinear · RUQ Gallbladder Loop',
    imageUrl: usGallstonesImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal RUQ / Hepatobiliary Window',
    alt: 'Abdominal ultrasound showing a fluid-filled gallbladder containing two bright echogenic gallstones casting sharp vertical dark posterior acoustic shadows',
    severity: 'high-yield',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Two bright hyperechoic calculi lie dependently along the posterior wall of a fluid-filled gallbladder, each blocking sound transmission to cast a razor-sharp dark vertical posterior acoustic shadow.',
    keyDifferentials: ['Gallbladder polyp (non-mobile, zero shadow)', 'Biliary sludge (layered, non-shadowing)', 'Duodenal bowel gas'],
    teachingPearl:
      'Roll the patient into left lateral decubitus position: true gallstones roll dependently with gravity, whereas polyps remain fixed to the gallbladder wall.',
    usCategory: 'abdomen',
    usWindowId: 'ruq',
    recommendedFreq: '3.5',
    defaultDepth: 14,
    defaultResp: 14,
    dopplerBox: { left: 32, top: 32, width: 32, height: 32, angle: 0 },
    dopplerLabel: 'Wall Hyperemia Check',
    findings: [
      {
        id: 'gb-lumen',
        label: 'Gallbladder Lumen',
        x: 47,
        y: 45,
        note: 'Distended pear-shaped anechoic bile cavity nestled against the inferior liver edge.',
      },
      {
        id: 'gb-stone1',
        label: 'Dependent Gallstone #1',
        x: 43,
        y: 60,
        note: 'Bright echogenic curvilinear calculus resting dependently along the posterior wall.',
      },
      {
        id: 'gb-stone2',
        label: 'Dependent Gallstone #2',
        x: 53,
        y: 54,
        note: 'Second discrete shadowing calculus adjacent to the gallbladder neck.',
      },
      {
        id: 'gb-shadow',
        label: 'Posterior Acoustic Shadow',
        x: 42,
        y: 82,
        note: 'Clean jet-black vertical shadow band proving dense calcified sound reflection.',
      },
    ],
  },
  {
    id: 'us-appendicitis',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Acute Appendicitis',
    title: 'Acute Appendicitis — Target Sign (RLQ)',
    subtitle: '10 MHz Linear · Graded Compression RLQ',
    imageUrl: usAppendicitisImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal Abdominal Ultrasound',
    alt: 'High-frequency linear RLQ ultrasound showing classic concentric target sign of acute appendicitis with bright appendicolith and echogenic surrounding fat',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'High-frequency transverse RLQ ultrasound reveals a non-compressible dilated blind-ending appendix (>6 mm) forming a classic concentric target sign around a bright central appendicolith, surrounded by bright inflamed mesenteric fat.',
    keyDifferentials: ['Terminal ileitis / Crohn disease', 'Right ovarian torsion / cyst', 'Mesenteric lymphadenitis'],
    teachingPearl:
      'Key sonographic criteria: outer diameter >6 mm, non-compressible under graded probe pressure, wall hyperemia on Color Doppler, and bright non-compressible periappendiceal fat.',
    usCategory: 'abdomen',
    usWindowId: 'carotid',
    recommendedFreq: '10.0',
    defaultDepth: 6,
    defaultHr: 98,
    dopplerBox: { left: 32, top: 28, width: 32, height: 34, angle: 0 },
    dopplerLabel: 'Ring of Fire Hyperemia',
    findings: [
      {
        id: 'app-ring',
        label: 'Thickened Concentric Wall (>6 mm)',
        x: 49,
        y: 34,
        note: 'Alternating bright submucosa and dark edematous muscularis forming the classic target sign.',
      },
      {
        id: 'app-stone',
        label: 'Central Appendicolith',
        x: 49,
        y: 50,
        note: 'Tiny intensely bright calcified fecalith lodged inside the dark fluid-filled lumen.',
      },
      {
        id: 'app-fat',
        label: 'Inflamed Echogenic Fat',
        x: 27,
        y: 62,
        note: 'Brightened non-compressible periappendiceal mesenteric fat surrounding the appendix.',
      },
    ],
  },
  {
    id: 'us-fatty-liver',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Fatty Liver (Steatosis)',
    title: 'Diffuse Hepatic Steatosis (Fatty Liver)',
    subtitle: '3.5 MHz Curvilinear · Bright Liver Sign',
    imageUrl: usFattyLiverImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal RUQ / Liver–Kidney Ratio',
    alt: 'RUQ ultrasound showing diffusely bright hyperechoic liver parenchyma contrasting sharply with the much darker adjacent right renal cortex',
    severity: 'high-yield',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Intracellular lipid accumulation makes the liver diffusely bright (hyperechoic) relative to the adjacent darker right renal cortex, with blurring of intrahepatic portal vein margins and deep acoustic attenuation.',
    keyDifferentials: ['Hepatic fibrosis / early cirrhosis', 'Chronic viral hepatitis', 'Infiltrative glycogen storage disease'],
    teachingPearl:
      'Always compare liver brightness directly to the neighboring right kidney cortex on the same depth — a markedly “brighter-than-kidney” liver defines steatosis.',
    usCategory: 'abdomen',
    usWindowId: 'ruq',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    defaultResp: 14,
    dopplerBox: { left: 32, top: 32, width: 22, height: 18, angle: 0 },
    dopplerLabel: 'Portal Vein Check',
    findings: [
      {
        id: 'fat-liver',
        label: 'Hyperechoic Fatty Liver',
        x: 34,
        y: 44,
        note: 'Intensely bright packed hepatic echoes obscuring crisp vessel wall borders.',
      },
      {
        id: 'fat-kidney',
        label: 'Darker Renal Cortex (Reference)',
        x: 69,
        y: 68,
        note: 'Normal darker kidney serves as your internal reference highlighting elevated hepatorenal contrast.',
      },
      {
        id: 'fat-atten',
        label: 'Deep Acoustic Attenuation',
        x: 32,
        y: 78,
        note: 'Sound weakens quickly in fatty tissue, gradually dimming the deepest posterior zone.',
      },
    ],
  },
  {
    id: 'us-ascites',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Cirrhosis & Ascites',
    title: 'Nodular Cirrhosis with Moderate–Large Ascites',
    subtitle: '3.5 MHz Curvilinear · Free Peritoneal Fluid',
    imageUrl: usAscitesImg,
    normalUrl: normalUsRuqImg,
    normalLabel: 'Normal RUQ / Hepatic Margin',
    alt: 'Abdominal ultrasound revealing a shrunken nodular-margined cirrhotic liver floating inside a massive black lake of anechoic ascites with floating bowel loops',
    severity: 'urgent',
    aspectClass: 'aspect-[4/3]',
    summary:
      'A shrunken, coarsely heterogeneous liver with a bumpy undulating capsular surface floats freely within a large volume of jet-black anechoic peritoneal ascites alongside suspended loops of bowel.',
    keyDifferentials: ['Hemoperitoneum (often subtle internal echoes)', 'Malignant / exudative ascites (septations)', 'Peritoneal dialysis fluid'],
    teachingPearl:
      'Use ultrasound to mark the deepest fluid pocket AWAY from the inferior epigastric arteries and floating bowel loops before performing diagnostic or therapeutic paracentesis.',
    usCategory: 'abdomen',
    usWindowId: 'ruq',
    recommendedFreq: '3.5',
    defaultDepth: 16,
    defaultResp: 16,
    dopplerBox: { left: 32, top: 44, width: 22, height: 18, angle: 0 },
    dopplerLabel: 'Hepatic/Portal Flow',
    findings: [
      {
        id: 'asc-fluid',
        label: 'Large Anechoic Ascites',
        x: 24,
        y: 66,
        note: 'Abundant homogeneous black intraperitoneal fluid surrounding solid abdominal organs.',
      },
      {
        id: 'asc-liver',
        label: 'Nodular Cirrhotic Liver',
        x: 42,
        y: 35,
        note: 'Coarsened parenchymal echotexture with distinctly scalloped regenerative surface contour.',
      },
      {
        id: 'asc-bowel',
        label: 'Floating Bowel Loops',
        x: 56,
        y: 78,
        note: 'Echogenic gas-containing bowel loops buoyantly suspended inside the deep fluid pocket.',
      },
    ],
  },
  {
    id: 'us-hydronephrosis',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Hydronephrosis',
    title: 'Moderate–Severe Hydronephrosis',
    subtitle: '3.5 MHz Curvilinear · Abdominal Renal Loop',
    imageUrl: usHydronephrosisImg,
    normalUrl: normalUsKidneyImg,
    normalLabel: 'Normal Right Kidney (Abdomen)',
    alt: 'Longitudinal renal ultrasound showing moderate to severe hydronephrosis with dilated black anechoic renal pelvis and calyces splaying the central sinus fat',
    severity: 'urgent',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Obstructive dilation of the renal collecting system fills the central sinus with connected jet-black anechoic urine spaces (renal pelvis and ballooned calyces) and thins the overlying renal cortex.',
    keyDifferentials: ['Parapelvic renal cysts (do not communicate)', 'Extrarenal pelvis', 'Prominent renal hilar vessels (check Doppler)'],
    teachingPearl:
      'Always flip on Color Doppler in suspected hydronephrosis: dilated collecting calyces stay completely black with ZERO flow, whereas prominent renal veins light up brightly.',
    usCategory: 'abdomen',
    usWindowId: 'kidney',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    defaultResp: 16,
    dopplerBox: { left: 40, top: 36, width: 22, height: 26, angle: 8 },
    dopplerLabel: 'Confirm Zero Flow in Calyces',
    findings: [
      {
        id: 'hydro-pelvis',
        label: 'Dilated Renal Pelvis',
        x: 52,
        y: 47,
        note: 'Large rounded anechoic fluid cavity distending the central renal sinus.',
      },
      {
        id: 'hydro-upper',
        label: 'Ballooned Upper Calyces',
        x: 32,
        y: 39,
        note: 'Clubbed branching black calyces communicating directly with the central pelvis.',
      },
      {
        id: 'hydro-lower',
        label: 'Lower Pole Dilation',
        x: 73,
        y: 56,
        note: 'Markedly enlarged lower pole collecting pocket creating classic bear-paw splaying.',
      },
      {
        id: 'hydro-cortex',
        label: 'Thinned Renal Cortex',
        x: 48,
        y: 28,
        note: 'Chronic back-pressure progressively compresses and thins the outer renal parenchyma.',
      },
    ],
  },
  {
    id: 'us-renal-stone',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Kidney Stone (Shadow)',
    title: 'Nephrolithiasis — Renal Calculus',
    subtitle: '3.5 MHz Curvilinear · Bright Focus + Clean Shadow',
    imageUrl: usRenalStoneImg,
    normalUrl: normalUsKidneyImg,
    normalLabel: 'Normal Right Kidney (Abdomen)',
    alt: 'Longitudinal renal ultrasound showing a bright white hyperechoic renal stone inside the central sinus casting a sharp vertical jet-black posterior acoustic shadow',
    severity: 'high-yield',
    aspectClass: 'aspect-[4/3]',
    summary:
      'A distinct bright echogenic calculus sits embedded within the central renal sinus fat, strongly reflecting ultrasound waves to cast a clean vertical black posterior acoustic shadow.',
    keyDifferentials: ['Vascular wall calcification', 'Arcuate artery artifact', 'Echogenic renal sinus fat without shadow'],
    teachingPearl:
      'Enable Color Doppler over a suspected kidney stone to trigger the classic “twinkling artifact” — a rapid alternating red-and-blue shimmer directly behind the dense stone!',
    usCategory: 'abdomen',
    usWindowId: 'kidney',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    defaultResp: 14,
    dopplerBox: { left: 42, top: 44, width: 18, height: 22, angle: 0 },
    dopplerLabel: 'Twinkling Artifact Check',
    findings: [
      {
        id: 'rs-stone',
        label: 'Echogenic Renal Stone',
        x: 52,
        y: 51,
        note: 'Intensely bright curved calculus lodged inside the bright central renal sinus.',
      },
      {
        id: 'rs-shadow',
        label: 'Clean Posterior Shadow',
        x: 52,
        y: 78,
        note: 'Sharp vertical jet-black acoustic shadow confirming true dense calcification.',
      },
    ],
  },
  {
    id: 'us-splenomegaly',
    modality: 'US',
    domain: 'abdomen',
    studyId: 'echo-plax',
    shortLabel: 'Splenomegaly',
    title: 'Marked Splenomegaly (LUQ)',
    subtitle: '3.5 MHz Curvilinear · Length > 13 cm',
    imageUrl: usSplenomegalyImg,
    normalUrl: normalUsLuqImg,
    normalLabel: 'Normal LUQ / Spleen & Kidney',
    alt: 'Left upper quadrant ultrasound showing a massively enlarged homogeneous spleen extending far inferiorly past the smaller left kidney',
    severity: 'high-yield',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Abnormally enlarged, smooth homogeneous spleen fills most of the left upper quadrant and extends well inferior to the lower pole of the adjacent normal-sized left kidney.',
    keyDifferentials: ['Portal hypertension / cirrhosis', 'Mononucleosis / viral infection', 'Lymphoma / myeloproliferative neoplasm', 'Hemolytic anemia'],
    teachingPearl:
      'Normal adult spleen measures ≤12–13 cm in maximum craniocaudal length on a longitudinal coronal view; always sweep across the left kidney pole to spot extension.',
    usCategory: 'abdomen',
    usWindowId: 'luq',
    recommendedFreq: '3.5',
    defaultDepth: 16,
    defaultResp: 14,
    dopplerBox: { left: 48, top: 58, width: 18, height: 16, angle: -10 },
    dopplerLabel: 'Splenic Hilum Flow',
    findings: [
      {
        id: 'spl-mass',
        label: 'Massively Enlarged Spleen',
        x: 42,
        y: 44,
        note: 'Homogeneous finely speckled spleen dramatically dwarfing the neighboring left kidney.',
      },
      {
        id: 'spl-kidney',
        label: 'Compressed Left Kidney',
        x: 66,
        y: 72,
        note: 'Normal-caliber left kidney serves as visual reference beneath the inferior splenic edge.',
      },
    ],
  },

  // ==================== ULTRASOUND — OBSTETRICS ====================
  {
    id: 'us-ob-breech',
    modality: 'US',
    domain: 'obstetrics',
    studyId: 'echo-plax',
    shortLabel: 'OB Breech Presentation',
    title: 'Complete Breech Presentation (Malpresentation)',
    subtitle: '3.5 MHz Curvilinear · Obstetric Presentation Loop',
    imageUrl: usObBreechImg,
    normalUrl: normalUsObCephalicImg,
    normalLabel: 'Normal Cephalic (Head-Down) Baby',
    alt: 'Obstetric ultrasound showing a fetus in complete breech presentation with the head up in the uterine fundus and buttocks down toward the cervix',
    severity: 'urgent',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Abnormal fetal presentation with the fetal buttocks, pelvis, and flexed lower extremities positioned inferiorly over the cervix while the rounded cranial vault sits superiorly in the maternal fundus.',
    keyDifferentials: ['Frank breech (hips flexed, knees extended)', 'Footling breech', 'Oblique unstable lie'],
    teachingPearl:
      'Confirm fetal lie with a longitudinal midline sweep above the pubic symphysis: finding the soft irregular rump instead of the hard round skull signals breech — assess for ECV or cesarean delivery planning near term.',
    usCategory: 'obstetrics',
    usWindowId: 'ob',
    recommendedFreq: '3.5',
    defaultDepth: 18,
    defaultHr: 142,
    dopplerBox: { left: 48, top: 44, width: 16, height: 15, angle: 0 },
    dopplerLabel: 'Fetal Cardiac / Cord Flow',
    findings: [
      {
        id: 'breech-head',
        label: 'Fetal Head (Fundus)',
        x: 59,
        y: 27,
        note: 'Large rounded echogenic skull erroneously positioned UP inside the upper uterine fundus.',
      },
      {
        id: 'breech-rump',
        label: 'Buttocks Over Cervix',
        x: 48,
        y: 72,
        note: 'Presenting fetal pelvis/rump sitting inferiorly in the lower uterine segment.',
      },
      {
        id: 'breech-legs',
        label: 'Flexed Knees & Feet',
        x: 36,
        y: 55,
        note: 'Flexed lower extremities tucked beside the buttocks confirming complete breech.',
      },
      {
        id: 'breech-spine',
        label: 'Vertical Fetal Spine',
        x: 62,
        y: 55,
        note: 'Curved ossified vertebral column descending directly toward the maternal pelvis.',
      },
    ],
  },
  {
    id: 'us-ob-transverse',
    modality: 'US',
    domain: 'obstetrics',
    studyId: 'echo-plax',
    shortLabel: 'OB Transverse Lie',
    title: 'Transverse Lie Presentation',
    subtitle: '3.5 MHz Curvilinear · Horizontal Fetal Axis',
    imageUrl: usObTransverseImg,
    normalUrl: normalUsObCephalicImg,
    normalLabel: 'Normal Cephalic (Head-Down) Baby',
    alt: 'Obstetric ultrasound showing a fetus lying horizontally in transverse lie across the uterus with head left and buttocks right',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Long axis of the fetus sits perpendicular (~90°) to the maternal spine: the fetal skull lies laterally on the viewer left while the buttocks and flexed legs lie on the viewer right.',
    keyDifferentials: ['Oblique lie', 'Placenta previa obstructing engagement', 'Polyhydramnios / uterine anomaly'],
    teachingPearl:
      'In term labor, persistent transverse lie cannot deliver vaginally and carries a high risk of umbilical cord prolapse after membrane rupture — always inspect placental location.',
    usCategory: 'obstetrics',
    usWindowId: 'ob',
    recommendedFreq: '3.5',
    defaultDepth: 18,
    defaultHr: 146,
    dopplerBox: { left: 46, top: 44, width: 17, height: 15, angle: 0 },
    dopplerLabel: 'Fetal Heart / Umbilical Flow',
    findings: [
      {
        id: 'trans-head',
        label: 'Fetal Head (Lateral Left)',
        x: 28,
        y: 52,
        note: 'Rounded fetal skull oriented horizontally in the maternal flank instead of the pelvis.',
      },
      {
        id: 'trans-spine',
        label: 'Horizontal Fetal Spine',
        x: 53,
        y: 55,
        note: 'Vertebral column and rib cage crossing transversely across the uterine midline.',
      },
      {
        id: 'trans-pelvis',
        label: 'Buttocks & Legs (Right)',
        x: 72,
        y: 42,
        note: 'Fetal rump and flexed thighs occupying the contralateral maternal flank.',
      },
    ],
  },

  // ==================== ULTRASOUND — CARDIAC & VASCULAR ====================
  {
    id: 'us-pericardial-effusion',
    modality: 'US',
    domain: 'cardiac',
    studyId: 'echo-plax',
    shortLabel: 'Pericardial Effusion',
    title: 'Moderate Pericardial Effusion (PLAX)',
    subtitle: '2.5 MHz Phased Array · Live Cardiac Loop',
    imageUrl: usPericardialEffusionImg,
    normalUrl: normalUsPlaxImg,
    normalLabel: 'Normal PLAX Echocardiogram',
    alt: 'Parasternal long axis echocardiogram showing an anechoic pericardial effusion stripe posterior to the left ventricle and anterior to the descending aorta',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'A distinct black fluid band surrounds the posterior left ventricular epicardium and tapers cleanly anterior to the circular descending thoracic aorta (DA).',
    keyDifferentials: ['Left pleural effusion (tracks posterior to DA)', 'Epicardial fat pad (speckled)', 'Descending aortic aneurysm'],
    teachingPearl:
      'Always use the descending thoracic aorta (DA) on PLAX as your landmark: pericardial effusion stays ANTERIOR to it, while pleural effusion passes POSTERIOR.',
    usCategory: 'cardiac',
    usWindowId: 'plax',
    recommendedFreq: '2.5',
    defaultDepth: 16,
    defaultHr: 108,
    dopplerBox: { left: 45, top: 43, width: 20, height: 18, angle: -24 },
    dopplerLabel: 'Mitral Inflow Variation',
    findings: [
      {
        id: 'peff-band',
        label: 'Pericardial Fluid Stripe',
        x: 54,
        y: 80,
        note: 'Anechoic fluid pocket separating posterior LV myocardium from the parietal pericardium.',
      },
      {
        id: 'peff-da',
        label: 'Descending Aorta (DA)',
        x: 74,
        y: 61,
        note: 'Crucial anatomical boundary — effusion remains anterior to the circular DA cross-section.',
      },
    ],
  },
  {
    id: 'us-carotid-plaque',
    modality: 'US',
    domain: 'vascular',
    studyId: 'echo-plax',
    shortLabel: 'Carotid Plaque',
    title: 'Calcified Carotid Artery Plaque (~60% Stenosis)',
    subtitle: '10 MHz Linear · Live Pulsatile Loop',
    imageUrl: usCarotidPlaqueImg,
    normalUrl: normalUsCarotidImg,
    normalLabel: 'Normal Transverse Carotid',
    alt: 'Transverse carotid ultrasound showing a bright echogenic crescentic calcified plaque narrowing the common carotid artery lumen',
    severity: 'urgent',
    aspectClass: 'aspect-[4/3]',
    summary:
      'An eccentric hyperechoic atherosclerotic plaque sits along the posterior-lateral wall of the common carotid artery (CCA), visibly narrowing the true patent lumen.',
    keyDifferentials: ['Mural thrombus (lower echogenicity)', 'Intimal flap / dissection', 'Acoustic edge artifact'],
    teachingPearl:
      'Pair transverse grayscale plaque morphology with longitudinal Color & Spectral Doppler peak systolic velocity (PSV > 125 cm/s signals ≥50% stenosis).',
    usCategory: 'vascular',
    usWindowId: 'carotid',
    recommendedFreq: '10.0',
    defaultDepth: 6,
    defaultHr: 78,
    dopplerBox: { left: 34, top: 38, width: 20, height: 22, angle: 0 },
    dopplerLabel: 'Turbulent Stenotic Jet',
    findings: [
      {
        id: 'plaque-mass',
        label: 'Calcified Plaque',
        x: 43,
        y: 59,
        note: 'Bright echogenic crescentic plaque protruding into the posterior-lateral arterial wall.',
      },
      {
        id: 'plaque-lumen',
        label: 'Narrowed True Lumen',
        x: 43,
        y: 47,
        note: 'Patent residual anechoic channel significantly reduced in cross-sectional area.',
      },
    ],
  },

  // ==================== CT — ABDOMEN (8 ABNORMAL) ====================
  {
    id: 'ct-sbo',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Small Bowel Obstruction',
    title: 'Mechanical Small Bowel Obstruction (SBO)',
    subtitle: 'Portal Venous Axial CT · Air-Fluid Levels',
    imageUrl: ctSboImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial contrast CT showing multiple dilated fluid-filled small bowel loops with crisp air-fluid levels and decompressed distal colon',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'Multiple markedly dilated thin-walled small bowel loops (>3 cm) pack the anterior abdomen with sharp gas-fluid levels, contrasting with decompressed collapsed bowel laterally.',
    keyDifferentials: ['Adhesions (most common ~65%)', 'Incarcerated hernia', 'Neoplasm / volvulus / stricture'],
    teachingPearl:
      'Always hunt for the transition zone — the exact point where dilated proximal loops abruptly turn into collapsed distal bowel. Check for mesenteric swirl or bowel ischemia (non-enhancing wall).',
    ctPresetId: 'soft',
    ctWW: 400,
    ctWL: 40,
    findings: [
      {
        id: 'ct-sbo-afl',
        label: 'Dilated Loop w/ Air-Fluid Level',
        x: 40,
        y: 34,
        note: 'Gas anteriorly layered sharply above gray dependent intraluminal fluid.',
      },
      {
        id: 'ct-sbo-dist',
        label: 'Distended Proximal Small Bowel',
        x: 64,
        y: 48,
        note: 'Markedly dilated fluid-filled loop stretching thin enhancing bowel walls.',
      },
      {
        id: 'ct-sbo-col',
        label: 'Collapsed Distal Bowel',
        x: 82,
        y: 54,
        note: 'Decompressed colon confirming mechanical cutoff rather than diffuse ileus.',
      },
    ],
  },
  {
    id: 'ct-pneumoperitoneum',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Pneumoperitoneum (Free Air)',
    title: 'Large Pneumoperitoneum (Hollow Viscus Perforation)',
    subtitle: 'Axial CT · Lung / Air Window',
    imageUrl: ctPneumoperitoneumImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial abdominal CT demonstrating a massive jet-black crescent of free intraperitoneal air anterior to the liver and stomach',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'A broad anterior crescent of jet-black free intraperitoneal air lies non-dependently directly beneath the abdominal wall, sharply outlining the anterior margin of the liver and tracking along the falciform ligament.',
    keyDifferentials: ['Perforated peptic ulcer', 'Perforated diverticulitis / appendicitis', 'Post-surgical pneumoperitoneum (normal up to ~7 days)'],
    teachingPearl:
      'CT is vastly more sensitive than X-ray for tiny free air bubbles — ALWAYS scroll every abdominal CT through the Lung Window so free gas jumps off the screen!',
    ctPresetId: 'lung',
    ctWW: 1500,
    ctWL: -500,
    findings: [
      {
        id: 'ct-air-cresc',
        label: 'Anterior Free Air Crescent',
        x: 49,
        y: 25,
        note: 'Homogeneous jet-black free gas floating to the highest non-dependent aspect of the abdomen.',
      },
      {
        id: 'ct-air-lig',
        label: 'Gas Outlining Liver & Porta',
        x: 56,
        y: 45,
        note: 'Thin streak of ectopic gas dissecting beneath the left hepatic lobe and stomach.',
      },
    ],
  },
  {
    id: 'ct-appendicitis',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Acute Appendicitis (CT)',
    title: 'Acute Appendicitis with Appendicolith',
    subtitle: 'Portal Venous RLQ Axial CT · Fat Stranding',
    imageUrl: ctAppendicitisImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial contrast CT of the right lower quadrant showing a dilated thick-walled appendix containing a bright round white appendicolith surrounded by hazy fat stranding',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'In the right lower quadrant (viewer left), a markedly dilated (>10 mm) thick-walled fluid-filled appendix harbors a bright calcified round appendicolith and is ringed by hazy inflammatory mesenteric fat stranding.',
    keyDifferentials: ['Right-sided diverticulitis', 'Epiploic appendagitis', 'Crohn terminal ileitis', 'Perforated appendiceal abscess'],
    teachingPearl:
      'The presence of a bright white calcified appendicolith carries higher risk of perforation and failure of antibiotics-only conservative management.',
    ctPresetId: 'soft',
    ctWW: 400,
    ctWL: 40,
    findings: [
      {
        id: 'ct-app-lumen',
        label: 'Dilated Enhancing Appendix',
        x: 24,
        y: 43,
        note: 'Distended fluid-filled tubular structure (>10 mm) with bright hyperemic mucosal wall.',
      },
      {
        id: 'ct-app-stone',
        label: 'Calcified Appendicolith',
        x: 24,
        y: 51,
        note: 'Dense pure-white intraluminal fecalith obstructing appendiceal drainage.',
      },
      {
        id: 'ct-app-strand',
        label: 'Periappendiceal Fat Stranding',
        x: 34,
        y: 54,
        note: 'Feathery gray inflammatory edema replacing normally dark RLQ retroperitoneal fat.',
      },
    ],
  },
  {
    id: 'ct-pancreatitis',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Necrotizing Pancreatitis',
    title: 'Acute Necrotizing Pancreatitis',
    subtitle: 'Portal Venous Axial CT · Soft Tissue Window',
    imageUrl: ctPancreatitisImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial contrast-enhanced abdominal CT demonstrating acute necrotizing pancreatitis with non-enhancing parenchyma and peripancreatic fluid stranding',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'Markedly enlarged edematous pancreas with focal hypoenhancing non-viable necrotic parenchyma and surrounding inflammatory fat stranding and acute peripancreatic fluid.',
    keyDifferentials: ['Pancreatic ductal adenocarcinoma', 'Walled-off necrosis / pseudocyst', 'Autoimmune pancreatitis'],
    teachingPearl:
      'Normal pancreatic parenchyma enhances briskly and uniformly in the portal venous phase; confluent hypoenhancing areas >30% carry elevated morbidity.',
    ctPresetId: 'soft',
    ctWW: 400,
    ctWL: 40,
    findings: [
      {
        id: 'panc-necrosis',
        label: 'Non-Enhancing Necrosis',
        x: 63,
        y: 47,
        note: 'Hypoattenuating parenchymal zone failing to uptake IV contrast compared to normal head/tail.',
      },
      {
        id: 'panc-fluid',
        label: 'Peripancreatic Fluid',
        x: 73,
        y: 62,
        note: 'Ill-defined low-attenuation inflammatory fluid tracking into the anterior pararenal space.',
      },
    ],
  },
  {
    id: 'ct-liver-hcc',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Liver Mass / HCC',
    title: 'Hepatocellular Carcinoma (Solitary Liver Mass)',
    subtitle: 'Arterial-Phase Axial CT · Liver Window',
    imageUrl: ctLiverHccImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Arterial-phase axial abdominal CT demonstrating a well-defined hyperenhancing heterogeneous liver mass in the right hepatic lobe',
    severity: 'urgent',
    aspectClass: 'aspect-square',
    summary:
      'A well-circumscribed ~5 cm focal mass occupies the right hepatic lobe with avid arterial-phase peripheral hyperenhancement surrounding a darker hypodense central necrotic core.',
    keyDifferentials: ['Liver metastasis (often hypoenhancing rim)', 'Pyogenic/amoebic hepatic abscess', 'Cholangiocarcinoma', 'Atypical hemangioma'],
    teachingPearl:
      'Classic LI-RADS hallmark of HCC in cirrhosis is arterial phase hyperenhancement (“bright early”) followed by portal-venous washout (“darker late”) and an enhancing capsule.',
    ctPresetId: 'liver',
    ctWW: 160,
    ctWL: 40,
    findings: [
      {
        id: 'hcc-rim',
        label: 'Arterial Hyperenhancing Rim',
        x: 22,
        y: 41,
        note: 'Bright neovascular arterial enhancement along the perimeter of the hepatic lesion.',
      },
      {
        id: 'hcc-core',
        label: 'Central Hypodense Core',
        x: 29,
        y: 43,
        note: 'Lower-attenuation necrotic or washed-out center contrasting cleanly against background liver.',
      },
    ],
  },
  {
    id: 'ct-renal-stone',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Renal Stone / Hydro (CT)',
    title: 'Obstructing Left Renal / UPJ Calculus',
    subtitle: 'Axial Abdominal CT · Renal Pelvis Dilation',
    imageUrl: ctRenalStoneImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial abdominal CT showing a bright white round stone lodged inside a dilated left renal pelvis causing mild obstructive hydronephrosis',
    severity: 'urgent',
    aspectClass: 'aspect-square',
    summary:
      'A sharply defined intensely bright calcified calculus sits directly inside the dilated dark-gray left renal pelvis (viewer right), creating unilateral obstructive hydronephrosis.',
    keyDifferentials: ['Phlebolith (outside ureter, central lucency)', 'Indinavir stone (radiolucent)', 'Urothelial clot or tumor'],
    teachingPearl:
      'Non-contrast CT KUB is the gold standard for suspected renal colic (~98% sensitive). Stones ≤5 mm usually pass spontaneously; ≥7–10 mm often require urologic intervention.',
    ctPresetId: 'soft',
    ctWW: 400,
    ctWL: 40,
    findings: [
      {
        id: 'ct-rs-stone',
        label: 'Bright UPJ Calculus',
        x: 68,
        y: 55,
        note: 'Pure-white high-attenuation stone (~1000 HU) obstructing outflow at the left ureteropelvic junction.',
      },
      {
        id: 'ct-rs-pelvis',
        label: 'Dilated Left Renal Pelvis',
        x: 64,
        y: 52,
        note: 'Rounded fluid-filled urine sac expanding medially ahead of the obstructive stone.',
      },
    ],
  },
  {
    id: 'ct-cirrhosis-ascites',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Cirrhosis & Ascites (CT)',
    title: 'Hepatic Cirrhosis, Varices & Ascites',
    subtitle: 'Portal Venous Axial CT · Portal Hypertension',
    imageUrl: ctCirrhosisAscitesImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial contrast CT showing a shrunken nodular cirrhotic liver surrounded by broad dark peritoneal ascites, splenomegaly, and tortuous splenic hilar varices',
    severity: 'urgent',
    aspectClass: 'aspect-square',
    summary:
      'Markedly scalloped nodular cirrhotic liver sits inside a wide circumferential rim of low-attenuation peritoneal ascites, accompanied by splenomegaly and tortuous portosystemic collateral varices.',
    keyDifferentials: ['Peritoneal carcinomatosis (omental caking)', 'Right-heart failure congestive hepatopathy', 'Budd–Chiari syndrome'],
    teachingPearl:
      'Look closely at the triad of portal hypertension on CT: nodular liver + enlarged spleen + tortuous bright collateral vessels (varices) + peritoneal ascites.',
    ctPresetId: 'soft',
    ctWW: 400,
    ctWL: 40,
    findings: [
      {
        id: 'ct-c-asc',
        label: 'Large-Volume Ascites',
        x: 15,
        y: 62,
        note: 'Wide crescent of low-attenuation simple fluid (~0–15 HU) flanking the liver and abdominal wall.',
      },
      {
        id: 'ct-c-nod',
        label: 'Scalloped Nodular Liver',
        x: 34,
        y: 35,
        note: 'Irregular bumpy hepatic capsule typical of advanced regenerative nodule cirrhosis.',
      },
      {
        id: 'ct-c-var',
        label: 'Splenic Varices & Splenomegaly',
        x: 78,
        y: 52,
        note: 'Enlarged spleen with engorged tortuous venous collaterals clustered at the splenic hilum.',
      },
    ],
  },
  {
    id: 'ct-aaa',
    modality: 'CT',
    domain: 'abdomen',
    studyId: 'abdomen-ct-axial',
    shortLabel: 'Abdominal Aortic Aneurysm',
    title: 'AAA with Eccentric Mural Thrombus',
    subtitle: 'Contrast Axial CT · Retroperitoneal Vascular',
    imageUrl: ctAaaImg,
    normalUrl: normalCtAbdomenImg,
    normalLabel: 'Normal Abdominal Axial CT',
    alt: 'Axial contrast CT showing a massively dilated abdominal aortic aneurysm anterior to the lumbar vertebra with bright central lumen and gray mural thrombus',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'Fusiform dilation of the infrarenal abdominal aorta well above the 3.0 cm threshold, lined by a thick crescentic gray mural thrombus and faint peripheral wall calcification.',
    keyDifferentials: ['Contained aortic rupture (retroperitoneal hematoma)', 'Mycotic aneurysm', 'Aortic dissection flap'],
    teachingPearl:
      'Always measure outer-to-outer orthogonal wall diameter (not just the bright contrast lumen) — repair is generally considered at ≥5.5 cm in men or ≥5.0 cm in women.',
    ctPresetId: 'soft',
    ctWW: 380,
    ctWL: 50,
    findings: [
      {
        id: 'aaa-lumen',
        label: 'Patent Contrast Lumen',
        x: 50,
        y: 56,
        note: 'Brightly enhancing residual blood flow channel inside the aneurysm sac.',
      },
      {
        id: 'aaa-thrombus',
        label: 'Mural Thrombus',
        x: 57,
        y: 56,
        note: 'Low-attenuation eccentric crescent of organized clot lining the dilated aortic wall.',
      },
      {
        id: 'aaa-wall',
        label: 'Calcified Outer Wall',
        x: 60,
        y: 50,
        note: 'Atherosclerotic rim calcification demarcating the true outer diameter for measurement.',
      },
    ],
  },

  // ==================== MRI & MRCP — ABDOMEN ====================
  {
    id: 'mri-liver-hemangioma',
    modality: 'MRI',
    domain: 'abdomen',
    mriCategory: 'abdomen',
    studyId: 'brain-mri-axial',
    shortLabel: 'Hepatic Hemangioma (T2)',
    title: 'Benign Hepatic Hemangioma (“Lightbulb Sign”)',
    subtitle: 'Axial T2 Fat-Sat Abdominal MRI · Liver Lesion',
    imageUrl: mriLiverHemangiomaImg,
    normalUrl: normalMriAbdomenImg,
    normalLabel: 'Normal Axial T2 Abdomen MRI',
    alt: 'Axial T2 fat-suppressed abdominal MRI revealing a sharply marginated lobulated intensely bright white hepatic hemangioma in the right liver lobe',
    severity: 'high-yield',
    aspectClass: 'aspect-square',
    summary:
      'Sharply marginated, lobulated focal lesion inside the right hepatic lobe glows intensely bright pure white on heavily T2-weighted MRI — nearly matching cerebrospinal fluid.',
    keyDifferentials: ['Simple hepatic cyst (zero post-contrast fill-in)', 'Hypervascular metastasis', 'Hepatocellular carcinoma (usually mildly T2 bright)'],
    teachingPearl:
      'Paired with dynamic contrast MRI, benign hemangiomas display unmistakable peripheral nodular discontinuous enhancement followed by slow centripetal fill-in — leave them alone (no biopsy needed)!',
    mriSequence: 't2',
    findings: [
      {
        id: 'hem-mass',
        label: 'T2 “Lightbulb” Hemangioma',
        x: 24,
        y: 52,
        note: 'Lobulated sharply circumscribed lesion shining markedly brighter than surrounding liver parenchyma.',
      },
      {
        id: 'hem-csf',
        label: 'CSF Reference Brightness',
        x: 50,
        y: 72,
        note: 'Bright spinal canal CSF serves as a classic T2 fluid benchmark matching hemangioma intensity.',
      },
    ],
  },
  {
    id: 'mrcp-cbd-stone',
    modality: 'MRI',
    domain: 'abdomen',
    mriCategory: 'abdomen',
    studyId: 'lumbar-spine-mri',
    shortLabel: 'MRCP CBD Stone',
    title: 'Choledocholithiasis (Common Bile Duct Stone)',
    subtitle: 'Coronal 3D MRCP · Biliary Obstruction',
    imageUrl: mrcpCbdStoneImg,
    normalUrl: normalMriAbdomenImg,
    normalLabel: 'Normal Abdominal T2 MRI',
    alt: 'Coronal 3D MRCP showing dilated bright white intrahepatic and common bile ducts with a crisp dark round filling defect representing an impacted distal CBD stone',
    severity: 'critical',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Heavily T2-weighted coronal MRCP illuminates the entire dilated fluid-filled biliary tree pure white, exposing a razor-sharp round dark black filling defect (stone) lodged inside the dilated distal common bile duct (CBD).',
    keyDifferentials: ['Pneumobilia (rises non-dependently, irregular)', 'Cholangiocarcinoma / ampullary mass', 'Biliary sludge or blood clot'],
    teachingPearl:
      'Normal adult CBD measures ≤6 mm (add ~1 mm per decade over 60). Unlike invasive ERCP, MRCP carries ZERO radiation or pancreatitis risk when confirming suspected choledocholithiasis.',
    mriSequence: 't2',
    findings: [
      {
        id: 'mrcp-stone',
        label: 'Impacted CBD Stone',
        x: 47,
        y: 56,
        note: 'Crisp dark round filling defect completely surrounded by bright white static bile.',
      },
      {
        id: 'mrcp-ihd',
        label: 'Dilated Intrahepatic Ducts',
        x: 45,
        y: 25,
        note: 'Branching white biliary radicles upstream distended by downstream stone obstruction.',
      },
      {
        id: 'mrcp-gb',
        label: 'Distended Gallbladder',
        x: 29,
        y: 44,
        note: 'Brightly fluid-filled gallbladder connected via the cystic duct to the dilated CBD.',
      },
    ],
  },

  // ==================== MRI — BRAIN & MSK ====================
  {
    id: 'mri-mca-stroke',
    modality: 'MRI',
    domain: 'neuro',
    mriCategory: 'neuro-msk',
    studyId: 'brain-mri-axial',
    shortLabel: 'Acute Right MCA Stroke',
    title: 'Acute Right MCA Territory Infarct',
    subtitle: 'Axial T2 / FLAIR Brain MRI · Cytotoxic Edema',
    imageUrl: mriMcaStrokeImg,
    normalUrl: normalMriBrainImg,
    normalLabel: 'Normal Axial Brain T2 MRI',
    alt: 'Axial T2 brain MRI demonstrating bright wedge-shaped cortical edema in the right middle cerebral artery territory with insular involvement',
    severity: 'critical',
    aspectClass: 'aspect-square',
    summary:
      'Wedge-shaped hyperintense cytotoxic edema occupies the right frontoparietal cortex and insular ribbon in classic middle cerebral artery distribution with early sulcal effacement.',
    keyDifferentials: ['Subacute watershed infarct', 'High-grade glioma / tumor edema', 'Herpes simplex encephalitis'],
    teachingPearl:
      'On MRI, hyperintense DWI with matching dark ADC detects acute stroke within minutes, whereas T2/FLAIR hyperintensity typically becomes bright after 4.5–6 hours.',
    mriSequence: 'flair',
    findings: [
      {
        id: 'mca-cortex',
        label: 'Cortical Edema Wedge',
        x: 22,
        y: 42,
        note: 'Hyperintense swelling of right lateral MCA territory gray and subcortical white matter.',
      },
      {
        id: 'mca-insula',
        label: 'Insular Ribbon Signal',
        x: 31,
        y: 44,
        note: 'Loss of normal dark-gray/white interface along the right insular cortex.',
      },
    ],
  },
  {
    id: 'mri-acl-tear',
    modality: 'MRI',
    domain: 'msk',
    mriCategory: 'neuro-msk',
    studyId: 'knee-mri-sagittal',
    shortLabel: 'Complete ACL Tear',
    title: 'Complete ACL Tear + Bone Contusions',
    subtitle: 'Sagittal PD Fat-Sat Knee MRI · Pivot-Shift Pattern',
    imageUrl: mriAclTearImg,
    normalUrl: normalMriKneeImg,
    normalLabel: 'Normal Sagittal Knee MRI',
    alt: 'Sagittal PD fat-suppressed knee MRI showing complete disruption of the ACL fibers, suprapatellar joint effusion, and kissing bone bruises',
    severity: 'high-yield',
    aspectClass: 'aspect-square',
    summary:
      'Full-thickness disruption of the mid-substance anterior cruciate ligament with lax abnormal angulation, large suprapatellar hemarthrosis, and classic lateral pivot-shift bone bruises.',
    keyDifferentials: ['Partial ACL sprain / mucoid degeneration', 'PCL avulsion', 'Meniscal bucket-handle flip'],
    teachingPearl:
      'Look for the “kissing contusion” signature: bright marrow edema on the anterior lateral femoral condyle and posterior lateral tibial plateau predicts ACL rupture >90%.',
    mriSequence: 'pd',
    findings: [
      {
        id: 'acl-eff',
        label: 'Joint Effusion',
        x: 25,
        y: 29,
        note: 'Hyperintense suprapatellar recess distension from acute intra-articular hemarthrosis.',
      },
      {
        id: 'acl-rupture',
        label: 'Torn ACL Fibers',
        x: 48,
        y: 56,
        note: 'Discontinuity and wavy horizontal orientation replacing normal taut dark ACL bands.',
      },
      {
        id: 'acl-fem',
        label: 'Femoral Bone Bruise',
        x: 60,
        y: 46,
        note: 'Impaction trabecular marrow edema along the femoral condyle.',
      },
      {
        id: 'acl-tib',
        label: 'Tibial Bone Bruise',
        x: 58,
        y: 66,
        note: 'Paired posterior tibial plateau marrow edema completing the pivot-shift pattern.',
      },
    ],
  },
  {
    id: 'mri-lumbar-herniation',
    modality: 'MRI',
    domain: 'msk',
    mriCategory: 'neuro-msk',
    studyId: 'lumbar-spine-mri',
    shortLabel: 'L4–L5 Disc Herniation',
    title: 'L4–L5 Posterior Disc Extrusion',
    subtitle: 'Sagittal T2 Lumbar Spine MRI · Canal Stenosis',
    imageUrl: mriLumbarHerniationImg,
    normalUrl: normalMriLumbarImg,
    normalLabel: 'Normal Sagittal Lumbar MRI',
    alt: 'Sagittal T2 lumbar spine MRI showing a dark desiccated L4-L5 intervertebral disc herniating posteriorly and compressing the bright CSF thecal sac',
    severity: 'urgent',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Desiccated low-signal L4–L5 nucleus pulposus extrudes posteriorly beyond the vertebral margin, indenting the anterior epidural fat and severely effacing the bright CSF thecal sac.',
    keyDifferentials: ['Epidural abscess', 'Synovial facet cyst', 'Sequestered free disc fragment'],
    teachingPearl:
      'Check for cauda equina red flags on axial T2 slices — severe central compression paired with saddle anesthesia or urinary retention is a surgical emergency.',
    mriSequence: 't2',
    findings: [
      {
        id: 'disc-desic',
        label: 'Desiccated Disc',
        x: 44,
        y: 65,
        note: 'Loss of normal bright central T2 hydration signal inside the narrowed L4–L5 intervertebral disc.',
      },
      {
        id: 'disc-ext',
        label: 'Posterior Extrusion',
        x: 53,
        y: 65,
        note: 'Focal dark disc material protruding past the posterior vertebral body line into the canal.',
      },
      {
        id: 'disc-sac',
        label: 'Compressed Thecal Sac',
        x: 56,
        y: 65,
        note: 'Marked focal effacement of the bright CSF column and crowding of the cauda equina roots.',
      },
    ],
  },

  // ==================== ANGIOGRAPHY ====================
  {
    id: 'angio-lad-stenosis',
    modality: 'Angio',
    domain: 'cardiac',
    studyId: 'coronary-angio',
    shortLabel: '90% LAD Stenosis',
    title: 'Critical 90% Proximal–Mid LAD Stenosis',
    subtitle: 'RAO/AP Cranial Fluoroscopy · High-Grade Lesion',
    imageUrl: angioLadStenosisImg,
    normalUrl: normalAngioCombinedImg,
    normalLabel: 'Normal Coronary Angiogram',
    alt: 'Coronary angiogram revealing a critical focal 90 percent hourglass stenosis inside the proximal to mid left anterior descending artery',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Severe focal hourglass luminal narrowing (~90% diameter reduction) inside the proximal-to-mid LAD creates critical flow limitation across the anterior interventricular septum.',
    keyDifferentials: ['Focal coronary vasospasm (resolves with NTG)', 'Myocardial bridging (systolic only)', 'Spontaneous dissection'],
    teachingPearl:
      'A ≥70% non-left-main epicardial stenosis (or ≥50% LMCA) is hemodynamically significant; assess orthogonal views before sizing balloons or drug-eluting stents.',
    angioProjectionId: 'combined',
    cArmAngle: 'RAO 10° · Cranial 30°',
    mmPerPercent: 1.3,
    findings: [
      {
        id: 'lad-pinch',
        label: '90% Focal Stenosis',
        x: 62,
        y: 42,
        note: 'Severe concentric hourglass pinch reducing contrast column to a thin hairline.',
      },
    ],
  },
  {
    id: 'angio-rca-occlusion',
    modality: 'Angio',
    domain: 'cardiac',
    studyId: 'coronary-angio',
    shortLabel: 'Total Mid-RCA Occlusion',
    title: '100% Complete Mid-RCA Occlusion',
    subtitle: 'LAO 40° Fluoroscopy · TIMI 0 Cut-Off',
    imageUrl: angioRcaOcclusionImg,
    normalUrl: normalAngioRcaImg,
    normalLabel: 'Normal LAO 40° RCA Angiogram',
    alt: 'LAO 40 degree right coronary angiogram demonstrating abrupt total occlusion of the mid-RCA with zero distal filling of the crux or PDA',
    severity: 'critical',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Proximal RCA opacifies cleanly before terminating abruptly at a blunt thrombotic stump in the mid-vessel (TIMI 0 flow) with complete absence of distal crux, PDA, and PLB filling.',
    keyDifferentials: ['Chronic total occlusion (with collaterals)', 'Severe ostial catheter damping', 'Coronary air/thrombus embolism'],
    teachingPearl:
      'Acute inferior STEMI with abrupt mid-RCA cut-off mandates emergent primary PCI; watch for bradycardia or AV block because the AV nodal artery rises at the crux.',
    angioProjectionId: 'rca-lao',
    cArmAngle: 'LAO 40° · Cranial 0°',
    mmPerPercent: 1.35,
    findings: [
      {
        id: 'rca-stump',
        label: 'Abrupt Occlusion Stump',
        x: 49,
        y: 71,
        note: 'Blunt 100% cut-off of contrast flow inside the mid-to-distal RCA bend (TIMI 0).',
      },
      {
        id: 'rca-absent',
        label: 'Absent Distal Crux / PDA',
        x: 65,
        y: 68,
        note: 'Complete non-opacification of the downstream crux, PDA, and posterolateral territory.',
      },
    ],
  },
];

export const getPathologiesByModality = (modality: PathologyModality): AbnormalScanEntry[] =>
  ABNORMAL_SCANS.filter((p) => p.modality === modality);

export const getPathologiesByStudyId = (studyId: string): AbnormalScanEntry[] =>
  ABNORMAL_SCANS.filter((p) => p.studyId === studyId);

export const getAbdominalPathologies = (): AbnormalScanEntry[] =>
  ABNORMAL_SCANS.filter((p) => p.domain === 'abdomen');

export const getChestXrayPathologies = (): AbnormalScanEntry[] =>
  ABNORMAL_SCANS.filter((p) => p.modality === 'X-Ray' && p.xrayRegion === 'chest');
