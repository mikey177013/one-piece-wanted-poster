// Browser/Canvas port of the Python `wantedposter.py` generator.
// Implements the same layout constants, alignment logic, kerning behavior,
// and texture-as-fill rendering using the HTML5 Canvas API.

const ASSET_BASE = '/assets/images/';
const FONT_BASE = '/assets/fonts/';

// ---------- Layout constants (mirrors wantedposter.py) ----------
const PORTRAIT_BOX_START_X = 73;
const PORTRAIT_BOX_START_Y = 238;
const PORTRAIT_BOX_W = 640;
const PORTRAIT_BOX_H = 464;

const NAME_FONT_SIZE = 150;
const NAME_MAX_W = 595;
const NAME_H = 109;
const NAME_START_X = 95;
const NAME_START_Y = 802;
const NAME_MAX_KERN = 65;
const NAME_OPTIMAL_MAX_LENGTH = 16;
const NAME_SPACE_SUB_MIN_LENGTH = 14;
const NAME_SPACE_SUB_CHAR = '\u2022';

const BELLY_FONT_SIZE = 37;
const BELLY_MAX_W = 522;
const BELLY_H = 35;
const BELLY_START_X = 150;
const BELLY_START_Y = 952;
const BELLY_MAX_KERN = 30;

const CAPTURE_CONDITION_START_X = 0;
const CAPTURE_CONDITION_START_Y = 724;
const STAMP_START_X = 0;
const STAMP_START_Y = 100;

const COMPONENT_NAME = 1;
const COMPONENT_BELLY = 2;

// ---------- Asset paths (served from /public) ----------
const ASSETS = {
  template: ASSET_BASE + 'template.png',
  noPortrait: ASSET_BASE + 'no_portrait.jpg',
  texturePortrait: ASSET_BASE + 'texture_portrait.jpg',
  textureName: ASSET_BASE + 'texture_name.jpg',
  textureBelly: ASSET_BASE + 'texture_belly.jpg',
  captureDeadOrAlive: ASSET_BASE + 'dead_or_alive.jpg',
  captureOnlyDead: ASSET_BASE + 'only_dead.jpg',
  captureOnlyAlive: ASSET_BASE + 'only_alive.jpg',
  effectFrost: ASSET_BASE + 'effect_frost.png',
  effectLightning: ASSET_BASE + 'effect_lightning.png',
  stampWarlord: ASSET_BASE + 'stamp_warlord.png',
  stampDoNotEngage: ASSET_BASE + 'stamp_do_not_engage.png',
  stampFleeOnSight: ASSET_BASE + 'stamp_flee_on_sight.png',
};

// ---------- Public enums ----------
export const HorizontalAlignment = Object.freeze({
  LEFT: 'LEFT',
  CENTER: 'CENTER',
  RIGHT: 'RIGHT',
});

export const VerticalAlignment = Object.freeze({
  TOP: 'TOP',
  CENTER: 'CENTER',
  BOTTOM: 'BOTTOM',
});

export const CaptureCondition = Object.freeze({
  DEAD_OR_ALIVE: 'DEAD_OR_ALIVE',
  ONLY_DEAD: 'ONLY_DEAD',
  ONLY_ALIVE: 'ONLY_ALIVE',
});

export const Effect = Object.freeze({
  FROST: 'FROST',
  LIGHTNING: 'LIGHTNING',
});

export const Stamp = Object.freeze({
  WARLORD: 'WARLORD',
  DO_NOT_ENGAGE: 'DO_NOT_ENGAGE',
  FLEE_ON_SIGHT: 'FLEE_ON_SIGHT',
});

const EFFECT_PATHS = {
  [Effect.FROST]: ASSETS.effectFrost,
  [Effect.LIGHTNING]: ASSETS.effectLightning,
};

const STAMP_PATHS = {
  [Stamp.WARLORD]: ASSETS.stampWarlord,
  [Stamp.DO_NOT_ENGAGE]: ASSETS.stampDoNotEngage,
  [Stamp.FLEE_ON_SIGHT]: ASSETS.stampFleeOnSight,
};

const CAPTURE_CONDITION_PATHS = {
  [CaptureCondition.DEAD_OR_ALIVE]: ASSETS.captureDeadOrAlive,
  [CaptureCondition.ONLY_DEAD]: ASSETS.captureOnlyDead,
  [CaptureCondition.ONLY_ALIVE]: ASSETS.captureOnlyAlive,
};

// ---------- Helpers ----------
const imageCache = new Map();

function loadImage(src) {
  if (!src) return Promise.reject(new Error('No image src'));
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    // Setting crossOrigin lets the canvas remain untainted even for blob/data URLs.
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Lightweight unidecode: strip combining diacritics. Sufficient for most
// names; characters that have no ASCII fallback are kept as-is.
function unidecodeLite(str) {
  if (!str) return '';
  try {
    return str.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  } catch {
    return str;
  }
}

// ---------- Font loading ----------
let fontsLoadedPromise = null;

export function ensureFontsLoaded() {
  if (fontsLoadedPromise) return fontsLoadedPromise;
  fontsLoadedPromise = (async () => {
    if (typeof FontFace === 'undefined' || !document.fonts) return;
    const playfair = new FontFace(
      'PlayfairDisplayBold',
      `url(${FONT_BASE}PlayfairDisplay-Bold.ttf) format("truetype")`,
      { weight: '700', style: 'normal' }
    );
    const lilly = new FontFace(
      'LillyBelly',
      `url(${FONT_BASE}Lilly__.ttf) format("truetype")`,
      { weight: '400', style: 'normal' }
    );
    const loaded = await Promise.allSettled([playfair.load(), lilly.load()]);
    loaded.forEach((r) => {
      if (r.status === 'fulfilled') document.fonts.add(r.value);
    });
    try {
      await document.fonts.ready;
    } catch {
      /* noop */
    }
  })();
  return fontsLoadedPromise;
}

// ---------- Name helpers (mirrors Python __get_full_name / __get_bounty_poster_name) ----------
function getFullName(firstName, lastName, maxLength) {
  const first = unidecodeLite(firstName || '').toUpperCase().trim();
  const last = unidecodeLite(lastName || '').toUpperCase().trim();
  let fullName = `${last} ${first}`.trim();

  if (maxLength == null || fullName.length <= maxLength) return fullName;

  fullName = first;
  if (fullName.length <= maxLength) return fullName;

  const parts = fullName.split(' ');
  let result = '';
  for (const part of parts) {
    if ((result + ' ' + part).length > maxLength) {
      return fullName;
    }
    result += ' ' + part;
  }

  fullName = result.length === 0 ? parts[0] : result;
  if (fullName.length <= maxLength) return fullName;

  fullName = fullName.slice(0, maxLength - 2) + '.';
  return fullName;
}

function getPosterName(firstName, lastName, maxLength, useSpaceSub) {
  let fullName = getFullName(firstName, lastName, maxLength);
  if (useSpaceSub) {
    if (fullName.length >= NAME_SPACE_SUB_MIN_LENGTH || fullName.includes('D.')) {
      fullName = fullName.split(' ').join(NAME_SPACE_SUB_CHAR);
    }
    fullName = fullName.split('D.').join('D');
  }
  return fullName;
}

// ---------- Portrait alignment & resize (mirrors Python helpers) ----------
function resizePortrait(img) {
  const portraitWidth = img.naturalWidth || img.width;
  const portraitHeight = img.naturalHeight || img.height;
  const boxAspect = PORTRAIT_BOX_W / PORTRAIT_BOX_H;
  const portraitAspect = portraitWidth / portraitHeight;

  let newWidth;
  let newHeight;
  if (portraitAspect < boxAspect) {
    newWidth = PORTRAIT_BOX_W;
    newHeight = Math.round(newWidth / portraitAspect);
  } else if (portraitAspect > boxAspect) {
    newHeight = PORTRAIT_BOX_H;
    newWidth = Math.round(newHeight * portraitAspect);
  } else {
    newWidth = PORTRAIT_BOX_W;
    newHeight = PORTRAIT_BOX_H;
  }
  return { newWidth, newHeight };
}

function alignImage(width, height, vertical, horizontal) {
  let x;
  if (horizontal === HorizontalAlignment.LEFT) {
    x = PORTRAIT_BOX_START_X;
  } else if (horizontal === HorizontalAlignment.CENTER) {
    x = Math.round((PORTRAIT_BOX_W - width) / 2) + PORTRAIT_BOX_START_X;
  } else {
    x = PORTRAIT_BOX_W - width + PORTRAIT_BOX_START_X;
  }

  let y;
  if (vertical === VerticalAlignment.TOP) {
    y = PORTRAIT_BOX_START_Y;
  } else if (vertical === VerticalAlignment.CENTER) {
    y = Math.round((PORTRAIT_BOX_H - height) / 2) + PORTRAIT_BOX_START_Y;
  } else {
    y = PORTRAIT_BOX_H - height + PORTRAIT_BOX_START_Y;
  }
  return { x, y };
}

// ---------- Text component (name / belly) ----------
async function getPosterComponent(text, type) {
  const isName = type === COMPONENT_NAME;
  const texturePath = isName ? ASSETS.textureName : ASSETS.textureBelly;
  const fontFamily = isName ? 'PlayfairDisplayBold' : 'LillyBelly';
  const fontSize = isName ? NAME_FONT_SIZE : BELLY_FONT_SIZE;
  const maxW = isName ? NAME_MAX_W : BELLY_MAX_W;
  const maxKern = isName ? NAME_MAX_KERN : BELLY_MAX_KERN;
  let xPos = isName ? NAME_START_X : BELLY_START_X;
  const boxH = isName ? NAME_H : BELLY_H;

  const texture = await loadImage(texturePath);
  const textureW = texture.naturalWidth;
  const textureH = texture.naturalHeight;

  // Build an alpha (mask) canvas the same size as the texture.
  let alphaCanvas = makeCanvas(textureW, textureH);
  let actx = alphaCanvas.getContext('2d');
  const fontSpec = `${fontSize}px "${fontFamily}", "Times New Roman", serif`;
  actx.font = fontSpec;
  actx.fillStyle = '#ffffff';
  actx.textBaseline = 'alphabetic';

  const measure = (ctx, s) => ctx.measureText(s).width;
  let textW = measure(actx, text);
  let shouldScale = false;

  if (textW < maxW) {
    const widthDiff = maxW - textW;
    let kern;
    if (text.length > 1) kern = Math.floor(widthDiff / (text.length - 1));
    else kern = Math.floor(widthDiff / Math.max(text.length, 1));

    if (kern > maxKern) {
      kern = maxKern;
      xPos += Math.floor(maxW / 2 - (textW + kern * (text.length - 1)) / 2);
    }

    actx.textAlign = 'left';
    let cursor = xPos;
    for (const ch of text) {
      actx.fillText(ch, cursor, boxH);
      cursor += measure(actx, ch) + kern;
    }
  } else {
    if (textW > maxW) {
      const newW = Math.round((textW * textureW) / maxW);
      alphaCanvas = makeCanvas(newW, textureH);
      actx = alphaCanvas.getContext('2d');
      actx.font = fontSpec;
      actx.fillStyle = '#ffffff';
      actx.textBaseline = 'alphabetic';
      shouldScale = true;
    }
    actx.textAlign = 'center';
    actx.fillText(text, Math.round(alphaCanvas.width / 2), boxH);
  }

  // Compose: texture masked by the alpha we just rendered.
  const out = makeCanvas(textureW, textureH);
  const octx = out.getContext('2d');
  octx.drawImage(texture, 0, 0, textureW, textureH);
  octx.globalCompositeOperation = 'destination-in';
  // If the alpha canvas was widened to fit oversized text, scale it back down.
  octx.drawImage(
    shouldScale ? alphaCanvas : alphaCanvas,
    0,
    0,
    alphaCanvas.width,
    alphaCanvas.height,
    0,
    0,
    textureW,
    textureH
  );
  octx.globalCompositeOperation = 'source-over';

  return out;
}

// ---------- Public API ----------
/**
 * Generate a wanted poster as an HTMLCanvasElement.
 * Options mirror the Python WantedPoster.generate signature.
 */
export async function generatePoster(options = {}) {
  const {
    portrait = null,
    firstName = '',
    lastName = '',
    bounty = 0,
    portraitHorizontalAlign = HorizontalAlignment.CENTER,
    portraitVerticalAlign = VerticalAlignment.CENTER,
    shouldMakePortraitTransparent = false,
    portraitTransparencyValue = 200, // 0-255
    fullNameMaxLength = NAME_OPTIMAL_MAX_LENGTH,
    useSpaceSub = true,
    captureCondition = CaptureCondition.DEAD_OR_ALIVE,
    effects = [],
    stamp = null,
  } = options;

  await ensureFontsLoaded();

  // Resolve effective portrait source
  let portraitSrc = portrait;
  let hAlign = portraitHorizontalAlign;
  let vAlign = portraitVerticalAlign;
  let transparent = shouldMakePortraitTransparent;
  if (!portraitSrc) {
    portraitSrc = ASSETS.noPortrait;
    hAlign = HorizontalAlignment.CENTER;
    vAlign = VerticalAlignment.CENTER;
    transparent = false;
  }

  const captureConditionPath =
    CAPTURE_CONDITION_PATHS[captureCondition] || ASSETS.captureDeadOrAlive;

  // Load all base assets in parallel.
  const [template, texturePortrait, captureImage, portraitImage] = await Promise.all([
    loadImage(ASSETS.template),
    loadImage(ASSETS.texturePortrait),
    loadImage(captureConditionPath),
    loadImage(portraitSrc),
  ]);

  const W = template.naturalWidth;
  const H = template.naturalHeight;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // Black background then portrait texture in the portrait box area.
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(
    texturePortrait,
    PORTRAIT_BOX_START_X,
    PORTRAIT_BOX_START_Y,
    texturePortrait.naturalWidth,
    texturePortrait.naturalHeight
  );

  // Resize and align portrait
  const { newWidth, newHeight } = resizePortrait(portraitImage);
  const { x: px, y: py } = alignImage(newWidth, newHeight, vAlign, hAlign);

  // Clip to portrait box so oversized portraits don't leak outside.
  ctx.save();
  ctx.beginPath();
  ctx.rect(PORTRAIT_BOX_START_X, PORTRAIT_BOX_START_Y, PORTRAIT_BOX_W, PORTRAIT_BOX_H);
  ctx.clip();
  if (transparent) {
    ctx.globalAlpha = Math.max(0, Math.min(1, portraitTransparencyValue / 255));
  }
  ctx.drawImage(portraitImage, px, py, newWidth, newHeight);
  ctx.globalAlpha = 1;
  ctx.restore();

  // Draw the poster template overlay on top.
  ctx.drawImage(template, 0, 0, W, H);

  // Draw capture condition strip.
  ctx.drawImage(
    captureImage,
    CAPTURE_CONDITION_START_X,
    CAPTURE_CONDITION_START_Y,
    captureImage.naturalWidth,
    captureImage.naturalHeight
  );

  // Name component
  const fullName = getPosterName(firstName, lastName, fullNameMaxLength, useSpaceSub);
  const nameComponent = await getPosterComponent(fullName, COMPONENT_NAME);
  ctx.drawImage(nameComponent, 0, NAME_START_Y);

  // Belly component
  const bountyText = `${Number(bounty || 0).toLocaleString('en-US')}-`;
  const bellyComponent = await getPosterComponent(bountyText, COMPONENT_BELLY);
  ctx.drawImage(bellyComponent, 0, BELLY_START_Y);

  // Stamp
  if (stamp && STAMP_PATHS[stamp]) {
    try {
      const stampImg = await loadImage(STAMP_PATHS[stamp]);
      ctx.drawImage(stampImg, STAMP_START_X, STAMP_START_Y);
    } catch {
      /* ignore missing stamp */
    }
  }

  // Effects
  if (Array.isArray(effects)) {
    for (const eff of effects) {
      const path = EFFECT_PATHS[eff];
      if (!path) continue;
      try {
        const effImg = await loadImage(path);
        ctx.drawImage(effImg, 0, 0, W, H);
      } catch {
        /* ignore missing effect */
      }
    }
  }

  return canvas;
}

/**
 * Convert a canvas to a blob URL. Returns a string URL.
 */
export function canvasToBlobUrl(canvas, type = 'image/jpeg', quality = 0.95) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof canvas.toBlob !== 'function') {
      reject(new Error('Invalid canvas'));
      return;
    }
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas conversion failed'));
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      type,
      quality
    );
  });
}

export default {
  generatePoster,
  canvasToBlobUrl,
  ensureFontsLoaded,
  HorizontalAlignment,
  VerticalAlignment,
  CaptureCondition,
  Effect,
  Stamp,
};
