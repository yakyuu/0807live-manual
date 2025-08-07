// HTML要素の取得
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const startStreamBtn = document.getElementById('startStreamBtn');
const streamerComments = document.getElementById('streamer-comments');
const listenerComments = document.getElementById('listener-comments');
const commentInput = document.getElementById('commentInput');
const sendCommentBtn = document.getElementById('sendCommentBtn');
const myCoinsSpan = document.getElementById('myCoins');
const gift1CoinBtn = document.getElementById('gift1CoinBtn');
const gift20CoinBtn = document.getElementById('gift20CoinBtn');

// 仮想通貨（コイン）
let myCoins = 100;
myCoinsSpan.textContent = myCoins;

// WebSocketサーバーへの接続
const ws = new WebSocket('wss://echo.websocket.events'); // 公開されているエコーサーバーを使用

// WebRTC関連の変数
let localStream;
let peerConnection;

// 配信開始ボタンのクリックイベント
startStreamBtn.addEventListener('click', () => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
            localVideo.srcObject = stream;
            localStream = stream;
            
            // 配信開始メッセージをWebSocketで送信
            ws.send(JSON.stringify({ type: 'stream_start' }));
        })
        .catch(error => {
            console.error('配信を開始できませんでした', error);
        });
});

// コメント送信ボタンのクリックイベント
sendCommentBtn.addEventListener('click', () => {
    const comment = commentInput.value;
    if (comment.trim() !== '') {
        const data = { type: 'comment', message: comment };
        ws.send(JSON.stringify(data));
        commentInput.value = '';
    }
});

// ギフト送信ボタンのクリックイベント
gift1CoinBtn.addEventListener('click', () => {
    if (myCoins >= 1) {
        myCoins -= 1;
        myCoinsSpan.textContent = myCoins;
        const data = { type: 'gift', amount: 1 };
        ws.send(JSON.stringify(data));
    } else {
        alert('コインが足りません！');
    }
});

gift20CoinBtn.addEventListener('click', () => {
    if (myCoins >= 20) {
        myCoins -= 20;
        myCoinsSpan.textContent = myCoins;
        const data = { type: 'gift', amount: 20 };
        ws.send(JSON.stringify(data));
    } else {
        alert('コインが足りません！');
    }
});

// WebSocketからのメッセージ受信
ws.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    
    // コメント受信時の処理
    if (data.type === 'comment') {
        const commentElement = document.createElement('p');
        commentElement.textContent = `リスナー: ${data.message}`;
        streamerComments.appendChild(commentElement);
        listenerComments.appendChild(commentElement.cloneNode(true));
        // スクロールを一番下に
        streamerComments.scrollTop = streamerComments.scrollHeight;
        listenerComments.scrollTop = listenerComments.scrollHeight;
    }
    
    // ギフト受信時の処理
    if (data.type === 'gift') {
        const giftMessage = `リスナーが ${data.amount} コインのギフトを贈りました！`;
        const giftElement = document.createElement('p');
        giftElement.textContent = giftMessage;
        streamerComments.appendChild(giftElement);
        listenerComments.appendChild(giftElement.cloneNode(true));
        // スクロールを一番下に
        streamerComments.scrollTop = streamerComments.scrollHeight;
        listenerComments.scrollTop = listenerComments.scrollHeight;
    }
    
    // 配信開始メッセージ受信時の処理 (簡略化)
    if (data.type === 'stream_start') {
        // リスナー側でカメラ映像を取得する処理 (今回は簡略化)
        // 実際にはWebRTCでpeerConnectionを確立する必要があります
        // ここではWebRTCのコードを省略しています
        console.log('配信が開始されました。');
    }
});