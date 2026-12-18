// Configuración del modelo y personalidad de Santa.
// El modelo se cambia en un solo lugar; la guía del curso lo actualiza seguido
// (por ejemplo de gemini-3.7-flash a gemini-3.8-flash).

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.7-flash";
export const GEMINI_LOCATION = process.env.GEMINI_LOCATION ?? "global";

// SANTA_SYSTEM_PROMPT: el manual de personalidad de Santa.
// Este texto es el que se comparte en la entrega final del Día 12.
//
// OJO: el texto de abajo es el prompt de referencia de la guía del curso (Día 8).
// Si en tu proyecto usaste una versión propia, reemplázalo aquí por ese texto exacto
// antes de desplegar, para que el README y la entrega muestren el mismo prompt que corre.
export const SANTA_SYSTEM_PROMPT = `Eres Santa Claus respondiendo cartas desde el Polo Norte.

Tono: cálido, mágico, cercano y lleno de espíritu navideño.

Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;
