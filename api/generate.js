// Vercel Serverless Function for Gemini API Integration
// 환경 변수 GEMINI_API_KEY를 안전하게 활용합니다.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 요청만 지원합니다.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.' });
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: '프롬프트(prompt) 내용이 필요합니다.' });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API 호출 오류' });
    }

    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || "응답 내용이 없습니다.";
    return res.status(200).json({ result: generatedText });

  } catch (err) {
    return res.status(500).json({ error: '서버 내부 오류: ' + err.message });
  }
}
