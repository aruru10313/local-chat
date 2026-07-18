const express = require('express');
const https = require('https'); // http -> https 모듈로 전환
const { Server } = require('socket.io');
const path = require('path');
const os = require('os');
const fs = require('fs');

const app = express();

const PORT = process.env.PORT || 3000;

// public 폴더의 정적 파일 제공
app.use(express.static(path.join(__dirname, 'public')));

// 접속자 관리를 위한 객체 (socket.id => nickname)
const users = {};

// 이전 대화 기록 저장을 위한 JSON 파일 설정
const HISTORY_FILE = path.join(__dirname, 'chat_history.json');
let chatHistory = [];

if (fs.existsSync(HISTORY_FILE)) {
  try {
    const data = fs.readFileSync(HISTORY_FILE, 'utf-8');
    chatHistory = JSON.parse(data);
    console.log(`[시스템] 기존 대화 기록 ${chatHistory.length}개 로드 완료.`);
  } catch (err) {
    console.error('[시스템] 대화 기록 로드 실패, 초기화합니다:', err);
    chatHistory = [];
  }
}

// SSL 자가 서명 인증서 자동 발급 및 로드 로직
const KEY_FILE = path.join(__dirname, 'key.pem');
const CERT_FILE = path.join(__dirname, 'cert.pem');
let credentials = {};

if (!fs.existsSync(KEY_FILE) || !fs.existsSync(CERT_FILE)) {
  console.log('[시스템] SSL 자가 서명 인증서가 없어 자동 생성을 개시합니다...');
  try {
    const selfsigned = require('selfsigned');
    const attrs = [{ name: 'commonName', value: 'localhost' }];
    // keySize를 2048비트로 명시하여 OpenSSL의 ee key too small 에러를 해결합니다.
    const pems = selfsigned.generate(attrs, {
      days: 365,
      keySize: 2048
    });
    
    fs.writeFileSync(KEY_FILE, pems.private, 'utf-8');
    fs.writeFileSync(CERT_FILE, pems.cert, 'utf-8');
    console.log('[시스템] SSL 자가 서명 인증서 생성 완료 (key.pem, cert.pem)');
    
    credentials = { key: pems.private, cert: pems.cert };
  } catch (err) {
    console.error('[시스템] SSL 인증서 자동 생성 실패:', err);
    process.exit(1);
  }
} else {
  try {
    const key = fs.readFileSync(KEY_FILE, 'utf-8');
    const cert = fs.readFileSync(CERT_FILE, 'utf-8');
    credentials = { key, cert };
    console.log('[시스템] 기존 SSL 인증서 로드 완료.');
  } catch (err) {
    console.error('[시스템] SSL 인증서 파일 로드 실패:', err);
    process.exit(1);
  }
}

// HTTPS 서버 인스턴스 기동
const server = https.createServer(credentials, app);
const io = new Server(server);

io.on('connection', (socket) => {
  console.log(`새로운 클라이언트 연결됨: ${socket.id}`);

  // 1. 사용자 입장 처리
  socket.on('join', (nickname) => {
    // 닉네임 중복이나 공백 방지 처리
    const cleanNickname = nickname ? nickname.trim().substring(0, 15) : '이름없는 사용자';
    users[socket.id] = cleanNickname;

    // 전체 접속자 목록 갱신을 위한 데이터
    io.emit('updateUserList', Object.values(users));

    // 본인에게 입장 성공 알림, 환경 변수 공급 및 기존 대화 이력 전달
    const rawApiKey = process.env.KLIPY_API_KEY || '';
    const cleanApiKey = (rawApiKey.includes('YOUR_API_KEY_HERE') || rawApiKey.trim() === '') ? '' : rawApiKey.trim();

    socket.emit('joined', {
      nickname: cleanNickname,
      klipyApiKey: cleanApiKey
    });
    socket.emit('chatHistory', chatHistory);

    // 다른 사람들에게 입장 소식 브로드캐스트 (시스템 메시지)
    socket.broadcast.emit('systemMessage', `${cleanNickname}님이 입장하셨습니다.`);
    
    console.log(`입장: ${cleanNickname} (${socket.id})`);
  });

  // 2. 메시지 전송 처리
  socket.on('chatMessage', (data) => {
    const nickname = users[socket.id] || '이름없는 사용자';
    
    // 문자열 및 객체 ({ text, image }) 모두에 대응
    const textContent = typeof data === 'object' ? data.text : data;
    const imageContent = typeof data === 'object' ? data.image : null;

    const messageData = {
      sender: nickname,
      text: textContent,
      image: imageContent,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      isSystem: false
    };

    // 대화 이력에 푸시 (최대 100개 보존)
    chatHistory.push(messageData);
    if (chatHistory.length > 100) {
      chatHistory.shift();
    }

    // JSON 파일에 대화 영구 보존
    fs.writeFile(HISTORY_FILE, JSON.stringify(chatHistory, null, 2), 'utf-8', (err) => {
      if (err) console.error('[시스템] 대화 기록 저장 실패:', err);
    });
    
    // 보낸 사람 본인을 제외한 다른 사람들에게 브로드캐스트
    socket.broadcast.emit('message', messageData);
    
    // 보낸 사람 본인에게는 전송 확인 완료 알림
    socket.emit('messageSent', messageData);
  });

  // 3. 입력 중 이벤트 중계
  socket.on('typing', () => {
    const nickname = users[socket.id];
    if (nickname) {
      socket.broadcast.emit('userTyping', nickname);
    }
  });

  socket.on('stopTyping', () => {
    const nickname = users[socket.id];
    if (nickname) {
      socket.broadcast.emit('userStopTyping', nickname);
    }
  });

  // 4. 연결 끊김 처리
  socket.on('disconnect', () => {
    const nickname = users[socket.id];
    if (nickname) {
      delete users[socket.id];
      // 접속자 목록 갱신
      io.emit('updateUserList', Object.values(users));
      // 시스템 퇴장 메시지 전송
      io.emit('systemMessage', `${nickname}님이 퇴장하셨습니다.`);
      console.log(`퇴장: ${nickname} (${socket.id})`);
    }
  });
});

// 로컬 네트워크 IP 주소 가져오기 (다른 컴퓨터 접속 안내용)
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const interfaceName in interfaces) {
    for (const iface of interfaces[interfaceName]) {
      // IPv4이면서 내부 루프백(127.0.0.1)이 아닌 물리적 IP 필터링
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  return addresses;
}

server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🔒 HTTPS 보안 채팅 서버가 기동되었습니다!`);
  console.log(`💻 로컬 접속 주소: https://localhost:${PORT}`);
  
  const localIPs = getLocalIPs();
  if (localIPs.length > 0) {
    console.log(`🔌 다른 컴퓨터/모바일에서 접속 시 아래 주소를 브라우저에 입력하세요:`);
    localIPs.forEach(ip => {
      console.log(`   👉 https://${ip}:${PORT}`);
    });
  } else {
    console.log(`🔌 네트워크 연결 상태를 확인하시면 다른 기기에서도 접속할 수 있습니다.`);
  }
  console.log(`⚠️  자가 서명 인증서 특성상 최초 접속 시 브라우저 경고창이 나타납니다.`);
  console.log(`    [고급] -> [계속 진행(예외 승인)] 버튼을 클릭하여 입장해 주세요.`);
  console.log(`==================================================`);
});
