import { Firestore } from "@google-cloud/firestore";

// Se inicializa solo cuando se necesita, en tiempo de ejecución.
// Usa las credenciales por defecto del entorno (ADC): en Cloud Run, la cuenta de
// servicio del servicio; en local, `gcloud auth application-default login`.
let dbInstance: Firestore | null = null;

export function getFirestore(): Firestore {
  if (!dbInstance) {
    dbInstance = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT,
    });
  }
  return dbInstance;
}

export const CARTAS_COLLECTION = "cartas";
