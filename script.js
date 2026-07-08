/* =========================================================
   We Finally Survived 🎓 — script.js
   Vanilla ES6+, no jQuery.
   Features: smooth nav, scroll reveal, quiz engine,
   typing effect, ripple, floating emojis, confetti, music.
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   Utility helpers
   --------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   1. Hero → scroll to timeline ("Open Our Memories")
   --------------------------------------------------------- */
$('#openBtn').addEventListener('click', () => {
    $('#timeline').scrollIntoView({ behavior: 'smooth' });
});

/* ---------------------------------------------------------
   2. Ripple effect for any .ripple button
   --------------------------------------------------------- */
function attachRipple(btn) {
    btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const dot = document.createElement('span');
        dot.className = 'ripple-dot';
        dot.style.width = dot.style.height = size + 'px';
        dot.style.left = (e.clientX - rect.left - size / 2) + 'px';
        dot.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(dot);
        dot.addEventListener('animationend', () => dot.remove());
    });
}
$$('.ripple').forEach(attachRipple);

/* ---------------------------------------------------------
   3. Scroll progress bar
   --------------------------------------------------------- */
const scrollProgress = $('#scrollProgress');
function updateProgress() {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    scrollProgress.style.width = (scrolled * 100).toFixed(2) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });

/* ---------------------------------------------------------
   4. Scroll reveal via IntersectionObserver
   --------------------------------------------------------- */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.18 });

$$('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------------------------------------------------------
   5. Typing effect for hero subtitle (subtle, optional charm)
   --------------------------------------------------------- */
function typeText(el, text, speed = 38) {
    if (prefersReducedMotion) { el.textContent = text; return; }
    el.textContent = '';
    let i = 0;
    const timer = setInterval(() => {
        el.textContent = text.slice(0, ++i);
        if (i >= text.length) clearInterval(timer);
    }, speed);
}
// Only type the first line, keep the break for the second.
// (Subtitle already has a <br>; we animate its text content safely.)
const heroSub = $('.hero-subtitle');
if (heroSub) {
    const full = 'It was a long journey…';
    const rest = 'But we finally made it.';
    if (!prefersReducedMotion) {
        heroSub.innerHTML = '';
        typeText(heroSub, full, 42);
        setTimeout(() => {
            const br = document.createElement('br');
            const span = document.createElement('span');
            span.textContent = rest;
            heroSub.append(br, span);
        }, full.length * 42 + 350);
    }
}

/* ---------------------------------------------------------
   6. Quiz engine
   --------------------------------------------------------- */
const quizData = [
    {
        q: 'إمتى بقى هتبطلي تزعجيني؟ 😂',
        choices: [
            { label: 'لما أبقى في مزاج حلو 😂', response: 'لسه في أمل 😂', icon: '🌟' },
            { label: 'أبداً 😎', response: 'إعلان رسمي:\nتم رصد مزعجة محترفة. 🚨', icon: '🚨' },
            { label: 'لما يخلص العالم 🌍', response: 'المفاوضات ممكن تاخد قرون 😂', icon: '⏳' },
        ],
    },
    {
        q: 'دلوقتي وبعد ما خلصت الثانوية…\nلسه هتتجاهليني؟ 😂',
        choices: [
            { label: 'لا طبعاً 😌', response: 'إجابة كويسة 😌', icon: '✅' },
            { label: 'يمكن 😂', response: 'تم رصد إجابة مشبوهة. 🚨', icon: '🚨' },
        ],
    },
    {
        q: 'طب…\nأول خطة ليك بعد الثانوية إيه؟',
        choices: [
            { label: '🎉 هخرج.', response: 'ده اللي بنحبه! 🎉', icon: '🎉' },
            { label: '🤔 يمكن أخرج.', response: 'الـ يمكن لسه يمكن-نعم 😂', icon: '🤔' },
        ],
    },
    {
        q: 'تحبي تروحي فين؟',
        choices: [
            { label: '🍿 السينما', response: 'بوب كورن وفيلم حلو = ريست مثالي. 🍿', icon: '🍿' },
            { label: '☕ كافيه', response: 'جو هادي وكافيين كتير. ☕', icon: '☕' },
            { label: '🌿 مكان هادي', response: 'ذكية. تنفسي، إنتي تستاهلي الهدوء. 🌿', icon: '🌿' },
            { label: '🛍️ المول', response: 'الشوبينج ده متعه حقيقية. 🛍️', icon: '🛍️' },
        ],
    },
    {
        q: 'مين اللي هتخرجي معاه؟',
        choices: [
            { label: '❤️ العيلة', response: 'وقت العيلة أحسن حاجة. ❤️', icon: '❤️' },
            { label: '😂 صحابك', response: 'الشوشرة مع الصحاب أحلى نوع. 😂', icon: '😂' },
            { label: '😎 محتاجه حد يخرجني', response: 'اي رمي جتت ده خدي بالك   . 😎', icon: '😎' },
             { label: ' انت وزوقك', response: 'عارف اني قدوه واي حد يتمني يصاحبني       . 😂', icon: '😂' },
        ],
    },
];

const quizRoot = $('#quizRoot');
const quizProgressBar = $('#quizProgressBar');
const quizCounter = $('#quizCounter');
const quizPrev = $('#quizPrev');
const quizSkip = $('#quizSkip');
let currentQ = 0;

function renderQuestion(index) {
    const data = quizData[index];
    quizRoot.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'quiz-card';

    const qEl = document.createElement('div');
    qEl.className = 'quiz-question';
    qEl.innerHTML = data.q.replace(/\n/g, '<br>');
    card.appendChild(qEl);

    const choices = document.createElement('div');
    choices.className = 'quiz-choices';

    data.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-choice ripple';
        btn.type = 'button';
        btn.textContent = choice.label;
        attachRipple(btn);
        btn.addEventListener('click', () => {
            // mark picked
            $$('.quiz-choice', choices).forEach((b) => b.classList.remove('picked'));
            btn.classList.add('picked');
            // show funny popup
            showToast(choice.response, choice.icon);
            // sparkle a little
            spawnFloats(4, ['✨', '💖', '🌸']);
            // auto-advance after a beat
            setTimeout(() => goToQuestion(index + 1), 1450);
        });
        choices.appendChild(btn);
    });

    card.appendChild(choices);
    quizRoot.appendChild(card);

    // update progress + counter
    quizProgressBar.style.width = ((index + 1) / quizData.length * 100) + '%';
    quizCounter.textContent = `${index + 1} / ${quizData.length}`;
    quizPrev.disabled = index === 0;
}

function goToQuestion(index) {
    if (index < 0) return;
    if (index >= quizData.length) {
        // finished → scroll to final message
        $('#message').scrollIntoView({ behavior: 'smooth' });
        return;
    }
    currentQ = index;
    renderQuestion(currentQ);
}

quizPrev.addEventListener('click', () => goToQuestion(currentQ - 1));
quizSkip.addEventListener('click', () => goToQuestion(currentQ + 1));

// start quiz
goToQuestion(0);

/* ---------------------------------------------------------
   7. Popup toast (funny responses)
   --------------------------------------------------------- */
const popupToast = $('#popupToast');
let toastTimer;
function showToast(message, icon = '✨') {
    popupToast.innerHTML = `<span class="toast-emoji">${icon}</span>${message.replace(/\n/g, '<br>')}`;
    popupToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => popupToast.classList.remove('show'), 3200);
}

/* ---------------------------------------------------------
   8. Floating emojis layer (stars, hearts)
   --------------------------------------------------------- */
const floatingLayer = $('#floatingLayer');
const floatEmojis = ['⭐', '💛', '💖', '🌸', '✨', '🎓', '🌟'];

function spawnFloats(count = 1, pool = floatEmojis) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'float-emoji';
        s.textContent = pool[Math.floor(Math.random() * pool.length)];
        s.style.left = Math.random() * 100 + 'vw';
        const duration = 5 + Math.random() * 4;
        s.style.animationDuration = duration + 's';
        s.style.fontSize = (1 + Math.random() * 1.4) + 'rem';
        floatingLayer.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
    }
}

// gentle ambient floating hearts/stars in the background
setInterval(() => spawnFloats(1), 2600);

/* ---------------------------------------------------------
   9. Confetti (ending screen) + trigger on view
   --------------------------------------------------------- */
const canvas = $('#confettiCanvas');
const ctx = canvas.getContext('2d');
let confettiPieces = [];
let confettiRunning = false;

function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}
window.addEventListener('resize', resizeCanvas);

const confettiColors = ['#F7B7C3', '#FFD6A5', '#FFF4D6', '#ffc2d1', '#ffe0b3'];

function makeConfetti() {
    confettiPieces = [];
    const count = prefersReducedMotion ? 0 : 140;
    for (let i = 0; i < count; i++) {
        confettiPieces.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * -1,
            w: 6 + Math.random() * 6,
            h: 8 + Math.random() * 8,
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
            vy: 1.5 + Math.random() * 2.5,
            vx: -1 + Math.random() * 2,
            rot: Math.random() * Math.PI,
            vr: -0.08 + Math.random() * 0.16,
        });
    }
}

function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
    });
    if (confettiRunning) requestAnimationFrame(drawConfetti);
}

function startConfetti() {
    if (confettiRunning) return;
    resizeCanvas();
    makeConfetti();
    confettiRunning = true;
    drawConfetti();
    spawnFloats(14, ['⭐', '💛', '🌟', '🎓']);
}

// Trigger confetti when ending section enters view
const endingObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            startConfetti();
            endingObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.4 });
endingObserver.observe($('#ending'));

/* ---------------------------------------------------------
   10. Music button (manual only, never autoplays)
   --------------------------------------------------------- */
const musicBtn = $('#musicBtn');
const bgMusic = $('#bgMusic');
let musicReady = false;

musicBtn.addEventListener('click', async () => {
    try {
        if (!musicReady) {
            await bgMusic.play();
        } else if (bgMusic.paused) {
            await bgMusic.play();
        } else {
            bgMusic.pause();
        }
    } catch (err) {
        // File may not exist yet; give friendly feedback.
        showToast('Add music.mp3 to enable sound ♪', '♪');
    }
});

bgMusic.addEventListener('play', () => {
    musicReady = true;
    musicBtn.classList.add('playing');
    musicBtn.setAttribute('aria-label', 'Pause background music');
});
bgMusic.addEventListener('pause', () => {
    musicBtn.classList.remove('playing');
    musicBtn.setAttribute('aria-label', 'Play background music');
});

/* ---------------------------------------------------------
   11. Replay experience
   --------------------------------------------------------- */
$('#replayBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------------------------------------------------------
   12. Theme toggle (light / dark) — persisted
    --------------------------------------------------------- */
const themeBtn = $('#themeBtn');
const themeIcon = themeBtn.querySelector('.theme-icon');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    try { localStorage.setItem('hee-theme', theme); } catch (e) {}
}

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('hee-theme') || 'light'; } catch (e) {}
applyTheme(savedTheme);

themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
});

/* ---------------------------------------------------------
   13. 3D tilt on memory / open-when cards
    --------------------------------------------------------- */
function attachTilt(el, max = 8) {
    if (prefersReducedMotion) return;
    el.classList.add('tilt');
    el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateY(-6px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}
$$('.ow-card, .timeline-card .card-glass').forEach((el) => attachTilt(el));

// initial progress paint
updateProgress();
