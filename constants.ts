
// Fix: Import React for JSX syntax
import React from 'react';
import { Section, Question, Answer, Option } from './types';

export const INITIAL_ANSWERS: Answer = {};

const hit6Questions = [
  {
    en: 'When you have headaches, how often is the pain severe?',
    ar: 'عندما تُصاب بالصداع، كم مرة يكون الألم شديداً؟'
  },
  {
    en: 'How often do headaches limit your ability to do usual daily activities including household work, work, or school?',
    ar: 'كم مرة يحد الصداع من قدرتك على القيام بالأنشطة اليومية المعتادة بما في ذلك الأعمال المنزلية أو العمل أو المدرسة؟'
  },
  {
    en: 'When you have a headache, how often do you wish you could lie down?',
    ar: 'عندما تُصاب بالصداع، كم مرة تتمنى أن تستلقي؟'
  },
  {
    en: 'In the past 4 weeks, how often have you felt too tired to do work or daily activities because of your headaches?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة شعرت بالتعب الشديد للقيام بالعمل أو الأنشطة اليومية بسبب الصداع؟'
  },
  {
    en: 'In the past 4 weeks, how often have you felt fed up or irritated because of your headaches?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة شعرت بالضيق أو الانزعاج بسبب الصداع؟'
  },
  {
    en: 'In the past 4 weeks, how often did headaches limit your ability to concentrate on work or daily activities?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة حدّ الصداع من قدرتك على التركيز في العمل أو الأنشطة اليومية؟'
  }
];

const hit6Options: Option[] = [
  { value: 'Never', label: { en: 'Never', ar: 'أبداً' } },
  { value: 'Rarely', label: { en: 'Rarely', ar: 'نادراً' } },
  { value: 'Sometimes', label: { en: 'Sometimes', ar: 'أحياناً' } },
  { value: 'Often', label: { en: 'Often', ar: 'غالباً' } },
  { value: 'Always', label: { en: 'Always', ar: 'دائماً' } },
];

const moodAndAnxietyScaleOptions: Option[] = [
    { value: 'Not at all', label: { en: 'Not at all', ar: 'إطلاقاً' } },
    { value: 'Several days', label: { en: 'Several days', ar: 'لعدة أيام' } },
    { value: 'More than half the days', label: { en: 'More than half the days', ar: 'لأكثر من نصف الأيام' } },
    { value: 'Nearly every day', label: { en: 'Nearly every day', ar: 'يومياً تقريباً' } },
];


export const SECTIONS: Section[] = [
  {
    id: 'personal_info',
    title: { en: 'Personal Information', ar: 'المعلومات الشخصية' },
    description: { en: 'Let\'s start with some basic information.', ar: 'لنبدأ ببعض المعلومات الأساسية.' },
    questions: [
      {
        id: 'name',
        sectionId: 'personal_info',
        question_text: { en: 'What is your first name?', ar: 'ما هو اسمك الأول؟' },
        type: 'text',
        symptom_category: 'personal_identifier',
        placeholder: { en: 'E.g., Jane', ar: 'مثال: جنى' },
        validation: (value) => (value && (value as string).length > 1 ? null : 'Please enter a valid name.'),
      },
      {
        id: 'age',
        sectionId: 'personal_info',
        question_text: { en: 'What is your age?', ar: 'كم عمرك؟' },
        type: 'number',
        symptom_category: 'demographics',
        placeholder: { en: 'E.g., 30', ar: 'مثال: 30' },
        min: 5, max: 120,
        validation: (value) => (value && Number(value) >= 5 && Number(value) <= 120 ? null : 'Please enter a valid age.'),
      },
      {
        id: 'gender_at_birth',
        sectionId: 'personal_info',
        question_text: { en: 'What was your sex assigned at birth?', ar: 'ما هو جنسك عند الولادة؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Female', ar: 'أنثى' }, value: 'female' },
          { label: { en: 'Male', ar: 'ذكر' }, value: 'male' },
          { label: { en: 'Prefer not to say', ar: 'أفضل عدم الإجابة' }, value: 'prefer_not_say' },
        ],
        symptom_category: 'demographics',
      },
    ],
  },
  {
    id: 'medical_history_lifestyle',
    title: { en: 'Medical History & Lifestyle', ar: 'التاريخ الطبي ونمط الحياة' },
    description: { en: 'Please provide some information about your general health and habits. This helps to understand the full context of your headaches.', ar: 'يرجى تقديم بعض المعلومات حول صحتك العامة وعاداتك. يساعد هذا في فهم السياق الكامل للصداع الذي تعاني منه.' },
    questions: [
      {
        id: 'occupation',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Which of the following best describes your current occupation or main daily activity? (Select all that apply)', ar: 'أي مما يلي يصف مهنتك الحالية أو نشاطك اليومي الرئيسي على أفضل وجه؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'lifestyle',
        options: [
            { label: { en: 'Desk job (heavy computer use)', ar: 'وظيفة مكتبية (استخدام مكثف للكمبيوتر)' }, value: 'desk_job' },
            { label: { en: 'Student', ar: 'طالب' }, value: 'student' },
            { label: { en: 'Healthcare worker', ar: 'عامل في الرعاية الصحية' }, value: 'healthcare' },
            { label: { en: 'Manual labor / Physically demanding job', ar: 'عمل يدوي / وظيفة تتطلب مجهودًا بدنيًا' }, value: 'manual_labor' },
            { label: { en: 'Driver (truck, taxi, etc.)', ar: 'سائق (شاحنة، سيارة أجرة، إلخ)' }, value: 'driver' },
            { label: { en: 'Shift worker (irregular hours)', ar: 'عامل بنظام الورديات (ساعات غير منتظمة)' }, value: 'shift_worker' },
            { label: { en: 'Homemaker', ar: 'رب/ربة منزل' }, value: 'homemaker' },
            { label: { en: 'Other', ar: 'أخرى' }, value: 'other' },
        ],
      },
      {
        id: 'occupation_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please specify your occupation:', ar: 'إذا كانت الإجابة "أخرى"، يرجى تحديد مهنتك:' },
        type: 'textarea',
        symptom_category: 'lifestyle',
        dependsOn: { questionId: 'occupation', expectedValue: 'other' },
        placeholder: { en: 'E.g., Artist, Retail manager', ar: 'مثال: فنان، مدير مبيعات' },
      },
      {
        id: 'screen_time',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'On a typical day, how many hours do you spend actively using screens (e.g., computer, phone, gaming)?', ar: 'في اليوم العادي، كم ساعة تقضيها في استخدام الشاشات بنشاط (مثل الكمبيوتر، الهاتف، الألعاب)؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Less than 2 hours', ar: 'أقل من ساعتين' }, value: '0-2' },
          { label: { en: '2 to 4 hours', ar: 'ساعتان إلى 4 ساعات' }, value: '2-4' },
          { label: { en: '5 to 8 hours', ar: '5 إلى 8 ساعات' }, value: '5-8' },
          { label: { en: 'More than 8 hours', ar: 'أكثر من 8 ساعات' }, value: '8+' },
        ],
        symptom_category: 'lifestyle',
      },
      {
        id: 'past_surgeries',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Have you had any of the following surgeries? (Select all that apply)', ar: 'هل أجريت أيًا من العمليات الجراحية التالية؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
            { label: { en: 'Head or Brain surgery', ar: 'جراحة في الرأس أو الدماغ' }, value: 'head_surgery' },
            { label: { en: 'Neck or Spine surgery', ar: 'جراحة في الرقبة أو العمود الفقري' }, value: 'neck_surgery' },
            { label: { en: 'Sinus surgery', ar: 'جراحة الجيوب الأنفية' }, value: 'sinus_surgery' },
            { label: { en: 'Dental or Jaw surgery (e.g., wisdom teeth)', ar: 'جراحة الأسنان أو الفك (مثل ضرس العقل)' }, value: 'dental_surgery' },
            { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
            { label: { en: 'Other', ar: 'أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'past_surgeries_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please list any other relevant surgeries:', ar: 'إذا كانت الإجابة "أخرى"، يرجى ذكر أي عمليات جراحية أخرى ذات صلة:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'past_surgeries', expectedValue: 'other' },
        placeholder: { en: 'E.g., Appendectomy (2015)', ar: 'مثال: استئصال الزائدة الدودية (2015)' },
      },
      {
        id: 'medical_conditions',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Have you been diagnosed with any of the following conditions? (Select all that apply)', ar: 'هل تم تشخيصك بأي من الحالات التالية؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
            { label: { en: 'High Blood Pressure (Hypertension)', ar: 'ارتفاع ضغط الدم' }, value: 'hypertension' },
            { label: { en: 'Anxiety or Depression', ar: 'القلق أو الاكتئاب' }, value: 'anxiety_depression' },
            { label: { en: 'Chronic Sinusitis', ar: 'التهاب الجيوب الأنفية المزمن' }, value: 'sinusitis' },
            { label: { en: 'Thyroid Disorder', ar: 'اضطراب الغدة الدرقية' }, value: 'thyroid' },
            { label: { en: 'Sleep Apnea or other sleep disorders', ar: 'انقطاع التنفس أثناء النوم أو اضطرابات نوم أخرى' }, value: 'sleep_apnea' },
            { label: { en: 'Fibromyalgia', ar: 'فيبروميالجيا (الألم العضلي الليفي)' }, value: 'fibromyalgia' },
            { label: { en: 'Temporomandibular Joint (TMJ) disorder', ar: 'اضطراب المفصل الصدغي الفكي (TMJ)' }, value: 'tmj' },
            { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
            { label: { en: 'Other', ar: 'أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'medical_conditions_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please list your other medical conditions:', ar: 'إذا كانت الإجابة "أخرى"، يرجى ذكر حالاتك الطبية الأخرى:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'medical_conditions', expectedValue: 'other' },
        placeholder: { en: 'E.g., Diabetes, Autoimmune disease', ar: 'مثال: السكري، أمراض المناعة الذاتية' },
      },
      {
        id: 'regular_medications',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Do you take any of the following types of regular medications (excluding those for headache)? (Select all that apply)', ar: 'هل تتناول أيًا من الأنواع التالية من الأدوية بانتظام (باستثناء أدوية الصداع)؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
            { label: { en: 'Blood pressure medication', ar: 'أدوية ضغط الدم' }, value: 'bp_meds' },
            { label: { en: 'Antidepressants or anxiolytics', ar: 'مضادات الاكتئاب أو مزيلات القلق' }, value: 'psych_meds' },
            { label: { en: 'Hormone therapy (e.g., Thyroid, HRT)', ar: 'العلاج الهرموني (مثل الغدة الدرقية, العلاج بالهرمونات البديلة)' }, value: 'hormone_therapy' },
            { label: { en: 'Painkillers for other conditions', ar: 'مسكنات لحالات أخرى' }, value: 'other_painkillers' },
            { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
            { label: { en: 'Other', ar: 'أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'regular_medications_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please list the medications and their purpose:', ar: 'إذا كانت الإجابة "أخرى"، يرجى ذكر الأدوية والغرض منها:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'regular_medications', expectedValue: 'other' },
        placeholder: { en: 'E.g., Metformin (for diabetes)', ar: 'مثال: ميتفورمين (للسكري)' },
      },
      {
        id: 'chronic_symptoms_note',
        sectionId: 'medical_history_lifestyle',
        type: 'info',
        symptom_category: 'medical_history_prompt',
        question_text: {
          en: React.createElement('div', { className: "text-sm text-blue-200 bg-slate-700/50 p-3 rounded-md mt-4" },
            React.createElement('p', { className: "font-semibold mb-2" }, 'Important: Providing Full Context'),
            React.createElement('p', null, "Please use the 'Other' fields to add any unlisted surgeries, conditions, or medications. In the 'Other Medical Conditions' box, please also describe any other chronic symptoms (e.g., persistent fatigue, joint pain, digestive issues) you believe could be related to your headaches.")
          ),
          ar: React.createElement('div', { className: "text-sm text-blue-200 bg-slate-700/50 p-3 rounded-md mt-4 text-right", dir: "rtl" },
            React.createElement('p', { className: "font-semibold mb-2" }, 'مهم: تقديم السياق الكامل'),
            React.createElement('p', null, "يرجى استخدام حقول 'أخرى' لإضافة أي عمليات جراحية أو حالات أو أدوية غير مدرجة. في مربع 'الحالات الطبية الأخرى'، يرجى أيضًا وصف أي أعراض مزمنة أخرى (مثل التعب المستمر، وآلام المفاصل، ومشاكل الجهاز الهضمي) التي تعتقد أنها قد تكون مرتبطة بالصداع لديك.")
          )
        },
      }
    ]
  },
  {
    id: 'headache_basics',
    title: { en: 'General Headache Pattern', ar: 'النمط العام للصداع' },
    description: { en: 'Tell us about your headaches in general.', ar: 'أخبرنا عن الصداع الذي تعاني منه بشكل عام.' },
    questions: [
      {
        id: 'headache_frequency',
        sectionId: 'headache_basics',
        question_text: { en: 'On average, how many days per month do you experience headaches of any kind?', ar: 'في المتوسط، كم يوماً في الشهر تعاني من الصداع من أي نوع؟' },
        type: 'number',
        min: 0, max: 30,
        symptom_category: 'frequency',
        placeholder: { en: 'E.g., 4', ar: 'مثال: 4' },
        validation: (value) => (value !== undefined && Number(value) >= 0 && Number(value) <=30 ? null : 'Enter days per month (0-30)'),
      },
      {
        id: 'headache_onset_age',
        sectionId: 'headache_basics',
        question_text: { en: 'At what age did your headaches first start bothering you significantly?', ar: 'في أي عمر بدأ الصداع يزعجك بشكل كبير لأول مرة؟' },
        type: 'number',
        min: 1, max: 100,
        symptom_category: 'onset',
        placeholder: { en: 'E.g., 16', ar: 'مثال: 16' },
      },
      {
        id: 'first_or_worst',
        sectionId: 'headache_basics',
        question_text: { en: 'Is this current headache pattern the "first" or "worst" headache of your life?', ar: 'هل نمط الصداع الحالي هو "أول" أو "أسوأ" صداع في حياتك؟' },
        type: 'yes-no',
        symptom_category: 'severity_pattern',
      },
    ],
  },
  {
    id: 'migraine_characteristics',
    title: { en: 'Headache Characteristics (Typical Bad Headache)', ar: 'خصائص الصداع (الصداع السيء النموذجي)' },
    description: { en: 'Describe what a typical bad headache is like for you.', ar: 'صف لنا كيف يكون الصداع السيء النموذجي بالنسبة لك.' },
    questions: [
      {
        id: 'duration',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'When you have a bad headache, how long does it typically last if untreated or unsuccessfully treated?', ar: 'عندما يكون لديك صداع سيء، كم من الوقت يستمر عادةً إذا لم يتم علاجه أو تم علاجه دون جدوى؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Less than 30 minutes', ar: 'أقل من 30 دقيقة' }, value: '<30min' },
          { label: { en: '30 minutes to 4 hours', ar: '30 دقيقة إلى 4 ساعات' }, value: '30min-4hr' },
          { label: { en: '4 to 72 hours', ar: '4 إلى 72 ساعة' }, value: '4-72hr' },
          { label: { en: 'More than 72 hours', ar: 'أكثر من 72 ساعة' }, value: '>72hr' },
        ],
        symptom_category: 'duration',
      },
      {
        id: 'quality',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'What is the quality of the pain during a typical bad headache? (Select all that apply)', ar: 'ما هي طبيعة الألم أثناء الصداع السيء النموذجي؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        options: [
          { label: { en: 'Pulsating or throbbing', ar: 'نابض أو خافق' }, value: 'pulsating' },
          { label: { en: 'Pressing or tightening (like a band)', ar: 'ضاغط أو مشدود (مثل الشريط)' }, value: 'pressing' },
          { label: { en: 'Stabbing or sharp', ar: 'طعن أو حاد' }, value: 'stabbing' },
          { label: { en: 'Burning', ar: 'حارق' }, value: 'burning' },
          { label: { en: 'Dull ache', ar: 'ألم خفيف' }, value: 'dull' },
        ],
        symptom_category: 'quality',
      },
      {
        id: 'location',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'Where is the pain typically located? (Select all that apply)', ar: 'أين يقع الألم عادةً؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        options: [
          { label: { en: 'One side of the head (unilateral)', ar: 'جانب واحد من الرأس (أحادي الجانب)' }, value: 'unilateral' },
          { label: { en: 'Both sides of the head (bilateral)', ar: 'كلا جانبي الرأس (ثنائي الجانب)' }, value: 'bilateral' },
          { label: { en: 'Front of the head (frontal)', ar: 'مقدمة الرأس (جبهي)' }, value: 'frontal' },
          { label: { en: 'Back of the head (occipital)', ar: 'مؤخرة الرأس (قذالي)' }, value: 'occipital' },
          { label: { en: 'Temples', ar: 'الصدغين' }, value: 'temporal' },
          { label: { en: 'Around the eye(s)', ar: 'حول العين (العينين)' }, value: 'periorbital' },
        ],
        symptom_category: 'location',
      },
      {
        id: 'severity_vas',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'On a scale of 0 to 10, where 0 is no pain and 10 is the worst pain imaginable, how severe is a typical bad headache?', ar: 'على مقياس من 0 إلى 10، حيث 0 لا يوجد ألم و 10 هو أسوأ ألم يمكن تخيله، ما مدى شدة الصداع السيء النموذجي؟' },
        type: 'vas',
        min: 0, max: 10,
        symptom_category: 'severity',
      },
      {
        id: 'aggravation_activity',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'Is the headache aggravated by routine physical activity (e.g., walking, climbing stairs)?', ar: 'هل يتفاقم الصداع بسبب النشاط البدني الروتيني (مثل المشي وصعود السلالم)؟' },
        type: 'yes-no',
        symptom_category: 'aggravation',
      },
    ],
  },
  {
    id: 'associated_symptoms',
    title: { en: 'Associated Symptoms', ar: 'الأعراض المصاحبة' },
    description: { en: 'During a typical bad headache, do you experience any of the following?', ar: 'أثناء الصداع السيء النموذجي، هل تعاني من أي مما يلي؟' },
    questions: [
      {
        id: 'nausea_vomiting',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Nausea and/or vomiting?', ar: 'غثيان و/أو قيء؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'No', ar: 'لا' }, value: 'no' },
          { label: { en: 'Nausea only', ar: 'غثيان فقط' }, value: 'nausea_only' },
          { label: { en: 'Vomiting (with or without nausea)', ar: 'قيء (مع أو بدون غثيان)' }, value: 'vomiting' },
        ],
        symptom_category: 'gastrointestinal',
      },
      {
        id: 'photophobia_phonophobia',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Sensitivity to light (photophobia) AND/OR sensitivity to sound (phonophobia)?', ar: 'حساسية للضوء (رهاب الضوء) و/أو حساسية للصوت (رهاب الصوت)؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'No to both', ar: 'لا لكليهما' }, value: 'none' },
          { label: { en: 'Sensitivity to light only', ar: 'حساسية للضوء فقط' }, value: 'photophobia_only' },
          { label: { en: 'Sensitivity to sound only', ar: 'حساسية للصوت فقط' }, value: 'phonophobia_only' },
          { label: { en: 'Sensitivity to both light and sound', ar: 'حساسية لكل من الضوء والصوت' }, value: 'both' },
        ],
        symptom_category: 'sensory_sensitivity',
      },
    ],
  },
  {
    id: 'aura_symptoms',
    title: { en: 'Aura Symptoms (If Applicable)', ar: 'أعراض الأورة (إن وجدت)' },
    description: { en: 'Some people experience "aura" symptoms before or during their headaches. Please answer if this applies to you.', ar: 'يعاني بعض الأشخاص من أعراض "الأورة" قبل أو أثناء الصداع. يرجى الإجابة إذا كان هذا ينطبق عليك.' },
    questions: [
      {
        id: 'aura_explanation',
        sectionId: 'aura_symptoms',
        type: 'info',
        symptom_category: 'aura_info',
        question_text: {
          en: React.createElement('div', { className: "text-sm text-slate-300" },
            React.createElement('p', { className: "font-semibold mb-2" }, 'What is an "Aura"?'),
            React.createElement('p', { className: "mb-2" }, 'Aura refers to temporary, reversible neurological symptoms that can occur before or during a headache. They typically develop gradually and last for 5 to 60 minutes.'),
            React.createElement('ul', { className: "list-disc list-inside space-y-1" },
              React.createElement('li', null, React.createElement('strong', null, 'Visual Aura (most common):'), " Seeing flashing lights, zig-zag lines, shimmering spots, or having blind spots in your vision."),
              React.createElement('li', null, React.createElement('strong', null, 'Sensory Aura:'), " Feeling tingling, pins-and-needles, or numbness, often in the hand or face, which may spread."),
              React.createElement('li', null, React.createElement('strong', null, 'Speech Aura:'), " Having difficulty finding words or slurring your speech.")
            ),
             React.createElement('p', {className: "mt-2"}, 'The following questions ask if you experience any of these types of symptoms.')
          ),
          ar: React.createElement('div', { className: "text-sm text-slate-300 text-right", dir: "rtl" },
              React.createElement('p', { className: "font-semibold mb-2" }, 'ما هي "الأورة"؟'),
              React.createElement('p', { className: "mb-2" }, 'تشير الأورة إلى أعراض عصبية مؤقتة وقابلة للشفاء يمكن أن تحدث قبل أو أثناء الصداع. تتطور عادةً بشكل تدريجي وتستمر لمدة 5 إلى 60 دقيقة.'),
              React.createElement('ul', { className: "list-disc list-inside space-y-1" },
                  React.createElement('li', null, React.createElement('strong', null, 'الأورة البصرية (الأكثر شيوعاً):'), " رؤية أضواء وامضة، خطوط متعرجة، بقع لامعة، أو وجود بقع عمياء في رؤيتك."),
                  React.createElement('li', null, React.createElement('strong', null, 'الأورة الحسية:'), " الشعور بالوخز، التنميل، أو الخدر، غالبًا في اليد أو الوجه، وقد ينتشر."),
                  React.createElement('li', null, React.createElement('strong', null, 'أورة الكلام:'), " صعوبة في العثور على الكلمات أو التحدث بكلام متداخل.")
              ),
              React.createElement('p', { className: "mt-2" }, 'الأسئلة التالية تسأل عما إذا كنت تعاني من أي من هذه الأنواع من الأعراض.')
          )
        },
      },
      {
        id: 'has_aura',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Based on the description above, do you ever experience any of these temporary neurological symptoms (aura) before or during your headaches?', ar: 'بناءً على الوصف أعلاه، هل سبق لك أن عانيت من أي من هذه الأعراض العصبية المؤقتة (الأورة) قبل أو أثناء الصداع؟' },
        type: 'yes-no',
        symptom_category: 'aura_presence',
      },
      {
        id: 'aura_visual',
        sectionId: 'aura_symptoms',
        question_text: { en: 'If yes, do you experience visual disturbances? (e.g., flashing lights, zig-zag lines, blind spots)', ar: 'إذا كانت الإجابة بنعم، هل تعاني من اضطرابات بصرية؟ (مثل الأضواء الساطعة، الخطوط المتعرجة، البقع العمياء)' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_sensory',
        sectionId: 'aura_symptoms',
        question_text: { en: 'If yes, do you experience sensory symptoms? (e.g., tingling, numbness, pins and needles, usually spreading slowly)', ar: 'إذا كانت الإجابة بنعم، هل تعاني من أعراض حسية؟ (مثل الوخز، التنميل، الإحساس بالدبابيس والإبر، وعادة ما تنتشر ببطء)' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_speech',
        sectionId: 'aura_symptoms',
        question_text: { en: 'If yes, do you experience speech or language disturbances? (e.g., difficulty finding words, slurred speech)', ar: 'إذا كانت الإجابة بنعم، هل تعاني من اضطرابات في الكلام أو اللغة؟ (مثل صعوبة العثور على الكلمات، الكلام المتداخل)' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
       {
        id: 'aura_motor',
        sectionId: 'aura_symptoms',
        question_text: { en: 'If yes, do you experience motor weakness? (e.g., weakness on one side of the body)', ar: 'إذا كانت الإجابة بنعم، هل تعاني من ضعف حركي؟ (مثل ضعف في جانب واحد من الجسم)' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_duration',
        sectionId: 'aura_symptoms',
        question_text: { en: 'If you have aura symptoms, how long do they typically last?', ar: 'إذا كان لديك أعراض أورة، فكم من الوقت تستمر عادة؟' },
        type: 'single-choice',
        options: [
            { label: { en: 'Less than 5 minutes', ar: 'أقل من 5 دقائق' }, value: '<5min' },
            { label: { en: '5 to 60 minutes', ar: '5 إلى 60 دقيقة' }, value: '5-60min' },
            { label: { en: 'More than 60 minutes', ar: 'أكثر من 60 دقيقة' }, value: '>60min' },
        ],
        symptom_category: 'aura_duration',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_headache_timing',
        sectionId: 'aura_symptoms',
        question_text: { en: 'How does the aura relate to the headache?', ar: 'كيف ترتبط الأورة بالصداع؟' },
        type: 'single-choice',
        options: [
            { label: { en: 'Aura occurs before the headache starts', ar: 'تحدث الأورة قبل بدء الصداع' }, value: 'before' },
            { label: { en: 'Aura occurs during the headache', ar: 'تحدث الأورة أثناء الصداع' }, value: 'during' },
            { label: { en: 'Aura occurs without any headache following (rarely)', ar: 'تحدث الأورة بدون أي صداع يتبعها (نادراً)' }, value: 'no_headache' },
        ],
        symptom_category: 'aura_headache_relation',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      }
    ],
  },
  {
    id: 'menstrual_history',
    title: { en: 'Menstrual History & Headache Association', ar: 'تاريخ الدورة الشهرية وارتباطها بالصداع' },
    description: { en: 'These questions are relevant if you menstruate.', ar: 'هذه الأسئلة ذات صلة إذا كنتِ تحيضين.' },
    questions: [
       {
        id: 'currently_menstruates',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do you currently have menstrual periods?', ar: 'هل لديكِ دورة شهرية حالياً؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_status',
        dependsOn: { questionId: 'gender_at_birth', expectedValue: 'female'},
      },
      {
        id: 'menarche_age',
        sectionId: 'menstrual_history',
        question_text: { en: 'At what age did your menstrual periods start (menarche)?', ar: 'في أي عمر بدأت دورتك الشهرية (الحيض الأول)؟' },
        type: 'number',
        min: 7, max: 20,
        symptom_category: 'menarche',
        placeholder: { en: 'E.g., 13', ar: 'مثال: 13' },
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'cycle_regularity',
        sectionId: 'menstrual_history',
        question_text: { en: 'Are your menstrual cycles regular? (e.g., roughly the same length each month)', ar: 'هل دورتك الشهرية منتظمة؟ (على سبيل المثال، نفس المدة تقريباً كل شهر)' },
        type: 'yes-no',
        symptom_category: 'menstrual_cycle',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'cycle_length',
        sectionId: 'menstrual_history',
        question_text: { en: 'If regular, what is the typical length of your menstrual cycle (from the first day of one period to the first day of the next)?', ar: 'إذا كانت منتظمة، ما هي المدة المعتادة لدورتك الشهرية (من اليوم الأول للدورة إلى اليوم الأول للدورة التالية)؟' },
        type: 'number',
        min: 20, max: 45,
        placeholder: { en: 'E.g., 28 days', ar: 'مثال: 28 يوماً' },
        symptom_category: 'menstrual_cycle',
        dependsOn: { questionId: 'cycle_regularity', expectedValue: 'yes' },
      },
      {
        id: 'headache_menstrual_association',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do your headaches seem to be associated with your menstrual cycle?', ar: 'هل يبدو أن صداعك مرتبط بدورتك الشهرية؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_migraine_link',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'headaches_outside_menstrual_period',
        sectionId: 'menstrual_history',
        question_text: { en: 'In addition to any headaches you might experience around your menstrual period (Day -2 to +3), do you *also* experience headaches at other times of your menstrual cycle?', ar: 'بالإضافة إلى أي صداع قد تعانين منه خلال فترة الدورة الشهرية (اليوم -2 إلى +3)، هل تعانين *أيضاً* من الصداع في أوقات أخرى من دورتك الشهرية؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_migraine_differentiation',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
      },
      {
        id: 'menstrual_headache_timing_info',
        sectionId: 'menstrual_history',
        type: 'info',
        question_text: {
          en: React.createElement('div', { className: "text-sm text-slate-300" },
            React.createElement('p', { className: "font-semibold mb-2" }, 'Instructions for the Next Questions:'),
            React.createElement('p', { className: "mb-2" }, 'The following questions will ask about the timing of your headaches in relation to your menstrual cycle.'),
            React.createElement('ul', { className: "list-disc list-inside space-y-1" },
              React.createElement('li', null, React.createElement('strong', null, 'Perimenstrual Window:'), " We will ask about headaches occurring in the time frame from 2 days before your period starts through to the first 3 days of your period. (This is a 5-day window: Day -2, -1, 1, 2, 3, where Day 1 is the first day of your period).")
            ),
            React.createElement('p', {className: "mt-2"}, 'Please use this definition when answering the next questions about your last three cycles.')
          ),
          ar: React.createElement('div', { className: "text-sm text-slate-300 text-right", dir: "rtl" },
              React.createElement('p', { className: "font-semibold mb-2" }, 'تعليمات للأسئلة التالية:'),
              React.createElement('p', { className: "mb-2" }, 'الأسئلة التالية ستسأل عن توقيت الصداع لديك بالنسبة لدورتك الشهرية.'),
              React.createElement('ul', { className: "list-disc list-inside space-y-1" },
                  React.createElement('li', null, React.createElement('strong', null, 'فترة ما حول الدورة الشهرية:'), " سنسأل عن الصداع الذي يحدث في الإطار الزمني من يومين قبل بدء الدورة الشهرية وحتى الأيام الثلاثة الأولى من الدورة. (هذه نافذة مدتها 5 أيام: اليوم -2، -1، 1، 2، 3، حيث اليوم الأول هو أول يوم في الدورة).")
              ),
              React.createElement('p', { className: "mt-2" }, 'يرجى استخدام هذا التعريف عند الإجابة على الأسئلة التالية حول آخر ثلاث دورات لديك.')
          )
        },
        symptom_category: 'menstrual_migraine_criteria_info',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
      },
      {
        id: 'menstrual_tracking_last_3_months',
        sectionId: 'menstrual_history',
        question_text: { en: 'For each of the last three menstrual cycles, please provide details regarding headaches in the perimenstrual window (Day -2 to Day +3):', ar: 'لكل من الدورات الشهرية الثلاث الماضية، يرجى تقديم تفاصيل بخصوص الصداع في فترة ما حول الدورة الشهرية (اليوم -2 إلى اليوم +3):' },
        type: 'menstrual-tracking',
        symptom_category: 'menstrual_migraine_diagnosis_tracking',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
        sub_questions: [ 
          // Sub-questions are defined within the MenstrualTrackingInput component structure
        ]
      },
      {
        id: 'other_menstrual_symptoms',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do you experience other significant symptoms with your menstrual cycle (e.g., severe cramps, mood changes, bloating)? (Select all that apply)', ar: 'هل تعانين من أعراض أخرى مهمة مع دورتك الشهرية (مثل التقلصات الشديدة، تغيرات المزاج، الانتفاخ)؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        options: [
          { label: { en: 'Severe cramps (dysmenorrhea)', ar: 'تقلصات شديدة (عسر الطمث)' }, value: 'cramps' },
          { label: { en: 'Significant mood changes (PMS/PMDD-like)', ar: 'تغيرات مزاجية كبيرة (شبيهة بمتلازمة ما قبل الحيض/اضطراب ما قبل الطمث الاكتئابي)' }, value: 'mood_changes' },
          { label: { en: 'Bloating', ar: 'انتفاخ' }, value: 'bloating' },
          { label: { en: 'Breast tenderness', ar: 'إيلام الثدي' }, value: 'breast_tenderness' },
          { label: { en: 'Fatigue', ar: 'إعياء' }, value: 'fatigue' },
          { label: { en: 'None significant', ar: 'لا يوجد شيء مهم' }, value: 'none' },
        ],
        symptom_category: 'menstrual_comorbidities',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'hormonal_contraceptives',
        sectionId: 'menstrual_history',
        question_text: { en: 'Are you currently using any hormonal contraceptives (e.g., birth control pills, patch, ring, IUD with hormones)?', ar: 'هل تستخدمين حالياً أي وسائل منع حمل هرمونية (مثل حبوب منع الحمل، اللاصقة، الحلقة، اللولب الهرموني)؟' },
        type: 'yes-no',
        symptom_category: 'medication_history',
        dependsOn: { questionId: 'gender_at_birth', expectedValue: 'female' },
      },
      {
        id: 'contraceptive_details',
        sectionId: 'menstrual_history',
        question_text: { en: 'If yes, please specify the type (you can write it in):', ar: 'إذا كانت الإجابة بنعم، يرجى تحديد النوع (يمكنك كتابته):' },
        type: 'text',
        placeholder: { en: 'E.g., Combined pill, Progestin-only pill, Mirena IUD', ar: 'مثال: حبوب مركبة، حبوب بروجستين فقط، لولب ميرينا' },
        symptom_category: 'medication_history',
        dependsOn: { questionId: 'hormonal_contraceptives', expectedValue: 'yes' },
      }
    ],
  },
  {
    id: 'impact_scales_midas',
    title: { en: 'Headache Impact - MIDAS', ar: 'تأثير الصداع - MIDAS' },
    description: { en: 'The following questions refer to ALL headaches you have experienced over the LAST 3 MONTHS. (MIDAS - Migraine Disability Assessment)', ar: 'الأسئلة التالية تشير إلى كل أنواع الصداع التي عانيت منها خلال الأشهر الثلاثة الماضية. (MIDAS - تقييم إعاقة الصداع النصفي)' },
    questions: [
      {
        id: 'midas_q1',
        sectionId: 'impact_scales_midas',
        question_text: { en: '1. On how many days in the last 3 months did you miss work or school because of your headaches?', ar: '1. في الأشهر الثلاثة الماضية، كم يوماً تغيبت عن العمل أو المدرسة بسبب الصداع؟' },
        type: 'number', min:0, max:90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q2',
        sectionId: 'impact_scales_midas',
        question_text: { en: '2. On how many days in the last 3 months was your productivity at work or school reduced by half or more because of your headaches? (Do not include days you counted in question 1)', ar: '2. في الأشهر الثلاثة الماضية، في كم يوم انخفضت إنتاجيتك في العمل أو المدرسة إلى النصف أو أكثر بسبب الصداع؟ (لا تدرج الأيام التي عددتها في السؤال 1)' },
        type: 'number', min:0, max:90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q3',
        sectionId: 'impact_scales_midas',
        question_text: { en: '3. On how many days in the last 3 months did you not do household work (such as housework, home repairs and maintenance, shopping, caring for children and relatives) because of your headaches?', ar: '3. في الأشهر الثلاثة الماضية، كم يوماً لم تقم بالأعمال المنزلية (مثل الأعمال المنزلية، إصلاحات المنزل وصيانته، التسوق، رعاية الأطفال والأقارب) بسبب الصداع؟' },
        type: 'number', min:0, max:90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q4',
        sectionId: 'impact_scales_midas',
        question_text: { en: '4. On how many days in the last 3 months was your productivity in household work reduced by half or more because of your headaches? (Do not include days you counted in question 3)', ar: '4. في الأشهر الثلاثة الماضية، في كم يوم انخفضت إنتاجيتك في الأعمال المنزلية إلى النصف أو أكثر بسبب الصداع؟ (لا تدرج الأيام التي عددتها في السؤال 3)' },
        type: 'number', min:0, max:90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q5',
        sectionId: 'impact_scales_midas',
        question_text: { en: '5. On how many days in the last 3 months did you miss family, social or leisure activities because of your headaches?', ar: '5. في الأشهر الثلاثة الماضية، كم يوماً فاتتك فيه الأنشطة العائلية أو الاجتماعية أو الترفيهية بسبب الصداع؟' },
        type: 'number', min:0, max:90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      }
    ]
  }, 
  {
    id: 'impact_scales_hit6',
    title: { en: 'Headache Impact - HIT-6', ar: 'تأثير الصداع - HIT-6' },
    description: { en: 'These questions refer to your headaches over the PAST 4 WEEKS. (HIT-6 - Headache Impact Test)', ar: 'هذه الأسئلة تشير إلى الصداع الذي عانيت منه خلال الأسابيع الأربعة الماضية. (HIT-6 - اختبار تأثير الصداع)' },
    questions: [
      ...(hit6Questions.map((qText, index) => ({
        id: `hit6_q${index + 1}`,
        sectionId: 'impact_scales_hit6',
        question_text: {
            en: `${index + 1}. ${qText.en}`,
            ar: `${index + 1}. ${qText.ar}`
        },
        type: 'scale' as Question['type'],
        options: hit6Options,
        symptom_category: 'HIT-6',
      })))
    ]
  },
  {
    id: 'mood_anxiety_screening',
    title: { en: 'Mood and Anxiety Screening', ar: 'فحص المزاج والقلق' },
    description: { en: 'These questions ask about how you have been feeling over the PAST 2 WEEKS. (Simplified BDI/BAI type questions)', ar: 'تسأل هذه الأسئلة عن شعورك خلال الأسبوعين الماضيين. (أسئلة مبسطة من نوع BDI/BAI)' },
    questions: [
      {
        id: 'bdi_q1_sadness',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من الشعور بالإحباط أو الاكتئاب أو اليأس؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BDI_Screening',
      },
      {
        id: 'bdi_q2_interest',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by little interest or pleasure in doing things?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من قلة الاهتمام أو المتعة في فعل الأشياء؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BDI_Screening',
      },
      {
        id: 'bai_q1_nervous',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by feeling nervous, anxious, or on edge?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من الشعور بالتوتر أو القلق أو العصبية؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BAI_Screening',
      },
      {
        id: 'bai_q2_worry',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by not being able to stop or control worrying?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من عدم القدرة على إيقاف القلق أو السيطرة عليه؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BAI_Screening',
      }
    ]
  },
  {
    id: 'differential_diagnosis',
    title: { en: 'Other Headache Types & Red Flags', ar: 'أنواع الصداع الأخرى وعلامات الخطر' },
    description: { en: 'These questions help differentiate your headache from other types and identify potential warning signs.', ar: 'تساعد هذه الأسئلة في تمييز صداعك عن الأنواع الأخرى وتحديد علامات التحذير المحتملة.' },
    questions: [
      {
        id: 'tension_pressing_bilateral',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Do your headaches often feel like a pressure or tightness, like a band around your head, on both sides, and are mild to moderate (not preventing activities)?', ar: 'هل تشعر غالباً أن صداعك يشبه الضغط أو الشد، مثل شريط حول رأسك، على كلا الجانبين، ويكون خفيفاً إلى متوسط (لا يمنع الأنشطة)؟' },
        type: 'yes-no',
        symptom_category: 'TensionTypeHeadache_Differential',
      },
      {
        id: 'cluster_orbital_autonomic',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Have you ever experienced attacks of very severe pain, typically around one eye or temple, lasting 15 minutes to 3 hours, accompanied by symptoms on the same side like eye redness/tearing, nasal congestion/runniness, eyelid swelling, or restlessness?', ar: 'هل عانيت من قبل من نوبات ألم شديدة جداً، عادة حول عين واحدة أو صدغ، تستمر من 15 دقيقة إلى 3 ساعات، مصحوبة بأعراض في نفس الجانب مثل احمرار/دموع العين، احتقان/سيلان الأنف، تورم الجفن، أو الأرق؟' },
        type: 'yes-no',
        symptom_category: 'ClusterHeadache_Differential',
      },
      {
        id: 'medication_overuse_freq',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'How many days per month do you use acute pain relief medication for your headaches (e.g., NSAIDs like ibuprofen, triptans, opioids, combination analgesics)?', ar: 'كم يوماً في الشهر تستخدم مسكنات الألم الحادة لصداعك (مثل مضادات الالتهاب غير الستيرويدية مثل الإيبوبروفين، التريبتانات، المواد الأفيونية، المسكنات المركبة)؟' },
        type: 'number', min:0, max:30,
        placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MedicationOveruseHeadache_Differential',
      },
      {
        id: 'medication_overuse_type',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'What types of acute pain medications do you use most often? (List them or describe)', ar: 'ما هي أنواع مسكنات الألم الحادة التي تستخدمها في أغلب الأحيان؟ (اذكرها أو صفها)' },
        type: 'textarea',
        placeholder: { en: 'E.g., Ibuprofen, Sumatriptan, Paracetamol/Codeine', ar: 'مثال: إيبوبروفين، سوماتريبتان، باراسيتامول/كوديين' },
        symptom_category: 'MedicationOveruseHeadache_Differential',
      },
      {
        id: 'red_flag_systemic_symptoms',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Have you recently experienced unexplained fever, weight loss, or do you have a history of cancer or HIV/immune deficiency?', ar: 'هل عانيت مؤخراً من حمى غير مبررة، أو فقدان في الوزن، أو هل لديك تاريخ من السرطان أو فيروس نقص المناعة البشرية/نقص المناعة؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_SecondaryCause',
      },
      {
        id: 'red_flag_neuro_deficits',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Do you have any persistent neurological symptoms like weakness, numbness, vision changes (not aura), difficulty speaking, or problems with balance/coordination that don\'t resolve?', ar: 'هل لديك أي أعراض عصبية مستمرة مثل الضعف، أو التنميل، أو تغيرات في الرؤية (ليست أورة)، أو صعوبة في التحدث، أو مشاكل في التوازن/التنسيق لا تزول؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_SecondaryCause',
      },
      {
        id: 'positional_headache_pattern',
        sectionId: 'differential_diagnosis',
        question_text: { 
            en: 'Which of these statements BEST describes how your head position affects your headache?',
            ar: 'أي من العبارات التالية تصف بشكل أفضل كيف يؤثر وضع رأسك على صداعك؟' 
        },
        type: 'single-choice',
        symptom_category: 'Positional_Headache_Pattern',
        possible_answers_description: {
          en: 'Please select the one option that is most true for your typical bad headaches. This is a very important question for diagnosis.',
          ar: 'يرجى تحديد الخيار الواحد الأكثر انطباقاً على نوبات الصداع السيئة النموذجية لديك. هذا سؤال مهم جداً للتشخيص.'
        },
        options: [
            {
                value: 'low_pressure_pattern',
                label: {
                    en: 'My headache starts or gets much worse within minutes of being upright (sitting/standing) and gets much better after lying down flat for 20-30 minutes.',
                    ar: 'يبدأ صداعي أو يزداد سوءًا في غضون دقائق من اتخاذ الوضع المستقيم (الجلوس/الوقوف) ويتحسن كثيرًا بعد الاستلقاء بشكل مسطح لمدة 20-30 دقيقة.'
                },
                description: {
                    en: '(This specific pattern is a potential red flag).',
                    ar: '(هذا النمط المحدد هو علامة خطر محتملة).'
                }
            },
            {
                value: 'high_pressure_pattern',
                label: {
                    en: 'My headache is consistently worse when I lie down, and may even wake me from sleep.',
                    ar: 'يزداد صداعي سوءًا باستمرار عندما أستلقي، وقد يوقظني من النوم.'
                },
                description: {
                    en: '(This pattern can be a clue for other headache types).',
                    ar: '(يمكن أن يكون هذا النمط دليلاً لأنواع أخرى من الصداع).'
                }
            },
            {
                value: 'cervicogenic_pattern',
                label: {
                    en: 'My headache is triggered or worsened by specific neck movements or by holding my neck in one position for a long time (e.g., at a computer).',
                    ar: 'يحدث صداعي أو يزداد سوءًا بسبب حركات معينة في الرقبة أو عن طريق إبقاء رقبتي في وضع واحد لفترة طويلة (على سبيل المثال، أمام الكمبيوتر).'
                },
                description: {
                    en: '(This يشير هذا إلى وجود صلة محتملة بمشاكل في الرقبة).',
                    ar: '(يشير هذا إلى وجود صلة محتملة بمشاكل في الرقبة).'
                }
            },
            {
                value: 'none',
                label: {
                    en: 'My head position does not significantly or consistently affect my headache.',
                    ar: 'لا يؤثر وضع رأسي بشكل كبير أو مستمر على صداعي.'
                }
            }
        ]
      },
      {
        id: 'red_flag_jaw_claudication',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'If you are over 50, do you experience pain in your jaw when chewing, or scalp tenderness, or new visual disturbances?', ar: 'إذا كان عمرك فوق 50 عاماً، هل تعاني من ألم في الفك عند المضغ، أو إيلام في فروة الرأس، أو اضطرابات بصرية جديدة؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_SecondaryCause',
        dependsOn: { questionId: 'age', expectedValue: '>50' }, 
      },
    ],
  },
];

SECTIONS.forEach(section => {
  section.questions.forEach(q => {
    INITIAL_ANSWERS[q.id] = q.type === 'multiple-choice' ? [] : q.type === 'menstrual-tracking' ? {
      month1: { month: 1, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
      month2: { month: 2, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
      month3: { month: 3, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
    } : undefined;
  });
});
