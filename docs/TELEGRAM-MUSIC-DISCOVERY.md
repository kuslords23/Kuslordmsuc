# Music home discovery providers

KUS Music's six-hour discovery feed now also queries KUS Live's public Telegram music discovery API. KUS Live owns the Telegram MTProto credentials and session. Music calls https://kus-live.vercel.app/api/music/telegram server-to-server; no Telegram environment variables or duplicate credentials are needed in KUS Music.

Telegram items contain metadata and the original public t.me post URL only. Selecting a Telegram item opens that original post. KUS does not download, cache, proxy, or rehost Telegram audio. Spotify, YouTube and Apple Music continue to use their existing provider APIs and official playback destinations.
