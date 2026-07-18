const socket = io();

// 서버의 .env 파일에서 소켓을 통해 주입받는 Klipy API Key
// joined 이벤트 수신 시 자동으로 채워집니다.
let KLIPY_API_KEY = '';

// API 키가 없거나 차단되었을 때, 그리고 오프라인 LAN 통신 시 100% 정상 작동하는 기본 내장 고화질 짤방 목록
const DEFAULT_GIFS = [
  { keywords: ['cat', '고양이', '귀여운', 'cute', '냐옹'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMjk1NGI4NGJhNmJhMDc4ODUwMjZkMjM4M2FjNTRlYWNkMjg3OGEwOCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oriO0OEd9QIDdllqo/giphy.gif' },
  { keywords: ['happy', '행복', '신남', 'celebrate', 'dance', '춤', '신창섭', '창섭', '정상화'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3Q1M2JkaThhMjE2YzRhZTY5OHlpb2pyOGk5M2F5ZXBtN2d2NDVwayZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l3q2zVr6cu95nF6O4/giphy.gif' },
  { keywords: ['hello', 'bye', '인사', '안녕', '반가워'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTI1ZDY5NzhkYThlZTNlMGIzZDhiNGE5ZTcxMTM4OGZlNTZkMWNlZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Vz58J8shFW6BvqnNAJ/giphy.gif' },
  { keywords: ['sad', 'cry', '슬픔', '눈물', '우는', 'ㅠㅠ', '흑흑'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3ZkMzhjZmVhNTVhZTMzZDBjYjBlNzg5MGUzMTlkNjUwODFiMWVkYiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/9Y5BbDSkSTiY8/giphy.gif' },
  { keywords: ['clap', '박수', '오', 'wow', '최고', '대박', '짝짝짝'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzk1YzgxNWE5MTdhMzE4ZmRkYmFmOGIwNWU3ZjMwZDMyMmU5MDlmMCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3ornk57KwDXf81rjWM/giphy.gif' },
  { keywords: ['ok', 'yes', '좋아', '응', '확인', '이거지', '정상화', '신창섭', '창섭'], url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMWE1MDhhMmNhZDM1ZTk2YThjOTc4NmNhZDdkNTU0MGRjNGU3YWM0YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/g9582DNuQppazNm433/giphy.gif' },
  { keywords: ['dog', '강아지', '멍멍이', '댕댕이'], url: 'https://media.giphy.com/media/1d7F9xyq6j7C1ojbC5/giphy.gif' },
  { keywords: ['dance', '춤', '신남', 'exciting', '신창섭', '창섭', '정상화', '락', '메탈'], url: 'https://media.giphy.com/media/t3s3iY39ygI5MbtK3A/giphy.gif' },
  { keywords: ['love', '사랑', '하트', 'heart', '러브'], url: 'https://media.giphy.com/media/26hpKpxkpVuZW4sOk/giphy.gif' },
  { keywords: ['laugh', '웃음', 'ㅋㅋ', 'lol', 'funny', '빵터짐'], url: 'https://media.giphy.com/media/mCdhhsCLGluNi/giphy.gif' },
  { keywords: ['angry', '화남', '빡침', 'fire', '열받음'], url: 'https://media.giphy.com/media/l1J9u3TZfpmeDLkD6/giphy.gif' },
  { keywords: ['shock', '깜놀', '놀람', 'surprise', '대박', '헉'], url: 'https://media.giphy.com/media/tfUW8mhiFk8NlJhgEh/giphy.gif' }
];

// DOM Elements
const loginModal = document.getElementById('login-modal');
const loginForm = document.getElementById('login-form');
const nicknameInput = document.getElementById('nickname-input');

const chatContainer = document.getElementById('chat-container');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');

// 이미지 업로드 & 미리보기 관련 DOM
const clipBtn = document.getElementById('clip-btn');
const imageInput = document.getElementById('image-input');
const previewArea = document.getElementById('preview-area');
const previewImg = document.getElementById('preview-img');
const cancelPreviewBtn = document.getElementById('cancel-preview-btn');

// 이모지 & GIF 선택 패널 관련 DOM
const emojiPickerBtn = document.getElementById('emoji-picker-btn');
const pickerPanel = document.getElementById('picker-panel');
const tabEmojiBtn = document.getElementById('tab-emoji-btn');
const tabGifBtn = document.getElementById('tab-gif-btn');
const emojiTabContent = document.getElementById('emoji-tab-content');
const gifTabContent = document.getElementById('gif-tab-content');
const gifSearchInput = document.getElementById('gif-search-input');
const gifSearchBtn = document.getElementById('gif-search-btn');
const gifResults = document.getElementById('gif-results');

// 입력 중 표시 관련 DOM
const typingIndicator = document.getElementById('typing-indicator');
const typingText = document.getElementById('typing-text');

const userCount = document.getElementById('user-count');
const userList = document.getElementById('user-list');
const myNicknameDisp = document.getElementById('my-nickname');
const logoutBtn = document.getElementById('logout-btn');

const toggleSidebarBtn = document.getElementById('toggle-sidebar-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');
const chatSidebar = document.getElementById('chat-sidebar');

// 전역 상태 변수들
let myNickname = '';
let lastSender = null;
let lastMessageTime = null;

// 이미지 업로드 대기 상태 (Base64 or GIF URL)
let pendingImage = null;

// 입력 중 처리용 타이머 및 상태
let isTyping = false;
let typingTimeout = null;
const typingUsers = new Set();

// 이미지 확대 보기용 줌 오버레이 동적 생성 및 바인딩
const zoomOverlay = document.createElement('div');
zoomOverlay.className = 'image-zoom-overlay';
zoomOverlay.innerHTML = '<img src="" alt="확대 이미지">';
document.body.appendChild(zoomOverlay);

zoomOverlay.addEventListener('click', () => {
  zoomOverlay.classList.remove('active');
});

function showImageZoom(src) {
  const img = zoomOverlay.querySelector('img');
  img.src = src;
  zoomOverlay.classList.add('active');
}

// ==========================================================================
// 1. AUTO LOGIN & LOCAL STORAGE
// ==========================================================================

// 자동 로그인 적용
document.addEventListener('DOMContentLoaded', () => {
  const savedNickname = localStorage.getItem('chatNickname');
  if (savedNickname) {
    socket.emit('join', savedNickname);
  }
});

// 로그인 폼 제출
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const nickname = nicknameInput.value.trim();
  if (nickname) {
    // [보안 우회] 사용자의 명시적인 버튼 클릭(제스처) 시점에서 알림 권한을 즉시 요청
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    socket.emit('join', nickname);
  }
});

// 로그아웃(대화명 변경) 버튼 클릭
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('chatNickname');
  window.location.reload(); // 새로고침하여 로그인 폼으로 진입
});

// 서버로부터 입장 성공 응답을 수신했을 때
// 서버는 { nickname, klipyApiKey } 객체를 전송합니다.
socket.on('joined', (payload) => {
  // 구버전 서버 호환성 유지 (혹시 문자열로 왔다면 처리)
  const confirmedNickname = typeof payload === 'object' ? payload.nickname : payload;
  const receivedApiKey    = typeof payload === 'object' ? (payload.klipyApiKey || '') : '';

  myNickname = confirmedNickname;
  myNicknameDisp.textContent = confirmedNickname;

  // 서버에서 받은 Klipy API Key를 전역 변수에 주입
  if (receivedApiKey) {
    KLIPY_API_KEY = receivedApiKey;
    console.log('[GIF] Klipy API Key가 서버에서 정상 주입되었습니다.');
  } else {
    console.warn('[GIF] Klipy API Key 없음 — 내장 갤러리 폴백 모드로 동작합니다.');
  }

  // 로그인 정보 로컬 스토리지에 영구 보존
  localStorage.setItem('chatNickname', confirmedNickname);

  // 로그인 화면 숨기고 채팅창 보이기
  loginModal.classList.add('hidden');
  chatContainer.classList.remove('hidden');

  // 입력 필드 포커스
  messageInput.focus();
});

// ==========================================================================
// 2. CHAT HISTORY & PERSISTENCE
// ==========================================================================
socket.on('chatHistory', (history) => {
  const welcome = document.querySelector('.welcome-message');
  if (welcome && history.length > 0) {
    welcome.remove();
  }

  // 기존 히스토리를 순차적으로 렌더링
  history.forEach((data) => {
    const type = data.sender === myNickname ? 'my' : 'other';
    appendMessage(data, type, true);
  });
});

// ==========================================================================
// 3. CHAT SEND & PREVIEW LOGIC
// ==========================================================================

// 메시지 폼 전송 이벤트
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const message = messageInput.value.trim();
  
  if (message || pendingImage) {
    // 텍스트와 보류 이미지를 함께 전송
    socket.emit('chatMessage', { text: message || null, image: pendingImage });
    
    // 전송 후 입력 및 미리보기 초기화
    messageInput.value = '';
    messageInput.style.height = 'auto';
    clearPendingImage();
    
    // 타이핑 감지 종료 알림
    stopTypingDetection();
    messageInput.focus();
  }
});

// 클립(파일 첨부) 버튼 클릭 시 숨겨진 인풋 트리거
clipBtn.addEventListener('click', () => {
  imageInput.click();
});

// 파일 선택 시 즉시 전송하지 않고 "미리보기" 썸네일을 띄움
imageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    alert('이미지 용량은 최대 5MB를 초과할 수 없습니다.');
    imageInput.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    pendingImage = event.target.result;
    
    // 미리보기 영역 활성화 및 세팅
    previewImg.src = pendingImage;
    previewArea.classList.remove('hidden');
    
    // 이모지 팝업이 띄워져 있다면 닫음
    pickerPanel.classList.add('hidden');
    messageInput.focus();
  };
  reader.readAsDataURL(file);
});

// 미리보기 취소 버튼 핸들러
cancelPreviewBtn.addEventListener('click', () => {
  clearPendingImage();
  messageInput.focus();
});

function clearPendingImage() {
  pendingImage = null;
  previewImg.src = '';
  previewArea.classList.add('hidden');
  imageInput.value = '';
}

// textarea 자동 높이 조절
messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = (messageInput.scrollHeight) + 'px';
});

// textarea 키 입력 제어 (Enter 전송 / Shift+Enter 줄바꿈)
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm.dispatchEvent(new Event('submit'));
  }
});

// ==========================================================================
// 4. EMOJI & GIF PICKER LOGIC
// ==========================================================================

// 패널 토글 버튼
emojiPickerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  pickerPanel.classList.toggle('hidden');
});

// 탭 전환: 이모지 탭 클릭
tabEmojiBtn.addEventListener('click', () => {
  tabEmojiBtn.classList.add('active');
  tabGifBtn.classList.remove('active');
  emojiTabContent.classList.remove('hidden');
  gifTabContent.classList.add('hidden');
});

// 탭 전환: GIF 탭 클릭
tabGifBtn.addEventListener('click', () => {
  tabGifBtn.classList.add('active');
  tabEmojiBtn.classList.remove('active');
  gifTabContent.classList.remove('hidden');
  emojiTabContent.classList.add('hidden');
  gifSearchInput.focus();

  // 검색창이 비어있으면 기본 짤방 갤러리를 즉시 로딩
  if (!gifSearchInput.value.trim()) {
    showDefaultGifs();
  }
});

// 이모지 클릭 시 텍스트 필드에 주입
document.querySelector('.emoji-grid').addEventListener('click', (e) => {
  if (e.target.tagName === 'SPAN') {
    const emoji = e.target.textContent;
    const startPos = messageInput.selectionStart;
    const endPos = messageInput.selectionEnd;
    
    // 커서 위치에 이모지 주입
    messageInput.value = 
      messageInput.value.substring(0, startPos) + 
      emoji + 
      messageInput.value.substring(endPos, messageInput.value.length);
      
    messageInput.focus();
    messageInput.selectionStart = startPos + emoji.length;
    messageInput.selectionEnd = startPos + emoji.length;
    
    // 높이 자동 갱신
    messageInput.dispatchEvent(new Event('input'));
  }
});

// GIF 검색 실행
gifSearchBtn.addEventListener('click', executeGifSearch);
gifSearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    executeGifSearch();
  }
});

// 기본 내장 짤방 렌더링 헬퍼 함수
function showDefaultGifs(filterQuery = '') {
  gifResults.innerHTML = '';
  
  // 공백을 제거한 검색어 가공
  const query = filterQuery.toLowerCase().replace(/\s+/g, '');
  let filtered = DEFAULT_GIFS.filter(item => {
    if (!query) return true;
    return item.keywords.some(keyword => {
      const cleanKeyword = keyword.toLowerCase().replace(/\s+/g, '');
      // 양방향 부분 매칭 지원 (예: '신창섭 찬양' -> '신창섭' 매칭)
      return cleanKeyword.includes(query) || query.includes(cleanKeyword);
    });
  });

  // 검색 결과가 없는 경우 전체 내장 목록으로 안전하게 폴백
  let isFallback = false;
  if (filtered.length === 0 && query) {
    filtered = DEFAULT_GIFS;
    isFallback = true;
  }

  if (isFallback) {
    const notice = document.createElement('div');
    notice.className = 'gif-placeholder';
    notice.style.marginTop = '10px';
    notice.style.marginBottom = '15px';
    notice.style.gridColumn = 'span 2';
    notice.innerHTML = `검색 결과가 없어서<br><strong>인기 추천 움짤 목록</strong>을 대신 보여드립니다.`;
    gifResults.appendChild(notice);
  }

  filtered.forEach(item => {
    const img = document.createElement('img');
    img.className = 'gif-item';
    img.src = item.url;
    img.alt = 'gif';
    img.loading = 'lazy';
    
    img.addEventListener('click', () => {
      pendingImage = item.url;
      previewImg.src = item.url;
      previewArea.classList.remove('hidden');
      pickerPanel.classList.add('hidden');
      messageInput.focus();
    });
    gifResults.appendChild(img);
  });
}

function executeGifSearch() {
  const query = gifSearchInput.value.trim();
  if (!query) return;

  gifResults.innerHTML = '<p class="gif-placeholder"><i class="fa-solid fa-spinner fa-spin"></i> 검색 중...</p>';

  if (!KLIPY_API_KEY) {
    showDefaultGifs(query);
    return;
  }

  // Klipy API: https://api.klipy.com/api/v1/{KEY}/gifs/search?q=...
  const klipyUrl = `https://api.klipy.com/api/v1/${KLIPY_API_KEY}/gifs/search?q=${encodeURIComponent(query)}&limit=12`;

  fetch(klipyUrl)
    .then((res) => {
      if (!res.ok) throw new Error(`Klipy API 오류: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      gifResults.innerHTML = '';

      // Klipy 실제 응답 구조: { data: { data: [...], current_page, ... } }
      // 즉 items = response.data.data
      const items = (data.data && data.data.data) ? data.data.data
        : Array.isArray(data) ? data
        : (data.data || []);

      if (items.length === 0) {
        showDefaultGifs(query);
        return;
      }

      items.forEach((item) => {
        // Klipy 응답: item.file.sm.gif.url (썸네일), item.file.md.gif.url (전송용)
        const file = item.file || {};
        const thumbUrl = (file.sm && file.sm.gif && file.sm.gif.url)
          || (file.xs && file.xs.gif && file.xs.gif.url)
          || (file.md && file.md.gif && file.md.gif.url)
          || '';
        const fullUrl = (file.md && file.md.gif && file.md.gif.url)
          || (file.hd && file.hd.gif && file.hd.gif.url)
          || thumbUrl;
        if (!thumbUrl) return;

        const img = document.createElement('img');
        img.className = 'gif-item';
        img.src = thumbUrl;     // 썸네일 (빠른 로딩)
        img.alt = query;
        img.loading = 'lazy';

        img.addEventListener('click', () => {
          pendingImage = fullUrl; // 전송 시 md 해상도 사용
          previewImg.src = fullUrl;
          previewArea.classList.remove('hidden');
          pickerPanel.classList.add('hidden');
          messageInput.focus();
        });
        gifResults.appendChild(img);
      });
    })
    .catch((err) => {
      console.warn('Klipy API 오류, 기본 갤러리로 폴백합니다.', err);
      showDefaultGifs(query);
    });
}

// 팝업 패널 외부 영역을 클릭하면 패널을 닫아줍니다.
document.addEventListener('click', (e) => {
  if (!pickerPanel.contains(e.target) && !emojiPickerBtn.contains(e.target)) {
    pickerPanel.classList.add('hidden');
  }
});

// ==========================================================================
// 5. TYPING INDICATOR LOGIC (디바운스 타이머 적용)
// ==========================================================================
messageInput.addEventListener('input', () => {
  if (!isTyping) {
    isTyping = true;
    socket.emit('typing');
  }

  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    stopTypingDetection();
  }, 1500);
});

function stopTypingDetection() {
  if (isTyping) {
    isTyping = false;
    socket.emit('stopTyping');
  }
  clearTimeout(typingTimeout);
}

// 다른 사용자가 입력 중일 때 수신 처리
socket.on('userTyping', (username) => {
  typingUsers.add(username);
  updateTypingIndicator();
});

// 입력 중을 멈췄을 때 수신 처리
socket.on('userStopTyping', (username) => {
  typingUsers.delete(username);
  updateTypingIndicator();
});

function updateTypingIndicator() {
  if (typingUsers.size === 0) {
    typingIndicator.classList.add('hidden');
  } else {
    const list = Array.from(typingUsers);
    let text = '';
    if (list.length === 1) {
      text = `${list[0]}님이 입력 중입니다...`;
    } else if (list.length === 2) {
      text = `${list[0]}님, ${list[1]}님이 입력 중입니다...`;
    } else {
      text = `${list[0]}님 외 ${list.length - 1}명이 입력 중입니다...`;
    }
    typingText.textContent = text;
    typingIndicator.classList.remove('hidden');
  }
}

// ==========================================================================
// 6. CHAT EVENT LISTENERS & NOTIFICATIONS
// ==========================================================================

// 다른 사용자의 메시지 수신
socket.on('message', (data) => {
  appendMessage(data, 'other', false);

  const isBackground = (document.hidden || !document.hasFocus());

  if (isBackground) {
    // 1. 맑은 합성 비프음 알림음 연동 재생
    playNotificationSound();

    // 2. 브라우저 탭 이름 교차 점멸 루프 시작
    const notificationBody = data.text ? data.text : '[사진 첨부됨]';
    startTitleBlinking(data.sender, notificationBody);

    // 3. 브라우저 OS 바탕화면 알림 전송 (HTTPS/Localhost 권한 획득 시 작동)
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(data.sender, {
        body: notificationBody,
        tag: 'lan-chat'
      });

      notification.onclick = function() {
        window.focus();
        this.close();
      };
    }
  }
});

// 내가 보낸 메시지의 전송 확인 수신
socket.on('messageSent', (data) => {
  appendMessage(data, 'my', false);
});

// 시스템 알림 메시지 수신
socket.on('systemMessage', (text) => {
  lastSender = null;
  lastMessageTime = null;

  const msgEl = document.createElement('div');
  msgEl.className = 'system-msg';
  msgEl.textContent = text;
  chatMessages.appendChild(msgEl);
  scrollToBottom();
});

// 전체 접속자 목록 갱신
socket.on('updateUserList', (users) => {
  userCount.textContent = users.length;
  userList.innerHTML = '';
  
  users.forEach((user) => {
    const li = document.createElement('li');
    li.className = 'user-item animate-fade-in';
    const initial = user.charAt(0).toUpperCase();
    const isMe = user === myNickname;
    const nameText = isMe ? `${user} (나)` : user;
    
    li.innerHTML = `
      <div class="user-avatar" style="background: ${getAvatarColor(user)}">${initial}</div>
      <span class="user-name">${nameText}</span>
    `;
    userList.appendChild(li);
  });
});

// ==========================================================================
// HELPER FUNCTIONS
// ==========================================================================

// 메시지 DOM 추가
function appendMessage(data, type, isHistory = false) {
  const welcome = document.querySelector('.welcome-message');
  if (welcome) {
    welcome.remove();
  }

  // [디스코드 최적화] 외부 이미지 링크, Tenor, Klipy 상세 주소 자동 움짤 임베드 파싱
  const urlRegex = /^(https?:\/\/[^\s]+)$/i;
  if (data.text && urlRegex.test(data.text.trim())) {
    const url = data.text.trim();
    // 1. 일반 이미지 파일 포맷 체크
    // 2. Tenor, Giphy, Klipy 도메인 포함 여부 체크
    const isImageUrl = /\.(gif|jpe?g|png|webp)/i.test(url) || 
                       url.includes('media.tenor.com') || 
                       url.includes('giphy.com/media') ||
                       url.includes('tenor.com/view') ||
                       url.includes('klipy.com');

    if (isImageUrl) {
      let finalImgUrl = url;
      
      // Tenor 상세 링크(tenor.com/view/...)를 붙여넣은 경우 embed 주소로 자동 치환
      if (url.includes('tenor.com/view')) {
        const match = url.match(/-([0-9]+)$/);
        if (match && match[1]) {
          finalImgUrl = `https://tenor.com/embed/${match[1]}`;
        }
      }
      // Klipy 상세 링크(klipy.com/p/xxxxx 또는 klipy.com/gif/xxxxx)를 embed 주소로 자동 치환
      else if (url.includes('klipy.com')) {
        const match = url.match(/(?:\/(?:p|gif|g))\/(?:\d+-)?([a-zA-Z0-9_-]+)/i) || url.match(/\/([a-zA-Z0-9_-]+)$/i);
        if (match && match[1]) {
          finalImgUrl = `https://klipy.com/embed/${match[1]}`;
        }
      }

      data.image = finalImgUrl;
      data.text = null; // 텍스트 대신 이미지 프레임으로 렌더링되게 가공
    }
  }

  // 연속된 메시지 여부 판단 (발신자 연속성이 유지되면 묶음 처리)
  const currentSender = type === 'my' ? myNickname : data.sender;
  const isConsecutive = (lastSender === currentSender);

  const messageDiv = document.createElement('div');
  messageDiv.className = `message message-${type}`;
  if (isConsecutive) {
    messageDiv.classList.add('message-consecutive');

    // 직전 메시지 요소가 존재하면 중복 시각을 숨김 처리
    const lastMsgEl = chatMessages.lastElementChild;
    if (lastMsgEl && lastMsgEl.classList.contains('message')) {
      const lastMeta = lastMsgEl.querySelector('.message-meta');
      if (lastMeta) {
        lastMeta.style.display = 'none';
      }
    }
  }

  // 닉네임 영역 생성 (연속된 메시지가 아닐 때만 노출)
  const senderDiv = document.createElement('div');
  senderDiv.className = 'message-sender';
  senderDiv.textContent = currentSender;
  messageDiv.appendChild(senderDiv);

  // 말풍선 바디 영역 생성
  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'message-bubble';

  // 텍스트가 존재하면 추가 (줄바꿈 \n을 pre-wrap 스타일로 유지하여 정상 표시)
  if (data.text) {
    const textNode = document.createElement('span');
    textNode.style.whiteSpace = 'pre-wrap';
    textNode.textContent = data.text;
    bubbleDiv.appendChild(textNode);
  }

  // 이미지 데이터(or Tenor embed)가 존재하면 추가
  if (data.image) {
    const imgContainer = document.createElement('div');
    imgContainer.className = 'message-image-container';
    
    // Tenor 또는 Klipy Embed 링크인 경우 iframe 프레임으로 렌더링
    if (data.image.includes('tenor.com/embed') || data.image.includes('klipy.com/embed')) {
      const iframe = document.createElement('iframe');
      iframe.className = 'message-image';
      iframe.src = data.image;
      iframe.width = '250';
      iframe.height = '180';
      iframe.style.border = 'none';
      iframe.style.borderRadius = '8px';
      iframe.style.backgroundColor = 'transparent';
      iframe.setAttribute('allowfullscreen', 'true');
      imgContainer.appendChild(iframe);
    } else {
      const img = document.createElement('img');
      img.className = 'message-image';
      img.src = data.image;
      img.alt = '전송된 이미지';
      img.loading = 'lazy';
      img.addEventListener('click', () => {
        showImageZoom(data.image);
      });
      imgContainer.appendChild(img);
    }
    bubbleDiv.appendChild(imgContainer);
  }

  messageDiv.appendChild(bubbleDiv);

  // 시간 표시 메타데이터 생성
  const metaDiv = document.createElement('div');
  metaDiv.className = 'message-meta';
  metaDiv.innerHTML = `<span>${data.time}</span>`;
  messageDiv.appendChild(metaDiv);

  chatMessages.appendChild(messageDiv);
  scrollToBottom();

  // 전역 비교 상태 업데이트
  lastSender = currentSender;
  lastMessageTime = data.time;
}

// 스크롤 최하단 이동
function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 닉네임 기반 아바타 랜덤 색상 반환
function getAvatarColor(name) {
  const colors = [
    '#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', 
    '#ef4444', '#06b6d4', '#84cc16', '#6366f1'
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash % colors.length);
  return colors[index];
}

// ==========================================================================
// MOBILE SIDEBAR NAVIGATION
// ==========================================================================
toggleSidebarBtn.addEventListener('click', () => {
  chatSidebar.classList.add('active');
});

closeSidebarBtn.addEventListener('click', () => {
  chatSidebar.classList.remove('active');
});

// 모바일 환경에서 사이드바 외부 영역 클릭 시 사이드바 닫기
document.addEventListener('click', (e) => {
  if (window.innerWidth <= 768) {
    if (!chatSidebar.contains(e.target) && !toggleSidebarBtn.contains(e.target) && chatSidebar.classList.contains('active')) {
      chatSidebar.classList.remove('active');
    }
  }
});

// ==========================================================================
// BACKGROUND NOTIFICATION IMPROVEMENTS (SOUNDS & BLINKING)
// ==========================================================================

// 알림음 오디오 합성 재생 (Web Audio API 활용, 외부 오디오 파일 불필요)
function playNotificationSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    const playTone = (freq, startTime, duration) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.08, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    
    const now = audioCtx.currentTime;
    // 맑은 연속 팅-팅 주파수 톤 도-솔 재생
    playTone(523.25, now, 0.12); // C5 (도)
    playTone(783.99, now + 0.08, 0.22); // G5 (솔)
  } catch (err) {
    console.warn('사운드 재생 차단됨 (사용자 최초 클릭 제스처 대기):', err);
  }
}

// 탭 타이틀 깜빡임 루프 제어
let titleBlinkInterval = null;
const originalTitle = document.title;

function startTitleBlinking(sender, text) {
  if (titleBlinkInterval) clearInterval(titleBlinkInterval);
  
  let showAlt = false;
  titleBlinkInterval = setInterval(() => {
    document.title = showAlt 
      ? `💬 [새 메시지] ${sender}` 
      : originalTitle;
    showAlt = !showAlt;
  }, 1000);
}

function stopTitleBlinking() {
  if (titleBlinkInterval) {
    clearInterval(titleBlinkInterval);
    titleBlinkInterval = null;
  }
  document.title = originalTitle;
}

// 브라우저 탭 포커스 복원 시 타이틀 원래대로 복귀
window.addEventListener('focus', () => {
  stopTitleBlinking();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    stopTitleBlinking();
  }
});
