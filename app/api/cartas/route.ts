import { NextResponse } from "next/server";
import { CARTAS_COLLECTION, getFirestore } from "@/lib/firestore";

// Sin esto, Next.js puede cachear la respuesta en el build y no se ven las cartas nuevas.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getFirestore()
      .collection(CARTAS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const cartas = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        nombre: data.nombre ?? "",
        ciudad: data.ciudad ?? "",
        respuesta: data.respuesta ?? "",
        createdAt: data.createdAt?.toDate?.().toISOString() ?? null,
      };
    });

    return NextResponse.json({ cartas });
  } catch (error) {
    console.error("No se pudieron leer las cartas recientes:", error);
    return NextResponse.json({ cartas: [] });
  }
}
