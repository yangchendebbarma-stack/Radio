import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bookmark,
  Check,
  Columns2,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Waves,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Study } from '../../types';
import { UltrasoundSimulator } from '../SimulatorsView';
import { LiveUltrasoundCanvas } from '../LiveUltrasoundCanvas';
import { NormalAbnormalToggle } from '../NormalAbnormalToggle';
import { getPathologiesByModality, type AbnormalScanEntry } from '../../data/pathologies';
import echoPlaxImg from '../../assets/images/scan_echo_plax_real_1798595080250.jpg';
import usA4cImg from '../../assets/images/us_a4c_real_2d_1798595710773.jpg';
import usRuqImg from '../../assets/images/us_ruq_liver_kidney_real_2d_1798595712741.jpg';
import usLuqImg from '../../assets/images/us_spleen_luq_real_2d_1798595714011.jpg';
import usCarotidImg from '../../assets/images/us_carotid_transverse_real_2d_1798595711832.jpg';
import usObCephalicImg from '../../assets/images/us_ob_normal_cephalic_1798625756677.jpg';
import usNormalKidneyImg from '../../assets/images/us_abdomen_normal_kidney_1798625754956.jpg';

interface UsTopicViewProps {
  studies: Study[];
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (studyId: string, note: string) => void;
}

interface UsStructure {
  id: string;
  name: string;
  x: number;
  y: number;
  description: string;
  watchpoint: string;
}

type UsCategory = 'all' | 'cardiac' | 'abdomen' | 'obstetrics' | 'vascular';

interface UsWindow {
  id: 'plax' | 'a4c' | 'ruq' | 'luq' | 'carotid' | 'ob' | 'kidney';
  category: Exclude<UsCategory, 'all'>;
  shortLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
  recommendedFreq: '2.5' | '3.5' | '10.0';
  defaultDepth: number;
  defaultHr?: number;
  probePos: { x: number; y: number };
  probePlacement: string;
  dopplerBox: { left: number; top: number; width: number; height: number; angle: number };
  dopplerLabel: string;
  hasBakedLabels?: boolean;
  structures: UsStructure[];
}

const US_CATEGORIES: Array<{ id: UsCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'obstetrics', label: 'Obstetrics' },
  { id: 'abdomen', label: 'Abdomen' },
  { id: 'cardiac', label: 'Cardiac' },
  { id: 'vascular', label: 'Vascular' },
];

const TRANSDUCERS = [
  { id: '2.5' as const, label: '2.5 MHz Phased', note: 'Deep cardiac & intercostal windows' },
  { id: '3.5' as const, label: '3.5 MHz Curvilinear', note: 'Abdominal, FAST, hepatic & renal sweeps' },
  { id: '10.0' as const, label: '10 MHz Linear', note: 'Superficial carotid, thyroid & MSK detail' },
];

const US_WINDOWS: UsWindow[] = [
  {
    id: 'plax',
    category: 'cardiac',
    shortLabel: 'PLAX Echo',
    title: 'Parasternal Long Axis (PLAX)',
    subtitle: 'Left 3rd–4th ICS · marker to right shoulder',
    imageUrl: echoPlaxImg,
    alt: 'Real 2D parasternal long axis echocardiogram showing RVOT, IVS, aortic root, left atrium, and left ventricle',
    recommendedFreq: '2.5',
    defaultDepth: 16,
    probePos: { x: 46, y: 31 },
    probePlacement: 'Left sternal border, 3rd–4th intercostal space',
    dopplerBox: { left: 45, top: 43, width: 20, height: 18, angle: -24 },
    dopplerLabel: 'Mitral / LVOT Color Flow',
    hasBakedLabels: true,
    structures: [
      {
        id: 'rvot',
        name: 'Right Ventricular Outflow Tract (RVOT)',
        x: 58,
        y: 22,
        description: 'Most anterior cardiac chamber lying immediately beneath the chest wall.',
        watchpoint: 'RV dilation and septal flattening suggest acute pressure overload (e.g., PE).',
      },
      {
        id: 'ivs',
        name: 'Interventricular Septum (IVS)',
        x: 47,
        y: 45,
        description: 'Muscular partition between RV and LV, continuous anteriorly with the aortic root.',
        watchpoint: 'Normal diastolic thickness is 6–10 mm; check for asymmetric hypertrophy.',
      },
      {
        id: 'aortic-root',
        name: 'Aortic Root',
        x: 30,
        y: 50,
        description: 'Houses the trileaflet aortic valve and sinuses of Valsalva exiting the LV.',
        watchpoint: 'Measure perpendicular diameter; compare closely against left atrium size.',
      },
      {
        id: 'la',
        name: 'Left Atrium (LA)',
        x: 72,
        y: 34,
        description: 'Posterior receiving chamber roughly equal in AP diameter to the aortic root.',
        watchpoint: 'LA enlargement accompanies chronic mitral regurgitation or atrial fibrillation.',
      },
      {
        id: 'lv',
        name: 'Left Ventricle (LV)',
        x: 61,
        y: 66,
        description: 'Primary systemic pumping chamber evaluated for chamber size and wall thickening.',
        watchpoint: 'Trace endocardial excursion to visually estimate ejection fraction.',
      },
      {
        id: 'pericardium',
        name: 'Posterior Wall & Pericardial Line',
        x: 68,
        y: 78,
        description: 'Bright specular pericardial interface behind the posterior LV myocardium.',
        watchpoint: 'Pericardial effusion tracks anterior to the descending thoracic aorta.',
      },
    ],
  },
  {
    id: 'a4c',
    category: 'cardiac',
    shortLabel: 'A4C Echo',
    title: 'Apical 4-Chamber (A4C)',
    subtitle: 'Left 5th ICS · apex · marker to patient left',
    imageUrl: usA4cImg,
    alt: 'Real 2D apical 4-chamber echocardiogram showing RV, LV, IVS, RA, IAS, and LA',
    recommendedFreq: '2.5',
    defaultDepth: 16,
    probePos: { x: 58, y: 38 },
    probePlacement: 'Point of maximal impulse (5th ICS, mid-clavicular line)',
    dopplerBox: { left: 53, top: 47, width: 18, height: 18, angle: 0 },
    dopplerLabel: 'Mitral Inflow Doppler',
    hasBakedLabels: true,
    structures: [
      {
        id: 'rv',
        name: 'Right Ventricle (RV)',
        x: 32,
        y: 36,
        description: 'Crescentic chamber on viewer left; normally less than two-thirds the width of the LV.',
        watchpoint: 'RV:LV basal diameter ratio > 1.0 raises concern for right heart strain.',
      },
      {
        id: 'lv-a4c',
        name: 'Left Ventricle (LV)',
        x: 70,
        y: 31,
        description: 'Bullet-shaped apex-forming chamber on viewer right displaying global contractility.',
        watchpoint: 'Inspect apex carefully for akinesis or mural thrombus post-MI.',
      },
      {
        id: 'ivs-a4c',
        name: 'Interventricular Septum (IVS)',
        x: 49,
        y: 32,
        description: 'Vertical muscular wall dividing the ventricular apex toward the crux.',
        watchpoint: 'D-shaped or bowed septum signals elevated right ventricular pressure.',
      },
      {
        id: 'ra',
        name: 'Right Atrium (RA)',
        x: 31,
        y: 65,
        description: 'Low-pressure systemic venous receiving chamber below the tricuspid valve.',
        watchpoint: 'Tricuspid annulus normally sits slightly closer to the apex than the mitral annulus.',
      },
      {
        id: 'ias',
        name: 'Interatrial Septum (IAS)',
        x: 49,
        y: 63,
        description: 'Thin central partition separating right and left atria including the fossa ovalis.',
        watchpoint: 'Dropout here can be normal; confirm suspected ASD with color Doppler.',
      },
      {
        id: 'la-a4c',
        name: 'Left Atrium (LA)',
        x: 70,
        y: 72,
        description: 'Far-field left receiving chamber feeding the mitral valve inflow.',
        watchpoint: 'Enlarged LA area correlates with elevated filling pressures.',
      },
    ],
  },
  {
    id: 'ruq',
    category: 'abdomen',
    shortLabel: 'RUQ / Liver',
    title: 'RUQ — Morrison’s Pouch (FAST)',
    subtitle: 'Right mid-axillary line · ribs 8–11 · marker cephalad',
    imageUrl: usRuqImg,
    alt: 'Real 2D right upper quadrant abdominal ultrasound showing liver parenchyma, Morrison pouch, and right kidney',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    probePos: { x: 35, y: 52 },
    probePlacement: 'Right mid-axillary line, 8th–11th intercostal space',
    dopplerBox: { left: 58, top: 44, width: 17, height: 18, angle: 12 },
    dopplerLabel: 'Renal Hilar Flow',
    structures: [
      {
        id: 'liver-lobe',
        name: 'Right Hepatic Lobe',
        x: 28,
        y: 46,
        description: 'Homogeneous mid-gray solid parenchyma providing an ideal acoustic window.',
        watchpoint: 'Normal liver is mildly brighter than or isoechoic to the renal cortex.',
      },
      {
        id: 'morrisons-pouch',
        name: 'Hepatorenal Recess (Morrison’s Pouch)',
        x: 50,
        y: 53,
        description: 'Most dependent peritoneal pocket in a supine patient between liver and kidney.',
        watchpoint: 'An anechoic (black) stripe here indicates free intraperitoneal fluid or blood.',
      },
      {
        id: 'right-renal-cortex',
        name: 'Right Renal Cortex',
        x: 58,
        y: 64,
        description: 'Outer functional rim of the kidney containing glomeruli and convoluted tubules.',
        watchpoint: 'Markedly hyperechoic cortex suggests medical renal disease or fatty liver comparison.',
      },
      {
        id: 'renal-sinus',
        name: 'Echogenic Renal Sinus Fat',
        x: 68,
        y: 52,
        description: 'Bright central fatty core enclosing vessels, lymphatics, and the collecting system.',
        watchpoint: 'Black branching fluid pockets splaying the sinus fat define hydronephrosis.',
      },
      {
        id: 'renal-capsule',
        name: 'Gerota’s Fascia & Renal Capsule',
        x: 72,
        y: 37,
        description: 'Crisp echogenic fibrous envelope outlining the renal contour.',
        watchpoint: 'Trace the entire inferior tip of the liver and caudal pole for small fluid collections.',
      },
    ],
  },
  {
    id: 'luq',
    category: 'abdomen',
    shortLabel: 'LUQ / Spleen',
    title: 'LUQ — Splenorenal Recess',
    subtitle: 'Left posterior axillary line · marker cephalad',
    imageUrl: usLuqImg,
    alt: 'Real 2D left upper quadrant ultrasound showing spleen, splenorenal recess, hemidiaphragm, and left kidney',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    probePos: { x: 65, y: 52 },
    probePlacement: 'Left posterior axillary line (“knuckles to the bed”)',
    dopplerBox: { left: 49, top: 58, width: 17, height: 15, angle: -10 },
    dopplerLabel: 'Splenorenal / Hilar Flow',
    structures: [
      {
        id: 'spleen-parenchyma',
        name: 'Splenic Parenchyma',
        x: 51,
        y: 38,
        description: 'Smooth finely textured homogeneous organ superior to the left kidney.',
        watchpoint: 'Length > 13 cm indicates splenomegaly; check for wedge-shaped infarcts or lacerations.',
      },
      {
        id: 'splenorenal-recess',
        name: 'Splenorenal Recess',
        x: 50,
        y: 51,
        description: 'Potential space between the spleen and left kidney; free fluid often pools superiorly first.',
        watchpoint: 'Inspect both above the spleen and along the splenorenal interface.',
      },
      {
        id: 'left-diaphragm',
        name: 'Left Hemidiaphragm',
        x: 32,
        y: 59,
        description: 'Bright curved reflective boundary separating abdominal spleen from thoracic cavity.',
        watchpoint: 'Loss of mirror artifact above the diaphragm reveals a left pleural effusion.',
      },
      {
        id: 'left-renal-cortex',
        name: 'Left Renal Cortex',
        x: 48,
        y: 72,
        description: 'Bean-shaped outer cortex sitting beneath the lower pole of the spleen.',
        watchpoint: 'Normal cortical thickness measures roughly 1.0–1.6 cm with smooth contour.',
      },
      {
        id: 'left-renal-sinus',
        name: 'Left Renal Sinus Fat',
        x: 58,
        y: 66,
        description: 'Bright central renal hilum encasing the pelvicalyceal system and vessels.',
        watchpoint: 'Echogenic focus with posterior acoustic shadowing indicates a renal calculus.',
      },
    ],
  },
  {
    id: 'carotid',
    category: 'vascular',
    shortLabel: 'Carotid Trans.',
    title: 'Transverse Carotid & IJV',
    subtitle: 'Anterior neck · linear array · marker to patient right',
    imageUrl: usCarotidImg,
    alt: 'Real 2D transverse neck ultrasound showing sternocleidomastoid muscle, common carotid artery, and internal jugular vein',
    recommendedFreq: '10.0',
    defaultDepth: 6,
    probePos: { x: 54, y: 16 },
    probePlacement: 'Lateral anterior neck, anterior border of SCM muscle',
    dopplerBox: { left: 35, top: 42, width: 18, height: 22, angle: 0 },
    dopplerLabel: 'CCA Pulsatile Flow',
    hasBakedLabels: true,
    structures: [
      {
        id: 'scm',
        name: 'Sternocleidomastoid Muscle (SCM)',
        x: 50,
        y: 21,
        description: 'Superficial striated muscular landmark draping diagonally across the carotid sheath.',
        watchpoint: 'Bright fascial bands define the roof of the vascular access corridor.',
      },
      {
        id: 'cca',
        name: 'Common Carotid Artery (CCA)',
        x: 44,
        y: 41,
        description: 'Thick-walled round pulsatile artery located medial and deep to the IJV.',
        watchpoint: 'Non-compressible with probe pressure; inspect walls for intima-media plaque.',
      },
      {
        id: 'ijv',
        name: 'Internal Jugular Vein (IJV)',
        x: 65,
        y: 36,
        description: 'Thin-walled ovoid venous lumen situated lateral to the carotid artery.',
        watchpoint: 'Readily collapses with gentle transducer compression unless thrombosed.',
      },
      {
        id: 'enhancement',
        name: 'Posterior Acoustic Enhancement',
        x: 66,
        y: 63,
        description: 'Brighter echo band deep to fluid-filled vessels due to minimal sound attenuation.',
        watchpoint: 'Helpful acoustic artifact confirming an anechoic structure is truly fluid-filled.',
      },
      {
        id: 'thyroid-zone',
        name: 'Paratracheal / Thyroid Zone',
        x: 29,
        y: 55,
        description: 'Medial compartment bordering the homogeneous thyroid lobe and tracheal shadow.',
        watchpoint: 'Maintain strict medial awareness to avoid tracheal puncture during cannulation.',
      },
    ],
  },
  {
    id: 'kidney',
    category: 'abdomen',
    shortLabel: 'Normal Kidney',
    title: 'Longitudinal Right Kidney (Normal)',
    subtitle: 'Right flank · 3.5 MHz curvilinear · marker cephalad',
    imageUrl: usNormalKidneyImg,
    alt: 'Real 2D longitudinal abdominal ultrasound showing a normal bean-shaped right kidney with compact bright central sinus fat and zero hydronephrosis',
    recommendedFreq: '3.5',
    defaultDepth: 15,
    probePos: { x: 26, y: 63 },
    probePlacement: 'Right lateral flank, subcostal/intercostal coronal window',
    dopplerBox: { left: 42, top: 44, width: 22, height: 22, angle: 6 },
    dopplerLabel: 'Normal Renal Hilar Flow',
    structures: [
      {
        id: 'k-liver',
        name: 'Overlying Hepatic Window',
        x: 36,
        y: 30,
        description: 'Smooth homogeneous mid-gray liver lobe providing an acoustic window superiorly.',
        watchpoint: 'Renal cortex should normally appear equal to or slightly darker than liver.',
      },
      {
        id: 'k-capsule',
        name: 'Echogenic Renal Capsule',
        x: 53,
        y: 37,
        description: 'Crisp thin bright fibrous envelope outlining the normal bean-shaped kidney.',
        watchpoint: 'Smooth contour without focal bulging or perinephric fluid halo.',
      },
      {
        id: 'k-cortex',
        name: 'Normal Renal Cortex',
        x: 35,
        y: 53,
        description: 'Uniform hypoechoic outer rim measuring 1.0–1.6 cm with intact corticomedullary differentiation.',
        watchpoint: 'Diffuse thinning (<0.8 cm) indicates chronic kidney disease or chronic obstruction.',
      },
      {
        id: 'k-pyramid',
        name: 'Medullary Pyramid',
        x: 48,
        y: 44,
        description: 'Subtle darker triangular renal pyramid arranged radially around the central sinus.',
        watchpoint: 'Normal dark pyramids do NOT communicate with each other — never confuse with hydronephrosis.',
      },
      {
        id: 'k-sinus',
        name: 'Compact Central Renal Sinus',
        x: 52,
        y: 58,
        description: 'Bright uninterrupted white-gray fat complex containing non-dilated vessels and pelvis.',
        watchpoint: 'Branching black fluid pockets splaying this bright sinus define hydronephrosis.',
      },
    ],
  },
  {
    id: 'ob',
    category: 'obstetrics',
    shortLabel: 'OB Cephalic',
    title: 'Obstetric — Normal Cephalic (Head-Down)',
    subtitle: 'Suprapubic midline · 3.5 MHz curvilinear · normal vertex lie',
    imageUrl: usObCephalicImg,
    alt: 'Real 2D transabdominal obstetric ultrasound showing a normal fetus in cephalic head-down vertex presentation with placenta anteriorly and clear amniotic fluid',
    recommendedFreq: '3.5',
    defaultDepth: 18,
    defaultHr: 140,
    probePos: { x: 50, y: 80 },
    probePlacement: 'Maternal lower midline abdomen (suprapubic longitudinal sweep)',
    dopplerBox: { left: 48, top: 44, width: 17, height: 15, angle: 0 },
    dopplerLabel: 'Fetal Heart / Cord Flow',
    structures: [
      {
        id: 'ob-placenta',
        name: 'Anterior Placenta',
        x: 52,
        y: 26,
        description: 'Homogeneous mid-gray placental disc adhered cleanly along the anterior uterine wall.',
        watchpoint: 'Always verify the inferior placental edge sits safely away from the internal cervical os.',
      },
      {
        id: 'ob-fluid',
        name: 'Amniotic Fluid Pocket',
        x: 36,
        y: 42,
        description: 'Clear jet-black anechoic fluid cushioning the fetus and allowing unobstructed movement.',
        watchpoint: 'Normal single deepest pocket (SDP) measures 2–8 cm.',
      },
      {
        id: 'ob-skull',
        name: 'Fetal Skull (Cephalic / Down)',
        x: 33,
        y: 66,
        description: 'Round bright ossified cranium positioned inferiorly over the maternal pelvis (normal vertex).',
        watchpoint: 'Head-down cephalic presentation is ideal for safe vaginal delivery (~96% at term).',
      },
      {
        id: 'ob-heart',
        name: 'Fetal Thorax & Heart Zone',
        x: 55,
        y: 52,
        description: 'Fetal chest housing the beating 4-chamber heart (normal FHR 110–160 bpm).',
        watchpoint: 'Confirm cardiac activity and normal fetal heart rate on M-mode or Doppler.',
      },
      {
        id: 'ob-spine',
        name: 'Fetal Spine & Ribs',
        x: 67,
        y: 56,
        description: 'Smoothly curved ossified vertebral column curving longitudinally along the uterine wall.',
        watchpoint: 'Follow skin line smoothly from cervical spine through sacrum.',
      },
      {
        id: 'ob-rump',
        name: 'Fetal Buttocks / Limbs (Up)',
        x: 65,
        y: 36,
        description: 'Flexed extremities and fetal rump positioned superiorly inside the uterine fundus.',
        watchpoint: 'If the round skull occupies the fundus instead, suspect breech presentation.',
      },
    ],
  },
];

export const UsTopicView: React.FC<UsTopicViewProps> = ({
  studies,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
}) => {
  const [mode, setMode] = useState<'real' | 'simulator'>('real');
  const [scanCondition, setScanCondition] = useState<'normal' | 'abnormal'>('normal');
  const [regionFilter, setRegionFilter] = useState<UsCategory>('all');
  const [activeWindowId, setActiveWindowId] = useState<UsWindow['id']>('plax');
  const abnormalUsList = useMemo(() => getPathologiesByModality('US'), []);
  const [activePathId, setActivePathId] = useState<string>(abnormalUsList[0]?.id ?? '');
  const [compareNormal, setCompareNormal] = useState(false);

  const filteredNormalWindows = useMemo(
    () =>
      regionFilter === 'all'
        ? US_WINDOWS
        : US_WINDOWS.filter((w) => w.category === regionFilter),
    [regionFilter]
  );
  const filteredAbnormalList = useMemo(
    () =>
      regionFilter === 'all'
        ? abnormalUsList
        : abnormalUsList.filter((p) => p.usCategory === regionFilter),
    [abnormalUsList, regionFilter]
  );

  const usStudy = useMemo(
    () => studies.find((s) => s.modality === 'Ultrasound') ?? studies[0],
    [studies]
  );
  const activePathology = useMemo(
    () =>
      filteredAbnormalList.find((p) => p.id === activePathId) ??
      filteredAbnormalList[0] ??
      abnormalUsList[0],
    [filteredAbnormalList, abnormalUsList, activePathId]
  );
  const activeWindow = useMemo(
    () =>
      filteredNormalWindows.find((w) => w.id === activeWindowId) ??
      filteredNormalWindows[0] ??
      US_WINDOWS[0],
    [filteredNormalWindows, activeWindowId]
  );

  // Real 2D US console controls
  const [gain, setGain] = useState(100);
  const [dynamicRange, setDynamicRange] = useState(110);
  const [tgcNear, setTgcNear] = useState(50);
  const [tgcMid, setTgcMid] = useState(55);
  const [tgcFar, setTgcFar] = useState(60);
  const [frequency, setFrequency] = useState<'2.5' | '3.5' | '10.0'>('2.5');
  const [depthCm, setDepthCm] = useState(16);
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showDoppler, setShowDoppler] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [heartRate, setHeartRate] = useState(72);
  const [respRate, setRespRate] = useState(14);
  const [selectedId, setSelectedId] = useState<string>(activeWindow.structures[0].id);
  const [selectedFindingId, setSelectedFindingId] = useState<string>(
    activePathology?.findings[0]?.id ?? ''
  );
  const [noteDraft, setNoteDraft] = useState(notes[usStudy.id] ?? '');
  const [savedFlag, setSavedFlag] = useState(false);

  const isAbnormal = scanCondition === 'abnormal' && !!activePathology;
  const effectiveWindowId = isAbnormal
    ? activePathology.usWindowId ?? 'plax'
    : activeWindow.id;
  const isAbdominalWindow =
    effectiveWindowId === 'ruq' || effectiveWindowId === 'luq' || effectiveWindowId === 'kidney';
  const isObWindow = effectiveWindowId === 'ob';

  const selected =
    activeWindow.structures.find((s) => s.id === selectedId) ?? activeWindow.structures[0];
  const selectedFinding = isAbnormal
    ? activePathology.findings.find((f) => f.id === selectedFindingId) ??
      activePathology.findings[0]
    : null;
  const isSaved = bookmarks.includes(usStudy.id);

  const handleSelectWindow = (win: UsWindow) => {
    setActiveWindowId(win.id);
    setFrequency(win.recommendedFreq);
    setDepthCm(win.defaultDepth);
    setHeartRate(win.defaultHr ?? 72);
    setSelectedId(win.structures[0].id);
    setZoom(1);
    setCompareNormal(false);
  };

  const handleSelectRegion = (cat: UsCategory) => {
    setRegionFilter(cat);
    setCompareNormal(false);
    if (scanCondition === 'abnormal') {
      const nextList = cat === 'all' ? abnormalUsList : abnormalUsList.filter((p) => p.usCategory === cat);
      if (nextList[0]) handleSelectPathology(nextList[0]);
    } else {
      const nextList = cat === 'all' ? US_WINDOWS : US_WINDOWS.filter((w) => w.category === cat);
      if (nextList[0]) handleSelectWindow(nextList[0]);
    }
  };

  const handleSelectPathology = (path: AbnormalScanEntry) => {
    setActivePathId(path.id);
    if (path.recommendedFreq) setFrequency(path.recommendedFreq);
    if (path.defaultDepth) setDepthCm(path.defaultDepth);
    if (path.defaultHr) setHeartRate(path.defaultHr);
    if (path.defaultResp) setRespRate(path.defaultResp);
    setSelectedFindingId(path.findings[0]?.id ?? '');
    setZoom(1);
    setIsFrozen(false);
  };

  const handleConditionChange = (next: 'normal' | 'abnormal') => {
    setScanCondition(next);
    setCompareNormal(false);
    setZoom(1);
    setIsFrozen(false);
    if (next === 'abnormal' && activePathology) {
      handleSelectPathology(activePathology);
    } else {
      handleSelectWindow(activeWindow);
      setRespRate(14);
    }
  };

  // Derive visual brightness/contrast from Gain, Dynamic Range & TGC sliders
  const effectiveBrightness = Math.round(gain * (0.65 + (tgcMid / 100) * 0.65));
  const effectiveContrast = Math.round(
    dynamicRange * (0.8 + ((tgcFar - tgcNear + 50) / 100) * 0.35)
  );
  // Subtle depth-zoom framing tied to depth cm slider relative to default
  const baseDepth = isAbnormal ? activePathology.defaultDepth ?? 15 : activeWindow.defaultDepth;
  const depthScale = useMemo(() => {
    const ratio = baseDepth / Math.max(4, depthCm);
    return Math.min(1.45, Math.max(0.85, ratio));
  }, [baseDepth, depthCm]);

  const resetScanControls = () => {
    setGain(100);
    setDynamicRange(110);
    setTgcNear(50);
    setTgcMid(55);
    setTgcFar(60);
    setFrequency(activeWindow.recommendedFreq);
    setDepthCm(activeWindow.defaultDepth);
    setZoom(1);
    setShowDoppler(false);
    setIsFrozen(false);
    setHeartRate(isAbnormal ? activePathology.defaultHr ?? 72 : activeWindow.defaultHr ?? 72);
    setRespRate(14);
  };

  const handleSaveNote = () => {
    onSaveNote(usStudy.id, noteDraft);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
            Ultrasound · Cardiac, Abdomen, Obstetrics &amp; Vascular · {US_WINDOWS.length} Normal &amp; {abnormalUsList.length} Abnormal Loops
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            Real 2D Ultrasound &amp; Probe Lab
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'real' && (
            <NormalAbnormalToggle
              value={scanCondition}
              onChange={handleConditionChange}
              abnormalCount={abnormalUsList.length}
              normalLabel="Normal Loops"
              abnormalLabel="Abnormal"
            />
          )}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#121822]">
            <button
              onClick={() => setMode('real')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'real'
                  ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Real 2D US Scans
            </button>
            <button
              onClick={() => setMode('simulator')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'simulator'
                  ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Live Probe Simulator
            </button>
          </div>
        </div>
      </div>

      {mode === 'simulator' ? (
        <UltrasoundSimulator />
      ) : (
        <>
          {/* Region Filter & Acoustic Window / Pathology Switcher Strip */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {US_CATEGORIES.map((cat) => {
                const active = regionFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleSelectRegion(cat.id)}
                    className={`px-3 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                        : 'bg-slate-200/70 dark:bg-[#141C27] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {isAbnormal
                ? filteredAbnormalList.map((p) => {
                    const active = p.id === activePathology.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSelectPathology(p)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                            : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-rose-500/50 hover:bg-rose-50/40 dark:hover:bg-rose-950/20'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {p.shortLabel}
                      </button>
                    );
                  })
                : filteredNormalWindows.map((win) => {
                    const active = win.id === activeWindow.id;
                    return (
                      <button
                        key={win.id}
                        onClick={() => handleSelectWindow(win)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
                            : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-[#161E2A]'
                        }`}
                      >
                        {win.shortLabel}
                      </button>
                    );
                  })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Probe Map + US Physics Controls */}
            <aside className="lg:col-span-3 space-y-4">
              {/* Interactive Probe Positioning Map */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Probe Placement
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Click point
                  </span>
                </div>

                <div className="relative mx-auto w-full max-w-[190px] aspect-[4/5] rounded-lg bg-slate-100 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] p-2">
                  <svg viewBox="0 0 100 115" className="w-full h-full">
                    {/* Minimal clinical torso & neck outline */}
                    <path
                      d="M42 8 C42 4, 58 4, 58 8 L58 20 C68 23, 82 29, 86 42 L90 88 C90 95, 82 104, 72 106 L28 106 C18 104, 10 95, 10 88 L14 42 C18 29, 32 23, 42 20 Z"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-300 dark:text-slate-700"
                      strokeWidth="1.5"
                    />
                    {/* Faint midline sternum & costal margin */}
                    <line
                      x1="50"
                      y1="24"
                      x2="50"
                      y2="60"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <path
                      d="M28 62 Q50 48 72 62"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="1"
                    />
                    {/* Faint heart contour */}
                    <ellipse
                      cx="54"
                      cy="38"
                      rx="10"
                      ry="12"
                      transform="rotate(-22 54 38)"
                      className="fill-rose-500/10 stroke-rose-400/35"
                      strokeWidth="0.9"
                    />
                    {/* Faint gravid uterus / pelvic contour */}
                    <ellipse
                      cx="50"
                      cy="82"
                      rx="15"
                      ry="17"
                      className="fill-cyan-500/8 stroke-cyan-400/30"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                    {/* Clickable window target nodes */}
                    {US_WINDOWS.map((win) => {
                      const active = win.id === effectiveWindowId;
                      return (
                        <g
                          key={win.id}
                          onClick={() => {
                            if (isAbnormal) {
                              setScanCondition('normal');
                              setCompareNormal(false);
                            }
                            handleSelectWindow(win);
                          }}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={win.probePos.x}
                            cy={win.probePos.y}
                            r={active ? 6.5 : 4.2}
                            className={
                              active
                                ? isAbnormal
                                  ? 'fill-rose-500 stroke-white dark:stroke-slate-950'
                                  : 'fill-cyan-500 stroke-white dark:stroke-slate-950'
                                : 'fill-slate-400/70 dark:fill-slate-500/70 hover:fill-cyan-400'
                            }
                            strokeWidth={active ? 1.8 : 0.8}
                          />
                          {active && (
                            <circle
                              cx={win.probePos.x}
                              cy={win.probePos.y}
                              r="10"
                              fill="none"
                              className={isAbnormal ? 'stroke-rose-400/60' : 'stroke-cyan-400/60'}
                              strokeWidth="1.2"
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {(US_WINDOWS.find((w) => w.id === effectiveWindowId) ?? activeWindow).probePlacement}
                </p>
              </div>

              {/* US Physics Controls */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    Console Controls
                  </span>
                  <button
                    onClick={resetScanControls}
                    className="text-xs text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs text-slate-600 dark:text-slate-400">Transducer Probe</div>
                  <div className="space-y-1">
                    {TRANSDUCERS.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setFrequency(t.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                          frequency === t.id
                            ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-800 dark:text-cyan-200 font-medium'
                            : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                        }`}
                      >
                        <div>{t.label}</div>
                        <div className="text-[10px] opacity-75">{t.note}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Overall Gain</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {gain}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={160}
                    value={gain}
                    onChange={(e) => setGain(Number(e.target.value))}
                    className="clinical-slider w-full"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Dynamic Range</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {Math.round(dynamicRange * 0.55)} dB
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={180}
                    value={dynamicRange}
                    onChange={(e) => setDynamicRange(Number(e.target.value))}
                    className="clinical-slider w-full"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Imaging Depth</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {depthCm} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={frequency === '10.0' ? 4 : 10}
                    max={frequency === '10.0' ? 10 : 24}
                    step={1}
                    value={depthCm}
                    onChange={(e) => setDepthCm(Number(e.target.value))}
                    className="clinical-slider w-full"
                  />
                </label>

                <div className="pt-2 border-t border-slate-100 dark:border-[#1C2430] space-y-2">
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Time Gain Compensation (TGC)
                  </div>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Near Field</span>
                      <span className="font-mono tabular-nums">{tgcNear}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={tgcNear}
                      onChange={(e) => setTgcNear(Number(e.target.value))}
                      className="clinical-slider w-full"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Mid Field</span>
                      <span className="font-mono tabular-nums">{tgcMid}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={tgcMid}
                      onChange={(e) => setTgcMid(Number(e.target.value))}
                      className="clinical-slider w-full"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Far Field</span>
                      <span className="font-mono tabular-nums">{tgcFar}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={tgcFar}
                      onChange={(e) => setTgcFar(Number(e.target.value))}
                      className="clinical-slider w-full"
                    />
                  </label>
                </div>

                {/* Live physiological motion rate control */}
                <div className="pt-2 border-t border-slate-100 dark:border-[#1C2430] space-y-2">
                  {isAbdominalWindow ? (
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400">Respiration Rate</span>
                        <span className="font-mono tabular-nums text-cyan-700 dark:text-cyan-400">
                          {respRate} rpm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={28}
                        value={respRate}
                        onChange={(e) => setRespRate(Number(e.target.value))}
                        className="clinical-slider w-full"
                      />
                    </label>
                  ) : (
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400">
                          {isObWindow ? 'Fetal Heart Rate (FHR)' : 'Heart Rate'}
                        </span>
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                          {heartRate} bpm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={isObWindow ? 100 : 45}
                        max={isObWindow ? 180 : 130}
                        value={heartRate}
                        onChange={(e) => setHeartRate(Number(e.target.value))}
                        className="clinical-slider w-full"
                      />
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 dark:border-[#1C2430]">
                  <button
                    onClick={() => setShowDoppler((v) => !v)}
                    className={`py-2 px-2 text-xs font-medium rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      showDoppler
                        ? 'bg-cyan-600 border-cyan-600 text-white'
                        : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                    }`}
                  >
                    <Waves className="w-3.5 h-3.5" />
                    Doppler
                  </button>
                  <button
                    onClick={() => setIsFrozen((v) => !v)}
                    className={`py-2 px-2 text-xs font-medium rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isFrozen
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                    }`}
                  >
                    {isFrozen ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {isFrozen ? 'Resume' : 'Freeze'}
                  </button>
                </div>
              </div>
            </aside>

            {/* Center: Real 2D Ultrasound Viewport */}
            <section className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    onClick={() => setShowLabels((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer whitespace-nowrap"
                  >
                    {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{showLabels ? 'Hide Markers' : 'Show Markers'}</span>
                  </button>
                  {isAbnormal && (
                    <button
                      onClick={() => setCompareNormal((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        compareNormal
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Compare Normal</span>
                    </button>
                  )}
                  {!isAbnormal && (
                    <span className="hidden sm:inline text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      {activeWindow.subtitle}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
                    aria-label="Zoom out"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono tabular-nums w-12 text-center text-slate-600 dark:text-slate-300">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    onClick={() => setZoom((z) => Math.min(2.4, z + 0.15))}
                    aria-label="Zoom in"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onToggleBookmark(usStudy.id)}
                    className={`ml-1 p-1.5 rounded-md cursor-pointer ${
                      isSaved
                        ? 'text-cyan-600 dark:text-cyan-400'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                    title={isSaved ? 'Saved' : 'Save study'}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>

              {isAbnormal && compareNormal ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-black border border-slate-300 dark:border-[#1E2735] p-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-emerald-300 px-1">
                      NORMAL BASELINE · {activePathology.normalLabel}
                    </div>
                    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg bg-black">
                      <LiveUltrasoundCanvas
                        imageUrl={activePathology.normalUrl}
                        alt={activePathology.normalLabel}
                        windowId={effectiveWindowId}
                        brightness={effectiveBrightness}
                        contrast={effectiveContrast}
                        tgcNear={tgcNear}
                        tgcMid={tgcMid}
                        tgcFar={tgcFar}
                        isFrozen={isFrozen}
                        showDoppler={showDoppler}
                        dopplerBox={activePathology.dopplerBox ?? activeWindow.dopplerBox}
                        heartRate={isObWindow ? 140 : 72}
                        respRate={14}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-rose-300 px-1">
                      ABNORMAL · {activePathology.shortLabel}
                    </div>
                    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg bg-black">
                      <LiveUltrasoundCanvas
                        imageUrl={activePathology.imageUrl}
                        alt={activePathology.alt}
                        windowId={effectiveWindowId}
                        brightness={effectiveBrightness}
                        contrast={effectiveContrast}
                        tgcNear={tgcNear}
                        tgcMid={tgcMid}
                        tgcFar={tgcFar}
                        isFrozen={isFrozen}
                        showDoppler={showDoppler}
                        dopplerBox={activePathology.dopplerBox ?? activeWindow.dopplerBox}
                        heartRate={heartRate}
                        respRate={respRate}
                      />
                      {showLabels &&
                        activePathology.findings.map((f, idx) => (
                          <button
                            key={f.id}
                            onClick={() => setSelectedFindingId(f.id)}
                            style={{ left: `${f.x}%`, top: `${f.y}%` }}
                            aria-label={f.label}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                              selectedFinding?.id === f.id
                                ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                                : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] p-3 flex items-center justify-center min-h-[440px]">
                  <div
                    className="relative w-full max-w-[600px] aspect-[4/3] transition-transform duration-150 overflow-hidden rounded-lg"
                    style={{ transform: `scale(${zoom * depthScale})` }}
                  >
                    <LiveUltrasoundCanvas
                      imageUrl={isAbnormal ? activePathology.imageUrl : activeWindow.imageUrl}
                      alt={isAbnormal ? activePathology.alt : activeWindow.alt}
                      windowId={effectiveWindowId}
                      brightness={effectiveBrightness}
                      contrast={effectiveContrast}
                      tgcNear={tgcNear}
                      tgcMid={tgcMid}
                      tgcFar={tgcFar}
                      isFrozen={isFrozen}
                      showDoppler={showDoppler}
                      dopplerBox={
                        isAbnormal
                          ? activePathology.dopplerBox ?? activeWindow.dopplerBox
                          : activeWindow.dopplerBox
                      }
                      heartRate={heartRate}
                      respRate={respRate}
                    />

                    {/* Clickable Marker Pins (locked inside transformed container) */}
                    {showLabels &&
                      (isAbnormal
                        ? activePathology.findings.map((f, idx) => (
                            <button
                              key={f.id}
                              onClick={() => setSelectedFindingId(f.id)}
                              style={{ left: `${f.x}%`, top: `${f.y}%` }}
                              aria-label={f.label}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                                selectedFinding?.id === f.id
                                  ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/40 scale-110 z-20'
                                  : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          ))
                        : activeWindow.structures.map((s, idx) => (
                            <button
                              key={s.id}
                              onClick={() => setSelectedId(s.id)}
                              style={{ left: `${s.x}%`, top: `${s.y}%` }}
                              aria-label={s.name}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                                selected?.id === s.id
                                  ? 'w-6 h-6 bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/35 scale-110 z-20'
                                  : 'w-5 h-5 bg-black/80 text-cyan-200 border border-cyan-400/80 hover:scale-125 z-10'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          )))}
                  </div>

                  {/* Live console readout overlay */}
                  <div
                    className={`pointer-events-none absolute top-3 left-3 text-[11px] font-mono bg-black/65 px-2.5 py-1 rounded tabular-nums ${
                      isAbnormal ? 'text-rose-200' : 'text-cyan-200'
                    }`}
                  >
                    {isAbnormal ? `ABNORMAL · ${activePathology.shortLabel}` : activeWindow.shortLabel} ·{' '}
                    {frequency} MHz · D {depthCm} cm · G {gain}%
                  </div>
                  <div
                    className={`pointer-events-none absolute top-3 right-3 text-[11px] font-mono bg-black/65 px-2 py-1 rounded tabular-nums ${
                      isAbdominalWindow ? 'text-cyan-300' : 'text-emerald-300'
                    }`}
                  >
                    {isAbdominalWindow
                      ? `${respRate} rpm`
                      : isObWindow
                        ? `${heartRate} bpm FHR`
                        : `${heartRate} bpm`}
                  </div>
                  <div className="pointer-events-none absolute bottom-3 left-3 text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-0.5 rounded tabular-nums">
                    {isFrozen ? 'FROZEN' : 'LIVE B-MODE'}
                    {showDoppler
                      ? ` · COLOR FLOW (${
                          isAbnormal ? activePathology.dopplerLabel : activeWindow.dopplerLabel
                        })`
                      : ''}
                    {isObWindow
                      ? ' · Fetal Heart Trace'
                      : isAbdominalWindow
                        ? ' · Resp trace'
                        : ' · Lead II ECG'}
                  </div>

                  {/* Color Doppler scale bar when enabled */}
                  {showDoppler && (
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 bg-black/65 px-1.5 py-2 rounded">
                      <span className="text-[9px] font-mono text-red-300 tabular-nums">+62</span>
                      <div
                        className="w-2 h-24 rounded-sm"
                        style={{
                          background:
                            'linear-gradient(to bottom, #f87171 0%, #fbbf24 38%, #0f172a 50%, #22d3ee 65%, #2563eb 100%)',
                        }}
                      />
                      <span className="text-[9px] font-mono text-blue-300 tabular-nums">-62</span>
                    </div>
                  )}

                  {/* Depth ruler ticks along right margin */}
                  {!showDoppler && (
                    <div className="pointer-events-none absolute right-2.5 top-12 bottom-12 flex flex-col justify-between items-end text-[9px] font-mono text-slate-400 tabular-nums">
                      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                        <div key={t} className="flex items-center gap-1">
                          <span>{Math.round(depthCm * t)}</span>
                          <span className="w-2 h-px bg-slate-500/80" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Right: Structures or Pathology Findings & Notes */}
            <aside className="lg:col-span-3 space-y-4">
              {isAbnormal ? (
                <>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-rose-200 dark:border-rose-900/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Pathology Findings
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {activePathology.findings.length}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {activePathology.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activePathology.summary}
                    </p>
                    <div className="space-y-1 pt-1">
                      {activePathology.findings.map((f, idx) => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedFindingId(f.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            selectedFinding?.id === f.id
                              ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200 font-medium'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                          }`}
                        >
                          <span className="font-mono text-[10px] mr-2 text-rose-400">{idx + 1}.</span>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedFinding && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-50">
                        {selectedFinding.label}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {selectedFinding.note}
                      </p>
                      <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                        Bedside Pearl
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {activePathology.teachingPearl}
                      </p>
                      <div className="text-slate-700 dark:text-slate-300 font-medium pt-1">
                        Key Differentials
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {activePathology.keyDifferentials.join(' · ')}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                        {activeWindow.shortLabel} Landmarks
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {activeWindow.structures.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {activeWindow.structures.map((s, idx) => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedId(s.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            selected?.id === s.id
                              ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                          }`}
                        >
                          <span className="font-mono text-[10px] mr-2 text-slate-400">{idx + 1}.</span>
                          {s.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selected && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-50">
                        {selected.name}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {selected.description}
                      </p>
                      <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                        Watchpoint
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {selected.watchpoint}
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    US Study Notes
                  </span>
                  {savedFlag && (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Save acoustic window tips or probe orientation notes..."
                  className="w-full p-2 text-xs rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
                <button
                  onClick={handleSaveNote}
                  className="w-full py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-[#1D2636] text-white hover:bg-slate-800 dark:hover:bg-[#263247] cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};
