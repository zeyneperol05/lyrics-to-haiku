import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';

const app = express();
const PORT = 3000; // Port 3000'de çalışacağız

const OPENAI_API_KEY = process.env.OPENAI_API_KEY; // <-- Buraya kendi OpenAI API key'ini yaz!

app.use(cors());
app.use(bodyParser.json());

app.post('/generate-haiku', async (req, res) => {
    const { lyrics } = req.body;

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4-turbo",
                messages: [
                    { "role": "system", "content": "You are a multilingual poet and emotion analyst. You write beautiful and creative haikus and detect emotional themes in lyrics." },
                    { "role": "user", "content": `
                        Convert the following song lyrics into a haiku.
                        
                        RULES:
                        - If the lyrics are clearly in a language other than English, generate two haikus: one in the original language, and one in English.
                        - If the lyrics are in English, ONLY generate an English haiku. DO NOT translate or transform it into Japanese, Spanish, or any other language.
                        - Use only the 20 emotions listed below. DO NOT ADD any extra emotion labels.
                        
                        Return your output STRICTLY in the following JSON format. Do not include any text, explanation, or commentary outside of this format:
                        
                        {
                          "haiku_original": "...",
                          "haiku_english": "...",
                          "emotions": {
                            "joy": 0.8,
                            "sadness": 0.1,
                            ...
                          }
                        }
                        
                        ONLY use these 20 emotions (no others!):
                        ["joy", "sadness", "anger", "fear", "love", "trust", "surprise", "anticipation", "confusion", "nostalgia", "longing", "hope", "despair", "loneliness", "calm", "curiosity", "shame", "melancholy", "gratitude", "awe"]
                        
                        Lyrics:
                        ${lyrics}
                        `}
                        
                        
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();
        console.log('OpenAI raw response:', data); // eski

        let rawContent = data.choices[0].message.content.trim();

        // CODE BLOCK varsa temizle (GPT bazen ```json ... ``` ile başlatır)
        if (rawContent.startsWith("```json")) {
            rawContent = rawContent.replace(/^```json/, '').replace(/```$/, '').trim();
        }

        console.log('OpenAI raw response content:\n', rawContent);

// sonra burada JSON.parse(rawContent) yapabilirsin...

        //const haiku = data.choices[0].message.content.trim();
        //res.json({ haiku });
                let parsed;
        try {
            parsed = JSON.parse(rawContent);
        } catch (err) {
            console.error('JSON parse hatası:', err);
            return res.status(500).json({ error: 'Failed to parse GPT response as JSON', raw: rawContent });
        }

        let haikuOriginal = parsed.haiku_original;
        let haikuEnglish = parsed.haiku_english;

        // Eğer ikisi aynıysa sadece birini gönderelim
        if (haikuOriginal.trim() === haikuEnglish.trim()) {
            haikuOriginal = null;
        }

        res.json({
            haiku_original: haikuOriginal,
            haiku_english: haikuEnglish,
            emotions: parsed.emotions
        });

    } catch (error) {
        console.error('Error generating haiku:', error);
        res.status(500).json({ error: 'Failed to generate haiku' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
