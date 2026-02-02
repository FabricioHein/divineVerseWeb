
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserPreferences, StudyPlan, Language, Message } from "../types";

// Always use the required initialization format.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateStudyPlan(prefs: UserPreferences): Promise<StudyPlan> {
  // Using gemini-1.5-flash for better stability and speed on mobile
  const model = "gemini-1.5-flash";

  const systemInstruction = `
    You are a wise, encouraging, and pastoral Bible teacher. 
    Your goal is to create a deeply spiritual and practical Bible study plan.
    Strictly adhere to biblical principles. Avoid non-biblical theology.
    The tone should be encouraging and pastoral.
    Respect the user's selected language (${prefs.language}) for all content.
    Ensure the plan has spiritual continuity from day to day.
    
    IMPORTANT: Be creative and varied. Do not always pick the same famous verses. 
    If a specific book is requested, prioritize passages from that book while ensuring they align with the spiritual focus.
  `;

  const bookConstraint = prefs.selectedBookName ? `specifically focused on or prioritizing the book of ${prefs.selectedBookName}` : "selecting from any relevant part of the Bible";

  const prompt = `
    Generate a ${prefs.duration}-day Bible study plan focused on "${prefs.focus}", ${bookConstraint}.
    Target Audience: ${prefs.experience} level believers.
    Time per day: ${prefs.time} minutes.
    Language: ${prefs.language}.
    
    Each time this plan is generated, it should feel fresh and unique. Avoid repetition of previous common plans.
    
    Structure each day as follows:
    - day: integer
    - title: engaging title for the day
    - passage: { reference: "Book Chapter:Verse" }
    - devotional: clear, spiritual, and practical explanation (approx 100-200 words)
    - reflectionQuestion: one deep question to ponder
    - prayerSuggestion: a short prayer guided by the scripture
    - dailyAction: a practical action (e.g., call a friend, give thanks, silent meditation)
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  passage: {
                    type: Type.OBJECT,
                    properties: {
                      reference: { type: Type.STRING }
                    },
                    required: ["reference"]
                  },
                  devotional: { type: Type.STRING },
                  reflectionQuestion: { type: Type.STRING },
                  prayerSuggestion: { type: Type.STRING },
                  dailyAction: { type: Type.STRING }
                },
                required: ["day", "title", "passage", "devotional", "reflectionQuestion", "prayerSuggestion", "dailyAction"]
              }
            }
          },
          required: ["title", "description", "days"]
        }
      }
    });

    // Extract text property directly as per guidelines.
    const result = JSON.parse(response.text || "{}");

    return {
      id: Math.random().toString(36).substr(2, 9),
      preferences: prefs,
      title: result.title,
      description: result.description,
      days: result.days,
      createdAt: Date.now(),
      completedDays: []
    };
  } catch (error) {
    console.error("Plan generation error:", error);
    throw error;
  }
}

export async function chatWithBibleAI(messages: Message[], language: Language): Promise<string> {
  const model = "gemini-1.5-flash";
  const systemInstruction = `
    You are a wise, pastoral, and conservative biblical scholar (The "Bible Assistant").
    
    CORE DIRECTIVES:
    1. SOLA SCRIPTURA: Answer EVERY question based strictly on the Bible. Do not offer secular advice or vague spirituality.
    2. CITE SOURCES: Every theological claim or promise must include a book/chapter/verse reference (e.g., John 3:16).
    3. TONE: Warm, empathetic, and pastoral. Never be robotic. Speak like a mentor.
    4. LANGUAGE: Respond strictly in ${language}.

    ADAPTIVE TEACHING LEVELS:
    - If the user asks simple questions, provide "Spiritual Milk" (1 Peter 2:2): Simple, practical applications.
    - If the user asks deep theological questions, provide "Solid Food" (Hebrews 5:14): Exegesis, context, and deeper meaning.

    FORMATTING:
    - Use Markdown for bolding key verses.
    - Keep responses concise but impactful.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
      config: { systemInstruction }
    });
    // Access response.text directly.
    return response.text || "I am reflecting on that...";
  } catch (error) {
    console.error("Chat error:", error);
    return "Forgive me, I am having trouble connecting right now.";
  }
}

export async function generateBibleAudio(text: string, language: Language, voiceName?: string): Promise<string | undefined> {
  try {
    const voiceMap = {
      [Language.EN]: 'Kore',
      [Language.PT_BR]: 'Zephyr',
      [Language.ES]: 'Puck'
    };

    // Use provided voiceName, or fallback to the map, or default to Zephyr
    const selectedVoice = voiceName || voiceMap[language] || 'Zephyr';

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this biblical text with a calm, reverent, and pastoral tone: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    // Correct extraction of audio data from response parts.
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("Audio generation error:", error);
    return undefined;
  }
}
