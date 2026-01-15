
import { DiagnosisResult, Answer, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers, Localized } from '../types';

/**
 * Formats data for display in the report.
 */
const getFormattedAnswer = (question: Question | undefined, answerValue: any, allAnswers: Answer): Localized<string> => {
    const notAnswered = { en: 'Not answered', ar: 'لم تتم الإجابة' };
    if (answerValue === undefined || answerValue === null || (Array.isArray(answerValue) && answerValue.length === 0)) return notAnswered;
    if (!question) return { en: String(answerValue), ar: String(answerValue) };

    if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
        const labels = answerValue.map(val => {
            const opt = question.options?.find(o => o.value === val);
            return opt ? opt.label : { en: String(val), ar: String(val) };
        });
        let detailsEn = '';
        let detailsAr = '';
        if (answerValue.includes('other')) {
            const other = allAnswers[`${question.id}_other`];
            if (other) {
                detailsEn = ` (Note: ${other})`;
                detailsAr = ` (ملاحظة: ${other})`;
            }
        }
        return {
            en: `${labels.map(l => l.en).join(', ')}${detailsEn}`,
            ar: `${labels.map(l => l.ar).join('، ')}${detailsAr}`
        };
    }

    if (question.type === 'single-choice' || question.type === 'scale') {
        const opt = question.options?.find(o => o.value === answerValue);
        return opt ? opt.label : { en: String(answerValue), ar: String(answerValue) };
    }

    if (question.type === 'yes-no') {
        return answerValue === 'yes' ? { en: 'Yes', ar: 'نعم' } : { en: 'No', ar: 'لا' };
    }

    if (question.type === 'menstrual-tracking') {
        const tracking = answerValue as MenstrualCycleTrackingAnswer;
        if (!tracking) return { en: "No data", ar: "لا توجد بيانات" };
        const summaryEn: string[] = [];
        const summaryAr: string[] = [];
        
        ['month1', 'month2', 'month3'].forEach((mKey, idx) => {
            const entry = tracking[mKey] as MenstrualCycleMonth;
            if (entry && entry.hadPeriod === 'yes') {
                summaryEn.push(`Cycle ${idx+1}: Period occurred. Headaches: Day -2 to -1 (${entry.headacheDaysBefore || 0} days), Day 1 to 3 (${entry.headacheDaysDuring || 0} days).`);
                summaryAr.push(`الدورة ${idx+1}: حدثت. الصداع: يوم -2 إلى -1 (${entry.headacheDaysBefore || 0} يوم)، يوم 1 إلى 3 (${entry.headacheDaysDuring || 0} يوم).`);
            }
        });
        return { en: summaryEn.join(' ') || 'None', ar: summaryAr.join(' ') || 'لا يوجد' };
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
    const { result, answers, sections, followUpResponse, followUpAnswers } = data;

    // Create a temporary container for rendering
    // We attach it to the body to ensure styles and fonts are applied correctly
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '750px'; 
    container.style.background = 'white';
    container.style.color = 'black';
    document.body.appendChild(container);

    const caseId = `HDA-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleDateString('en-GB');

    // Build the Professional Medical Report
    let htmlContent = `
        <div style="padding: 40px; font-family: 'Tinos', 'Amiri', serif; color: #000; line-height: 1.5; background: #fff;">
            
            <!-- Header Section -->
            <div style="text-align: center; border-bottom: 3px solid #000; padding-bottom: 20px; margin-bottom: 30px;">
                <h1 style="font-size: 24pt; margin: 0; font-weight: bold; text-transform: uppercase;">Medical Diagnostic Report</h1>
                <h1 dir="rtl" style="font-size: 24pt; margin: 5px 0 0 0; font-weight: bold;">تقرير التشخيص الطبي</h1>
            </div>

            <!-- Patient Information Card -->
            <div style="margin-bottom: 30px; border: 1px solid #000; padding: 15px; background: #f9f9f9;">
                <table style="width: 100%; border-collapse: collapse; font-size: 13pt;">
                    <tr>
                        <td style="width: 50%;"><strong>Patient Name:</strong> ${answers.name || 'N/A'}</td>
                        <td dir="rtl" style="width: 50%; text-align: right;"><strong>اسم المريض:</strong> ${answers.name || 'غير متوفر'}</td>
                    </tr>
                    <tr>
                        <td><strong>Age / Gender:</strong> ${answers.age || 'N/A'} / ${answers.gender_at_birth || 'N/A'}</td>
                        <td dir="rtl" style="text-align: right;"><strong>العمر / الجنس:</strong> ${answers.age || 'N/A'} / ${answers.gender_at_birth === 'female' ? 'أنثى' : 'ذكر'}</td>
                    </tr>
                    <tr>
                        <td><strong>Report Date:</strong> ${dateStr}</td>
                        <td dir="rtl" style="text-align: right;"><strong>تاريخ التقرير:</strong> ${dateStr}</td>
                    </tr>
                    <tr>
                        <td><strong>Case Reference:</strong> ${caseId}</td>
                        <td dir="rtl" style="text-align: right;"><strong>مرجع الحالة:</strong> ${caseId}</td>
                    </tr>
                </table>
            </div>

            <!-- Section 3: Diagnostic Summary -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; border-bottom: 1px solid #333; font-weight: bold; margin-bottom: 10px; padding-bottom: 5px;">3. Diagnostic Summary / ملخص التشخيص</h2>
                <div style="font-size: 14pt; margin-bottom: 10px;">
                    <strong style="color: #004d40;">Potential Diagnosis:</strong> ${result.potentialDiagnosis}
                </div>
                <div dir="rtl" style="font-size: 14pt; margin-bottom: 10px;">
                    <strong style="color: #004d40;">التشخيص المحتمل:</strong> ${result.potentialDiagnosis}
                </div>
                <div style="font-size: 13pt; margin-top: 5px;">
                    <strong>Confidence Level:</strong> ${result.confidence || 'Moderate'}
                </div>
            </div>

            <!-- Section 4: Clinical Findings -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; border-bottom: 1px solid #333; font-weight: bold; margin-bottom: 10px; padding-bottom: 5px;">4. Clinical Findings / النتائج السريرية</h2>
                <div style="font-size: 13pt; margin-bottom: 15px;">
                    <strong>Pattern Identification:</strong> Patient reports frequency of ${answers.headache_frequency || 0} days/month with typical intensity ${answers.severity_vas || 0}/10.
                </div>
                ${result.redFlagsFound && result.redFlagsFound.length > 0 ? `
                    <div style="border: 2px solid #c00; padding: 10px; background: #fff5f5; color: #c00;">
                        <strong>ALERT: Red Flags Identified / علامات خطر</strong>
                        <ul style="margin: 5px 0 0 20px;">
                            ${result.redFlagsFound.map(f => `<li>${f}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>

            <!-- Section 5: Interpretation -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; border-bottom: 1px solid #333; font-weight: bold; margin-bottom: 10px; padding-bottom: 5px;">5. AI Interpretation / التفسير</h2>
                <div style="font-size: 13pt; text-align: justify; margin-bottom: 10px;">
                    ${result.interpretation}
                </div>
                <div dir="rtl" style="font-size: 13pt; text-align: right; margin-bottom: 10px;">
                    هذا التحليل مستند إلى معايير ICHD-3 والبيانات المقدمة من المريض.
                </div>
            </div>

            <!-- Section 6: Recommendations -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; border-bottom: 1px solid #333; font-weight: bold; margin-bottom: 10px; padding-bottom: 5px;">6. Recommendations / التوصيات</h2>
                <div style="font-size: 13pt;">
                    ${result.recommendations}
                </div>
            </div>

            <!-- Section 7: Disclaimer -->
            <div style="margin-top: 40px; border-top: 2px solid #000; padding-top: 20px; font-size: 11pt; text-align: center; color: #444;">
                <p><strong>Medical Disclaimer:</strong> This document is for informational purposes only. It is not a substitute for professional medical advice or a final clinical diagnosis. Consult a licensed physician for clinical decisions.</p>
                <p dir="rtl"><strong>إخلاء مسؤولية طبية:</strong> هذه الوثيقة للأغراض المعلوماتية فقط. لا تغني عن المشورة الطبية المتخصصة أو التشخيص السريري النهائي. استشر طبيباً مرخصاً لاتخاذ القرارات الطبية.</p>
            </div>

            <!-- Full Response Log -->
            <div style="page-break-before: always; padding-top: 20px;">
                <h2 style="text-align: center; border-bottom: 1px solid #000; padding-bottom: 10px;">Detailed Response Log / سجل الإجابات التفصيلي</h2>
                ${sections.map(section => {
                    const answered = section.questions.filter(q => q.type !== 'info' && answers[q.id]);
                    if (answered.length === 0) return '';
                    return `
                        <div style="margin-bottom: 20px;">
                            <h3 style="font-size: 14pt; background: #eee; padding: 5px 10px;">${section.title.en}</h3>
                            ${answered.map(q => {
                                const ans = getFormattedAnswer(q, answers[q.id], answers);
                                return `
                                    <div style="padding: 8px; border-bottom: 1px solid #f0f0f0;">
                                        <div style="display: flex; justify-content: space-between;">
                                            <span style="font-weight: bold; width: 45%;">${String(q.question_text.en).replace(/<[^>]*>?/gm, '')}</span>
                                            <span dir="rtl" style="font-weight: bold; width: 45%; text-align: right;">${String(q.question_text.ar).replace(/<[^>]*>?/gm, '')}</span>
                                        </div>
                                        <div style="display: flex; justify-content: space-between; color: #555; margin-top: 4px;">
                                            <span style="width: 45%;">${ans.en}</span>
                                            <span dir="rtl" style="width: 45%; text-align: right;">${ans.ar}</span>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;

    container.innerHTML = htmlContent;

    // Ensure fonts are loaded before starting PDF generation
    await document.fonts.ready;
    
    // Crucial: Wait for the browser to paint the off-screen element
    await new Promise(resolve => setTimeout(resolve, 1500));

    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4',
        hotfixes: ['px_scaling']
    });

    try {
        await doc.html(container, {
            callback: function (pdf: any) {
                pdf.save(filename);
                // Remove the buffer element
                if (document.body.contains(container)) {
                    document.body.removeChild(container);
                }
            },
            margin: [30, 30, 30, 30],
            autoPaging: 'text',
            x: 0,
            y: 0,
            width: 535, // Adjust for A4 width (approx 595 - margins)
            windowWidth: 750 // Matches our container width
        });
    } catch (error) {
        console.error("PDF generation failed:", error);
        alert("Failed to generate PDF. Please check your browser permissions.");
        if (document.body.contains(container)) {
            document.body.removeChild(container);
        }
    }
};
