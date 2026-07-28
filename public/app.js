/**
 * ==========================================================================
 * 팀원 협업용 핸들러 스텁 (Team Action Handlers)
 * --------------------------------------------------------------------------
 * 팀원들이 각 버튼의 실제 로직 구현 시 아래의 함수들 내부만 작성하면 됩니다.
 * ==========================================================================
 */

const AppHandlers = {
  // 1. 캘린더 버튼 클릭 시
  onCalendarClick: () => {
    openModal("캘린더 기능", "캘린더 달력 및 일정 관리 로직을 이곳에 구현하세요.");
  },

  // 2. 타이머 시작/일시정지 버튼 클릭 시
  onTimerToggle: (isTimerRunning) => {
    console.log("타이머 토글 상태:", isTimerRunning);
  },

  // 3. 계획 추가 버튼 클릭 시
  onAddPlan: () => {
    const planText = prompt("새로운 학습 계획을 입력하세요:");
    if (planText) {
      const planList = document.getElementById("plan-list");
      const li = document.createElement("li");
      li.className = "plan-item";
      li.textContent = "📌 " + planText;
      planList.appendChild(li);
    }
  },

  // 4. 허용앱 설정 및 사용시간 기록 확인 버튼 클릭 시
  onAllowedAppsClick: () => {
    openModal(
      "허용앱 설정 및 기록", 
      "• 허용된 앱 추가/삭제 목록<br>• 사용 권한 시간 및 스크린타임 기록 확인"
    );
  },

  // 5. AI 성적 관리 버튼 클릭 시 (Gemini API 호출 함수와 연동 예시)
  onAIGradeClick: async () => {
    openModal("AI 성적 관리 (Gemini 2.5)", "Gemini AI 분석을 요청하는 중입니다...");
    
    try {
      // Vercel Serverless Function 호출
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: "수능 성적 향상을 위한 학습 조언 2줄 작성해줘." })
      });
      
      const data = await response.json();
      if (data.result) {
        document.getElementById("modal-body").innerHTML = `<p style="white-space:pre-line;">${data.result}</p>`;
      } else {
        document.getElementById("modal-body").innerText = "오류: " + (data.error || "응답을 가져올 수 없습니다.");
      }
    } catch (err) {
      document.getElementById("modal-body").innerText = "서버 통신 실패: " + err.message;
    }
  },

  // 6. 상점 버튼 클릭 시
  onStoreClick: () => {
    openModal("상점", "학습 포인트/보상 아이템 상점 화면 로직 구현 구역입니다.");
  },

  // 7. 게시판 버튼 클릭 시
  onCommunityClick: () => {
    openModal("게시판", "질의응답 및 학습 커뮤니티 게시판 구현 구역입니다.");
  }
};

/* ==========================================================================
   UI Event Listeners & UI Binding (UI와 이벤트 연결 모듈)
   ========================================================================== */

let isTimerRunning = false;
let timerInterval = null;
let seconds = 0;

document.addEventListener("DOMContentLoaded", () => {
  // 1. D-Day 자동 계산 (2026년 수능일 기준: 2026년 11월 19일)
  calculateDDay();

  // 2. 각 UI 버튼과 팀원 핸들러 스텁 연결
  document.getElementById("btn-calendar").addEventListener("click", AppHandlers.onCalendarClick);
  document.getElementById("btn-add-plan").addEventListener("click", AppHandlers.onAddPlan);
  document.getElementById("btn-allowed-apps").addEventListener("click", AppHandlers.onAllowedAppsClick);
  document.getElementById("btn-ai-grade").addEventListener("click", AppHandlers.onAIGradeClick);
  document.getElementById("btn-store").addEventListener("click", AppHandlers.onStoreClick);
  document.getElementById("btn-community").addEventListener("click", AppHandlers.onCommunityClick);

  // 3. 타이머 제어 연결
  const timerBtn = document.getElementById("btn-timer-toggle");
  timerBtn.addEventListener("click", () => {
    isTimerRunning = !isTimerRunning;
    timerBtn.textContent = isTimerRunning ? "⏸" : "▶";
    
    if (isTimerRunning) {
      timerInterval = setInterval(updateTimerDisplay, 1000);
    } else {
      clearInterval(timerInterval);
    }
    AppHandlers.onTimerToggle(isTimerRunning);
  });

  // 4. 모달 닫기
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-confirm").addEventListener("click", closeModal);
});

// D-Day 계산 함수
function calculateDDay() {
  const targetDate = new Date("2026-11-19T00:00:00"); // 2026 수능일
  const today = new Date();
  const diffTime = targetDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const ddayElement = document.getElementById("dday-display");
  if (ddayElement) {
    ddayElement.textContent = diffDays >= 0 ? `D-${diffDays}` : `D+${Math.abs(diffDays)}`;
  }
}

// 타이머 업데이트
function updateTimerDisplay() {
  seconds++;
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  document.getElementById("timer-display").textContent = `${hrs}:${mins}:${secs}`;
}

// 모달 열기/닫기 도우미
function openModal(title, bodyHtml) {
  document.getElementById("modal-title").innerText = title;
  document.getElementById("modal-body").innerHTML = bodyHtml;
  document.getElementById("modal-overlay").classList.add("active");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.remove("active");
}
