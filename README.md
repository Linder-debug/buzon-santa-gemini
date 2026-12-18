# Buzón de Santa · 12 días con Gemini

App en Next.js (App Router) que recibe una carta, la responde con **Gemini en Vertex AI** y guarda cada carta y su respuesta en **Cloud Firestore**, para que el buzón no olvide nada cuando el servidor se reinicia.

## Datos para la entrega del Día 12 — completar antes de entregar

- **URL en producción:** https://buzon-santa-26752302246.us-central1.run.app
  (responde y guarda cartas; verificado el 18 dic 2026)
- **Servicio de datos:** Cloud Firestore, modo Native, colección `cartas`
- **Proyecto de Google Cloud:** `gdp-event-tne2qj` (proyecto del evento, cuenta de facturación temporal "GDP Event Credit: 12 Días de Gemini"). El anterior era `gdp-event-5oloot`.
- **Modelo:** `gemini-3.7-flash`, ubicación `global`

Los cuatro datos van también en el formulario del Día 12, cuando se abra.

## SANTA_SYSTEM_PROMPT

El texto que usa la app vive en `lib/santa.ts`. Hoy contiene esto:

```
Eres Santa Claus respondiendo cartas desde el Polo Norte.

Tono: cálido, mágico, cercano y lleno de espíritu navideño.

Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
```

> **Ojo:** este es el prompt de referencia de la guía del curso (Día 8), no necesariamente el que usó el proyecto anterior. Antes de entregar hay que reemplazarlo por el prompt propio del proyecto y dejar el mismo texto en los tres lugares: `lib/santa.ts`, este README y el formulario del Día 12.

## Despliegue en el proyecto nuevo

El proyecto del evento se crea desde la página de beneficios de Google; una vez exista, todo lo demás está en un comando:

```bash
chmod +x deploy.sh
PROJECT_ID=<id-del-proyecto-nuevo> ./deploy.sh
```

`deploy.sh` hace, en orden: habilita las APIs (Cloud Run, Cloud Build, Firestore, Vertex AI), crea la base de Firestore en modo Native en `us-central1`, despliega el servicio con `gcloud run deploy --source .` y le da `roles/datastore.user` a la cuenta de servicio de Cloud Run.

Queda a mano, al final:
1. Abrir la URL, enviar una carta y recargar "Cartas recientes".
2. Confirmar el documento nuevo en el visor de Firestore.
3. Pegar la URL y el system prompt en este README antes de subir a GitHub.

Si el despliegue se hace a mano, los mismos pasos son:

```bash
export GOOGLE_CLOUD_PROJECT=<id-del-proyecto-nuevo>
gcloud firestore databases create --location=us-central1 --type=firestore-native
gcloud run deploy buzon-santa --source . --region us-central1 \
  --allow-unauthenticated --update-env-vars GOOGLE_CLOUD_PROJECT=$GOOGLE_CLOUD_PROJECT
gcloud projects add-iam-policy-binding $GOOGLE_CLOUD_PROJECT \
  --member="serviceAccount:<cuenta-de-servicio-de-cloud-run>" \
  --role="roles/datastore.user"
```

## Cómo está armado

| Archivo | Qué hace |
| --- | --- |
| `app/page.tsx` | Interfaz: formulario de la carta, respuesta de Santa y pestaña "Cartas recientes". |
| `app/api/carta/route.ts` | `POST`: valida la carta, llama a Gemini con Vertex AI y guarda en Firestore. Si el guardado falla, la respuesta igual se muestra y el error queda en los logs. |
| `app/api/cartas/route.ts` | `GET` con `export const dynamic = "force-dynamic"`: devuelve las 20 cartas más recientes. |
| `lib/santa.ts` | Constantes `GEMINI_MODEL`, `GEMINI_LOCATION` y `SANTA_SYSTEM_PROMPT`. |
| `lib/firestore.ts` | Cliente de Firestore con credenciales por defecto (ADC). Sin API keys ni archivos JSON de credenciales. |
| `deploy.sh` | Despliegue completo en un comando. |

## En local

```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project <id-del-proyecto>
npm install
npm run dev
```

## Notas

- `maxOutputTokens` está en 2048 y no en 400: los modelos Gemini 3 gastan parte del presupuesto en razonamiento interno y con 400 la respuesta se cortaba a media frase.
- Para cambiar de modelo, ajusta `GEMINI_MODEL` en `lib/santa.ts` o la variable de entorno del mismo nombre. El curso se mueve entre `gemini-3.7-flash` y `gemini-3.8-flash`; conviene confirmar cuál está disponible en la consola antes de desplegar.
- "Cartas recientes" se refresca con el botón **Actualizar buzón**, no con polling, para no gastar lecturas de Firestore.
- Las reglas de seguridad de Firestore pueden quedar cerradas: el navegador nunca habla con la base, todo pasa por el servidor de Next.js autenticado con IAM.
- El `.gitignore` excluye `node_modules`, `.next`, `.env*` y los `*.json` de credenciales, y deja versionados `package.json`, `package-lock.json` y `tsconfig.json`.
