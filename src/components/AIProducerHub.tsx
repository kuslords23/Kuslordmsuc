import { useEffect, useState } from "react"

type Provider = {
  id: string
  name: string
  category: "music_generation" | "voice_audio"
  integration: "bridge_required" | "adapter_pending" | "voice_ready"
  configured: boolean
  usableNow: boolean
  capabilities: string[]
  note: string
}
type Registry = { ok: boolean; generatedAt: string; providers: Provider[] }

const statusLabel = (provider: Provider) => {
  if (provider.usableNow) return "Available now"
  if (provider.integration === "bridge_required") return "KUS AI connection required"
  if (provider.configured) return "Key detected · adapter pending"
  return "Not connected"
}

export default function AIProducerHub() {
  const [registry, setRegistry] = useState<Registry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    fetch("/api/studio/providers", { headers: { Accept: "application/json" } })
      .then(async response => {
        const body = await response.json().catch(() => ({}))
        if (!response.ok || !body.ok) throw new Error(body.error || "Provider status could not be loaded.")
        return body as Registry
      })
      .then(data => { if (active) setRegistry(data) })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Provider status unavailable.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const musicProviders = registry?.providers.filter(provider => provider.category === "music_generation") || []
  const audioProviders = registry?.providers.filter(provider => provider.category === "voice_audio") || []

  return <section className="studio-panel studio-ai-producer">
    <div className="studio-section-heading">
      <div><span className="hero-tag">MULTI-PROVIDER ENGINE</span><h2>AI Producer · Provider control</h2><p>One production workspace, multiple authorised generation engines.</p></div>
      <span className="studio-provider-count">{registry ? musicProviders.length + audioProviders.length + " providers" : "Live status"}</span>
    </div>
    <div className="studio-ai-notice"><strong>One project. Different engines.</strong><span>Royal will eventually route each production task to a compatible connected provider. This panel reports verified configuration separately from features that are actually usable.</span></div>
    {loading && <p className="studio-empty">Checking provider configuration…</p>}
    {error && <p className="studio-error" role="alert">{error}</p>}
    {registry && <>
      <h3 className="studio-provider-group-title">Music generation</h3>
      <div className="studio-provider-grid">
        {musicProviders.map(provider => <article className="studio-provider-card" key={provider.id}>
          <div className="studio-provider-card-top"><strong>{provider.name}</strong><span className={provider.usableNow ? "studio-provider-state ready" : "studio-provider-state"}>{statusLabel(provider)}</span></div>
          <p>{provider.note}</p>
          <div className="studio-provider-capabilities">{provider.capabilities.map(capability => <span key={capability}>{capability.replaceAll("_", " ")}</span>)}</div>
        </article>)}
      </div>
      <h3 className="studio-provider-group-title">Voice and audio production</h3>
      <div className="studio-provider-grid">
        {audioProviders.map(provider => <article className="studio-provider-card" key={provider.id}>
          <div className="studio-provider-card-top"><strong>{provider.name}</strong><span className={provider.usableNow ? "studio-provider-state ready" : "studio-provider-state"}>{statusLabel(provider)}</span></div>
          <p>{provider.note}</p>
          <div className="studio-provider-capabilities">{provider.capabilities.map(capability => <span key={capability}>{capability.replaceAll("_", " ")}</span>)}</div>
        </article>)}
      </div>
      <p className="studio-provider-footnote">Last checked {new Date(registry.generatedAt).toLocaleString()}. A detected API key is not proof that a provider's generation workflow is integrated.</p>
    </>}
  </section>
}
