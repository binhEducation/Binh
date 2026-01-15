
import { GoogleGenAI, Type } from "@google/genai";
import { ScriptResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeVideo = async (
  videoBase64: string,
  mimeType: string,
  userPrompt: string
): Promise<ScriptResponse> => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    Bạn là một chuyên gia biên kịch và phân tích phim ảnh chuyên nghiệp. 
    Nhiệm vụ của bạn là xem video được cung cấp và trích xuất một kịch bản chi tiết nhất có thể.
    Mỗi phân cảnh cần bao gồm: mốc thời gian (timestamp), hành động chính, mô tả chi tiết hình ảnh và bối cảnh.
    Trả về dữ liệu dưới dạng JSON thuần túy theo cấu trúc được yêu cầu.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType,
              data: videoBase64
            }
          },
          {
            text: userPrompt || "Hãy phân tích video này và viết kịch bản chi tiết theo từng phân cảnh."
          }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Tiêu đề tổng quát của video" },
          summary: { type: Type.STRING, description: "Tóm tắt nội dung video" },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.STRING, description: "Thời điểm diễn ra (ví dụ: 00:05 - 00:12)" },
                action: { type: Type.STRING, description: "Hành động chính trong cảnh" },
                description: { type: Type.STRING, description: "Mô tả chi tiết hình ảnh, nhân vật, đạo cụ" },
                setting: { type: Type.STRING, description: "Bối cảnh/Địa điểm" }
              },
              required: ["timestamp", "action", "description", "setting"]
            }
          }
        },
        required: ["title", "summary", "scenes"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Không nhận được phản hồi từ AI");
  }

  return JSON.parse(response.text.trim()) as ScriptResponse;
};
