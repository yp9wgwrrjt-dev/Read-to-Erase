
const text = `RAW SENTIMENTAL ESSENTIAL CRISPY ROMANTIC CLEAN DIRTY STRONG PINK Good-bye Lil Wayne voice got me trippin like roblox ma outfit is so drippin so ain't no going nowhere till you get it twice well, no i can't be here takin' u years to understand codes i'm playing like GTA you play games, you know what i'm saying? to be slow to be slow you have it in DNA click restart my darlin and no see on the other side cus me gone darlin you know thas has be right goodbye darlin good - bye`;

const container = document.getElementById("container");

const settings = {
  minFontSize: 20,
  maxFontSize: 130,

  minWeight: 100,
  maxWeight: 900,

  minScaleX: 0.4,
  maxScaleX: 1.5,

  minScaleY: 0.7,
  maxScaleY: 2,

  targetSize: 45,
  targetWeight: 500,

  radius: 150,
  eraseDelay: 1800,
  animationSpeed: 0.12
};

let letters = [];
let mouse = { x: -1000, y: -1000 };
let animationId = null;
let generation = 0;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function randomColor() {
  return `rgb(
    ${Math.floor(random(0, 255))},
    ${Math.floor(random(0, 255))},
    ${Math.floor(random(0, 255))}
  )`;
}

function createPoem() {
  generation++;
  const currentGeneration = generation;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
  }

  letters.forEach(item => {
    clearTimeout(item.eraseTimer);
  });

  container.innerHTML = "";
  letters = [];

  Array.from(text).forEach(character => {

    if (character === " ") {
      const space = document.createElement("span");
      space.className = "space";
      container.appendChild(space);
      return;
    }

    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = character;

    const originalSize = random(
      settings.minFontSize,
      settings.maxFontSize
    );

    const originalWeight = random(
      settings.minWeight,
      settings.maxWeight
    );

    const scaleX = random(
      settings.minScaleX,
      settings.maxScaleX
    );

    const scaleY = random(
      settings.minScaleY,
      settings.maxScaleY
    );

    const originalColor = randomColor();

    // Fixed font size
    letter.style.fontSize = settings.targetSize + "px";

    // Fixed font weight to prevent layout changes
    letter.style.fontVariationSettings =
      `"wght" ${settings.targetWeight}`;

    // Simulate original size using transform
    const sizeRatio = originalSize / settings.targetSize;

    const originalTransformX = sizeRatio * scaleX;
    const originalTransformY = sizeRatio * scaleY;

    letter.style.transform =
      `scale(${originalTransformX}, ${originalTransformY})`;

    letter.style.color = originalColor;

    container.appendChild(letter);

    const item = {
      element: letter,
      originalTransformX,
      originalTransformY,
      originalColor,
      amount: 0,
      touched: false,
      erased: false,
      eraseTimer: null
    };

    letters.push(item);

    letter.addEventListener("click", () => {
      revealLetter(item, currentGeneration);
    });

  });

  animate(currentGeneration);
}

function revealLetter(item, currentGeneration) {
  if (item.touched || item.erased) return;

  item.touched = true;

  item.eraseTimer = setTimeout(() => {
    if (currentGeneration !== generation) return;

    item.erased = true;
    item.element.classList.add("erased");
  }, settings.eraseDelay);
}

function animate(currentGeneration) {
  if (currentGeneration !== generation) return;

  letters.forEach(item => {
    if (item.erased) return;

    const rect = item.element.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distance = Math.hypot(
      mouse.x - centerX,
      mouse.y - centerY
    );

    const influence = Math.max(
      0,
      1 - distance / settings.radius
    );

    item.amount +=
      (influence - item.amount) *
      settings.animationSpeed;

    // Smooth interpolation
    const scaleX =
      item.originalTransformX +
      (1 - item.originalTransformX) * item.amount;

    const scaleY =
      item.originalTransformY +
      (1 - item.originalTransformY) * item.amount;

    item.element.style.transform =
      `scale(${scaleX}, ${scaleY})`;

    if (influence > 0.15) {
      revealLetter(item, currentGeneration);
    }

    if (item.amount > 0.15) {
      item.element.style.color = "white";
    } else {
      item.element.style.color = item.originalColor;
    }
  });

  animationId = requestAnimationFrame(
    () => animate(currentGeneration)
  );
}

window.addEventListener("pointermove", event => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

window.addEventListener("pointerleave", () => {
  mouse.x = -1000;
  mouse.y = -1000;
});

document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "r") {
    createPoem();
  }
});

createPoem();
