# Buzón de Santa · 12 días con Gemini

Aplicación en Next.js (App Router) para escribir una carta al Polo Norte y recibir una respuesta de Santa generada con Gemini. El servidor guarda cada carta y su respuesta en Cloud Firestore, y muestra las cartas recientes.

## Aplicación en producción

- **URL:** https://buzon-santa-26752302246.us-central1.run.app
- **Proyecto de Google Cloud:** `gdp-event-tne2qj`
- **Servicio:** Cloud Run, región `us-central1`
- **Generación de respuestas:** Gemini en Vertex AI (`gemini-3.7-flash`, ubicación `global`)
- **Persistencia:** Cloud Firestore en modo Native, colección `cartas`

## System prompt de referencia

El prompt de referencia del proyecto está definido como `SANTA_SYSTEM_PROMPT` en `lib/santa.ts`:

```
Eres Santa Claus respondiendo cartas desde el Polo Norte.

Tono: cálido, mágico, cercano y lleno de espíritu navideño.

Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
```

## Cómo funciona

| Archivo | Función |
| --- | --- |
| `app/page.tsx` | Formulario para escribir la carta, respuesta de Santa y pestaña "Cartas recientes". |
| `app/api/carta/route.ts` | Valida la carta, llama a Gemini mediante Vertex AI y guarda la carta y la respuesta en Firestore. |
| `app/api/cartas/route.ts` | Devuelve las 20 cartas más recientes para "Cartas recientes". |
| `lib/santa.ts` | Define el modelo, la ubicación de Gemini y el `SANTA_SYSTEM_PROMPT` de referencia. |
| `lib/firestore.ts` | Conecta con Firestore mediante las credenciales predeterminadas de Google Cloud (ADC). |
| `deploy.sh` | Configura los servicios requeridos y despliega la aplicación en Cloud Run. |

## Volver a desplegar

Para desplegar de nuevo en el proyecto actual, desde la raíz del repositorio:

```bash
PROJECT_ID=gdp-event-tne2qj ./deploy.sh
```

Para usar otro proyecto, sustituye el valor de `PROJECT_ID`. Se requiere `gcloud` autenticado con una cuenta que tenga permisos para habilitar APIs, desplegar en Cloud Run y asignar el rol `roles/datastore.user` a la cuenta de servicio. El script habilita Cloud Run, Cloud Build, Firestore y Vertex AI; crea la base de Firestore en `us-central1` si aún no existe; despliega el servicio; y muestra la URL resultante.

## Desarrollo local

```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project gdp-event-tne2qj
npm install
npm run dev
```

La opción "Cartas recientes" se actualiza con el botón **Actualizar buzón**, sin lecturas periódicas. El navegador no se conecta directamente a Firestore: las operaciones pasan por el servidor de Next.js y usan la identidad de Cloud Run.
