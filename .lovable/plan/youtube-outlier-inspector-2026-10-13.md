# YouTube Outlier Inspector

## What you get
A new **Outliers** tab in Creation Studio (next to Write, AI Avatar, Translate).

- Type a topic (for example "leadership", "small business finance", "conflict resolution"), pick a time window (past week, month, or 3 months), and pick a minimum outlier score (2x, 3x, 5x).
- Results show videos getting far more views than that channel usually gets. They are ranked by **outlier score**, which is the video's views divided by the channel's typical (median) views on its recent uploads.
- Each card shows the thumbnail, title, channel, views next to the channel's typical views, the outlier score badge, publish date, and a link to YouTube.
- Two actions on each card:
  - **Use this hook**: copies the title and angle into the Write tab's brief.
  - **Copy title**: puts the title on your clipboard.
- Cost controls: 100 searches per user per day, results saved for 24 hours (repeat searches are free), admin only.

## What you need to do
Get a free YouTube Data API key from Google Cloud: create a project, turn on "YouTube Data API v3", then create an API key. I'll show you a secure box to paste it into. The free quota covers about 90 searches a day.

## Technical details
- New edge function `youtube-outliers`:
  - JWT plus admin role check, with input validation in Zod (topic 2 to 100 characters, window enum, min score 1 to 20).
  - Quota check and 24h SHA-256 cache, following the existing AI cost-control pattern (reuse the cache/quota tables).
  - Steps: `search.list` (type=video, order=viewCount, publishedAfter, 25 results), then `videos.list` for stats, then `channels.list` to get each channel's uploads playlist, then `playlistItems.list` plus `videos.list` for the last 15 uploads to compute the median views.
  - Score = views / median. Results are filtered by min score and sorted descending.
  - The `YOUTUBE_API_KEY` secret is requested via add_secret.
- New component `src/components/marketing/OutlierInspector.tsx`, added as a tab in `CreationHub.tsx`.
- "Use this hook" passes the text to ContentStudio through a small shared state (a lifted `topic` prop or sessionStorage key) and switches to the Write tab.
- E2E test: signed-in search for "leadership", verify ranked cards, verify a cached repeat search, and verify the empty state and the error when the key is missing.
