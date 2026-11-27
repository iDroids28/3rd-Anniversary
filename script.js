/* =========================================
   CONFIGURATION
========================================= */

// Nov 28, 2023  ->  MMDDYY
const CORRECT_PIN = "112823";
const PIN_LENGTH = CORRECT_PIN.length;

const DESKTOP_FLOWER_COUNT = 160;
const MOBILE_FLOWER_COUNT = 100;
const REDUCED_MOTION_FLOWER_COUNT = 50;

const MAX_BOUQUET_FLOWERS = 8;


/* =========================================
   ELEMENTS
========================================= */

const pageContainer = document.getElementById("pageContainer");
const scene = document.getElementById("scene");

const flowerWrap = document.getElementById("flowerWrap");
const flowerBurst = document.getElementById("flowerBurst");
const burstEffect = document.getElementById("burstEffect");

const lockCard = document.getElementById("lockCard");
const keypad = document.getElementById("keypad");
const pinDisplay = document.getElementById("pinDisplay");
const pinStatus = document.getElementById("pinStatus");

const anniversaryMessage = document.getElementById("anniversaryMessage");
const messageContent = document.getElementById("messageContent");

const continuationContent = document.getElementById("continuationContent");
const scrollCue = document.getElementById("scrollCue");

const bouquetButton = document.getElementById("bouquetButton");
const bouquetFlowers = document.getElementById("bouquetFlowers");
const bouquetPetals = document.getElementById("bouquetPetals");

const bouquetProgress = document.getElementById("bouquetProgress");
const bouquetMessage = document.getElementById("bouquetMessage");
const bouquetHint = document.getElementById("bouquetHint");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =========================================
   HELPERS
========================================= */

function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function easeInOut(value) {
    return value * value * (3 - 2 * value);
}


/* =========================================
   PIN SYSTEM
========================================= */

let enteredPin = "";
let isChecking = false;
let isUnlocked = false;

const PIN_PROMPT = `ENTER YOUR ${PIN_LENGTH}-DIGIT CODE`;
const pinSlots = Array.from(pinDisplay.querySelectorAll(".pin-slot"));


function updatePinDisplay() {
    pinSlots.forEach((slot, index) => {
        if (index < enteredPin.length) {
            slot.textContent = enteredPin[index];
            slot.classList.add("filled");
        } else {
            slot.textContent = "•";
            slot.classList.remove("filled");
        }
    });
}

function updatePinStatus(message, type = "") {
    pinStatus.textContent = message;
    pinStatus.classList.remove("error", "success");
    if (type) pinStatus.classList.add(type);
}

function addDigit(digit) {
    if (isUnlocked || isChecking) return;
    if (enteredPin.length >= PIN_LENGTH) return;

    enteredPin += digit;

    updatePinDisplay();
    updatePinStatus(PIN_PROMPT);

    if (enteredPin.length === PIN_LENGTH) checkPin();
}

function deleteDigit() {
    if (isUnlocked || isChecking) return;
    enteredPin = enteredPin.slice(0, -1);
    updatePinDisplay();
    updatePinStatus(PIN_PROMPT);
}

function clearPin() {
    if (isUnlocked || isChecking) return;
    enteredPin = "";
    updatePinDisplay();
    updatePinStatus(PIN_PROMPT);
}

function checkPin() {
    if (enteredPin.length !== PIN_LENGTH) return;
    if (isChecking || isUnlocked) return;

    isChecking = true;

    if (enteredPin === CORRECT_PIN) {
        updatePinStatus("ACCESS GRANTED ♡", "success");
        isUnlocked = true;
        unlockExperience();
    } else {
        updatePinStatus("INCORRECT CODE. TRY AGAIN.", "error");
        lockCard.classList.add("shake");

        setTimeout(() => {
            lockCard.classList.remove("shake");
            enteredPin = "";
            updatePinDisplay();
            updatePinStatus(PIN_PROMPT);
            isChecking = false;
        }, 700);
    }
}


/* =========================================
   KEYPAD + KEYBOARD
========================================= */

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.digit !== undefined) {
        addDigit(button.dataset.digit);
    } else if (button.dataset.action === "delete") {
        deleteDigit();
    } else if (button.dataset.action === "clear") {
        clearPin();
    }
});

document.addEventListener("keydown", (event) => {
    if (isUnlocked || isChecking) return;
    if (!pageContainer.classList.contains("locked")) return;

    if (/^[0-9]$/.test(event.key)) addDigit(event.key);
    else if (event.key === "Backspace") deleteDigit();
    else if (event.key === "Escape") clearPin();
    else if (event.key === "Enter") checkPin();
});


/* =========================================
   UNLOCK SEQUENCE
========================================= */

function unlockExperience() {

    lockCard.classList.add("is-unlocking");
    flowerWrap.classList.add("is-shrinking");

    setTimeout(() => {
        createFlowerExplosion();
        flowerWrap.classList.add("is-gone");
    }, 650);

    setTimeout(() => {
        anniversaryMessage.classList.add("is-visible");
    }, 1400);

    setTimeout(() => {
        pageContainer.classList.remove("locked");
        pageContainer.classList.add("scroll-enabled");
        pageContainer.scrollTop = 0;

        fitLetterToScene();
        scrollCue.classList.add("is-visible");
        readScrollProgress();
    }, 1900);
}


/* =========================================
   SCENE SIZE (cached: reading clientWidth every frame
   forces layout and was slowing the particle loop)
========================================= */

let sceneWidth = scene.clientWidth;
let sceneHeight = scene.clientHeight;

function measureScene() {
    sceneWidth = scene.clientWidth;
    sceneHeight = scene.clientHeight;
}


/* =========================================
   LETTER FITTING
========================================= */

let letterFitScale = 1;

function fitLetterToScene() {

    if (!continuationContent || !scene) return;

    measureScene();
    if (!sceneHeight) return;

    // scrollHeight ignores CSS transforms, so this is the unscaled height
    const contentHeight = continuationContent.scrollHeight;
    const availableHeight = sceneHeight * 0.88;

    letterFitScale = Math.min(1, availableHeight / Math.max(contentHeight, 1));

    continuationContent.style.setProperty("--letter-fit", letterFitScale.toFixed(3));
}

if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitLetterToScene);
}


/* =========================================
   MAIN FLOWER PALETTES
========================================= */

const flowerPalettes = [
    { main: "#f4a2c1", light: "#ffd8e7", dark: "#c95789", center: "#f4c66b" },
    { main: "#e6a5dd", light: "#f8d9f2", dark: "#a65caa", center: "#e9bf72" },
    { main: "#fff0c5", light: "#fffbe8", dark: "#edc987", center: "#d99838" },
    { main: "#f28d9d", light: "#ffc2c9", dark: "#c64f6c", center: "#f4d273" },
    { main: "#d9a8ed", light: "#f0d5ff", dark: "#9868bd", center: "#e9c06e" },
    { main: "#f6b4a2", light: "#ffded2", dark: "#d77578", center: "#e7bb64" }
];

const flowerTypes = ["daisy", "rose", "peony", "sakura", "tulip"];


/* =========================================
   MAIN FLOWER SVG
========================================= */

function makeFlowerSVG(type, colors) {

    let petals = "";

    if (type === "daisy") {

        for (let i = 0; i < 12; i++) {
            petals += `<ellipse cx="50" cy="25" rx="8.5" ry="21" transform="rotate(${i * 30} 50 50)" fill="${i % 2 === 0 ? colors.light : colors.main}"/>`;
        }

        return `
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <g>${petals}</g>
                <circle cx="50" cy="50" r="13" fill="${colors.center}"/>
                <circle cx="46" cy="46" r="3" fill="#fff8dc" opacity=".65"/>
            </svg>`;
    }

    if (type === "sakura") {

        for (let i = 0; i < 5; i++) {
            petals += `<path d="M50 51 C35 44 28 29 39 18 C45 12 51 15 50 24 C54 14 62 13 67 20 C77 34 64 47 50 51Z" transform="rotate(${i * 72} 50 50)" fill="${i % 2 === 0 ? colors.light : colors.main}" stroke="${colors.dark}" stroke-width=".8" stroke-opacity=".35"/>`;
        }

        return `
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                ${petals}
                <circle cx="50" cy="50" r="7" fill="${colors.center}"/>
            </svg>`;
    }

    if (type === "tulip") {

        return `
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 83 C24 65 20 43 34 19 C42 23 48 34 50 46 C53 33 62 20 69 19 C83 44 76 66 50 83Z" fill="${colors.main}"/>
                <path d="M50 81 C38 62 41 39 50 24 C60 44 62 62 50 81Z" fill="${colors.light}" opacity=".8"/>
            </svg>`;
    }

    if (type === "peony") {

        [0, 45, 90, 135].forEach((rotation, index) => {
            petals += `<ellipse cx="50" cy="29" rx="${16 + index * 1.5}" ry="${25 + index * 2}" transform="rotate(${rotation} 50 50)" fill="${index % 2 === 0 ? colors.light : colors.main}"/>`;
        });

        for (let i = 0; i < 10; i++) {
            petals += `<ellipse cx="50" cy="37" rx="8" ry="17" transform="rotate(${i * 36} 50 50)" fill="${colors.main}" opacity=".92"/>`;
        }

        return `
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                ${petals}
                <circle cx="50" cy="50" r="9" fill="${colors.center}"/>
            </svg>`;
    }

    // rose
    for (let i = 0; i < 8; i++) {
        petals += `<ellipse cx="50" cy="34" rx="12" ry="24" transform="rotate(${i * 45} 50 50)" fill="${i % 2 === 0 ? colors.main : colors.light}"/>`;
    }

    return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            ${petals}
            <circle cx="50" cy="50" r="17" fill="${colors.dark}"/>
            <path d="M50 38 C65 42 62 57 51 61 C37 62 38 46 48 44 C54 43 56 49 51 53" fill="none" stroke="${colors.light}" stroke-width="5" stroke-linecap="round"/>
        </svg>`;
}


/* =========================================
   FLOWER TEMPLATES
   Build each type/colour combo ONCE (30 variants) and clone
   them, instead of building + parsing a new SVG string for
   every one of the 160 particles.
========================================= */

let flowerTemplates = null;

function buildFlowerTemplates() {

    flowerTemplates = [];

    flowerTypes.forEach((type) => {
        flowerPalettes.forEach((colors) => {
            const template = document.createElement("div");
            template.className = "flower-particle";
            template.innerHTML = makeFlowerSVG(type, colors);
            flowerTemplates.push(template);
        });
    });
}


/* =========================================
   MAIN FLOWER EXPLOSION
========================================= */

let particles = [];
const particleByElement = new Map();

let animationFrame = null;
let previousFrameTime = 0;

const GRAVITY = 390;
const AIR_RESISTANCE = 0.995;


function createFlowerExplosion() {

    measureScene();

    if (!flowerTemplates) buildFlowerTemplates();

    const centerX = sceneWidth / 2;
    const centerY = sceneHeight * 0.47;

    const isMobile = window.matchMedia("(max-width: 600px)").matches;

    const flowerCount = prefersReducedMotion
        ? REDUCED_MOTION_FLOWER_COUNT
        : isMobile
            ? MOBILE_FLOWER_COUNT
            : DESKTOP_FLOWER_COUNT;

    burstEffect.innerHTML = `
        <span class="burst-glow"></span>
        <span class="burst-ring ring-one"></span>
        <span class="burst-ring ring-two"></span>
        <span class="burst-ring ring-three"></span>
    `;

    burstEffect.classList.remove("active");
    void burstEffect.offsetWidth;
    burstEffect.classList.add("active");

    setTimeout(() => burstEffect.classList.remove("active"), 1400);


    // Build everything off-DOM, then attach once.
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < flowerCount; i++) {

        const size = randomBetween(25, 65);
        const flower = randomItem(flowerTemplates).cloneNode(true);

        flower.style.width = `${size}px`;
        flower.style.height = `${size}px`;
        flower.style.opacity = "0";

        const angle = randomBetween(0, Math.PI * 2);
        const speed = randomBetween(260, 850);

        const particle = {
            element: flower,

            x: centerX + randomBetween(-8, 8),
            y: centerY + randomBetween(-8, 8),

            vx: Math.cos(angle) * speed + randomBetween(-80, 80),
            vy: Math.sin(angle) * speed - randomBetween(80, 190),

            rotation: randomBetween(0, 360),
            rotationSpeed: randomBetween(-240, 240),

            size,
            age: 0,
            delay: randomBetween(0, 0.14),
            opacity: 0,
            scale: 0.02,
            dragging: false
        };

        particles.push(particle);
        particleByElement.set(flower, particle);
        fragment.appendChild(flower);
        updateParticleTransform(particle);
    }

    flowerBurst.appendChild(fragment);

    if (!animationFrame) {
        previousFrameTime = 0;
        animationFrame = requestAnimationFrame(animateParticles);
    }
}


function updateParticleTransform(particle) {

    const style = particle.element.style;

    style.transform =
        `translate3d(${particle.x.toFixed(1)}px,${particle.y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${particle.rotation.toFixed(1)}deg) scale(${particle.scale.toFixed(3)})`;

    // Only touch opacity while it is still fading in.
    if (particle.opacity !== particle.lastOpacity) {
        style.opacity = particle.opacity;
        particle.lastOpacity = particle.opacity;
    }
}


function removeParticle(index) {
    const particle = particles[index];
    particleByElement.delete(particle.element);
    particle.element.remove();

    // swap-remove: O(1) instead of splice's O(n)
    particles[index] = particles[particles.length - 1];
    particles.pop();
}


function animateParticles(timestamp) {

    if (!previousFrameTime) previousFrameTime = timestamp;

    const deltaTime = Math.min((timestamp - previousFrameTime) / 1000, 0.033);
    previousFrameTime = timestamp;

    const friction = Math.pow(AIR_RESISTANCE, deltaTime * 60);

    for (let i = particles.length - 1; i >= 0; i--) {

        const particle = particles[i];

        if (particle.dragging) continue;

        particle.delay -= deltaTime;
        if (particle.delay > 0) continue;

        particle.age += deltaTime;

        if (particle.age < 0.42) {
            const growth = particle.age / 0.42;
            particle.scale = 0.05 + (1 - Math.pow(1 - growth, 3)) * 0.95;
            particle.opacity = clamp(particle.age / 0.16, 0, 1);
        } else {
            particle.scale = 1;
            particle.opacity = 1;
        }

        particle.vy += GRAVITY * deltaTime;
        particle.vx *= friction;
        particle.vy *= friction;

        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;
        particle.rotation += particle.rotationSpeed * deltaTime;

        const halfSize = particle.size / 2;

        if (particle.x < halfSize) {
            particle.x = halfSize;
            particle.vx = Math.abs(particle.vx) * 0.72;
        } else if (particle.x > sceneWidth - halfSize) {
            particle.x = sceneWidth - halfSize;
            particle.vx = -Math.abs(particle.vx) * 0.72;
        }

        if (particle.y > sceneHeight + particle.size * 2) {
            removeParticle(i);
            continue;
        }

        updateParticleTransform(particle);
    }

    if (particles.length > 0) {
        animationFrame = requestAnimationFrame(animateParticles);
    } else {
        animationFrame = null;
        previousFrameTime = 0;
    }
}


/* =========================================
   DRAG AND THROW FLOWERS
========================================= */

let activeDrag = null;

flowerBurst.addEventListener("pointerdown", (event) => {

    if (event.button !== 0) return;

    const flowerElement = event.target.closest(".flower-particle");
    if (!flowerElement) return;

    const particle = particleByElement.get(flowerElement);
    if (!particle) return;

    event.preventDefault();

    const rect = scene.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;

    particle.dragging = true;
    particle.vx = 0;
    particle.vy = 0;
    particle.scale = 1;
    particle.opacity = 1;

    flowerElement.classList.add("is-dragging");

    activeDrag = {
        particle,
        rect,
        offsetX: pointerX - particle.x,
        offsetY: pointerY - particle.y,
        lastX: pointerX,
        lastY: pointerY,
        lastTime: performance.now()
    };
});

window.addEventListener("pointermove", (event) => {

    if (!activeDrag) return;

    const { particle, rect } = activeDrag;
    if (!particle.dragging) return;

    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;

    particle.x = pointerX - activeDrag.offsetX;
    particle.y = pointerY - activeDrag.offsetY;

    const now = performance.now();
    const deltaTime = Math.max((now - activeDrag.lastTime) / 1000, 0.001);

    particle.vx = (pointerX - activeDrag.lastX) / deltaTime;
    particle.vy = (pointerY - activeDrag.lastY) / deltaTime;

    activeDrag.lastX = pointerX;
    activeDrag.lastY = pointerY;
    activeDrag.lastTime = now;

    updateParticleTransform(particle);
});

function releaseDraggedFlower() {

    if (!activeDrag) return;

    const particle = activeDrag.particle;

    particle.dragging = false;
    particle.element.classList.remove("is-dragging");

    particle.vx = clamp(particle.vx, -1400, 1400);
    particle.vy = clamp(particle.vy, -1400, 1400);

    activeDrag = null;

    if (!animationFrame && particles.length > 0) {
        previousFrameTime = 0;
        animationFrame = requestAnimationFrame(animateParticles);
    }
}

window.addEventListener("pointerup", releaseDraggedFlower);
window.addEventListener("pointercancel", releaseDraggedFlower);


/* =========================================
   BOUQUET FLOWER DATA
========================================= */

const bouquetFlowerTypes = [
    { name: "Pink Garden Rose",    type: "rose",       petal: "#d96b91", light: "#f8b9ce", shadow: "#963b62", center: "#f1c477", stem: "#638b58", leaf: "#719c68" },
    { name: "Soft Pink Peony",     type: "peony",      petal: "#ed9cbd", light: "#ffcee0", shadow: "#bc6187", center: "#e9bc71", stem: "#638b58", leaf: "#79a36d" },
    { name: "Blush Tulip",         type: "tulip",      petal: "#ec8eac", light: "#ffd0df", shadow: "#b54e78", center: "#e6c078", stem: "#638b58", leaf: "#79a36d" },
    { name: "Lavender Lisianthus", type: "lisianthus", petal: "#ad8acb", light: "#e1c9f0", shadow: "#73528e", center: "#f0cb83", stem: "#638b58", leaf: "#79a36d" },
    { name: "Pink Ranunculus",     type: "ranunculus", petal: "#ed96b9", light: "#ffd2e3", shadow: "#bf5b85", center: "#e8bd70", stem: "#638b58", leaf: "#79a36d" },
    { name: "White Cosmos",        type: "cosmos",     petal: "#fff3e7", light: "#ffffff", shadow: "#dec5c7", center: "#dca64e", stem: "#638b58", leaf: "#79a36d" },
    { name: "Pink Orchid",         type: "orchid",     petal: "#d98db7", light: "#f8d3e6", shadow: "#9b527e", center: "#f4d071", stem: "#638b58", leaf: "#79a36d" },
    { name: "Coral Carnation",     type: "carnation",  petal: "#e98286", light: "#ffc0b9", shadow: "#b74b61", center: "#f0c674", stem: "#638b58", leaf: "#79a36d" }
];


/* =========================================
   BOUQUET LAYOUT
   All stems end at ONE anchor point hidden inside the paper
   wrapper, and each flower is rotated around that point, so
   the bouquet is a symmetric fan that always stays inside
   the wrapper. Stage is a fixed 280 x 190.
========================================= */

const BOUQUET_STAGE_WIDTH = 280;
const BOUQUET_STAGE_HEIGHT = 190;

const BOUQUET_ANCHOR_BOTTOM = 46;   // px from stage bottom
const BOUQUET_BASE_WIDTH = 84;      // flower width at scale 1

// Left to right. Heights alternate slightly so heads don't stack in a flat line.
const BOUQUET_SLOTS = [
    { angle: -36, scale: 0.92 },
    { angle: -26, scale: 0.97 },
    { angle: -16, scale: 0.88 },
    { angle:  -6, scale: 1.00 },
    { angle:   6, scale: 1.00 },
    { angle:  16, scale: 0.88 },
    { angle:  26, scale: 0.97 },
    { angle:  36, scale: 0.92 }
];

// Order the flowers appear: centre first, then spreading outwards.
const BOUQUET_ORDER = [3, 4, 2, 5, 1, 6, 0, 7];


/* =========================================
   SVG PETAL HELPER
========================================= */

function makeEllipsePetals(count, rx, ry, cx, cy, colors) {

    let output = "";

    for (let i = 0; i < count; i++) {

        const shade = i % 2 === 0 ? colors.light : colors.petal;

        output += `<ellipse cx="${cx}" cy="${cy - ry * 0.58}" rx="${rx}" ry="${ry}" transform="rotate(${i * (360 / count)} ${cx} ${cy})" fill="${shade}" stroke="${colors.shadow}" stroke-opacity=".18" stroke-width=".7"/>`;
    }

    return output;
}

function swapShades(colors) {
    return { ...colors, petal: colors.light, light: colors.petal };
}


/* =========================================
   FLOWER HEAD GENERATOR
========================================= */

function makeBouquetFlowerHead(flower) {

    const colors = flower;
    let layers = "";

    if (flower.type === "rose") {

        layers += makeEllipsePetals(13, 8, 19, 60, 58, colors);
        layers += makeEllipsePetals(10, 7, 15, 60, 58, swapShades(colors));

        layers += `
            <circle cx="60" cy="58" r="14" fill="${colors.shadow}"/>
            <path d="M60 46 C77 51 75 67 63 71 C48 75 42 61 51 53 C58 47 67 52 65 59" fill="none" stroke="${colors.light}" stroke-width="5" stroke-linecap="round"/>
            <path d="M60 51 C69 53 68 61 61 64" fill="none" stroke="${colors.petal}" stroke-width="3" stroke-linecap="round"/>
        `;
    }

    else if (flower.type === "peony") {

        layers += makeEllipsePetals(15, 10, 23, 60, 58, colors);
        layers += makeEllipsePetals(12, 8, 17, 60, 58, swapShades(colors));
        layers += makeEllipsePetals(9, 6, 11, 60, 58, colors);
        layers += `<circle cx="60" cy="58" r="8" fill="${colors.center}"/>`;
    }

    else if (flower.type === "tulip") {

        layers = `
            <path d="M60 87 C25 73 28 38 38 25 C49 32 55 43 60 54 C64 40 76 25 86 25 C97 51 91 74 60 87Z" fill="${colors.shadow}" opacity=".7"/>
            <path d="M60 86 C34 69 35 42 43 29 C55 38 58 53 60 68 C62 48 71 35 81 29 C91 51 84 75 60 86Z" fill="${colors.petal}"/>
            <path d="M60 85 C49 65 51 42 60 30 C70 44 72 66 60 85Z" fill="${colors.light}"/>
            <path d="M60 87 C59 66 60 44 60 31" fill="none" stroke="${colors.shadow}" stroke-opacity=".35" stroke-width="2"/>
        `;
    }

    else if (flower.type === "lisianthus") {

        layers += makeEllipsePetals(10, 10, 22, 60, 58, colors);
        layers += makeEllipsePetals(8, 8, 16, 60, 58, swapShades(colors));

        layers += `
            <circle cx="60" cy="58" r="8" fill="${colors.center}"/>
            <path d="M60 48 C73 53 70 65 60 67 C50 68 47 56 56 53" fill="none" stroke="${colors.shadow}" stroke-width="2" stroke-linecap="round"/>
        `;
    }

    else if (flower.type === "ranunculus") {

        layers += makeEllipsePetals(16, 8, 20, 60, 58, colors);
        layers += makeEllipsePetals(14, 7, 15, 60, 58, swapShades(colors));
        layers += makeEllipsePetals(10, 5, 10, 60, 58, colors);
        layers += `<circle cx="60" cy="58" r="6" fill="${colors.center}"/>`;
    }

    else if (flower.type === "cosmos") {

        layers += makeEllipsePetals(10, 7, 24, 60, 58, colors);

        layers += `
            <circle cx="60" cy="58" r="13" fill="${colors.center}"/>
            <circle cx="60" cy="58" r="8" fill="#c58c3f"/>
        `;

        for (let i = 0; i < 12; i++) {
            const angle = i * 30 * Math.PI / 180;
            layers += `<circle cx="${(60 + Math.cos(angle) * 8).toFixed(2)}" cy="${(58 + Math.sin(angle) * 8).toFixed(2)}" r="1.8" fill="#ffe6a7"/>`;
        }
    }

    else if (flower.type === "orchid") {

        layers = `
            <path d="M60 59 C39 53 31 29 43 21 C52 17 59 33 60 42 C62 29 72 16 82 23 C96 36 79 54 60 59Z" fill="${colors.petal}" stroke="${colors.shadow}" stroke-opacity=".25"/>
            <path d="M60 59 C40 57 24 68 30 82 C39 94 53 76 60 65 C67 77 82 91 91 79 C98 66 80 55 60 59Z" fill="${colors.light}" stroke="${colors.shadow}" stroke-opacity=".25"/>
            <path d="M60 58 C45 37 32 46 37 61 C42 74 54 72 60 65 C67 74 80 73 84 60 C88 45 73 38 60 58Z" fill="${colors.petal}"/>
            <path d="M60 57 C52 57 48 68 59 75 C70 68 67 58 60 57Z" fill="${colors.center}"/>
            <circle cx="60" cy="61" r="4" fill="#fff0c4"/>
        `;
    }

    else if (flower.type === "carnation") {

        layers += makeEllipsePetals(18, 7, 17, 60, 58, colors);
        layers += makeEllipsePetals(16, 6, 12, 60, 58, swapShades(colors));

        layers += `
            <circle cx="60" cy="58" r="8" fill="${colors.light}"/>
            <path d="M45 54 Q51 45 56 53 Q62 43 68 53 Q76 49 75 59" fill="none" stroke="${colors.shadow}" stroke-opacity=".45" stroke-width="2"/>
        `;
    }

    return `
        <g>
            ${layers}
            <ellipse cx="47" cy="36" rx="7" ry="12" fill="#ffffff" opacity=".16" transform="rotate(-28 47 36)"/>
        </g>
    `;
}


/* =========================================
   COMPLETE FLOWER SVG
========================================= */

function createBouquetFlowerSVG(flower, index) {

    const prefix = `bouquet${index}`;
    const head = makeBouquetFlowerHead(flower);

    return `
        <svg viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${flower.name}">

            <defs>
                <linearGradient id="${prefix}Stem" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#416d48"/>
                    <stop offset="45%" stop-color="${flower.stem}"/>
                    <stop offset="100%" stop-color="#9bb77b"/>
                </linearGradient>

                <linearGradient id="${prefix}Leaf" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#a8c98c"/>
                    <stop offset="55%" stop-color="${flower.leaf}"/>
                    <stop offset="100%" stop-color="#466f4b"/>
                </linearGradient>
            </defs>

            <path d="M60 75 C57 111 66 156 60 218" fill="none" stroke="url(#${prefix}Stem)" stroke-width="4.5" stroke-linecap="round"/>

            <path d="M59 135 C34 105 12 108 20 129 C28 150 48 151 59 135Z" fill="url(#${prefix}Leaf)"/>
            <path d="M23 121 Q42 127 58 137" fill="none" stroke="#d1e3ad" stroke-width="1.2" opacity=".65"/>

            <path d="M61 162 C81 132 105 137 97 157 C88 177 68 179 61 162Z" fill="url(#${prefix}Leaf)"/>
            <path d="M96 147 Q78 151 62 164" fill="none" stroke="#c1d99f" stroke-width="1.2" opacity=".6"/>

            <path d="M58 187 C40 170 27 181 37 195 C44 203 53 196 58 187Z" fill="url(#${prefix}Leaf)"/>

            ${head}
        </svg>
    `;
}


/* =========================================
   PETAL BURST FOR BOUQUET
========================================= */

function createBouquetPetals(x, y) {

    for (let i = 0; i < 5; i++) {

        const petal = document.createElement("span");

        petal.className = "bouquet-flying-petal";
        petal.style.left = `${x}px`;
        petal.style.top = `${y}px`;

        petal.style.setProperty("--dx", `${randomBetween(-58, 58)}px`);
        petal.style.setProperty("--dy", `${randomBetween(-70, -18)}px`);
        petal.style.setProperty("--rotation", `${randomBetween(-180, 180)}deg`);

        bouquetPetals.appendChild(petal);

        petal.addEventListener("animationend", () => petal.remove(), { once: true });
    }
}


/* =========================================
   BOUQUET CLICK SYSTEM
========================================= */

let bouquetFlowerCount = 0;

function updateBouquetStatus() {

    bouquetProgress.textContent = `${bouquetFlowerCount} / ${MAX_BOUQUET_FLOWERS} FLOWERS`;

    if (bouquetFlowerCount === 0) {

        bouquetHint.textContent = "TAP TO ADD YOUR FIRST FLOWER ♡";
        bouquetMessage.textContent = "Your bouquet is waiting to bloom. ♡";

    } else if (bouquetFlowerCount < MAX_BOUQUET_FLOWERS) {

        const remaining = MAX_BOUQUET_FLOWERS - bouquetFlowerCount;

        bouquetHint.textContent = `ADD ANOTHER FLOWER (${remaining} LEFT)`;
        bouquetMessage.textContent = "Every flower is a little reminder of my love. ♡";

    } else {

        bouquetHint.textContent = "YOUR BOUQUET IS COMPLETE ♡";
        bouquetMessage.textContent = "Eight flowers, all for you, my love. ♡";

        bouquetButton.classList.add("is-complete");
        bouquetButton.disabled = true;
    }

    if (bouquetFlowerCount > 0) bouquetMessage.classList.add("show");
}


bouquetButton.addEventListener("click", (event) => {

    event.preventDefault();
    event.stopPropagation();

    if (bouquetFlowerCount >= MAX_BOUQUET_FLOWERS) return;

    const flowerIndex = bouquetFlowerCount;
    const flowerData = bouquetFlowerTypes[flowerIndex];
    const slot = BOUQUET_SLOTS[BOUQUET_ORDER[flowerIndex]];

    const flowerWidth = BOUQUET_BASE_WIDTH * slot.scale;
    const flowerHeight = flowerWidth * (220 / 120);

    const flowerElement = document.createElement("div");

    flowerElement.className = "bouquet-revealed-flower";
    flowerElement.setAttribute("aria-label", flowerData.name);

    flowerElement.style.setProperty("--flower-bottom", `${BOUQUET_ANCHOR_BOTTOM}px`);
    flowerElement.style.setProperty("--flower-width", `${flowerWidth}px`);
    flowerElement.style.setProperty("--flower-height", `${flowerHeight}px`);
    flowerElement.style.setProperty("--flower-tilt", `${slot.angle}deg`);

    // Shorter flowers sit in front, taller ones peek out from behind.
    flowerElement.style.setProperty("--flower-depth", slot.scale < 0.95 ? "4" : "3");

    flowerElement.innerHTML = createBouquetFlowerSVG(flowerData, flowerIndex);

    bouquetFlowers.appendChild(flowerElement);

    // Where the flower head ends up (for the petal burst).
    const headDistance = flowerHeight * (162 / 220);
    const radians = slot.angle * Math.PI / 180;

    const headX = BOUQUET_STAGE_WIDTH / 2 + Math.sin(radians) * headDistance;
    const headY = (BOUQUET_STAGE_HEIGHT - BOUQUET_ANCHOR_BOTTOM) - Math.cos(radians) * headDistance;

    createBouquetPetals(headX, headY);

    bouquetFlowerCount++;
    updateBouquetStatus();
});


/* =========================================
   SCROLL ANIMATION
   Only opacity + transform are animated (both GPU friendly).
   The old blur() filter was removed: it re-rendered the whole
   letter on every scroll frame.
========================================= */

let targetScrollProgress = 0;
let displayedScrollProgress = 0;
let scrollAnimationFrame = null;


function readScrollProgress() {

    if (!pageContainer.classList.contains("scroll-enabled")) {
        targetScrollProgress = 0;
        return;
    }

    const scrollDistance = Math.max(pageContainer.scrollHeight - pageContainer.clientHeight, 1);

    targetScrollProgress = clamp(pageContainer.scrollTop / scrollDistance, 0, 1);

    if (!scrollAnimationFrame) {
        scrollAnimationFrame = requestAnimationFrame(renderScrollAnimation);
    }
}


function renderScrollAnimation() {

    const difference = targetScrollProgress - displayedScrollProgress;

    displayedScrollProgress += difference * 0.16;

    if (Math.abs(difference) < 0.0005) {
        displayedScrollProgress = targetScrollProgress;
    }

    const progress = displayedScrollProgress;


    // GREETING DISAPPEARS
    const greetingExit = easeInOut(clamp(progress / 0.38, 0, 1));

    messageContent.style.opacity = 1 - greetingExit;
    messageContent.style.transform =
        `translate3d(0, ${(-greetingExit * 43).toFixed(2)}vh, 0) scale(${(1 - greetingExit * 0.18).toFixed(3)})`;

    anniversaryMessage.style.visibility = greetingExit >= 0.995 ? "hidden" : "visible";


    // PERSONAL LETTER APPEARS
    const rawReveal = clamp((progress - 0.08) / 0.45, 0, 1);
    const letterReveal = easeInOut(rawReveal);

    const letterMove = (1 - letterReveal) * 65;
    const letterScale = letterFitScale * (0.96 + letterReveal * 0.04);

    continuationContent.style.opacity = letterReveal;
    continuationContent.style.visibility = rawReveal > 0.005 ? "visible" : "hidden";
    continuationContent.style.transform =
        `translate3d(-50%, calc(-50% + ${letterMove.toFixed(2)}px), 0) scale(${letterScale.toFixed(4)})`;


    // SCROLL CUE DISAPPEARS
    const cueFade = clamp(progress / 0.13, 0, 1);

    scrollCue.style.opacity = String(1 - cueFade);
    scrollCue.style.visibility = cueFade >= 1 ? "hidden" : "visible";


    if (Math.abs(targetScrollProgress - displayedScrollProgress) >= 0.0005) {
        scrollAnimationFrame = requestAnimationFrame(renderScrollAnimation);
    } else {
        scrollAnimationFrame = null;
    }
}


pageContainer.addEventListener("scroll", readScrollProgress, { passive: true });


/* =========================================
   SCROLL BUTTON
========================================= */

scrollCue.addEventListener("click", () => {

    if (!pageContainer.classList.contains("scroll-enabled")) return;

    pageContainer.scrollBy({
        top: window.innerHeight * 0.85,
        behavior: prefersReducedMotion ? "auto" : "smooth"
    });
});


/* =========================================
   RESIZE
========================================= */

let resizeTimer = null;

window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
        measureScene();
        fitLetterToScene();
        readScrollProgress();
    }, 120);
});


/* =========================================
   INITIAL STATE
========================================= */

updatePinDisplay();
updatePinStatus(PIN_PROMPT);
updateBouquetStatus();
fitLetterToScene();