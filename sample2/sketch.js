let handPose;
let video;
let hands = [];
let drawingCanvas;
// 각 손의 이전 위치를 저장할 객체
let prevPositions = {}; 

function preload() {
  handPose = ml5.handPose();
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  
  drawingCanvas = createGraphics(640, 480);
  drawingCanvas.clear();

  handPose.detectStart(video, gotHands);
}

function draw() {
  // 거울 모드
  translate(width, 0);
  scale(-1, 1);

  image(video, 0, 0, width, height);
  image(drawingCanvas, 0, 0);

  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    // ml5.js next-gen은 손마다 고유한 index나 label을 가질 수 있습니다.
    // 여기서는 단순히 i(인덱스)를 사용하거나, 모델이 제공하는 고유 ID를 사용합니다.
    let handID = i; 
    
    let thumb = hand.keypoints[4];
    let indexFinger = hand.keypoints[8];

    if (thumb && indexFinger) {
      let d = dist(thumb.x, thumb.y, indexFinger.x, indexFinger.y);
      let midX = (thumb.x + indexFinger.x) / 2;
      let midY = (thumb.y + indexFinger.y) / 2;

      // 1. 거리가 30보다 작으면 (집었을 때)
      if (d < 30) {
        // 이전 위치 기록이 있다면 선을 그립니다.
        if (prevPositions[handID]) {
          drawingCanvas.stroke(i === 0 ? color(255, 0, 0) : color(0, 0, 255)); // 첫번째 손 빨강, 두번째 파랑
          drawingCanvas.strokeWeight(5);
          drawingCanvas.line(prevPositions[handID].x, prevPositions[handID].y, midX, midY);
        }
        // 현재 위치를 다음 프레임을 위해 저장
        prevPositions[handID] = { x: midX, y: midY };
      } else {
        // 2. 손을 떼면 이전 위치 기록을 초기화 (선이 끊어지게 함)
        prevPositions[handID] = null;
      }
    }
  }
}

function gotHands(results) {
  hands = results;
}

function keyPressed() {
  if (key === 'c' || key === 'C') {
    drawingCanvas.clear();
  }
}