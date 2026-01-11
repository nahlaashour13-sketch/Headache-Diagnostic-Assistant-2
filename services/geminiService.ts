
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Answer, DiagnosisResult, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers, FollowUpQuestion } from '../types';

// Fix: Always use new GoogleGenAI({apiKey: process.env.API_KEY}) as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const formatAnswersForPrompt = (answers: Answer, sections: Section[]): string => {
  let formatted = "Patient Responses:\n";
  sections.forEach(section => {
    formatted += `\nSection: ${section.title.en}\n`;
    section.questions.forEach(question => {
      const answerValue = answers[question.id];
      
       if (question.id.endsWith('_other')) return; // Skip 'other' text fields as they'll be included with their parent.

      if (question.dependsOn) {
        const dependentAnswer = answers[question.dependsOn.questionId];
        let dependencyMet = false;
        if (Array.isArray(dependentAnswer)) {
            if (dependentAnswer.includes(question.dependsOn.expectedValue as string)) dependencyMet = true;
        } else if (Array.isArray(question.dependsOn.expectedValue)) {
            if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) dependencyMet = true;
        } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
            const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
            if (dependentAnswer && Number(dependentAnswer) > ageLimit) dependencyMet = true;
        }
         else if (dependentAnswer === question.dependsOn.expectedValue) {
            dependencyMet = true;
        }
        if (!dependencyMet && question.type !== 'info') return; 
      }

      if (question.type === 'info') {
          return;
      }

      if (answerValue !== undefined && answerValue !== null && 
          (Array.isArray(answerValue) ? (answerValue as string[]).length > 0 : 
          (typeof answerValue === 'object' && question.type === 'menstrual-tracking' ? true :
          String(answerValue).trim() !== ''))
         ) {
        let displayAnswer: string;
        if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
          let labels = answerValue.map(val => {
              const option = question.options?.find(o => o.value === val);
              return option ? option.label.en : String(val);
          }).join(', ');
          
          if(answerValue.includes('other')) {
              const otherAnswer = answers[`${question.id}_other`];
              if(otherAnswer) {
                  labels += `: ${otherAnswer}`;
              }
          }
          displayAnswer = labels;

        } else if ((question.type === 'single-choice' || question.type === 'scale') && question.options) {
          const option = question.options.find(o => o.value === answerValue);
          displayAnswer = option ? option.label.en : String(answerValue);
        } else if (question.type === 'menstrual-tracking') {
          const trackingData = answerValue as MenstrualCycleTrackingAnswer;
          if (!trackingData || Object.keys(trackingData).length === 0) {
            displayAnswer = "No tracking data provided.";
          } else {
            let cycleDetails = [];
            for (const monthKey of ['month1', 'month2', 'month3']) {
                const monthEntry = trackingData[monthKey] as MenstrualCycleMonth;
                if (monthEntry && monthEntry.hadPeriod === 'yes') {
                    const daysBefore = monthEntry.headacheDaysBefore !== undefined ? monthEntry.headacheDaysBefore : 'N/A';
                    const daysDuring = monthEntry.headacheDaysDuring !== undefined ? monthEntry.headacheDaysDuring : 'N/A';
                    let totalPeriMenstrualHeadacheDays: string | number = "N/A";
                    if (typeof daysBefore === 'number' && typeof daysDuring === 'number') {
                        totalPeriMenstrualHeadacheDays = daysBefore + daysDuring;
                    } else if (typeof daysBefore === 'number') {
                        totalPeriMenstrualHeadacheDays = daysBefore;
                    } else if (typeof daysDuring === 'number') {
                        totalPeriMenstrualHeadacheDays = daysDuring;
                    }

                    cycleDetails.push(
                        `Cycle ${monthEntry.month}: Had period. Headache days Day -2 to -1: ${daysBefore}. Headache days Day 1 to 3: ${daysDuring}. (Total in D-2 to D+3 window: ${totalPeriMenstrualHeadacheDays})`
                    );
                } else if (monthEntry && monthEntry.hadPeriod === 'no') {
                    cycleDetails.push(`Cycle ${monthEntry.month}: No period reported.`);
                } else if (monthEntry && monthEntry.hadPeriod === '') {
                    // Do not report if 'hadPeriod' is unanswered for a cycle
                }
            }
             // Check if any cycle had actual data reported
            const hasMeaningfulData = Object.values(trackingData).some(month => month.hadPeriod === 'yes' || month.hadPeriod === 'no');
            if (!hasMeaningfulData) {
                 displayAnswer = "No specific cycle data (period occurrence or headache days) reported.";
            } else {
                 displayAnswer = cycleDetails.length > 0 ? cycleDetails.join('\n') : "No specific cycle data with periods reported.";
            }
          }
        }
        else {
          displayAnswer = String(answerValue);
        }
        const qText = typeof question.question_text.en === 'string' ? question.question_text.en : question.id;
        formatted += `- ${qText}: ${displayAnswer}\n`;
      }
    });
  });
  return formatted;
};

export const generateFollowUpQuestions = async (answers: Answer, sections: Section[]): Promise<FollowUpResponse> => {
  // Fix: Removed manual API_KEY check as availability is handled externally
  const formattedAnswers = formatAnswersForPrompt(answers, sections);
  const prompt = `
    You are an expert neurologist reviewing initial patient questionnaire responses for a headache diagnosis. Your task is to generate 2 to 4 crucial, bilingual (English and Arabic) follow-up questions to gain maximum diagnostic clarity.

    Instructions:
    1.  Analyze the provided patient data carefully.
    2.  Identify the top 1-2 most likely diagnoses (e.g., Migraine vs. Tension-Type Headache).
    3.  If there are two closely competing diagnoses, create a 'context' sentence explaining that the following questions are to help differentiate between them. Provide this context in both English and Arabic. If one diagnosis is clearly more likely or the data is too vague, the context should be null.
    4.  Formulate 2-4 precise, easy-to-understand follow-up questions.
    5.  The questions MUST be bilingual (English and Arabic).
    6.  Focus on questions that will help differentiate between diagnoses or clarify critical ICHD-3 criteria. For example:
        - If symptoms point towards both Migraine and Tension-Type, ask about activity avoidance: "On a day with a typical 'bad' headache, can you still perform your daily activities like work or shopping, even if it's difficult, or do you find you have to stop and rest?"
        - If visual symptoms are mentioned, ask for details: "Can you describe the visual disturbances more? Are they like shimmering zig-zag lines that move or expand, or more like a general blurriness?"
        - If high headache frequency is reported with high acute medication use, ask about the relationship: "Have you noticed if your headaches get worse or more frequent if you try to stop taking the acute pain medication for a few days?"
    
    Patient Data:
    ${formattedAnswers}

    Output Format:
    Return your response ONLY as a valid JSON object with the following structure. Do not include any other text or markdown formatting. The 'context' should be null if not needed for differentiation.

    {
      "context": { 
        "en": "To help differentiate between Potential Diagnosis A and Potential Diagnosis B, please answer the following:",
        "ar": "للمساعدة في التمييز بين التشخيص المحتمل أ والتشخيص المحتمل ب، يرجى الإجابة على ما يلي:"
      } | null,
      "questions": [
        {
          "id": "followup_q1",
          "question": {
            "en": "Your first generated question in English...",
            "ar": "Your first generated question in Arabic..."
          }
        },
        {
          "id": "followup_q2",
          "question": {
            "en": "Your second generated question in English...",
            "ar": "Your second generated question in Arabic..."
          }
        }
      ]
    }
  `;

  try {
    // Fix: Updated model to gemini-3-pro-preview for complex reasoning task
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      }
    });
    
    let jsonStr = response.text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
      jsonStr = match[2].trim();
    }
    
    const parsedResult = JSON.parse(jsonStr) as FollowUpResponse;
    if (!parsedResult.questions || !Array.isArray(parsedResult.questions)) {
      throw new Error("AI returned an invalid format for follow-up questions.");
    }

    return parsedResult;
  } catch (error) {
    console.error("Error calling Gemini API for follow-up questions:", error);
    let errorMessage = "Failed to generate follow-up questions from AI. ";
     if (error instanceof Error) {
        errorMessage += error.message;
    }
    throw new Error(errorMessage);
  }
};

const formatFollowUpAnswersForPrompt = (
  response: FollowUpResponse, 
  answers: FollowUpAnswers
): string => {
  if (!response || response.questions.length === 0) return "No follow-up questions were asked.\n";
  let formatted = "Follow-up Questions and Patient Answers:\n";
  if (response.context) {
    formatted += `Context for questions: ${response.context.en}\n`;
  }
  response.questions.forEach(q => {
    const answer = answers[q.id] || "Not answered.";
    formatted += `Q: ${q.question.en}\nA: ${answer}\n`;
  });
  return formatted;
};

export const analyzeHeadacheData = async (
    answers: Answer, 
    sections: Section[], 
    followUpResponse: FollowUpResponse, 
    followUpAnswers: FollowUpAnswers
  ): Promise<DiagnosisResult> => {
  // Fix: Removed manual API_KEY check as per guidelines
  
  const formattedAnswers = formatAnswersForPrompt(answers, sections);
  const formattedFollowUpAnswers = formatFollowUpAnswersForPrompt(followUpResponse, followUpAnswers);


  const prompt = `
    You are an expert neurologist specializing in headache disorders, using ICHD-3 criteria.
    Analyze the following patient-provided headache questionnaire data, which includes initial responses and answers to targeted follow-up questions.
    
    When analyzing, pay close attention to the patient's full medical history, surgical history, occupation, and lifestyle habits (like screen time). These factors can be crucial for differentiating primary vs. secondary headaches, identifying triggers or aggravating factors (e.g., occupation for tension-type headache), and spotting potential red flags from their medical conditions.

    Objective:
    1.  Provide a comprehensive interpretation of all the symptoms provided, integrating both initial and follow-up data. The follow-up answers are critical for refining the diagnosis.
    2.  Suggest a potential primary headache diagnosis (e.g., Migraine without aura, Migraine with aura, Tension-type headache, Menstrual Migraine (Pure or Menstrually-Related), Chronic Migraine) based on ICHD-3 criteria. State "Insufficient data for specific diagnosis" if applicable.
        - For Menstrual Migraine (Pure Menstrual Migraine or Menstrually-Related Migraine), specifically check if headaches occur exclusively or predominantly in the perimenstrual period (day -2 to +3 of menstruation) for at least 2 out of 3 cycles. Use the answer to "headaches_outside_menstrual_period" to differentiate:
            - If "headaches_outside_menstrual_period" is "No", it suggests Pure Menstrual Migraine if headaches are confirmed ONLY in the D-2 to D+3 window.
            - If "headaches_outside_menstrual_period" is "Yes", it suggests Menstrually-Related Migraine if headaches also occur in the D-2 to D+3 window.
    3.  Offer general recommendations (e.g., "Consider keeping a headache diary", "Discuss these findings with a healthcare professional"). DO NOT PROVIDE MEDICAL TREATMENT ADVICE.
    4.  List any "Red Flags" found in the responses that might suggest a secondary headache or require urgent medical attention. Base red flags on standard neurological practice (e.g., SNOOP10: Systemic symptoms, Neurologic deficit, Onset new or changed, Other associated conditions, Positional, Papilledema, Progressive, Pregnancy, Painful eye, Post-traumatic, Pathology (immune)).
    5.  Briefly summarize findings from any provided impact scales (MIDAS, HIT-6) and mood/anxiety screening questions, if data is present. State if data is insufficient.
    
    Note on Positional Headaches: The patient was asked to choose the best description for their positional headache from several options. Analyze their choice carefully:
    - If their answer was 'My headache starts or gets much worse within minutes of being upright... and gets much better after lying down...' (value: 'low_pressure_pattern'), this is a SIGNIFICANT RED FLAG for a low CSF pressure condition (Spontaneous Intracranial Hypotension) and must be listed in the redFlagsFound array.
    - If their answer was 'My headache is consistently worse when I lie down...' (value: 'high_pressure_pattern'), this is an important diagnostic clue for conditions involving high intracranial pressure.
    - If their answer was 'My headache is triggered or worsened by specific neck movements...' (value: 'cervicogenic_pattern'), this is a strong clue for a cervicogenic or tension-type headache.
    - If their answer was 'My head position does not significantly... affect my headache' (value: 'none'), then there is no significant positional component to consider.

    Initial Patient Data:
    ${formattedAnswers}

    Follow-up Questions and Answers for Clarification:
    ${formattedFollowUpAnswers}

    Output Format:
    Return your response as a JSON object with the following structure:
    {
      "interpretation": "Detailed interpretation of all symptoms...",
      "potentialDiagnosis": "Suggested diagnosis (e.g., Migraine without aura) or 'Insufficient data'",
      "confidence": "High/Medium/Low (optional, based on clarity of data for diagnosis)",
      "recommendations": "General advice...",
      "redFlagsFound": ["Flag 1", "Flag 2", ...],
      "scaleSummaries": {
        "MIDAS": "Summary of MIDAS score/impact or 'Data insufficient/not provided'",
        "HIT6": "Summary of HIT-6 score/impact or 'Data insufficient/not provided'",
        "BDI_BAI_Screening": "Summary of mood/anxiety indicators or 'Data insufficient/not provided'"
      }
    }

    ICHD-3 Criteria for Migraine (brief summary for your reference):
    A. At least 5 attacks fulfilling criteria B-D.
    B. Headache attacks lasting 4-72 hours (untreated or unsuccessfully treated).
    C. Headache has at least two of the following four characteristics:
        1. Unilateral location
        2. Pulsating quality
        3. Moderate or severe pain intensity
        4. Aggravation by or causing avoidance of routine physical activity (eg, walking or climbing stairs)
    D. During headache at least one of the following:
        1. Nausea and/or vomiting
        2. Photophobia and phonophobia
    E. Not better accounted for by another ICHD-3 diagnosis.

    ICHD-3 Criteria for Migraine with Aura:
    A. At least 2 attacks fulfilling criteria B and C.
    B. One or more of the following fully reversible aura symptoms: visual, sensory, speech and/or language, motor, brainstem, retinal.
    C. At least three of the following six characteristics:
        1. at least one aura symptom spreads gradually over ≥5 minutes
        2. two or more aura symptoms occur in succession
        3. each individual aura symptom lasts 5-60 minutes
        4. at least one aura symptom is unilateral
        5. at least one aura symptom is positive (eg, scintillations, pins and needles)
        6. the aura is accompanied, or followed within 60 minutes, by headache.
    D. Not better accounted for by another ICHD-3 diagnosis.

    Menstrual Migraine Definitions:
    - Pure menstrual migraine without aura: Attacks in a menstruating woman, fulfilling criteria for Migraine without aura, where attacks occur exclusively on day 1 ± 2 days (ie, days –2 to +3) of menstruation in at least two out of three menstrual cycles, and at no other times of the cycle. (Use "headaches_outside_menstrual_period: No" and tracking data to confirm this).
    - Menstrually-related migraine without aura: Attacks in a menstruating woman, fulfilling criteria for Migraine without aura, where attacks occur on day 1 ± 2 days (ie, days –2 to +3) of menstruation in at least two out of three menstrual cycles AND additionally at other times of the cycle. (Use "headaches_outside_menstrual_period: Yes" and tracking data to confirm this).
  `;

  try {
    // Fix: Updated model to gemini-3-pro-preview for complex diagnostic task
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2, 
      }
    });
    
    let jsonStr = response.text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
      jsonStr = match[2].trim();
    }

    const parsedResult = JSON.parse(jsonStr) as DiagnosisResult;
    parsedResult.rawResponse = response.text; 
    return parsedResult;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    let errorMessage = "Failed to get analysis from AI. ";
    if (error instanceof Error) {
        errorMessage += error.message;
    }
    
    const genAIError = error as any; 
    if (genAIError.message && typeof genAIError.message === 'string' && genAIError.message.includes('API key not valid')) {
      errorMessage = "The configured API key is not valid. Please contact the administrator.";
    } else if (genAIError.message && typeof genAIError.message === 'string' && genAIError.message.includes('quota')) {
       errorMessage = "The API quota has been exceeded. Please try again later or contact the administrator.";
    } else if (genAIError.message && typeof genAIError.message === 'string' && genAIError.message.toLowerCase().includes('json')) {
       errorMessage = "The AI returned an invalid JSON response. Please try again. If the issue persists, the AI model might be having trouble formatting the output correctly for this specific input. Raw response: " + genAIError.message;
       console.error("Potentially problematic AI response structure leading to JSON parse error:", genAIError);
    }

    throw new Error(errorMessage);
  }
};
