import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Answer, DiagnosisResult, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers, FollowUpQuestion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const formatAnswersForPrompt = (answers: Answer, sections: Section[]): string => {
  let formatted = "Patient Responses:\n";
  sections.forEach(section => {
    formatted += `\nSection: ${section.title.en}\n`;
    section.questions.forEach(question => {
      const answerValue = answers[question.id];
      
       if (question.id.endsWith('_other')) return; 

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
                    cycleDetails.push(
                        `Cycle ${monthEntry.month}: Had period. Headache days Day -2 to -1: ${daysBefore}. Headache days Day 1 to 3: ${daysDuring}.`
                    );
                } else if (monthEntry && monthEntry.hadPeriod === 'no') {
                    cycleDetails.push(`Cycle ${monthEntry.month}: No period reported.`);
                }
            }
            displayAnswer = cycleDetails.join('\n');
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
  const formattedAnswers = formatAnswersForPrompt(answers, sections);
  const prompt = `
    You are an expert neurologist. Generate 2 to 4 bilingual (English and Arabic) follow-up questions to help refine the headache diagnosis.
    Focus on differentiating between primary headache types (Migraine, Tension, Cluster).
    
    Patient Data:
    ${formattedAnswers}

    Output Format (JSON ONLY):
    {
      "context": { "en": "...", "ar": "..." } | null,
      "questions": [
        { "id": "q1", "question": { "en": "...", "ar": "..." } }
      ]
    }
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      }
    });
    
    return JSON.parse(response.text.trim()) as FollowUpResponse;
  } catch (error) {
    console.error("Error generating follow-up questions:", error);
    throw new Error("Failed to generate follow-up questions.");
  }
};

export const analyzeHeadacheData = async (
    answers: Answer, 
    sections: Section[], 
    followUpResponse: FollowUpResponse, 
    followUpAnswers: FollowUpAnswers
  ): Promise<DiagnosisResult> => {
  
  const formattedAnswers = formatAnswersForPrompt(answers, sections);
  const formattedFollowUpAnswers = followUpResponse.questions.map(q => `Q: ${q.question.en}\nA: ${followUpAnswers[q.id] || 'N/A'}`).join('\n');

  const prompt = `
    You are a Senior Neurologist. Analyze the following data to create a Professional Clinical Report.
    Adhere to ICHD-3 criteria. Use formal medical terminology.

    Data Summary:
    ${formattedAnswers}
    
    Follow-up Answers:
    ${formattedFollowUpAnswers}

    Analyze:
    1. Primary potential diagnosis.
    2. Confidence (High/Medium/Low).
    3. Red flags (Systemic, Neuro, Onset, etc).
    4. Clinical interpretation of pattern.
    5. Impact assessment (HIT-6/MIDAS summary).

    Output JSON ONLY:
    {
      "interpretation": "Concise medical interpretation...",
      "potentialDiagnosis": "Diagnosis name",
      "confidence": "High/Medium/Low",
      "recommendations": "Suggested next steps...",
      "redFlagsFound": ["List of flags"],
      "scaleSummaries": {
        "MIDAS": "Summary text",
        "HIT6": "Summary text",
        "BDI_BAI_Screening": "Summary text"
      }
    }
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2, 
      }
    });
    
    return JSON.parse(response.text.trim()) as DiagnosisResult;
  } catch (error) {
    console.error("Error analyzing headache data:", error);
    throw new Error("Failed to analyze headache data.");
  }
};