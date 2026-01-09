import { GoogleGenAI, Type } from "@google/genai";
import { ManualEntry, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeManualEntries = async (entries: ManualEntry[]): Promise<AnalysisResult> => {
  if (entries.length === 0) {
    throw new Error("분석할 데이터가 없습니다.");
  }

  const confirmedEntries = entries.filter(e => e.usageCount >= 3).map(e => e.content);
  const wipEntries = entries.filter(e => e.usageCount < 3).map(e => e.content);

  const prompt = `
    다음은 한 사용자가 작성한 '나 사용법(Manual for Me)' 리스트입니다.
    '확정된 사용법'은 3번 이상 반복되어 검증된 습관/선호이며, '작성 중인 사용법'은 아직 시도 중인 항목입니다.
    
    확정된 사용법: ${JSON.stringify(confirmedEntries)}
    작성 중인 사용법: ${JSON.stringify(wipEntries)}

    이 사용자가 어떤 성향의 사람인지, 무엇을 중요하게 생각하는지 분석해주세요.
    따뜻하고 통찰력 있는 어조로 작성해주세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "사용자의 성향에 대한 전반적인 요약 (3문장 이내)"
            },
            personalityKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "사용자를 나타내는 핵심 키워드 3~5개"
            },
            advice: {
              type: Type.STRING,
              description: "사용자가 더 나은 삶을 살기 위한 부드러운 조언 한마디"
            }
          },
          required: ["summary", "personalityKeywords", "advice"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};