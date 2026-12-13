document.getElementById('searchBtn').addEventListener('click', function() {
    const artist = document.getElementById('artistInput').value.trim();
    const title = document.getElementById('titleInput').value.trim();

    if (artist && title) {
        window.location.href = `result.html?artist=${encodeURIComponent(artist)}&title=${encodeURIComponent(title)}`;
    } else {
        alert('Please enter both artist and song title.');
    }
});

function searchSongAndLyrics(artist, title) {
    // iTunes API'den şarkıyı arıyoruz
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artist + ' ' + title)}&entity=song&limit=1`)
        .then(response => response.json())
        .then(data => {
            if (data.results.length > 0) {
                const songData = data.results[0];
                const previewUrl = songData.previewUrl;

                // Şarkı sözlerini de lyrics.ovh'den çekelim
                fetchLyricsFromAPI(artist, title, previewUrl);
            } else {
                alert('Song not found.');
            }
        })
        .catch(error => {
            console.error('Error fetching song:', error);
            alert('Failed to fetch song.');
        });
}

function fetchLyricsFromAPI(artist, title, previewUrl) {
    fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`)
        .then(response => response.json())
        .then(data => {
            if (data.lyrics) {
                displayLyricsAndMusic(data.lyrics, previewUrl);
            } else {
                alert('Lyrics not found.');
            }
        })
        .catch(error => {
            console.error('Error fetching lyrics:', error);
            alert('Failed to fetch lyrics.');
        });
}


const openaiApiKey = ''; // kendi OpenAI API Key'ini buraya koyacaksın!

//const proxyUrl = 'https://api.allorigins.win/raw?url=';


//THE REAL SNIPPET WHICH USING CHATGPT API! CLOSED FOR THE SAVING TOKENS!!
// async function generateHaiku(lyrics) {
//     const response = await fetch('http://localhost:3000/generate-haiku', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({ lyrics })
//     });

//     const data = await response.json();
//     return data; // tüm json objeyi dön
// }

async function generateHaiku(lyrics) {
    // FAKE DATA — GPT'ye gitmeden test yapabilirsin
    return {
        haiku_original: null,
        haiku_english: "Stars shine just for you,\nYellow lights in all you do,\nLove bleeds dry, so true.",
        emotions: {
            joy: 0.6,
            sadness: 0.2,
            love: 0.9,
            longing: 0.4,
            hope: 0.3,
            gratitude: 0.5,
            awe: 0.7,
            anger: 0,
            fear: 0,
            trust: 0.2,
            surprise: 0,
            anticipation: 0.1,
            confusion: 0,
            nostalgia: 0.1,
            despair: 0.1,
            loneliness: 0,
            calm: 0.2,
            curiosity: 0.2,
            shame: 0,
            melancholy: 0.3
        }
    };
}


async function displayLyricsAndMusic('results') {
    const resultsContainer = document.getElementById('results');
    
    resultsContainer.innerHTML = `
        <audio controls autoplay style="margin-bottom: 20px; width: 100%;">
            <source src="${previewUrl}" type="audio/mpeg">
            Your browser does not support the audio element.
        </audio>
        <pre id="lyricsText" style="display: none;"></pre>
  


        </pre>

        <div id="haikuSection" style="margin-top: 30px;">
            <h3>Generated Haiku:</h3>
            <p id="haikuOriginal" style="font-style: italic;">...</p>
            <p id="haikuEnglish" style="font-style: italic;">...</p>
        </div>

        <div id="emotionSection" style="margin-top: 30px;">
            <h3>Emotional Analysis:</h3>
            <ul id="emotionList" style="list-style-type: none; padding-left: 0;"></ul>
        </div>

        <button id="backBtn" style="margin-top: 20px;">Back to Search</button>
    `;

    document.getElementById('backBtn').addEventListener('click', function() {
        document.getElementById('searchBtn').click();
    });

    // HAİKU + EMOTION ÜRET
    const haikuData = await generateHaiku(lyrics);

    // Haikuları yazdır
    const haikuOriginalEl = document.getElementById('haikuOriginal');
    if (haikuData.haiku_original && haikuData.haiku_original.trim() !== haikuData.haiku_english.trim()) {
        document.getElementById('haikuOriginal').innerText = haikuData.haiku_original;
      } else {
        document.getElementById('haikuOriginal').style.display = 'none';
      }
      
    document.getElementById('haikuEnglish').innerText = haikuData.haiku_english || 'Not found';

    // Duyguları yazdır
    const emotionList = document.getElementById('emotionList');
    const emotions = haikuData.emotions || {};
    Object.entries(emotions).forEach(([emotion, score]) => {
        const li = document.createElement('li');
        li.textContent = `${emotion}: ${Math.round(score * 100)}%`;
        emotionList.appendChild(li);
    });
}



document.addEventListener('DOMContentLoaded', function () {
    // Sayfa ilk yüklendiğinde en üste scroll
    window.scrollTo(0, 0);
});

document.addEventListener('DOMContentLoaded', async function () {
    const params = new URLSearchParams(window.location.search);
    const artist = params.get("artist");
    const title = params.get("title");
  
    if (artist && title && window.location.pathname.includes("result.html")) {
      // Şarkıyı ara, lyrics çek, haiku oluştur ve sayfaya bas
      searchSongAndLyrics(artist, title);
    }
  });