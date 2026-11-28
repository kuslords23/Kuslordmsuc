# Kus Music multi-provider AI Producer foundation

## Mega-batch: provider registry and readiness

This batch adds a server-side provider registry and a Music Studio control panel.

### Current verified integrations
- ElevenLabs: existing authenticated text-to-speech endpoint. The registry reports it as usable for voiceover only when `ELEVENLABS_API_KEY` is present.
- Suno: identified as an authorised KUS AI bridge integration. Kus Music does not read KUS AI's database or copy its credentials. A dedicated explicit API bridge is still required.
- Stability AI Stable Audio, Replicate and fal.ai: optional adapter targets. The endpoint detects whether their server-side keys are configured, but deliberately does not claim generation is available until model-specific adapters and validation are implemented.

### Security and correctness
- The registry returns booleans and capability descriptions only. It never returns secret values or environment variable names.
- A configured key is not treated as a working integration.
- No generation request is sent by this panel and no credits can be spent.
- Paid generation must require an explicit approval step in a later generation gateway.
- Provider capabilities are descriptive candidates, not guarantees that every model supports every operation.

### Next implementation layer
1. Define a common generation job contract and provider adapter interface.
2. Implement the Suno bridge using an explicit KUS AI API, with user-scoped authorisation.
3. Add model-specific adapters for whichever Stability, Replicate and fal.ai models the user actually connects.
4. Persist provider, model, job status, costs when available, output assets and revision lineage in Kus Music's own project data.
5. Add a preflight and explicit paid-generation confirmation before any provider call.

No database migration is required for this registry batch.
