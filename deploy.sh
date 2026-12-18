#!/usr/bin/env bash
# Despliegue del Buzón de Santa en el proyecto del evento.
# Uso:  PROJECT_ID=<id-del-proyecto> ./deploy.sh
# Requisitos: gcloud autenticado con la cuenta de ConTerapia y permisos de Owner o Editor en el proyecto.

set -euo pipefail

PROJECT_ID="${PROJECT_ID:-}"
REGION="${REGION:-us-central1}"
SERVICE="${SERVICE:-buzon-santa}"

if [ -z "$PROJECT_ID" ]; then
  echo "Falta PROJECT_ID. Ejemplo: PROJECT_ID=mi-proyecto ./deploy.sh" >&2
  exit 1
fi

echo "== Proyecto: $PROJECT_ID · región: $REGION · servicio: $SERVICE"
gcloud config set project "$PROJECT_ID"

echo "== 1/5 Habilitando APIs (Cloud Run, Cloud Build, Firestore, Vertex AI)"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  firestore.googleapis.com aiplatform.googleapis.com

echo "== 2/5 Creando la base de Firestore en modo Native (si ya existe, se ignora el error)"
gcloud firestore databases create --location="$REGION" --type=firestore-native || \
  echo "   (la base ya existía o hay que crearla desde la consola)"

echo "== 3/5 Desplegando en Cloud Run"
gcloud run deploy "$SERVICE" --source . --region "$REGION" --allow-unauthenticated --quiet \
  --update-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID"

echo "== 4/5 Dando roles/datastore.user a la cuenta de servicio de Cloud Run"
SA=$(gcloud run services describe "$SERVICE" --region "$REGION" \
  --format="value(spec.template.spec.serviceAccountName)")
if [ -z "$SA" ]; then
  PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format="value(projectNumber)")
  SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"
fi
echo "   cuenta de servicio: $SA"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SA" --role="roles/datastore.user" --quiet

echo "== 5/5 Listo. URL del servicio:"
gcloud run services describe "$SERVICE" --region "$REGION" --format="value(status.url)"

echo
echo "Falta a mano:"
echo "  1. Abrir la URL, enviar una carta y recargar 'Cartas recientes'."
echo "  2. Confirmar el documento nuevo en el visor de Firestore."
echo "  3. Pegar la URL y el system prompt en el README antes de subir a GitHub."
