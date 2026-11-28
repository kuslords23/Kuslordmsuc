type Req = { method?: string }
type Res = { status: (code: number) => Res; json: (value: unknown) => void; setHeader: (name: string, value: string) => void }

type ProviderStatus = {
  id: string
  name: string
  category: "music_generation" | "voice_audio"
  integration: "bridge_required" | "adapter_pending" | "voice_ready"
  configured: boolean
  usableNow: boolean
  capabilities: string[]
  note: string
}

const has = (...names: string[]) => names.some(name => Boolean(process.env[name]?.trim()))

export default function handler(req: Req, res: Res) {
  res.setHeader("Cache-Control", "no-store, max-age=0")
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" })

  // This endpoint exposes readiness only. Provider secrets and raw environment values never leave the server.
  const providers: ProviderStatus[] = [
    {
      id: "suno",
      name: "Suno",
      category: "music_generation",
      integration: "bridge_required",
      configured: false,
      usableNow: false,
      capabilities: ["text_to_song", "lyrics", "song_extension", "style_control", "voice_and_model_features_when_authorised"],
      note: "Connect through the authorised KUS AI Suno MCP bridge. Kus Music does not copy Suno credentials or access KUS AI's database."
    },
    {
      id: "stability_audio",
      name: "Stability AI · Stable Audio",
      category: "music_generation",
      integration: "generation_ready",
      configured: has("STABILITY_API_KEY"),
      usableNow: false,
      capabilities: ["text_to_audio", "asynchronous_generation", "audio_result_retrieval"],
      note: has("STABILITY_API_KEY") ? "Text-to-audio submission and result retrieval are implemented; the server-side key is detected but has not been live-validated." : "Generation adapter is implemented. Add STABILITY_API_KEY to the Kus Music server environment to activate it."
    },
    {
      id: "replicate",
      name: "Replicate",
      category: "music_generation",
      integration: "adapter_pending",
      configured: has("REPLICATE_API_TOKEN"),
      usableNow: false,
      capabilities: ["model_hosted_audio_generation"],
      note: "A configured token does not select or authorise a particular music model. Model adapters and rights checks are still required."
    },
    {
      id: "fal",
      name: "fal.ai",
      category: "music_generation",
      integration: "adapter_pending",
      configured: has("FAL_KEY"),
      usableNow: false,
      capabilities: ["model_hosted_audio_generation"],
      note: "A configured token does not identify a specific compatible model. Model adapters and request validation are still required."
    },
    {
      id: "elevenlabs",
      name: "ElevenLabs",
      category: "voice_audio",
      integration: "voice_ready",
      configured: has("ELEVENLABS_API_KEY"),
      usableNow: has("ELEVENLABS_API_KEY"),
      capabilities: ["text_to_speech", "voiceover"],
      note: "The existing Kus Music endpoint supports narration and voiceover. This is not presented as a full-song music generator."
    }
  ]

  return res.status(200).json({
    ok: true,
    registryVersion: 1,
    generatedAt: new Date().toISOString(),
    providers,
    policy: {
      secretsStayServerSide: true,
      generationRequiresExplicitApproval: true,
      noProviderIsMarkedReadyFromKeyPresenceAlone: true
    }
  })
}
