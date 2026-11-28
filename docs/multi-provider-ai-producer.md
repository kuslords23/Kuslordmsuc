# Kus Music multi-provider AI Producer

## Mega-batch 05: provider registry
The initial batch added the AI Producer workspace and server-side provider readiness registry. ElevenLabs is voiceover only. Suno requires the explicit KUS AI bridge. Replicate and fal.ai remain pending until model-specific adapters exist.

## Mega-batch 06: Stable Audio 3.0
- POST /api/studio/generate authenticates the signed-in user, requires confirmed=true, validates the prompt and submits multipart data to Stability AI's text-to-audio endpoint.
- GET /api/studio/generate-status?id=... authenticates the user and retrieves the provider result. HTTP 202 means processing; completed audio is streamed to the browser.
- The UI requires an explicit credit-consumption approval before submission. Provider credentials stay server-side.
- The registry identifies the adapter as implemented but does not claim a key is valid merely because it exists.

### Boundaries
- This batch implements text-to-audio only, not audio-to-audio, inpainting, stems or project revision lineage.
- The job reference is held in the open browser workspace and is not yet persisted to the user's cloud project.
- A submitted job is not treated as completed until audio is retrieved.
- Suno still needs the authenticated KUS AI bridge. Replicate and fal.ai still need model-specific adapters.
- No database migration is required.

### API references
- https://platform.stability.ai/docs/api-reference/
- https://stability.ai/explainers/ai-audio-generation-api-how-to-add-to-product
- https://replicate.com/docs/topics/predictions/create-a-prediction/
- https://fal.ai/docs/api-reference/inference-api/queue/submit-path
