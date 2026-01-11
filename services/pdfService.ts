
import { DiagnosisResult, Answer, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers, Localized } from '../types';
import { AMIRI_FONT_BASE64 } from './AmiriFont'; 

const getAnswerDisplayValueForPDF = (question: Question | undefined, answerValue: any, allAnswers: Answer): Localized<string> => {
    const notAnswered = { en: 'Not answered', ar: 'لم تتم الإجابة' };
    if (answerValue === undefined || answerValue === null || (Array.isArray(answerValue) && answerValue.length === 0)) return notAnswered;
    if (!question) return { en: String(answerValue), ar: String(answerValue) };

    if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
        const selectedLabels = answerValue.map(val => {
            const foundOption = question.options?.find(o => o.value === val);
            return foundOption ? foundOption.label : { en: String(val), ar: String(val) };
        });
        let otherTextEn = '';
        let otherTextAr = '';
        if (answerValue.includes('other')) {
            const otherAnswer = allAnswers[`${question.id}_other`];
            if (otherAnswer) {
                otherTextEn = ` (Details: ${otherAnswer})`;
                otherTextAr = ` (التفاصيل: ${otherAnswer})`;
            }
        }
        return {
            en: `${selectedLabels.map(l => l.en).join(', ')}${otherTextEn}`,
            ar: `${selectedLabels.map(l => l.ar).join('، ')}${otherTextAr}`
        };
    }

    if (question.type === 'single-choice' || question.type === 'scale') {
        const selectedOption = question.options?.find(o => o.value === answerValue);
        return selectedOption ? selectedOption.label : { en: String(answerValue), ar: String(answerValue) };
    }

    if (question.type === 'yes-no') {
        return answerValue === 'yes' ? { en: 'Yes', ar: 'نعم' } : { en: 'No', ar: 'لا' };
    }

    if (question.type === 'menstrual-tracking') {
        const trackingData = answerValue as MenstrualCycleTrackingAnswer;
        if (!trackingData) return { en: "No tracking data provided.", ar: "لم يتم تقديم بيانات تتبع." };
        let summaryEn = [];
        let summaryAr = [];

        const monthNames = {
            month1: { en: 'Last cycle', ar: 'آخر دورة' },
            month2: { en: 'Cycle before last', ar: 'الدورة قبل الأخيرة' },
            month3: { en: 'Third cycle back', ar: 'الدورة الثالثة السابقة' }
        };

        for (const monthKey of ['month1', 'month2', 'month3']) {
            const monthEntry = trackingData[monthKey as keyof typeof trackingData] as MenstrualCycleMonth;
            if (monthEntry && monthEntry.hadPeriod === 'yes') {
                const daysBefore = monthEntry.headacheDaysBefore !== undefined ? monthEntry.headacheDaysBefore : 'N/A';
                const daysDuring = monthEntry.headacheDaysDuring !== undefined ? monthEntry.headacheDaysDuring : 'N/A';
                summaryEn.push(`${monthNames[monthKey as keyof typeof monthNames].en}: Had period. Headache days (Day -2 to -1): ${daysBefore}. Headache days (Day 1 to 3): ${daysDuring}.`);
                summaryAr.push(`${monthNames[monthKey as keyof typeof monthNames].ar}: حدثت الدورة. أيام الصداع (يوم -2 إلى -1): ${daysBefore}. أيام الصداع (يوم 1 إلى 3): ${daysDuring}.`);
            } else if (monthEntry && monthEntry.hadPeriod === 'no') {
                summaryEn.push(`${monthNames[monthKey as keyof typeof monthNames].en}: No period reported.`);
                summaryAr.push(`${monthNames[monthKey as keyof typeof monthNames].ar}: لم يتم الإبلاغ عن دورة.`);
            }
        }
        if (summaryEn.length === 0) {
            return {
              en: 'No specific cycle data (period occurrence or headache days) reported.',
              ar: 'لم يتم الإبلاغ عن بيانات محددة للدورة (حدوث الدورة أو أيام الصداع).'
            };
        }
        return { en: summaryEn.join('\n'), ar: summaryAr.join('\n') };
    }

    return { en: String(answerValue), ar: String(answerValue) };
};

export const generatePDFReport = async (
    data: {
        result: DiagnosisResult;
        answers: Answer;
        sections: Section[];
        followUpResponse: FollowUpResponse | null;
        followUpAnswers: FollowUpAnswers;
    },
    filename: string
): Promise<void> => {
    if (typeof (window as any).jspdf === 'undefined') {
        alert('PDF generation library not loaded.');
        return;
    }
    const { jsPDF } = (window as any).jspdf;
    
    const { result, answers, sections, followUpResponse, followUpAnswers } = data;
    
    // PDF constants
    const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
    const pageHeight = pdf.internal.pageSize.getHeight();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    
    // Requested font sizes
    const baseFontSize = 14;
    const titleFontSize = 16;
    const mainTitleFontSize = 20; // Main header slightly larger, but sub-titles 16
    
    let y = margin;
    
    // Custom Font Setup for Arabic (Serif font like Times New Roman)
    let useArabicFont = false;
    try {
        if (AMIRI_FONT_BASE64 && AMIRI_FONT_BASE64.trim().length > 0 && AMIRI_FONT_BASE64.trim().length % 4 === 0) {
            pdf.addFileToVFS('Amiri-Regular.ttf', AMIRI_FONT_BASE64.trim());
            pdf.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
            useArabicFont = true;
        }
    } catch (e) {
        console.error("Failed to load Arabic font", e);
    }

    const checkPageBreak = (currentY: number, spaceNeeded: number = 20): number => {
        if (currentY > pageHeight - margin - spaceNeeded) {
            pdf.addPage();
            return margin;
        }
        return currentY;
    };

    const addFooter = () => {
        const totalPages = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);
            pdf.setFont('times', 'normal');
            pdf.setFontSize(10);
            pdf.setTextColor(150);
            pdf.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
            pdf.text('Headache Diagnostic Assistant Bilingual Report', margin, pageHeight - 10);
        }
    };
    
    // --- PAGE 1: COVER PAGE ---
    pdf.setFont('times', 'bold');
    pdf.setFontSize(mainTitleFontSize);
    pdf.setTextColor(30, 30, 30);
    pdf.text('Headache Diagnostic Report', pageWidth / 2, y + 20, { align: 'center' });
    
    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.setFontSize(mainTitleFontSize);
        pdf.text('تقرير تشخيص الصداع', pageWidth / 2, y + 35, { align: 'center' });
    }
    y += 70;

    pdf.setDrawColor(200);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 15;

    const patientName = answers.name || "N/A";
    const patientAge = answers.age || "N/A";

    pdf.setFontSize(baseFontSize);
    pdf.setFont('times', 'bold');
    pdf.text('Patient Name:', margin, y);
    pdf.setFont('times', 'normal');
    pdf.text(String(patientName), margin + 50, y);

    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.text('اسم المريض:', pageWidth - margin, y, { align: 'right' });
    }
    y += 12;

    pdf.setFont('times', 'bold');
    pdf.text('Age:', margin, y);
    pdf.setFont('times', 'normal');
    pdf.text(String(patientAge), margin + 50, y);
    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.text('العمر:', pageWidth - margin, y, { align: 'right' });
    }
    y += 12;

    pdf.setFont('times', 'bold');
    pdf.text('Report Date:', margin, y);
    pdf.setFont('times', 'normal');
    pdf.text(new Date().toLocaleDateString('en-US'), margin + 50, y);
    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.text('تاريخ التقرير:', pageWidth - margin, y, { align: 'right' });
    }
    y += 25;
    
    pdf.setDrawColor(200);
    pdf.line(margin, y, pageWidth - margin, y);
    
    y = pageHeight - 60;
    pdf.setFont('times', 'italic');
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    const disclaimerEn = 'Disclaimer: This report is generated by an AI model. It is for informational purposes only and does not substitute for professional medical advice.';
    pdf.text(disclaimerEn, pageWidth / 2, y, { maxWidth: contentWidth, align: 'center' });
    
    if (useArabicFont) {
        y += 10;
        pdf.setFont('Amiri', 'normal');
        const disclaimerAr = 'إخلاء مسؤولية: تم إنشاء هذا التقرير بواسطة نموذج ذكاء اصطناعي. إنه للأغراض المعلوماتية فقط ولا يحل محل المشورة الطبية المتخصصة.';
        pdf.text(disclaimerAr, pageWidth / 2, y, { maxWidth: contentWidth, align: 'center' });
    }

    // --- AI ANALYSIS PAGE ---
    pdf.addPage();
    y = margin;
    
    pdf.setFont('times', 'bold');
    pdf.setFontSize(titleFontSize);
    pdf.setTextColor(0);
    pdf.text('AI Interpretation & Summary', margin, y);
    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.setFontSize(titleFontSize);
        pdf.text('تفسير وملخص الذكاء الاصطناعي', pageWidth - margin, y, { align: 'right' });
    }
    y += 8;
    pdf.setDrawColor(0);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 15;
    
    pdf.setFontSize(baseFontSize);
    pdf.setFont('times', 'bold');
    pdf.text('Potential Diagnosis:', margin, y);
    pdf.setFont('times', 'normal');
    pdf.text(result.potentialDiagnosis || 'Insufficient Data', margin + 55, y);
    y += 12;
    
    pdf.setFont('times', 'normal');
    pdf.setTextColor(50);
    const splitInterpretation = pdf.splitTextToSize(result.interpretation, contentWidth);
    pdf.text(splitInterpretation, margin, y, { align: 'justify' });
    y += splitInterpretation.length * (baseFontSize * 0.4) + 15;

    y = checkPageBreak(y);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(titleFontSize);
    pdf.setTextColor(0);
    pdf.text('Recommendations', margin, y);
    y += 10;
    pdf.setFont('times', 'normal');
    pdf.setFontSize(baseFontSize);
    const splitRecs = pdf.splitTextToSize(result.recommendations, contentWidth);
    pdf.text(splitRecs, margin, y, { align: 'justify' });
    y += splitRecs.length * (baseFontSize * 0.4) + 15;
    
    if (result.redFlagsFound && result.redFlagsFound.length > 0) {
        y = checkPageBreak(y, 40);
        pdf.setFont('times', 'bold');
        pdf.setFontSize(titleFontSize);
        pdf.setTextColor(180, 0, 0);
        pdf.text('Important Considerations (Red Flags)', margin, y);
        y += 10;
        pdf.setFont('times', 'normal');
        pdf.setFontSize(baseFontSize);
        pdf.setTextColor(0);
        const flagText = result.redFlagsFound.map(flag => `• ${flag}`).join('\n');
        pdf.text(flagText, margin, y, { maxWidth: contentWidth });
        y += pdf.splitTextToSize(flagText, contentWidth).length * (baseFontSize * 0.4) + 15;
    }

    // --- FOLLOW-UP QUESTIONS PAGE ---
    if (followUpResponse && followUpResponse.questions.length > 0) {
        pdf.addPage();
        y = margin;
        pdf.setFont('times', 'bold');
        pdf.setFontSize(titleFontSize);
        pdf.text('Targeted Follow-up Responses', margin, y);
        if (useArabicFont) {
            pdf.setFont('Amiri', 'normal');
            pdf.text('إجابات المتابعة المستهدفة', pageWidth - margin, y, { align: 'right' });
        }
        y += 8;
        pdf.setDrawColor(150);
        pdf.line(margin, y, pageWidth - margin, y);
        y += 15;

        pdf.setFontSize(baseFontSize);
        for (const question of followUpResponse.questions) {
            y = checkPageBreak(y, 35);
            pdf.setFont('times', 'bold');
            pdf.text(question.question.en, margin, y, { maxWidth: contentWidth });
            if (useArabicFont) {
                pdf.setFont('Amiri', 'normal');
                pdf.text(question.question.ar, pageWidth - margin, y + 7, { maxWidth: contentWidth, align: 'right' });
            }
            y += 18;

            pdf.setFont('times', 'normal');
            pdf.setTextColor(80);
            const answer = followUpAnswers[question.id] || "No response provided.";
            const splitAnswer = pdf.splitTextToSize(answer, contentWidth - 10);
            pdf.text(splitAnswer, margin + 5, y);
            y += splitAnswer.length * (baseFontSize * 0.4) + 12;
            pdf.setTextColor(0);
        }
    }

    // --- FULL QUESTIONNAIRE DATA ---
    pdf.addPage();
    y = margin;
    pdf.setFont('times', 'bold');
    pdf.setFontSize(titleFontSize);
    pdf.text('Consolidated Patient Responses', margin, y);
    if (useArabicFont) {
        pdf.setFont('Amiri', 'normal');
        pdf.text('إجابات المريض الموحدة', pageWidth - margin, y, { align: 'right' });
    }
    y += 8;
    pdf.line(margin, y, pageWidth - margin, y);
    y += 15;

    for (const section of sections) {
         const answeredQuestions = section.questions.filter(question => {
            if (question.type === 'info' || question.id.endsWith('_other')) return false;
            let isVisible = true;
            if (question.dependsOn) {
                const depAns = answers[question.dependsOn.questionId];
                isVisible = Array.isArray(depAns) ? depAns.includes(question.dependsOn.expectedValue as string) : depAns === question.dependsOn.expectedValue;
            }
             if (!isVisible) return false;
            const answerValue = answers[question.id];
            return answerValue !== undefined && answerValue !== null && String(answerValue).trim() !== '' && !(Array.isArray(answerValue) && answerValue.length === 0);
        });

        if (answeredQuestions.length === 0) continue;
        
        y = checkPageBreak(y, 30);
        pdf.setFont('times', 'bold');
        pdf.setFontSize(titleFontSize);
        pdf.setTextColor(60, 60, 160);
        pdf.text(section.title.en, margin, y);
        if (useArabicFont) {
            pdf.setFont('Amiri', 'normal');
            pdf.text(section.title.ar, pageWidth - margin, y, { align: 'right' });
        }
        y += 12;
        
        pdf.setFontSize(baseFontSize);
        pdf.setTextColor(0);

        for (const question of answeredQuestions) {
            y = checkPageBreak(y, 25);
            const qEn = (typeof question.question_text.en === 'string') ? question.question_text.en : question.id;
            const qAr = (typeof question.question_text.ar === 'string') ? question.question_text.ar : question.id;
            const answer = getAnswerDisplayValueForPDF(question, answers[question.id], answers);

            pdf.setFont('times', 'bold');
            const linesEn = pdf.splitTextToSize(qEn, contentWidth);
            pdf.text(linesEn, margin, y);

            if (useArabicFont) {
                pdf.setFont('Amiri', 'normal');
                const linesAr = pdf.splitTextToSize(qAr, contentWidth);
                pdf.text(linesAr, pageWidth - margin, y, { align: 'right' });
                y += Math.max(linesEn.length, linesAr.length) * (baseFontSize * 0.4) + 4;
            } else {
                y += linesEn.length * (baseFontSize * 0.4) + 4;
            }

            pdf.setFont('times', 'normal');
            pdf.setTextColor(80);
            const ansEn = pdf.splitTextToSize(`English: ${answer.en}`, contentWidth - 10);
            pdf.text(ansEn, margin + 5, y);

            if (useArabicFont) {
                pdf.setFont('Amiri', 'normal');
                const ansAr = pdf.splitTextToSize(`العربية: ${answer.ar}`, contentWidth - 10);
                pdf.text(ansAr, pageWidth - margin, y, { align: 'right' });
                y += Math.max(ansEn.length, ansAr.length) * (baseFontSize * 0.4) + 10;
            } else {
                y += ansEn.length * (baseFontSize * 0.4) + 10;
            }
            pdf.setTextColor(0);
        }
    }

    addFooter();
    pdf.save(filename);
};
