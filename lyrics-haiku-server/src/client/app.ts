import { artwork } from './art.js';
import { parsePoem, strongest } from './poem.js';
import { tracks, type Track } from './tracks.js';

function get<T extends HTMLElement = HTMLElement>(selector: string) {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error('Missing element ' + selector);
  return el;
}
const play = get('#play');
const copy = get('#copy');
const original = get('#original');
const notice = get('#notice');
const form = get<HTMLFormElement>('form');
const search = get('#search');
let current = tracks[0]!;
let player: AudioContext | HTMLAudioElement | undefined;
let timer = 0;
let pending: AbortController | undefined;
let copyTimer = 0;

function stop() {
  clearInterval(timer);
  if (player instanceof HTMLAudioElement) player.pause();
  else if (player) void player.close();
  player = undefined;
  play.textContent = '▶';
  play.setAttribute('aria-label', 'Play melody');
  get('#progress').style.width = '0%';
  get('#time').textContent = current.notes ? '0:12' : '';
}

play.onclick = async () => {
  if (player) return stop();
  const track = current;
  try {
    let elapsed: () => number;
    let duration: () => number;
    if (track.notes) {
      const ctx = new AudioContext();
      player = ctx;
      const start = ctx.currentTime;
      elapsed = () => ctx.currentTime - start;
      duration = () => 12;
      track.notes.forEach((note,i) => {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        const t = start + i * .75;
        osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
        amp.gain.setValueAtTime(0,t).linearRampToValueAtTime(.12,t+.035)
          .exponentialRampToValueAtTime(.0001,t+Math.min(1.45,12-i*.75));
        osc.connect(amp).connect(ctx.destination);
        osc.start(t);
        osc.stop(t+1.5);
      });
      await ctx.resume();
      if (player !== ctx) return;
    } else {
      const audio = new Audio(track.preview);
      player = audio;
      await audio.play();
      if (player !== audio) return;
      elapsed = () => audio.currentTime;
      duration = () => audio.duration;
      audio.onended = () => { if (player === audio) stop(); };
    }
    play.textContent = '■';
    play.setAttribute('aria-label','Stop melody');
    timer = window.setInterval(() => {
      if (elapsed() >= duration()) return stop();
      get('#progress').style.width = 100 * elapsed() / duration() + '%';
      get('#time').textContent = '0:' + String(Math.floor(elapsed())).padStart(2,'0');
    },100);
  } catch {
    if (track === current) {
      stop();
      get('#time').textContent = 'Audio unavailable';
    }
  }
};

function verse(showOriginal: boolean) {
  const poem = get('#poem');
  poem.textContent = showOriginal ? current.poem.haiku_original : current.poem.haiku_english;
  poem.lang = showOriginal ? ({Türkçe:'tr', Italiano:'it'}[current.language] ?? 'und') : 'en';
  original.setAttribute('aria-pressed',String(showOriginal));
  get('#en').setAttribute('aria-pressed',String(!showOriginal));
  copy.textContent = 'Copy poem';
}
original.onclick = () => verse(true);
get('#en').onclick = () => verse(false);
copy.onclick = async () => {
  const text = get('#poem').textContent ?? '';
  try {
    await navigator.clipboard.writeText(text);
    copy.textContent = 'Copied ✓';
  } catch {
    const selection = window.getSelection();
    selection?.selectAllChildren(get('#poem'));
    copy.textContent = 'Select Copy to finish';
  }
  clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {copy.textContent = 'Copy poem';},2200);
};

function display(track: Track) {
  current = track;
  stop();
  const index = tracks.indexOf(track);
  get('#art').innerHTML = artwork(track.colors,Math.max(index,0));
  get('#track').textContent = track.title;
  get('#artist').textContent = track.subtitle;
  get('#edition').textContent = index < 0 ? 'Generated poem' : 'Haiku  /  0' + (index + 1);
  get('#caption').textContent = index < 0 ? 'AI interpretation · Scores are estimates' :
    'Curated samples · Synthesized audio · No API calls';
  play.hidden = !track.notes && !track.preview;
  get('#languages').hidden = !track.poem.haiku_original;
  original.textContent = track.language;
  verse(false);
  get('ul').replaceChildren(...strongest(track.poem.emotions).map(([mood,score]) => {
    const item = document.createElement('li');
    item.textContent = mood + ' ' + Math.round(100*score) + '%';
    return item;
  }));
  document.querySelectorAll('nav button').forEach((el,i) => el.setAttribute('aria-pressed',String(i===index)));
}

tracks.forEach((track,i) => {
  const button = document.createElement('button');
  const label = document.createElement('span');
  label.textContent = '0' + (i+1);
  button.append(label,track.title);
  button.onclick = () => { cancelSearch(); display(track); };
  get('nav').append(button);
});
display(current);

function cancelSearch() {
  pending?.abort();
  pending = undefined;
  notice.textContent = '';
  get<HTMLButtonElement>('form button').disabled = false;
}

if (document.documentElement.dataset.mode === 'local') {
  search.hidden = false;
  search.onclick = () => {
    cancelSearch();
    form.hidden = !form.hidden;
    search.textContent = form.hidden ? 'Search songs' : 'Close search';
    if (!form.hidden) get('input').focus();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    cancelSearch();
    const data = new FormData(form);
    const artist = String(data.get('artist')).trim();
    const title = String(data.get('title')).trim();
    if (!artist || !title) {notice.textContent = 'Enter both an artist and a title.';return;}
    const task = pending = new AbortController();
    const signal = AbortSignal.any([task.signal, AbortSignal.timeout(60000)]);
    const submit = get<HTMLButtonElement>('form button');
    submit.disabled = true;
    notice.textContent = 'Looking up lyrics…';
    let failure = 'The server is unavailable.';
    try {
      if (!(await fetch('./ready',{signal})).ok) {
        failure = 'Set OPENAI_API_KEY on the server or choose a sample below.';
        throw new Error();
      }
      failure = 'Lyrics unavailable. Check the artist and song title.';
      const path = [artist,title].map(encodeURIComponent).join('/');
      const response = await fetch('https://api.lyrics.ovh/v1/'+path,{signal});
      if (!response.ok) throw new Error();
      const {lyrics} = await response.json();
      if (typeof lyrics !== 'string' || !lyrics.trim()) throw new Error();
      notice.textContent = 'Writing a poem…';
      failure = 'Could not generate a poem. Try a different song.';
      const generated = await fetch('./generate-haiku',{method:'POST',signal,
        headers:{'Content-Type':'application/json'},body:JSON.stringify({lyrics})});
      if (!generated.ok) throw new Error();
      const poem = parsePoem(await generated.json());
      if (task.signal.aborted) return;
      const result = {title, subtitle:artist, language:'Original', colors:tracks[0]!.colors, poem};
      display(result);
      notice.textContent = 'Your poem is ready.';
      const query = new URLSearchParams({term:artist+' '+title,entity:'song',limit:'1'});
      void fetch('https://itunes.apple.com/search?'+query,{signal}).then(r=>r.json()).then(data=>{
        const url = data.results?.[0]?.previewUrl;
        if (current === result && typeof url === 'string' && url.startsWith('https://')) {
          current.preview = url;
          play.hidden = false;
        }
      }).catch(()=>{ /* The poem works without an audio preview. */ });
    } catch {
      if (!task.signal.aborted) notice.textContent = failure;
    } finally {
      if (task === pending) submit.disabled = false;
    }
  };
}
