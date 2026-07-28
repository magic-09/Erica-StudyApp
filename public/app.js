/**
 * 독립 모듈 및 통합용 코드 (CoinModule, StudyTimerModule & AllowedAppsModule)
 */

/* ==========================================================================
   [★ 코인 규칙 설정 메모 ★]
   테스트를 마치고 실제 서비스에 적용하실 때는 아래의 숫자를 수정하세요!
   ========================================================================== */
const COIN_CONFIG = {
  // TODO: 테스트용 임시 설정 (현재: 5초마다 10코인)
  // 실제 서비스용(5분당 10코인)으로 변경하려면 아래 SECONDS_PER_UNIT 숫자를 300으로 바꾸세요. (5분 = 300초)
  SECONDS_PER_UNIT: 5,   // 코인 적립 단위 시간(초) -> [수정 포인트: 5를 300으로 수정]
  REWARD_COINS: 10       // 지급할 코인 수량 (10코인)
};

// --- 0. 코인 관리 모듈 (Coin Module) ---
const CoinModule = {
  STORAGE_KEY: 'study_app_user_coins',
  coins: 0,

  init: function() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      this.coins = saved ? parseInt(saved, 10) : 0;
    } catch(e) {
      this.coins = 0;
    }
    return this.coins;
  },

  addCoins: function(amount) {
    this.coins += amount;
    this.save();
    return this.coins;
  },

  save: function() {
    try {
      localStorage.setItem(this.STORAGE_KEY, this.coins.toString());
    } catch(e) {}
  }
};

// --- 1. 메인 공부 타이머 로직 ---
const StudyTimerModule = {
  seconds: 0,
  timerInterval: null,
  isRunning: false,
  records: [],

  start: function(onTick) {
    if (this.isRunning) return;
    this.isRunning = true;
    this.timerInterval = setInterval(() => {
      this.seconds++;
      
      /* [메인 타이머로만 코인 적립] */
      if (this.seconds % COIN_CONFIG.SECONDS_PER_UNIT === 0) {
        CoinModule.addCoins(COIN_CONFIG.REWARD_COINS);
        updateCoinUI();
      }

      if (typeof onTick === 'function') {
        onTick(this.getFormattedTime(this.seconds));
      }
    }, 1000);
  },

  stop: function() {
    if (!this.isRunning) return null;
    clearInterval(this.timerInterval);
    this.isRunning = false;
    
    // [조건 3] 메인 타이머가 중단될 때, 켜져 있던 모든 허용앱 타이머도 자동으로 전부 끕니다.
    AllowedAppsModule.stopAllTimers();

    const record = {
      id: Date.now(),
      durationSeconds: this.seconds,
      formattedTime: this.getFormattedTime(this.seconds),
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    
    this.records.unshift(record);
    return record;
  },

  reset: function() {
    clearInterval(this.timerInterval);
    this.isRunning = false;
    this.seconds = 0;

    // 메인 타이머 리셋 시에도 실행 중인 허용앱 타이머를 정지합니다.
    AllowedAppsModule.stopAllTimers();

    return this.getFormattedTime(0);
  },

  getFormattedTime: function(sec) {
    const hrs = String(Math.floor(sec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const secs = String(sec % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  }
};

// --- 2. 허용 앱 데이터 & 앱별 시간 측정 모듈 ---
const AllowedAppsModule = {
  STORAGE_KEY: 'study_app_allowed_apps',
  apps: [],
  activeIntervals: {},

  init: function() {
    let saved = null;
    try {
      saved = localStorage.getItem(this.STORAGE_KEY);
    } catch(e) {}

    if (saved) {
      try { 
        this.apps = JSON.parse(saved); 
      } catch(e) { 
        this.apps = []; 
      }
    } else {
      this.apps = [
        { id: 1, name: 'EBSi', url: 'ebsi.co.kr', icon: '📚', totalSeconds: 0, isRunning: false },
        { id: 2, name: '노션 (Notion)', url: 'notion.so', icon: '📝', totalSeconds: 0, isRunning: false }
      ];
      this.save();
    }
    
    this.apps.forEach(app => { app.isRunning = false; });
    return this.apps;
  },

  addApp: function(name, url) {
    const newApp = {
      id: Date.now(),
      name: name,
      url: url || '',
      icon: '📱',
      totalSeconds: 0,
      isRunning: false
    };
    this.apps.push(newApp);
    this.save();
    return newApp;
  },

  removeApp: function(id) {
    this.stopTimer(id);
    this.apps = this.apps.filter(app => app.id !== id);
    this.save();
  },

  startTimer: function(id, onTick) {
    // [조건 2] 메인 타이머가 켜져 있지 않다면 경고창을 띄우고 동작하지 않습니다.
    if (!StudyTimerModule.isRunning) {
      alert("메인 공부 타이머가 시작되어 있을 때만 허용 앱을 켤 수 있습니다!");
      return;
    }

    const app = this.apps.find(a => a.id === id);
    if (!app || app.isRunning) return;

    app.isRunning = true;
    this.save();

    this.activeIntervals[id] = setInterval(() => {
      app.totalSeconds++;
      this.save();

      // [조건 1] 허용 앱 사용 시간으로는 코인이 오르지 않도록 코인 지급 코드 제거

      if (typeof onTick === 'function') {
        onTick(StudyTimerModule.getFormattedTime(app.totalSeconds));
      }
    }, 1000);
  },

  stopTimer: function(id) {
    const app = this.apps.find(a => a.id === id);
    if (this.activeIntervals[id]) {
      clearInterval(this.activeIntervals[id]);
      delete this.activeIntervals[id];
    }
    if (app) {
      app.isRunning = false;
      this.save();
    }
  },

  // 모든 허용앱 타이머 일괄 정지 함수 (메인 타이머 멈출 때 실행됨)
  stopAllTimers: function() {
    this.apps.forEach(app => {
      if (app.isRunning) {
        this.stopTimer(app.id);
      }
    });
    // UI 재반영
    renderAppGrid();
  },

  save: function() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.apps));
    } catch(e) {}
  }
};

// 화면 코인 UI 업데이트 함수
function updateCoinUI() {
  const coinDisplay = document.getElementById("coin-display");
  if (coinDisplay) {
    coinDisplay.textContent = CoinModule.coins;
  }
}

// 허용 앱 목록 카드 및 시간 측정 버튼 렌더링 함수
function renderAppGrid() {
  const appGrid = document.getElementById("app-grid");
  if (!appGrid) return;
  appGrid.innerHTML = "";
  
  AllowedAppsModule.apps.forEach(app => {
    const card = document.createElement("div");
    card.className = "app-card";
    
    const formattedAppTime = StudyTimerModule.getFormattedTime(app.totalSeconds || 0);

    card.innerHTML = `
      <div class="app-info">
        <div class="app-icon">${app.icon}</div>
        <div>
          <div class="app-name">${app.name}</div>
          <small style="color:var(--text-muted); font-size:0.75rem;">${app.url || '허용됨'}</small>
        </div>
      </div>

      <div class="app-actions">
        <span class="app-timer-badge" id="app-timer-${app.id}">${formattedAppTime}</span>
        <button class="btn ${app.isRunning ? 'btn-danger' : 'btn-success'}" id="btn-toggle-app-${app.id}">
          ${app.isRunning ? '⏹ 사용 중지' : '▶ 사용 시작'}
        </button>
        <button class="btn-icon" id="btn-delete-app-${app.id}" title="삭제">&times;</button>
      </div>
    `;

    appGrid.appendChild(card);

    const toggleBtn = document.getElementById(`btn-toggle-app-${app.id}`);
    const timerBadge = document.getElementById(`app-timer-${app.id}`);

    if (toggleBtn) {
      toggleBtn.onclick = function() {
        if (app.isRunning) {
          AllowedAppsModule.stopTimer(app.id);
          toggleBtn.className = "btn btn-success";
          toggleBtn.textContent = "▶ 사용 시작";
        } else {
          AllowedAppsModule.startTimer(app.id, (timeStr) => {
            if (timerBadge) timerBadge.textContent = timeStr;
          });
          if (app.isRunning) {
            toggleBtn.className = "btn btn-danger";
            toggleBtn.textContent = "⏹ 사용 중지";
          }
        }
      };
    }

    const deleteBtn = document.getElementById(`btn-delete-app-${app.id}`);
    if (deleteBtn) {
      deleteBtn.onclick = function() {
        AllowedAppsModule.removeApp(app.id);
        renderAppGrid();
      };
    }
  });
}

// --- 3. DOM 바인딩 및 이벤트 ---
function initApp() {
  CoinModule.init();
  updateCoinUI();

  const timerDisplay = document.getElementById("timer-display");
  const btnStart = document.getElementById("btn-timer-start");
  const btnStop = document.getElementById("btn-timer-stop");
  const btnReset = document.getElementById("btn-timer-reset");
  const recordList = document.getElementById("record-list");
  const appForm = document.getElementById("form-add-app");

  if (btnStart) {
    btnStart.onclick = function() {
      StudyTimerModule.start((formatted) => {
        if (timerDisplay) timerDisplay.textContent = formatted;
      });
      btnStart.disabled = true;
      if (btnStop) btnStop.disabled = false;
    };
  }

  if (btnStop) {
    btnStop.onclick = function() {
      const record = StudyTimerModule.stop();
      if (btnStart) btnStart.disabled = false;
      btnStop.disabled = true;

      if (record) {
        renderRecords();
      }
    };
  }

  if (btnReset) {
    btnReset.onclick = function() {
      const resetTime = StudyTimerModule.reset();
      if (timerDisplay) timerDisplay.textContent = resetTime;
      if (btnStart) btnStart.disabled = false;
      if (btnStop) btnStop.disabled = true;
    };
  }

  function renderRecords() {
    if (!recordList) return;
    recordList.innerHTML = "";
    if (StudyTimerModule.records.length === 0) {
      recordList.innerHTML = `<li class="record-item" style="color:var(--text-muted)">기록된 공부 시간이 없습니다.</li>`;
      return;
    }
    StudyTimerModule.records.forEach(rec => {
      const li = document.createElement("li");
      li.className = "record-item";
      li.innerHTML = `
        <span>⏱ <strong>${rec.formattedTime}</strong> 측정 완료</span>
        <span style="color:var(--text-muted); font-size:0.8rem;">${rec.timestamp}</span>
      `;
      recordList.appendChild(li);
    });
  }

  AllowedAppsModule.init();
  renderAppGrid();

  if (appForm) {
    appForm.onsubmit = function(e) {
      e.preventDefault();
      const nameInput = document.getElementById("input-app-name");
      const urlInput = document.getElementById("input-app-url");

      if (nameInput && nameInput.value.trim() !== "") {
        AllowedAppsModule.addApp(nameInput.value.trim(), urlInput ? urlInput.value.trim() : "");
        nameInput.value = "";
        if (urlInput) urlInput.value = "";
        renderAppGrid();
      }
    };
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}