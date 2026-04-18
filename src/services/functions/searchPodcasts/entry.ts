import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, content-type',
      }
    });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL'),
    Deno.env.get('SUPABASE_ANON_KEY'),
    { global: { headers: { Authorization: authHeader } } }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { query, maxResults = 10 } = await req.json();
  if (!query) return Response.json({ error: 'Query required' }, { status: 400 });

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=podcast&entity=podcastEpisode&limit=${maxResults}`;
  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) return Response.json({ error: 'iTunes search error' }, { status: 502 });

  const items = (data.results || []).map(item => ({
    externalId: String(item.trackId || item.collectionId),
    externalUrl: item.trackViewUrl || item.collectionViewUrl || '',
    title: item.trackName || item.collectionName,
    description: item.description || item.longDescription || '',
    creator: item.artistName,
    sourceName: item.collectionName || item.artistName,
    imageUrl: item.artworkUrl600 || item.artworkUrl100,
    publishedAt: item.releaseDate,
    type: 'podcast',
    sourceProvider: 'itunes',
    language: item.country,
    duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 60000) : null,
    audioUrl: item.previewUrl || null,
    metadataJson: JSON.stringify(item),
  }));

  return new Response(JSON.stringify({ items }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    }
  });
});