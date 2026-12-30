import type { ClinicalCase } from '../types';
import pathBrainStrokeImg from '../assets/images/path_brain_mca_stroke_1798624609698.jpg';
import pathKneeAclImg from '../assets/images/path_knee_acl_tear_1798624610778.jpg';
import pathCxrEffusionImg from '../assets/images/path_cxr_pleural_effusion_1798624610399.jpg';
import pathCtPancreatitisImg from '../assets/images/path_ct_pancreatitis_1798624612042.jpg';
import pathAngioLadImg from '../assets/images/path_angio_lad_stenosis_1798624611513.jpg';
import pathUsFastImg from '../assets/images/path_us_fast_positive_1798624613635.jpg';
import normalUsRuqImg from '../assets/images/us_ruq_liver_kidney_real_2d_1798595712741.jpg';

export const CLINICAL_CASES: ClinicalCase[] = [
  {
    id: 'case-acute-stroke',
    title: 'Sudden Left-Sided Weakness & Dysarthria',
    specialty: 'Neuroradiology · Emergency',
    difficulty: 'Intermediate',
    patientSummary: '67-year-old male · Atrial fibrillation (non-adherent)',
    chiefComplaint: 'Acute onset left facial droop, arm weakness, and slurred speech starting 95 minutes ago.',
    history:
      'Found slumped on the kitchen floor by his spouse. History of paroxysmal atrial fibrillation and hypertension. Last known well time was verified at 09:40. Emergent stroke protocol initiated upon arrival.',
    vitals: [
      { label: 'Blood Pressure', value: '178/96', unit: 'mmHg', flag: 'Elevated' },
      { label: 'Heart Rate', value: '108', unit: 'bpm', flag: 'Elevated' },
      { label: 'SpO2', value: '97', unit: '%', flag: 'Normal' },
      { label: 'NIHSS Score', value: '14', unit: 'pts', flag: 'Elevated' },
    ],
    labs: [
      { name: 'Point-of-Care Glucose', value: '112', reference: '70–100', unit: 'mg/dL', flag: 'Elevated' },
      { name: 'INR', value: '1.1', reference: '0.8–1.2', unit: 'ratio', flag: 'Normal' },
      { name: 'Platelet Count', value: '234', reference: '150–400', unit: '×10⁹/L', flag: 'Normal' },
      { name: 'Serum Creatinine', value: '1.0', reference: '0.7–1.3', unit: 'mg/dL', flag: 'Normal' },
      { name: 'High-Sensitivity Troponin I', value: '21', reference: '< 14', unit: 'ng/L', flag: 'Elevated' },
    ],
    studyId: 'brain-mri-axial',
    keyFindingIds: ['sylvian-fissure', 'lentiform-nucleus', 'caudate-head'],
    pathologyImageUrl: pathBrainStrokeImg,
    pathologyLabel: 'Acute Right MCA Territory Infarction (T2 MRI)',
    pathologySummary:
      'Large wedge-shaped T2-hyperintense cytotoxic edema across the right frontoparietal cortex and insular ribbon (viewer left) with sulcal effacement.',
    pathologyFindings: [
      {
        id: 'stroke-cortex',
        label: 'Right MCA Cortical Edema',
        x: 22,
        y: 42,
        note: 'Wedge-shaped T2 hyperintensity with swollen gyri and effaced sulci indicating acute cytotoxic edema.',
      },
      {
        id: 'stroke-insula',
        label: 'Insular Ribbon Loss',
        x: 31,
        y: 44,
        note: 'Blurring of the gray-white junction along the right insular cortex abutting the Sylvian fissure.',
      },
    ],
    imagingPrompt:
      'Compare the pathologic axial T2 brain MRI directly against normal baseline. Notice the bright swollen right MCA territory on viewer left (patient’s right hemisphere).',
    question:
      'With an acute thromboembolic occlusion of the right middle cerebral artery (M1 segment), which primary structure should you inspect first for early loss of gray-white differentiation?',
    options: [
      {
        id: 'a',
        label: 'Insular ribbon & lentiform nucleus along the Sylvian fissure',
        isCorrect: true,
        rationale:
          'Correct. The insular ribbon and lentiform nucleus depend on perforating and proximal MCA branches without robust pial collaterals, making them the earliest regions to lose definition in acute MCA ischemia.',
      },
      {
        id: 'b',
        label: 'Superior sagittal sinus posteriorly',
        isCorrect: false,
        rationale:
          'The superior sagittal sinus evaluates for dural venous sinus thrombosis rather than arterial M1 territorial ischemia.',
      },
      {
        id: 'c',
        label: 'Splenium of the corpus callosum',
        isCorrect: false,
        rationale:
          'The splenium is primarily supplied by the posterior cerebral artery (PCA) pericallosal branches, not the M1 segment of the MCA.',
      },
      {
        id: 'd',
        label: 'Bilateral occipital horns',
        isCorrect: false,
        rationale:
          'The occipital horns are CSF spaces checked for hemorrhage or hydrocephalus rather than early parenchymal cortical edema.',
      },
    ],
    finalReport: {
      impression:
        'Acute right MCA territorial ischemic infarction involving the insular ribbon and lateral frontoparietal cortex with localized sulcal effacement. No hemorrhage or significant midline shift.',
      nextSteps: [
        'Administer IV thrombolysis immediately after confirming absence of hemorrhage and contraindications.',
        'Proceed directly to CT angiography (CTA) head & neck to confirm large-vessel M1 occlusion for mechanical thrombectomy.',
        'Initiate continuous telemetry and permissive hypertension monitoring per stroke protocol.',
      ],
      takeaways: [
        'Time is brain: inspect the insular ribbon, lentiform nucleus, and cortical gray-white junction systematically.',
        'Remember radiological convention: right-hemisphere pathology appears on the viewer’s left side.',
      ],
    },
  },
  {
    id: 'case-knee-pivot',
    title: 'Acute Pivoting Knee Injury with Pop Sensation',
    specialty: 'Musculoskeletal · Sports Medicine',
    difficulty: 'Foundations',
    patientSummary: '24-year-old female · Collegiate soccer midfielder',
    chiefComplaint: 'Non-contact deceleration twist followed by audible pop and rapid knee swelling within 2 hours.',
    history:
      'During a cutting maneuver, her right foot remained planted while her femur rotated internally. She collapsed immediately and was unable to bear full weight. Physical exam shows a moderate hemarthrosis and positive Lachman test.',
    vitals: [
      { label: 'Blood Pressure', value: '118/74', unit: 'mmHg', flag: 'Normal' },
      { label: 'Heart Rate', value: '78', unit: 'bpm', flag: 'Normal' },
      { label: 'Temperature', value: '36.8', unit: '°C', flag: 'Normal' },
      { label: 'Pain Score', value: '7/10', unit: 'VAS', flag: 'Elevated' },
    ],
    labs: [
      { name: 'Joint Aspirate Appearance', value: 'Bloody', reference: 'Straw-clear', unit: 'gross', flag: 'Critical' },
      { name: 'Fat Globules on Aspirate', value: 'Absent', reference: 'Absent', unit: 'visual', flag: 'Normal' },
      { name: 'CRP', value: '2.1', reference: '< 5.0', unit: 'mg/L', flag: 'Normal' },
      { name: 'WBC Count', value: '7.4', reference: '4.5–11.0', unit: '×10⁹/L', flag: 'Normal' },
    ],
    studyId: 'knee-mri-sagittal',
    keyFindingIds: ['acl', 'posterior-meniscus', 'hoffa-fat-pad'],
    pathologyImageUrl: pathKneeAclImg,
    pathologyLabel: 'Complete ACL Tear, Hemarthrosis & Bone Bruises (PD Fat-Sat)',
    pathologySummary:
      'Disrupted mid-substance ACL fibers flooded by bright fluid signal, large suprapatellar joint effusion, and classic kissing marrow contusions.',
    pathologyFindings: [
      {
        id: 'knee-effusion',
        label: 'Suprapatellar Hemarthrosis',
        x: 25,
        y: 29,
        note: 'Large bright fluid collection distending the suprapatellar pouch above the patella.',
      },
      {
        id: 'knee-acl-gap',
        label: 'Ruptured ACL Fibers',
        x: 48,
        y: 56,
        note: 'Complete discontinuity of the taut dark ligament band replaced by hyperintense edema and fluid.',
      },
      {
        id: 'knee-fem-bruise',
        label: 'Femoral Condyle Contusion',
        x: 60,
        y: 46,
        note: 'Bright subchondral marrow edema from violent impaction during valgus pivot-shift.',
      },
      {
        id: 'knee-tib-bruise',
        label: 'Posterior Tibial Bone Bruise',
        x: 58,
        y: 66,
        note: 'Classic posterolateral tibial plateau kissing contusion confirming anterior subluxation.',
      },
    ],
    imagingPrompt:
      'Compare the fat-suppressed pathologic sagittal knee MRI to the normal baseline. Spot the large bright suprapatellar effusion, disrupted ACL gap, and kissing bone bruises.',
    question:
      'Which associated MRI finding most reliably accompanies an acute complete ACL rupture in a pivot-shift mechanism?',
    options: [
      {
        id: 'a',
        label: 'Kissing bone bruises on lateral femoral condyle and posterolateral tibial plateau',
        isCorrect: true,
        rationale:
          'Correct. Violent anterior subluxation of the tibia impacts the posterolateral tibial plateau against the lateral femoral condyle, producing the classic pivot-shift bone marrow edema pattern.',
      },
      {
        id: 'b',
        label: 'Avulsion of the patellar tendon inferiorly',
        isCorrect: false,
        rationale:
          'Patellar tendon rupture disrupts the extensor mechanism (inability to straight-leg raise) rather than occurring routinely with ACL tears.',
      },
      {
        id: 'c',
        label: 'Thickening of the Achilles tendon insertion',
        isCorrect: false,
        rationale:
          'The Achilles tendon is at the ankle and unrelated to acute knee pivot-shift mechanics.',
      },
    ],
    finalReport: {
      impression:
        'Complete mid-substance anterior cruciate ligament (ACL) tear with large suprapatellar hemarthrosis and classic pivot-shift kissing bone marrow contusions.',
      nextSteps: [
        'Begin early pre-habilitation focused on restoring full passive knee extension and quadriceps activation.',
        'Coordinate orthopedic sports medicine referral for surgical reconstruction vs structured rehabilitation.',
        'Confirm intact posterior horn menisci on both medial and lateral slices prior to planning repair.',
      ],
      takeaways: [
        'Rapid hemarthrosis within 2 hours of a non-contact twist carries a >70% probability of ACL tear.',
        'Fat-suppressed PD/STIR sequences make bone bruises and joint effusions shine bright against dark marrow.',
      ],
    },
  },
  {
    id: 'case-chest-trauma',
    title: 'Acute Dyspnea & Right Pleuritic Chest Pain',
    specialty: 'Thoracic Radiology · Acute Care',
    difficulty: 'Foundations',
    patientSummary: '52-year-old male · Progressive dyspnea & dullness to percussion',
    chiefComplaint: 'Shortness of breath and sharp right-sided pleuritic pain with decreased breath sounds at the right base.',
    history:
      'Presents with 3 days of worsening exertional dyspnea and right lower chest discomfort. Physical exam reveals stony dullness to percussion and absent tactile fremitus at the right lung base. Upright PA chest radiograph obtained.',
    vitals: [
      { label: 'Blood Pressure', value: '126/80', unit: 'mmHg', flag: 'Normal' },
      { label: 'Heart Rate', value: '96', unit: 'bpm', flag: 'Elevated' },
      { label: 'Resp. Rate', value: '22', unit: '/min', flag: 'Elevated' },
      { label: 'SpO2', value: '93', unit: '%', flag: 'Low' },
    ],
    labs: [
      { name: 'D-dimer', value: '1.12', reference: '< 0.50', unit: 'µg/mL', flag: 'Elevated' },
      { name: 'CRP', value: '48', reference: '< 5.0', unit: 'mg/L', flag: 'Elevated' },
      { name: 'WBC Count', value: '12.4', reference: '4.5–11.0', unit: '×10⁹/L', flag: 'Elevated' },
      { name: 'Creatinine', value: '0.9', reference: '0.7–1.3', unit: 'mg/dL', flag: 'Normal' },
    ],
    studyId: 'chest-xray-pa',
    keyFindingIds: ['right-cp-angle', 'right-hemidiaphragm', 'left-cp-angle'],
    pathologyImageUrl: pathCxrEffusionImg,
    pathologyLabel: 'Moderate Right Pleural Effusion — Meniscus Sign (PA CXR)',
    pathologySummary:
      'Homogeneous dense opacity filling the lower right hemithorax (viewer left), blunting the right costophrenic angle and obscuring the right hemidiaphragm.',
    pathologyFindings: [
      {
        id: 'cxr-meniscus',
        label: 'Concave Lateral Meniscus Sign',
        x: 14,
        y: 59,
        note: 'Classic upward-curving fluid border tracking slightly higher along the lateral chest wall.',
      },
      {
        id: 'cxr-cp-blunt',
        label: 'Blunted Right CP Angle',
        x: 17,
        y: 74,
        note: 'Complete loss of the sharp right costophrenic recess and right hemidiaphragm silhouette.',
      },
    ],
    imagingPrompt:
      'Compare the right lower hemithorax (viewer left) against the clear normal baseline. Trace the upward-curving meniscus sign and blunted right costophrenic angle.',
    question:
      'Approximately how much pleural fluid is required before blunting of the lateral costophrenic angle becomes visible on an upright PA chest radiograph?',
    options: [
      {
        id: 'a',
        label: '175–250 mL',
        isCorrect: true,
        rationale:
          'Correct. Small effusions pool first in the deeper posterior costophrenic sulcus (seen at ~50–75 mL on a lateral film), requiring ~175–250 mL to blunt the lateral angles on an upright PA view.',
      },
      {
        id: 'b',
        label: '10–25 mL',
        isCorrect: false,
        rationale:
          'Normal physiologic pleural fluid is ~5–15 mL and never blunts the costophrenic angle on plain radiography.',
      },
      {
        id: 'c',
        label: 'Over 1,200 mL',
        isCorrect: false,
        rationale:
          'Effusions exceeding 1 L obscure a substantial fraction of the hemithorax and often shift the mediastinum contralaterally.',
      },
    ],
    finalReport: {
      impression:
        'Moderate right-sided pleural effusion with classic meniscus sign, blunted right costophrenic angle, and silhouetted right hemidiaphragm. Left lung clear.',
      nextSteps: [
        'Perform ultrasound-guided diagnostic thoracentesis to evaluate Light’s criteria (transudate vs exudate).',
        'Assess pleural fluid pH, Gram stain, culture, cytology, and cell count differential.',
        'Consider CT chest with contrast if parapneumonic loculation or underlying mass is suspected.',
      ],
      takeaways: [
        'Loss of the crisp costophrenic angle with a concave lateral meniscus defines free pleural fluid on an upright film.',
        'Always compare side-by-side against the contralateral normal sharp costophrenic angle.',
      ],
    },
  },
  {
    id: 'case-abdominal-pain',
    title: 'Severe Epigastric Pain Radiating to Back',
    specialty: 'Abdominal Imaging · Surgery',
    difficulty: 'Advanced',
    patientSummary: '58-year-old male · History of gallstones',
    chiefComplaint: 'Constant severe upper abdominal pain radiating straight through to the mid-back with nausea.',
    history:
      'Pain started abruptly 6 hours after a heavy meal. Guarding present in the epigastrium without rebound tenderness. Portal venous phase abdominal CT obtained to exclude vascular catastrophe and stage retroperitoneal inflammation.',
    vitals: [
      { label: 'Blood Pressure', value: '132/82', unit: 'mmHg', flag: 'Normal' },
      { label: 'Heart Rate', value: '112', unit: 'bpm', flag: 'Elevated' },
      { label: 'Temperature', value: '37.9', unit: '°C', flag: 'Elevated' },
      { label: 'SpO2', value: '96', unit: '%', flag: 'Normal' },
    ],
    labs: [
      { name: 'Serum Lipase', value: '1,480', reference: '13–60', unit: 'U/L', flag: 'Critical' },
      { name: 'ALT', value: '198', reference: '< 45', unit: 'U/L', flag: 'Elevated' },
      { name: 'Total Bilirubin', value: '2.6', reference: '0.2–1.2', unit: 'mg/dL', flag: 'Elevated' },
      { name: 'WBC Count', value: '15.8', reference: '4.5–11.0', unit: '×10⁹/L', flag: 'Elevated' },
      { name: 'Lactate', value: '2.4', reference: '0.5–2.0', unit: 'mmol/L', flag: 'Elevated' },
    ],
    studyId: 'abdomen-ct-axial',
    keyFindingIds: ['pancreas', 'abdominal-aorta', 'portal-vein', 'liver-right-lobe'],
    pathologyImageUrl: pathCtPancreatitisImg,
    pathologyLabel: 'Acute Necrotizing Pancreatitis & Fluid Collection (CT)',
    pathologySummary:
      'Diffusely swollen pancreas with darker non-enhancing necrotic body/neck, hazy peripancreatic fat stranding, and anterior pararenal fluid.',
    pathologyFindings: [
      {
        id: 'ct-necrosis',
        label: 'Non-Enhancing Necrotic Zone',
        x: 63,
        y: 47,
        note: 'Prominent low-attenuation hypoenhancing region in the pancreatic body indicating parenchymal necrosis.',
      },
      {
        id: 'ct-fluid',
        label: 'Peripancreatic Fluid Collection',
        x: 73,
        y: 62,
        note: 'Crescentic dark-gray acute fluid tracking posteriorly into the left anterior pararenal space.',
      },
    ],
    imagingPrompt:
      'Switch to Side-by-Side view to compare the inflamed retroperitoneal pancreatic bed and dark non-enhancing necrosis directly against the healthy baseline CT.',
    question:
      'On contrast-enhanced portal venous phase CT, which key finding differentiates acute necrotizing pancreatitis from uncomplicated interstitial edematous pancreatitis?',
    options: [
      {
        id: 'a',
        label: 'Focal or diffuse lack of pancreatic parenchymal enhancement',
        isCorrect: true,
        rationale:
          'Correct. Viable pancreatic tissue enhances uniformly (> 80–90 HU) during portal venous phase; non-enhancing zones signify parenchymal necrosis requiring close surgical surveillance.',
      },
      {
        id: 'b',
        label: 'Presence of air inside the stomach lumen',
        isCorrect: false,
        rationale:
          'Intraluminal gastric gas is a normal finding on abdominal CT; only extraluminal gas within the pancreatic bed suggests infected necrosis.',
      },
      {
        id: 'c',
        label: 'Uniform enhancement of the spleen',
        isCorrect: false,
        rationale:
          'Normal homogeneous splenic enhancement confirms proper portal venous contrast timing (earlier arterial phase appears zebra-striped).',
      },
    ],
    finalReport: {
      impression:
        'Acute necrotizing pancreatitis with focal non-enhancing necrosis of the pancreatic body, marked peripancreatic fat stranding, and acute peripancreatic fluid tracking into the left anterior pararenal space. Normal aortic caliber.',
      nextSteps: [
        'Initiate aggressive goal-directed crystalloid resuscitation (Lactated Ringer’s) and multimodal analgesia.',
        'Order right upper quadrant ultrasound to confirm cholelithiasis / CBD dilation and evaluate need for MRCP or ERCP.',
        'Monitor closely in step-down/ICU care for organ failure or secondary infection of necrotic tissue.',
      ],
      takeaways: [
        'Always verify abdominal aortic diameter first in epigastric pain radiating to the back.',
        'Dark non-enhancing patches inside a swollen pancreas on portal venous phase CT define necrosis.',
      ],
    },
  },
  {
    id: 'case-anterior-stemi',
    title: 'Crushing Chest Pain & ST-Elevations V1–V4',
    specialty: 'Interventional Cardiology · Cath Lab',
    difficulty: 'Advanced',
    patientSummary: '61-year-old male · Smoker, hyperlipidemia',
    chiefComplaint: 'Substernal chest pressure radiating to the left jaw with diaphoresis for 45 minutes.',
    history:
      'EMS 12-lead ECG demonstrates 3 mm convex ST-segment elevation across precordial leads V1–V4 with reciprocal inferior depression. Emergent cardiac catheterization and coronary angiography performed.',
    vitals: [
      { label: 'Blood Pressure', value: '104/68', unit: 'mmHg', flag: 'Low' },
      { label: 'Heart Rate', value: '116', unit: 'bpm', flag: 'Elevated' },
      { label: 'Resp. Rate', value: '20', unit: '/min', flag: 'Normal' },
      { label: 'SpO2', value: '95', unit: '%', flag: 'Normal' },
    ],
    labs: [
      { name: 'High-Sensitivity Troponin I', value: '2,840', reference: '< 14', unit: 'ng/L', flag: 'Critical' },
      { name: 'LDL Cholesterol', value: '184', reference: '< 100', unit: 'mg/dL', flag: 'Elevated' },
      { name: 'Potassium', value: '3.9', reference: '3.5–5.0', unit: 'mmol/L', flag: 'Normal' },
      { name: 'Serum Creatinine', value: '1.1', reference: '0.7–1.3', unit: 'mg/dL', flag: 'Normal' },
    ],
    studyId: 'coronary-angio-study',
    keyFindingIds: ['lmca', 'lad'],
    pathologyImageUrl: pathAngioLadImg,
    pathologyLabel: '90% Focal Proximal–Mid LAD Stenosis (Fluoroscopy)',
    pathologySummary:
      'Critical tight hourglass narrowing inside the proximal-to-mid left anterior descending (LAD) artery with normal circumflex and right coronary silhouettes.',
    pathologyFindings: [
      {
        id: 'angio-lad-pinch',
        label: '90% Focal LAD Stenosis',
        x: 62,
        y: 42,
        note: 'Severe thread-like eccentric hourglass narrowing obstructing blood flow to the anterior LV wall and septum.',
      },
    ],
    imagingPrompt:
      'Trace the dark contrast lumen from the left main into the descending LAD. Compare Side-by-Side against the smooth uniform normal coronary angiogram.',
    question:
      'A critical 90% focal stenosis in the proximal-to-mid LAD most directly threatens which left ventricular myocardial territory?',
    options: [
      {
        id: 'a',
        label: 'Anterior wall, interventricular septum & cardiac apex',
        isCorrect: true,
        rationale:
          'Correct. The LAD courses along the anterior interventricular groove supplying septal perforators and diagonals to the anterior wall and apex (corresponding to ECG leads V1–V4).',
      },
      {
        id: 'b',
        label: 'Right atrium and sinoatrial (SA) node exclusively',
        isCorrect: false,
        rationale:
          'The SA nodal artery arises from the proximal RCA in ~60% of patients (LCx in ~40%), not the mid-LAD.',
      },
      {
        id: 'c',
        label: 'Posterior inferior wall only',
        isCorrect: false,
        rationale:
          'The inferior wall is classically perfused by the PDA arising from the dominant RCA (leads II, III, aVF).',
      },
    ],
    finalReport: {
      impression:
        'High-grade 90% focal stenosis of the proximal-to-mid LAD culprit lesion correlating with anterior STEMI (V1–V4). LMCA, LCx, and RCA patent.',
      nextSteps: [
        'Proceed immediately with primary percutaneous coronary intervention (PCI) and drug-eluting stent placement.',
        'Maintain dual antiplatelet therapy (aspirin + P2Y12 inhibitor) and high-intensity statin therapy.',
        'Obtain post-PCI transthoracic echocardiogram to quantify LV ejection fraction and wall motion.',
      ],
      takeaways: [
        'Door-to-balloon time < 90 minutes saves viable anterior myocardium.',
        'A focal “hourglass pinch” along a contrast-opacified epicardial vessel represents critical luminal stenosis.',
      ],
    },
  },
  {
    id: 'case-blunt-trauma-fast',
    title: 'Blunt Abdominal Trauma & Tachycardia',
    specialty: 'Point-of-Care Ultrasound · Trauma',
    difficulty: 'Intermediate',
    patientSummary: '31-year-old male · Unrestrained MVC driver',
    chiefComplaint: 'Left/right upper quadrant tenderness with hypotension following high-speed motor vehicle collision.',
    history:
      'Brought in by trauma EMS with seatbelt bruising across the abdomen. Bedside Extended FAST (eFAST) ultrasound performed immediately in the resuscitation bay focusing on the hepatorenal recess (Morrison’s pouch).',
    vitals: [
      { label: 'Blood Pressure', value: '88/54', unit: 'mmHg', flag: 'Low' },
      { label: 'Heart Rate', value: '128', unit: 'bpm', flag: 'Elevated' },
      { label: 'Resp. Rate', value: '26', unit: '/min', flag: 'Elevated' },
      { label: 'SpO2', value: '96', unit: '%', flag: 'Normal' },
    ],
    labs: [
      { name: 'Hemoglobin', value: '8.9', reference: '13.5–17.5', unit: 'g/dL', flag: 'Critical' },
      { name: 'Lactate', value: '4.1', reference: '0.5–2.0', unit: 'mmol/L', flag: 'Critical' },
      { name: 'Base Deficit', value: '-7.2', reference: '-2 to +2', unit: 'mEq/L', flag: 'Critical' },
      { name: 'Type & Screen', value: 'O− Ready', reference: 'Pending', unit: 'blood', flag: 'Normal' },
    ],
    studyId: 'echo-plax-study',
    keyFindingIds: ['rv-outflow'],
    pathologyImageUrl: pathUsFastImg,
    pathologyLabel: 'Positive FAST — Free Fluid in Morrison’s Pouch (RUQ US)',
    pathologySummary:
      'Sharp wedge-shaped pitch-black anechoic stripe of hemoperitoneum cleanly separating the right hepatic lobe from the right renal capsule.',
    pathologyFindings: [
      {
        id: 'fast-fluid',
        label: 'Anechoic Free Fluid Stripe',
        x: 46,
        y: 56,
        note: 'Sharp jet-black blood collection dissecting between the liver parenchyma and bright renal capsule (Morrison’s pouch).',
      },
    ],
    normalImageOverrideUrl: normalUsRuqImg,
    normalImageOverrideLabel: 'Normal RUQ — Morrison’s Pouch Clear (Negative FAST)',
    imagingPrompt:
      'Compare Side-by-Side against the negative normal RUQ ultrasound. Notice how the sharp black stripe of free blood wedges directly between liver and right kidney.',
    question:
      'In a hypotensive blunt abdominal trauma patient, what is the immediate next step after identifying a positive FAST exam showing free fluid in Morrison’s pouch?',
    options: [
      {
        id: 'a',
        label: 'Activate massive transfusion and proceed directly to emergent laparotomy',
        isCorrect: true,
        rationale:
          'Correct. A hemodynamically unstable blunt trauma patient with a positive FAST requires emergent surgical hemorrhage control — never send an unstable patient to the CT scanner.',
      },
      {
        id: 'b',
        label: 'Transport to MRI for detailed hepatic laceration grading',
        isCorrect: false,
        rationale:
          'MRI is far too slow and unsafe for an unstable hemorrhagic shock patient needing emergent operative intervention.',
      },
      {
        id: 'c',
        label: 'Repeat the ultrasound in 6 hours after oral analgesia',
        isCorrect: false,
        rationale:
          'Delayed reassessment risks irreversible hemorrhagic shock and mortality when free fluid and hypotension are already present.',
      },
    ],
    finalReport: {
      impression:
        'Positive RUQ FAST examination demonstrating significant free intraperitoneal fluid (hemoperitoneum) in Morrison’s pouch separating liver and right kidney.',
      nextSteps: [
        'Proceed immediately to the operating room for emergent exploratory laparotomy.',
        'Activate Massive Transfusion Protocol (1:1:1 pRBCs, FFP, platelets) and administer tranexamic acid (TXA).',
        'Complete chest/pelvic X-ray and remaining eFAST windows without delaying surgical transfer.',
      ],
      takeaways: [
        'In a supine patient, Morrison’s pouch is the most dependent pocket of the peritoneal cavity — making RUQ the single highest-yield FAST view.',
        'Unstable + Positive FAST = Operating Room (never CT!).',
      ],
    },
  },
];
