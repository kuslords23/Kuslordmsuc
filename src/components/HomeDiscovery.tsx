import { useEffect, useMemo, useState } from "react"
import type { Track } from "../data/music"
import type { MusicHistoryEntry } from "../lib/musicHistory"
import type { ExternalPlaybackItem } from "./ExternalPlayerDock"
import "./HomeDiscovery.css"

type DiscoveredTrack = { id:string;title:string;artist:string;artwork:string;embedUrl:string;openUrl:string;provider:string;providerId:string;kind:"track"|"video";publishedAt?:string }
type DiscoveredArtist = { id:string;name:string;artwork:string;embedUrl:string;openUrl:string;provider:string;providerId:string;genres:string[];popularity?:number }
type Feed = {tracks:DiscoveredTrack[];videos:DiscoveredTrack[];telegram?:DiscoveredTrack[];artists:DiscoveredArtist[];generatedAt:string;profilesPersisted?:boolean}
type Props = { tracks:Track[]; history:MusicHistoryEntry[]; onPlayTrack:(track:Track,queue:Track[])=>void; onOpenExternal:(item:ExternalPlaybackItem)=>void }

function cardItem(item:DiscoveredTrack):ExternalPlaybackItem{return{id:item.id,title:item.title,artist:item.artist,coverUrl:item.artwork,embedUrl:item.embedUrl,openUrl:item.openUrl,platform:item.provider,kind:"track"}}
export default function HomeDiscovery({tracks,history,onPlayTrack,onOpenExternal}:Props){
 const [feed,setFeed]=useState<Feed|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[selectedArtist,setSelectedArtist]=useState<DiscoveredArtist|null>(null)
 useEffect(()=>{
  let active=true,lastRefreshAt=0,lastRefreshSlot=-1
  const refresh=()=>{
   const now=Date.now(),slot=Math.floor(now/21600000)
   if(lastRefreshAt&&slot===lastRefreshSlot&&now-lastRefreshAt<15*60*1000)return
   lastRefreshAt=now;lastRefreshSlot=slot
   fetch(`/api/music/discover?refresh_slot=${slot}`,{cache:"no-store"})
    .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Discovery is unavailable");return d as Feed})
    .then(d=>{if(active){setFeed(d);setError("")}})
    .catch(e=>{if(active)setError(e instanceof Error?e.message:"Discovery is unavailable")})
    .finally(()=>{if(active)setLoading(false)})
  }
  const onVisibility=()=>{if(document.visibilityState==="visible")refresh()}
  refresh()
  window.addEventListener("focus",refresh)
  document.addEventListener("visibilitychange",onVisibility)
  return()=>{active=false;window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",onVisibility)}
 },[])
 const preference=useMemo(()=>{const recent=history.slice(0,12).flatMap(entry=>entry.source==="kus"&&entry.track?[entry.track.artist,entry.track.genre||""]:entry.external?[entry.external.artist,entry.external.title]:[]).join(" ").toLowerCase();return recent},[history])
 const recommended=useMemo(()=>{if(!feed)return[];const candidates=feed.tracks.length?feed.tracks:feed.videos;const scored=candidates.filter(item=>item.embedUrl&&item.openUrl).map(item=>{const hay=(item.title+" "+item.artist).toLowerCase();let score=0;if(preference){for(const token of preference.split(/\s+/).filter(word=>word.length>3))if(hay.includes(token))score+=2}if(/ghana|afro|afrobeats|amapiano/i.test(item.artist+" "+item.title))score+=1;return{item,score}});return scored.sort((a,b)=>b.score-a.score).map(x=>x.item)},[feed,preference])
 const localPicks=useMemo(()=>{const recentGenre=history.find(entry=>entry.source==="kus"&&entry.track?.genre)?.track?.genre;return recentGenre?tracks.filter(track=>track.genre?.toLowerCase()===recentGenre.toLowerCase()).slice(0,8):[...tracks].sort((a,b)=>Number(b.likes||0)-Number(a.likes||0)).slice(0,8)},[tracks,history])
 const open=(item:DiscoveredTrack)=>onOpenExternal(cardItem(item))
 return <div className="home-discovery">
  <section className="hd-section"><div className="hd-heading"><div><span>YOUR DAILY SOUNDTRACK</span><h2>Picked for you</h2><p>Fresh discoveries from Ghana, across Africa and around the world.</p></div><small>{loading?"Updating…":feed? "Updated "+new Date(feed.generatedAt).toLocaleDateString():""}</small></div>
   {error&&<p className="hd-note">{error}. Your KUS catalogue recommendations are still available below.</p>}
   {loading&&!feed&&<div className="hd-loading">Finding fresh music for you…</div>}
   <div className="hd-grid">{recommended.slice(0,8).map(item=><button className="hd-card" key={item.id} onClick={()=>open(item)}><span className="hd-art">{item.artwork?<img src={item.artwork} alt=""/>:<b>♫</b>}<i>▶</i></span><strong>{item.title}</strong><small>{item.artist}</small><em>{item.provider}</em></button>)}</div>
   {!recommended.length&&!loading&&<p className="hd-note">External discovery is not configured yet. Add the provider API keys in Vercel to activate it.</p>}
  </section>
  {feed?.telegram?.length? <section className="hd-section"><div className="hd-heading"><div><span>PUBLIC TELEGRAM SOURCES</span><h2>Independent music discoveries</h2><p>Metadata and source links only. Audio remains on Telegram; uploader rights are not verified.</p></div></div><div className="hd-grid">{feed.telegram.slice(0,12).map(item=><a className="hd-card" key={item.id} href={item.openUrl} target="_blank" rel="noopener noreferrer"><span className="hd-art"><b>♫</b></span><strong>{item.title}</strong><small>{item.artist}</small><em>Open original Telegram post ↗</em></a>)}</div></section>:null}
  {localPicks.length>0&&<section className="hd-section"><div className="hd-heading"><div><span>FROM YOUR KUS-LORDS LISTENING</span><h2>{history.length?"Your familiar sounds":"Popular in Kus-Lords"}</h2></div></div><div className="hd-grid">{localPicks.map(track=><button className="hd-card" key={track.id} onClick={()=>onPlayTrack(track,localPicks)}><span className="hd-art">{track.cover?<img src={track.cover} alt=""/>:<b>♫</b>}<i>▶</i></span><strong>{track.title}</strong><small>{track.artist}</small><em>KUS catalogue</em></button>)}</div></section>}
  {feed?.tracks.length&&feed.videos.some(video=>video.embedUrl&&video.openUrl)? <section className="hd-section"><div className="hd-heading"><div><span>OFFICIAL EMBEDDED VIDEOS</span><h2>Watch something new</h2></div></div><div className="hd-video-grid">{feed.videos.filter(video=>video.embedUrl&&video.openUrl).slice(0,6).map(video=><button key={video.id} className="hd-video" onClick={()=>open(video)}><span>{video.artwork?<img src={video.artwork} alt=""/>:null}<i>▶</i></span><strong>{video.title}</strong><small>{video.artist} · {video.provider}</small></button>)}</div></section>:null}
  {feed?.artists.some(artist=>artist.openUrl)?<section className="hd-section"><div className="hd-heading"><div><span>MEET THE PEOPLE BEHIND THE MUSIC</span><h2>Artist profiles</h2><p>Profiles are assembled from provider metadata. They are not KUS-verified artist accounts.</p></div></div><div className="hd-artist-grid">{feed.artists.filter(artist=>artist.openUrl).slice(0,12).map(artist=><button type="button" key={artist.id} className="hd-artist" onClick={()=>setSelectedArtist(artist)}>{artist.artwork?<img src={artist.artwork} alt=""/>:<span>🎤</span>}<strong>{artist.name}</strong><small>{artist.genres.slice(0,2).join(" · ")||artist.provider}</small><em>Open profile ↗</em></button>)}</div></section>:null}
  {selectedArtist&&<div className="hd-profile-backdrop" role="presentation" onClick={()=>setSelectedArtist(null)}><section className="hd-profile-modal" role="dialog" aria-modal="true" aria-label={selectedArtist.name+" artist profile"} onClick={event=>event.stopPropagation()}><button type="button" className="hd-profile-close" onClick={()=>setSelectedArtist(null)} aria-label="Close artist profile">×</button>{selectedArtist.artwork?<img className="hd-profile-image" src={selectedArtist.artwork} alt=""/>:<div className="hd-profile-image hd-profile-placeholder">🎤</div>}<span className="hd-profile-label">AUTOMATIC DISCOVERY PROFILE</span><h2>{selectedArtist.name}</h2><p>{selectedArtist.genres.join(" · ")||"Genre information supplied by "+selectedArtist.provider}</p><div className="hd-profile-player">{selectedArtist.embedUrl?<iframe title={selectedArtist.name+" artist player"} src={selectedArtist.embedUrl} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/>:<p>Provider preview is unavailable. Open the artist page on the provider.</p>}</div><a className="hd-profile-link" href={selectedArtist.openUrl} target="_blank" rel="noopener noreferrer">Open on {selectedArtist.provider} ↗</a><small>Provider-sourced profile. Not a KUS-verified creator account.</small></section></div>}
 </div>
}
