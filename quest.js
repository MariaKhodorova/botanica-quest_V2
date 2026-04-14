/* quest.js — логика для всех точек, AR.js + Hiro маркер */

const TOTAL_POINTS = 7;

function getProgress() {
  try { return JSON.parse(localStorage.getItem('quest_progress') || '[]'); }
  catch { return []; }
}

function markDone(id) {
  const p = getProgress();
  if (!p.includes(id)) {
    p.push(id);
    localStorage.setItem('quest_progress', JSON.stringify(p));
  }
}

function updateHUD(currentPoint) {
  const done = getProgress().length;
  document.getElementById('done-count').textContent = done;
  const dotsEl = document.getElementById('dots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';
  for (let i = 1; i <= TOTAL_POINTS; i++) {
    const d = document.createElement('div');
    d.className = 'dot' +
      (getProgress().includes(i) ? ' done' : (i === currentPoint ? ' current' : ''));
    dotsEl.appendChild(d);
  }
}

function initPoint(cfg) {
  const marker     = document.getElementById('ar-marker');
  const video      = document.getElementById('plant-video');
  const hint       = document.getElementById('hint');
  const factPanel  = document.getElementById('fact-panel');
  const quizPanel  = document.getElementById('quiz-panel');
  const stampPanel = document.getElementById('stamp-panel');
  const resultMsg  = document.getElementById('result-msg');

  let answered    = false;
  let videoPlayed = false;
  let alreadyDone = getProgress().includes(cfg.pointId);

  updateHUD(cfg.pointId);

  if (alreadyDone) {
    hint.style.opacity = '0';
    stampPanel.style.display = 'block';
  }

  marker.addEventListener('markerFound', () => {
    hint.style.opacity = '0';
    if (alreadyDone || videoPlayed) return;
    videoPlayed = true;
    video.play().catch(() => { video.muted = true; video.play(); });
  });

  marker.addEventListener('markerLost', () => {
    if (!alreadyDone) hint.style.opacity = '1';
    video.pause();
  });

  video.addEventListener('ended', () => {
    factPanel.style.display = 'block';
  });

  window.showQuiz = function () {
    factPanel.style.display = 'none';
    quizPanel.style.display = 'block';
  };

  window.checkAnswer = function (btn, num) {
    if (answered) return;
    answered = true;
    document.querySelectorAll('.btn-answer').forEach(b => b.setAttribute('disabled', ''));
    if (num === cfg.correctAns) {
      btn.classList.add('correct');
      btn.removeAttribute('disabled');
      resultMsg.className = 'ok';
      resultMsg.innerHTML = cfg.correctText;
      resultMsg.style.display = 'block';
      markDone(cfg.pointId);
      alreadyDone = true;
      updateHUD(cfg.pointId);
      setTimeout(() => {
        quizPanel.style.display = 'none';
        stampPanel.style.display = 'block';
      }, 1800);
    } else {
      btn.classList.add('wrong');
      btn.removeAttribute('disabled');
      resultMsg.className = 'fail';
      resultMsg.innerHTML = cfg.wrongText;
      resultMsg.style.display = 'block';
      setTimeout(() => {
        btn.classList.remove('wrong');
        document.querySelectorAll('.btn-answer').forEach(b => b.removeAttribute('disabled'));
        resultMsg.style.display = 'none';
        answered = false;
      }, 1200);
    }
  };

  window.goNext = function () { window.location.href = cfg.nextUrl; };
}
