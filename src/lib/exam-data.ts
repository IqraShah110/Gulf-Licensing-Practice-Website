export interface ExamInfo {
  id: string;
  acronym: string;
  fullName: string;
  summary: string;
  purpose: string;
  eligibility: string;
  examStructure: string;
  passingCriteria: string;
  validity: string;
  preparationTips: string;
  officialLink: string;
  otherNotes?: string;
  iconColor: string;
  iconBgColor: string;
}

export const examData: ExamInfo[] = [
  {
    id: 'smle',
    acronym: 'SMLE',
    fullName: 'Saudi Medical Licensing Exam',
    summary: 'Exam for **Saudi & international doctors** to practice medicine in Saudi Arabia. Tests **clinical knowledge, decision-making, and patient management skills**.',
    purpose: 'Required to legally practice medicine in Saudi Arabia; opens opportunities for residency and hospital jobs.',
    eligibility: 'Medical graduates, both Saudi and international doctors.',
    examStructure: 'Computer-based examination with **~300 MCQs total** and **~6 hours** duration, covering clinical scenarios across all medical specialties.',
    passingCriteria: 'Scored ≈ **500/800** (≈**63%** scale).',
    validity: 'License is valid for **5 years**.',
    preparationTips: 'Practice past papers; review Saudi clinical guidelines; focus on common clinical scenarios; study all major medical specialties.',
    officialLink: 'https://www.scfhs.org.sa',
    otherNotes: 'Exam is in English and covers both clinical and basic science questions.',
    iconColor: 'text-blue-600',
    iconBgColor: 'bg-blue-100'
  },
  {
    id: 'dha',
    acronym: 'DHA',
    fullName: 'Dubai Health Authority Licensing Exam',
    summary: '**Mandatory** licensing exam for healthcare professionals to practice in **Dubai, UAE**. Tests **comprehensive medical knowledge** across all specialties.',
    purpose: 'Mandatory for all healthcare professionals to obtain a license to practice medicine in Dubai. Required for employment in Dubai hospitals and clinics.',
    eligibility: 'Medical graduates with recognized medical degrees. International doctors must have their qualifications verified by DHA.',
    examStructure: 'Computer-based exam with **~150 MCQs** covering clinical medicine, surgery, pediatrics, and obstetrics/gynecology. **~3 hrs** duration.',
    passingCriteria: 'Typical passing score **~60–65%**.',
    validity: 'License is valid for **3 years** and must be renewed before expiration.',
    preparationTips: 'Review DHA clinical guidelines; practice Prometric-style questions; focus on Medicine, Surgery, Pediatrics, and OB/GYN; study Dubai healthcare protocols.',
    officialLink: 'https://www.dha.gov.ae',
    otherNotes: 'Exam is in English. Covers both theoretical knowledge and practical clinical decision-making.',
    iconColor: 'text-purple-600',
    iconBgColor: 'bg-purple-100'
  },
  {
    id: 'doh',
    acronym: 'DOH',
    fullName: 'Department of Health Abu Dhabi Licensing Exam',
    summary: '**Required** licensing exam for healthcare professionals to practice in **Abu Dhabi, UAE**. Comprehensive assessment of **medical knowledge and clinical skills**.',
    purpose: 'Required for all medical professionals to obtain a license to practice in Abu Dhabi. Essential for working in Abu Dhabi\'s healthcare facilities.',
    eligibility: 'Medical graduates with recognized degrees. International applicants must have credentials verified by DOH.',
    examStructure: 'Computer-based test with **~150 MCQs** covering all major medical specialties. **~3 hrs** duration.',
    passingCriteria: 'Minimum passing score **~60%** (aligned with UAE).',
    validity: 'License validity is **3 years**, renewable upon meeting continuing education requirements.',
    preparationTips: 'Study Abu Dhabi healthcare regulations; practice Prometric-style MCQs; review all medical specialties; focus on clinical decision-making scenarios.',
    officialLink: 'https://www.doh.gov.ae',
    otherNotes: 'Exam is in English. Emphasizes practical clinical knowledge and UAE-specific healthcare protocols.',
    iconColor: 'text-green-600',
    iconBgColor: 'bg-green-100'
  },
  {
    id: 'moh-uae',
    acronym: 'MOH',
    fullName: 'Ministry of Health UAE Licensing Exam',
    summary: '**Required** licensing exam for medical professionals practicing in **UAE Emirates** (excluding Dubai and Abu Dhabi). Tests **comprehensive medical knowledge**.',
    purpose: 'Required for healthcare professionals to practice medicine in UAE Emirates other than Dubai and Abu Dhabi. Necessary for hospital and clinic employment.',
    eligibility: 'Medical graduates with recognized medical degrees. International doctors need credential verification from MOH UAE.',
    examStructure: 'Computer-based examination with **~150 MCQs** covering clinical medicine, surgery, pediatrics, and gynecology. **~3 hrs** duration.',
    passingCriteria: 'Typical passing score **~60–65%**.',
    validity: 'License is valid for **3 years** and requires renewal with continuing medical education credits.',
    preparationTips: 'Review UAE MOH clinical guidelines; practice past exam papers; study Medicine, Surgery, Pediatrics, and Gynecology; focus on common clinical scenarios.',
    officialLink: 'https://www.moh.gov.ae',
    otherNotes: 'Exam is in English. Covers both theoretical knowledge and practical clinical applications.',
    iconColor: 'text-orange-600',
    iconBgColor: 'bg-orange-100'
  },
  {
    id: 'qchp',
    acronym: 'QCHP',
    fullName: 'Qatar Council for Healthcare Practitioners Licensing Exam',
    summary: '**Mandatory** licensing exam for healthcare professionals to practice in **Qatar**. Comprehensive assessment across **all medical specialties**.',
    purpose: 'Mandatory for all healthcare professionals to obtain a license to practice medicine in Qatar. Required for employment in Qatari healthcare institutions.',
    eligibility: 'Medical graduates with recognized medical degrees. International applicants must have qualifications verified by QCHP.',
    examStructure: 'Computer-based test with **~150 MCQs** covering clinical scenarios across all medical specialties. **~3 hrs** duration.',
    passingCriteria: 'Minimum passing score **~60%**.',
    validity: 'License is valid for **3 years** and must be renewed with evidence of continuing professional development.',
    preparationTips: 'Study Qatari healthcare regulations; practice clinical scenario-based questions; review all medical specialties; focus on evidence-based medicine.',
    officialLink: 'https://www.qchp.org.qa',
    otherNotes: 'Exam is in English. Emphasizes clinical reasoning and decision-making skills.',
    iconColor: 'text-red-600',
    iconBgColor: 'bg-red-100'
  },
  {
    id: 'omsb',
    acronym: 'OMSB',
    fullName: 'Oman Medical Specialty Board Licensing Exam',
    summary: '**Required** licensing exam for medical professionals to practice in **Oman**. Tests **clinical knowledge and medical decision-making** abilities.',
    purpose: 'Required for healthcare professionals to obtain a license to practice medicine in Oman. Essential for working in Omani hospitals and healthcare facilities.',
    eligibility: 'Medical graduates with recognized medical degrees. International doctors must have credentials verified by OMSB.',
    examStructure: 'Computer-based examination with **~150 MCQs** covering clinical medicine, surgery, pediatrics, and obstetrics/gynecology. **~3 hrs** duration.',
    passingCriteria: 'Minimum passing score **~60%**.',
    validity: 'License validity is **3 years**, renewable upon completion of required continuing medical education activities.',
    preparationTips: 'Review Omani medical guidelines; practice Prometric-style MCQs; study all major specialties; focus on clinical case scenarios.',
    officialLink: 'https://www.omsb.org',
    otherNotes: 'Exam is in English. Covers both basic sciences and clinical medicine.',
    iconColor: 'text-teal-600',
    iconBgColor: 'bg-teal-100'
  },
  {
    id: 'nhra',
    acronym: 'NHRA',
    fullName: 'National Health Regulatory Authority Bahrain Licensing Exam',
    summary: '**Mandatory** licensing exam for healthcare professionals to practice in **Bahrain**. Comprehensive evaluation of **medical knowledge and clinical skills**.',
    purpose: 'Mandatory for all healthcare professionals to obtain a license to practice medicine in Bahrain. Required for employment in Bahraini healthcare institutions.',
    eligibility: 'Medical graduates with recognized medical degrees. International applicants must have qualifications verified by NHRA.',
    examStructure: 'Computer-based test with **~150 MCQs** covering all major medical specialties and clinical scenarios. **~3 hrs** duration.',
    passingCriteria: 'Minimum passing score **~60%**.',
    validity: 'License is valid for **3 years** and requires renewal with continuing professional development documentation.',
    preparationTips: 'Study Bahrain healthcare regulations; practice clinical scenario questions; review all medical specialties; focus on evidence-based practice.',
    officialLink: 'https://www.nhra.bh',
    otherNotes: 'Exam is in English. Emphasizes practical clinical knowledge and patient management skills.',
    iconColor: 'text-indigo-600',
    iconBgColor: 'bg-indigo-100'
  },
  {
    id: 'kuwait-moh',
    acronym: 'Kuwait MOH',
    fullName: 'Kuwait Ministry of Health Licensing Exam',
    summary: '**Required** licensing exam for medical professionals to practice in **Kuwait**. Tests **comprehensive medical knowledge** across all specialties.',
    purpose: 'Required for healthcare professionals to obtain a license to practice medicine in Kuwait. Essential for working in Kuwaiti hospitals and healthcare facilities.',
    eligibility: 'Medical graduates with recognized medical degrees. International doctors must have credentials verified by Kuwait MOH.',
    examStructure: 'Computer-based examination with **~150 MCQs** covering clinical medicine, surgery, pediatrics, and gynecology. **~3 hrs** duration.',
    passingCriteria: 'Typical passing score **~60–65%**.',
    validity: 'License validity is **3 years**, renewable upon meeting continuing medical education requirements.',
    preparationTips: 'Review Kuwait medical guidelines; practice Prometric-style questions; study all major specialties; focus on clinical decision-making.',
    officialLink: 'https://www.moh.gov.kw',
    otherNotes: 'Exam is in English. Covers both theoretical knowledge and practical clinical applications.',
    iconColor: 'text-cyan-600',
    iconBgColor: 'bg-cyan-100'
  }
];

