import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { CARTAS_COLLECTION, getFirestore } from "@/lib/firestore";
import { GEMINI_LOCATION, GEMINI_MODEL, SANTA_SYSTEM_PROMPT } from "@/lib/santa";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT ?? "";

export async function POST(req: Request) {
  try {
    if (!PROJECT_ID) {
      return NextResponse.json(
        { error: "Falta configurar GOOGLE_CLOUD_PROJECT en el servidor." },
        { status: 500 }
      );
    }

    const { nombre, ciudad, carta } = await req.json();

    if (!carta || String(carta).trim() === "") {
      return NextResponse.json(
        { error: "Por favor escribe algo en tu carta antes de enviarla al Polo Norte." },
        { status: 400 }
      );
    }

    // Se crea dentro del handler para no fallar en tiempo de build.
    const ai = new GoogleGenAI({
      vertexai: true,
      project: PROJECT_ID,
      location: GEMINI_LOCATION,
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Carta de ${nombre || "un amigo"} desde ${ciudad || "algún lugar del mundo"}:\n\n${carta}`,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        maxOutputTokens: 2048,
      },
    });

    const respuesta = response.text ?? "";

    // Guardado en Firestore. Si falla, la respuesta de Santa igual se muestra:
    // el error queda en los logs.
    try {
      await getFirestore().collection(CARTAS_COLLECTION).add({
        nombre: nombre || "Anónimo",
        ciudad: ciudad || "",
        carta: String(carta).slice(0, 4000),
        respuesta,
        createdAt: new Date(),
      });
    } catch (saveError) {
      console.error("No se pudo guardar la carta en Firestore:", saveError);
    }

    return NextResponse.json({ respuesta });
  } catch (error) {
    console.error("Error generando respuesta de Santa:", error);
    return NextResponse.json(
      { error: "Santa está alimentando a los renos en este momento, intenta de nuevo en unos segundos." },
      { status: 500 }
    );
  }
}
