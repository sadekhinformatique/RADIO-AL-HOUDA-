import { GoogleGenAI, Type } from "@google/genai";

const ALHOUDA_CONTEXT = `
Al Houda Media est le premier groupe de média de confession musulmane au Burkina Faso.
Radio Al Houda FM (98.5 FM) depuis 2004.
TV Al Houda sur la TNT et Canal+ depuis 2017/2024.
Ligne éditoriale : Le Saint Coran et la Sounnah du Prophète Mohammad.
Audience : Classée parmi les médias les plus consommés au Burkina Faso (Kantar 2018).
Rédaction multilingue : Mooré, Arabe, Français, Dioula.
`;

export const getRadioFacts = async () => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("Clé API Gemini non configurée.");
    }
    
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `En te basant sur ce contexte : "${ALHOUDA_CONTEXT}", génère 3 faits courts, percutants et élégants pour les auditeurs de l'application web. Réponds en JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING }
            },
            required: ["title", "content"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error fetching facts from Gemini:", error);
    return [
      { title: "Premier Média Musulman", content: "Al Houda Media est une référence au Burkina Faso, conjuguant islam et valeurs humaines." },
      { title: "Une Rédaction Multilingue", content: "Nos journaux sont édités en mooré, arabe et français fonctionnel, avec le dioula en préparation." },
      { title: "Présence Multiplateforme", content: "Retrouvez-nous sur la 98.5 FM, la TNT, Canal+, Satellite Amos 17 et sur internet." }
    ];
  }
};
