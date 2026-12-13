const params = new URLSearchParams(location.search);
const status = document.querySelector('#status');
const demo = params.get('demo') === '1';

async function json(url, options) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000), ...options });
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}

async function livePoem() {
  const artist = params.get('artist')?.trim();
  const title = params.get('title')?.trim();
  if (!artist || !title) throw new Error('Missing search terms');
  document.querySelector('#song').textContent = title + ' · ' + artist;
  status.textContent = 'Check that the server has an OpenAI key, or try the sample.';
  await json('/ready');
  status.textContent = 'Could not load lyrics. Check the artist and song title.';
  const path = [artist, title].map(encodeURIComponent).join('/');
  const { lyrics } = await json('https://api.lyrics.ovh/v1/' + path);
  if (!lyrics) throw new Error('No lyrics');
  const query = new URLSearchParams({ term: artist + ' ' + title, entity: 'song', limit: 1 });
  json('https://itunes.apple.com/search?' + query).then(({ results }) => {
    const preview = results[0]?.previewUrl;
    if (preview?.startsWith('https://')) {
      const audio = document.querySelector('audio');
      audio.src = preview;
      audio.hidden = false;
    }
  }).catch(() => {}); // The preview is optional.
  status.textContent = 'Writing a poem…';
  return json('/generate-haiku', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lyrics })
  });
}

function render(poem) {
  status.textContent = demo ? 'Sample poem · no API call' : 'Generated poem';
  document.querySelector('#original').textContent = poem.haiku_original || '';
  document.querySelector('#english').textContent = poem.haiku_english;
  for (const [label, score] of Object.entries(poem.emotions).sort((a,b) => b[1]-a[1]).slice(0,5)) {
    const item = document.createElement('li');
    item.textContent = label + ' ' + Math.round(score * 100) + '%';
    document.querySelector('#emotions').append(item);
  }
}

if (demo) {
  render({ haiku_english: 'Rain taps the last train\nA song slips through wet windows\nDawn hums it again',
           emotions: { nostalgia: 0.8, calm: 0.6, hope: 0.4 } });
} else {
  livePoem().then(render).catch(() => {
    if (status.textContent.endsWith('…')) status.textContent = 'Could not generate a poem. Try again or open the sample.';
  });
}
