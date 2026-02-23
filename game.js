document.addEventListener('DOMContentLoaded', () => {

    const THROW_DURATION = 0.6;
    const RECOIL_DISTANCE = 40;

    const IMG_PATH = {
        CHAR_LEFT: 'assets/테토 캔.png',
        CHAR_RIGHT: 'assets/테토 병.png',
        ITEM_BOTTLE: 'assets/병.png',
        ITEM_CAN: 'assets/캔.png'
    };

    const items = [
        { img: IMG_PATH.ITEM_BOTTLE, type: 'BOTTLE' },
        { img: IMG_PATH.ITEM_CAN, type: 'CAN' }
    ];

    let score = 0;
    let highScore = localStorage.getItem('recycleHighScore') || 0;
    let isAnimating = false;
    let isGameStarted = false;
    let timerInterval;
    let gameDuration = 60;
    let timeLeft = 60;

    const charElement = document.getElementById('character');
    const itemContainer = document.getElementById('item-container');
    const itemImg = document.getElementById('current-item');
    const scoreElement = document.getElementById('score');
    const scoreBoard = document.getElementById('score-board');
    const lobby = document.getElementById('lobby');
    const startBtn = document.getElementById('start-button');
    const bgm = document.getElementById('bgm');

    // 🔥 추가된 부분
    const sfxCan = document.getElementById('sfx-can');
    const sfxBottle = document.getElementById('sfx-bottle');

    const volumeSlider = document.getElementById('volume-slider');
    const timeLeftElement = document.getElementById('time-left');
    const progressBar = document.getElementById('progress-bar');

    document.getElementById('high-score-display').innerText = `최고 점수: ${highScore}`;

    itemImg.style.transformOrigin = 'center center';
    itemImg.style.display = 'block';

    function updateUI() {
        const displayTime = Math.max(0, timeLeft);
        const min = Math.floor(displayTime / 60);
        const sec = Math.floor(displayTime % 60);
        timeLeftElement.innerText = `${min}:${sec.toString().padStart(2, '0')}`;
        progressBar.style.width = (displayTime / gameDuration) * 100 + "%";
    }

    startBtn.addEventListener('click', () => {
        lobby.style.display = 'none';
        scoreBoard.style.display = 'block';

        isGameStarted = true;
        score = 0;
        scoreElement.innerText = score;

        gameDuration = bgm.duration || 60;
        timeLeft = gameDuration;

        bgm.currentTime = 0;
        bgm.play().catch(() => {});

        startTimer();
        nextItem();
    });

    function nextItem() {
        if (!isGameStarted) return;

        const randomItem = items[Math.floor(Math.random() * items.length)];

        itemContainer.classList.remove('curve-y');
        void itemContainer.offsetWidth;

        itemImg.src = randomItem.img;
        itemImg.dataset.type = randomItem.type;

        itemImg.style.transition = 'none';
        itemImg.style.transform = 'rotate(0deg)';

        itemContainer.style.transition = 'none';
        itemContainer.style.left = '50%';
        itemContainer.style.bottom = '350px';
        itemContainer.style.opacity = '1';
        itemContainer.style.transform = 'translateX(-50%)';

        itemContainer.style.setProperty('--throw-time', THROW_DURATION + 's');
    }

    function throwAction(direction) {
        if (isAnimating) return;
        isAnimating = true;

        // 🔥 방향별 효과음 추가
        if (direction === 'CAN') {
            sfxCan.currentTime = 0;
            sfxCan.play().catch(() => {});
        } else {
            sfxBottle.currentTime = 0;
            sfxBottle.play().catch(() => {});
        }

        charElement.src =
            (direction === 'CAN')
                ? IMG_PATH.CHAR_LEFT
                : IMG_PATH.CHAR_RIGHT;

        const recoil =
            (direction === 'CAN')
                ? RECOIL_DISTANCE
                : -RECOIL_DISTANCE;

        charElement.style.transition = `transform ${THROW_DURATION}s ease-out`;
        charElement.style.transform =
            `translateX(calc(-50% + ${recoil}px))`;

        itemContainer.style.transition =
            `left ${THROW_DURATION}s linear, opacity ${0.9}s ease-in`;

        itemContainer.style.left =
            (direction === 'CAN') ? '125px' : '675px';

        itemContainer.style.opacity = '0';
        itemContainer.classList.add('curve-y');

        itemImg.style.transition =
            `transform ${THROW_DURATION}s linear`;

        itemImg.style.transform =
            (direction === 'CAN')
                ? 'rotate(-720deg)'
                : 'rotate(720deg)';

        setTimeout(() => {

            if (direction === itemImg.dataset.type) {
                score += 10;
                scoreElement.innerText = score;

                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('recycleHighScore', highScore);
                    document.getElementById('high-score-display').innerText =
                        `최고 점수: ${highScore}`;
                }
            }

            charElement.style.transition = 'transform 0.1s ease-in';
            charElement.style.transform = 'translateX(-50%)';

            isAnimating = false;
            if (isGameStarted) nextItem();

        }, THROW_DURATION * 1000);
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);

        timerInterval = setInterval(() => {
            if (!isGameStarted) return;

            timeLeft = bgm.paused
                ? timeLeft - 0.1
                : gameDuration - bgm.currentTime;

            updateUI();

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                gameOver();
            }
        }, 100);
    }

    function gameOver() {
        isGameStarted = false;
        bgm.pause();
        alert(`게임 종료! 최종 점수: ${score}`);
        lobby.style.display = 'flex';
        scoreBoard.style.display = 'none';
    }

    window.addEventListener('keydown', (e) => {
        if (!isGameStarted || isAnimating) return;

        if (e.key === 'ArrowLeft') throwAction('CAN');
        else if (e.key === 'ArrowRight') throwAction('BOTTLE');
    });

    // 🔥 볼륨 연동도 추가
    volumeSlider.addEventListener('input', (e) => {
        bgm.volume = e.target.value;
        sfxCan.volume = e.target.value;
        sfxBottle.volume = e.target.value;
    });

});