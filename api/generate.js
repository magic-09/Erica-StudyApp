import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: '계획 항목이 필요합니다.' });
    }

    const itemsText = items.map((it, i) => `${i + 1}. 항목명: ${it.name}, 소요시간: ${it.duration}, 참고: ${it.note || '없음'}`).join('\n');

    const prompt = `
당신은 시간 관리 전문 스마트 AI 스케줄러입니다.
사용자가 제출한 아래 할 일 및 공부 항목들을 바탕으로, 가장 효율적이고 실행 가능한 하루 타임테이블(시간표)을 생성해 주세요.

[사용자 입력 항목]
${itemsText}

[시간표 작성 가이드라인]
1. 오전 08:00 또는 09:00부터 시작하여 시간대별로 차례대로 일정을 배치하세요.
2. 각 활동 사이에 적절한 휴식 시간(10분~20분) 및 점심/저녁 식사 시간을 센스 있게 포함하세요.
3. 결과를 보기 쉽게 HTML 태그 스타일로 출력하거나, 아래 예시처럼 깔끔한 HTML 테이블(Table) 및 카드 형태로 작성해 주세요. (markdown 스타일 표나 HTML 표 활용)
4. 마지막에는 타임테이블에 대한 AI 조언 및 팁 1~2줄을 덧붙여 주세요.
`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return res.status(200).json({ result: response.text() });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ error: error.message || '서버 에러가 발생했습니다.' });
  }
}
