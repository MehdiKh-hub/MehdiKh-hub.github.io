function seededRandom(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeLayer(width, height, pixelRatio) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * pixelRatio);
  canvas.height = Math.ceil(height * pixelRatio);
  const context = canvas.getContext('2d');
  context.scale(pixelRatio, pixelRatio);
  return { canvas, context };
}

function drawBuilding(ctx, lights, x, base, width, height, depth, random) {
  const roof = base - height;
  const bevel = Math.min(width * .26, 13);
  const facade = ctx.createLinearGradient(x, roof, x + width, base);
  facade.addColorStop(0, ['#301b27', '#21121a', '#120b12'][depth]);
  facade.addColorStop(1, ['#1b111b', '#110b12', '#08070b'][depth]);
  ctx.fillStyle = facade;
  ctx.fillRect(x, roof, width, height);
  ctx.fillStyle = '#04040b65';
  ctx.fillRect(x + width - bevel, roof, bevel, height);
  ctx.fillStyle = '#dd65743b';
  ctx.fillRect(x, roof, width - bevel, 1);
  ctx.fillStyle = '#09060c';
  if (random() > .53) {
    ctx.fillRect(x + width * .24, roof - 4, width * .54, 4);
  }
  if (height > 90 && random() > .45) {
    const peak = roof - 11 - random() * 29;
    const mastX = x + width * .47;
    ctx.fillRect(mastX, peak, 1.15, roof - peak);
    lights.push({x: mastX, y: peak, width: 2, color: '#ff5371', opacity: .4 + random() * .45});
  }

  const spacing = [5, 6, 8][depth];
  for (let col = x + 3; col < x + width - 3; col += spacing) {
    const shade = col > x + width - bevel ? .54 : 1;
    for (let row = roof + 6; row < base - 5; row += spacing) {
      const window = random();
      const bright = window > .94;
      ctx.globalAlpha = shade * (depth === 0 ? .4 : .78);
      ctx.fillStyle = window > .83 ? '#c23a54' : window > .62 ? '#763042' : '#c156731b';
      ctx.fillRect(col, row, spacing * .47, depth === 2 ? 2 : 1.3);
      if (bright && random() > .87) {
        lights.push({x: col, y: row, width: spacing * .45, color: '#ff6a80', opacity: .4 + random() * .45});
      }
    }
  }
  ctx.globalAlpha = 1;
}

function buildSkyline(width, height, dpr, horizon, mobile) {
  const random = seededRandom(7061);
  const skyline = makeLayer(width + 56, height, dpr);
  const towerHeights = [.42, .69, .88, .66, 1.05, .6, .76, .52, .78, 1.14, .82, .56, .91, .63, .48];
  const scale = Math.min(width * (mobile ? .51 : .21), height * .32);
  for (let depth = 0; depth < 3; depth++) {
    const {context} = skyline;
    const lights = [];
    let x = 0;
    let tower = 0;
    while (x < width + 56) {
      const size = (13 + random() * 53) * (mobile ? .68 : 1) * (1 + depth * .22);
      const towerFactor = towerHeights[tower % towerHeights.length];
      const rise = depth === 2
        ? scale * towerFactor * (.78 + random() * .28)
        : scale * (.19 + random() * .52 + depth * .12);
      const base = horizon + 3 + depth * 5 + random() * 7;
      drawBuilding(context, lights, x, base, size, rise, depth, random);
      x += size * (.77 + random() * .38);
      tower++;
    }
    for (const light of lights) {
      context.globalAlpha = light.opacity;
      context.fillStyle = light.color;
      context.fillRect(light.x, light.y, light.width, 1.6);
    }
    context.globalAlpha = 1;
  }
  return skyline.canvas;
}

function drawStarSignal(ctx, star, width, time) {
  const {x, y, code} = star;
  const radius = 4.5 + .9 * Math.sin(time * 5);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 19);
  glow.addColorStop(0, '#ffb1d0c0');
  glow.addColorStop(.24, '#ff567c70');
  glow.addColorStop(1, '#e5193700');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 19, y - 19, 38, 38);
  ctx.fillStyle = '#ffc4d8';
  ctx.fillRect(x - radius, y - .5, radius * 2, 1);
  ctx.fillRect(x - .5, y - radius, 1, radius * 2);
  ctx.fillStyle = '#fff4f8';
  ctx.fillRect(x - 1, y - 1, 2, 2);

  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillStyle = '#ffaac4';
  ctx.textAlign = x > width - 95 ? 'right' : 'left';
  ctx.fillText(code, x + (ctx.textAlign === 'right' ? -9 : 9), y - 7);
}

function drawTrails(ctx, trails, horizon, width, time, speed) {
  ctx.fillStyle = '#0a070d';
  ctx.fillRect(0, horizon + 16, width, 9);
  ctx.fillStyle = '#793046';
  ctx.fillRect(0, horizon + 16, width, 1);

  for (const trail of trails) {
    const span = width + trail.length * 2;
    const position = (trail.offset + time * trail.speed * trail.direction) % span;
    const x = (position + span) % span - trail.length;
    const y = horizon + trail.lane;
    const glow = ctx.createLinearGradient(x, y, x + trail.length, y);
    const tip = trail.white ? '#ffe4d7' : '#ff4766';
    glow.addColorStop(trail.direction > 0 ? 0 : 1, 'transparent');
    glow.addColorStop(.52, trail.white ? '#ff857d60' : '#e82e4960');
    glow.addColorStop(trail.direction > 0 ? 1 : 0, tip);
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, trail.length * (1 + speed * .013), 1.3);
  }
}

export function mountCity(canvas, signal) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = canvas.closest('.hero');
  let width, height, dpr, horizon, sky, skyline, stars, reflections, trails;
  let frame = 0, visible = true, lastTime, elapsed = 0, trafficTime = 0, speed = 0;
  let scroll = window.scrollY, previousScroll = scroll;
  let hoveredStar;

  function resize() {
    ({width, height} = canvas.getBoundingClientRect());
    if (!width || !height) return;
    const mobile = width < 660;
    dpr = Math.min(devicePixelRatio || 1, mobile ? 1.3 : 1.6);
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    horizon = height * (mobile ? .79 : .75);
    const random = seededRandom(1967);
    sky = makeLayer(width, height, dpr);
    for (let i = 0; i < (mobile ? 6500 : 14500); i++) {
      sky.context.fillStyle = random() > .52 ? '#ffa8b114' : '#03020724';
      sky.context.fillRect(random() * width, random() * height, 1 + random(), 1);
    }
    stars = Array.from({length: mobile ? 36 : 105}, () => ({
      x: random() * width, y: 62 + random() * Math.max(0, horizon * .68 - 62),
      opacity: .33 + random() * .42, size: .85 + random() * .85,
    }));
    const codes = ['0b1010', '0xC0DE', '01001101', '#a7c913f2', '01100001', '#e51937c0'];
    stars.forEach((star, index) => {
      star.code = codes[index % codes.length];
      sky.context.globalAlpha = star.opacity;
      sky.context.fillStyle = index % 4 === 0 ? '#ff8dab' : '#f9c4cb';
      sky.context.fillRect(star.x, star.y, star.size, star.size);
    });
    hoveredStar = undefined;
    reflections = Array.from({length: mobile ? 31 : 112}, () => ({
      x: random() * width, length: 10 + random() * height * .16,
      width: 1 + random() * 5, phase: random() * 7, pale: random() > .8,
    }));
    trails = Array.from({length: mobile ? 5 : 14}, () => ({
      offset: random() * width, lane: 17 + Math.floor(random() * 3) * 2.2,
      length: 15 + random() * (mobile ? 34 : 90), speed: .035 + random() * .075,
      direction: random() > .4 ? 1 : -1, white: random() > .67,
    }));
    skyline = buildSkyline(width, height, dpr, horizon, mobile);
    draw(performance.now());
    schedule();
  }

  function draw(now) {
    if (!skyline) return;
    const animated = !motion.matches;
    const delta = animated && lastTime ? Math.min(42, now - lastTime) : 0;
    lastTime = now;
    elapsed += delta;
    const time = elapsed / 1000;
    speed += (Math.min(28, Math.abs(scroll - previousScroll)) - speed) * .14;
    previousScroll = scroll;
    trafficTime += delta * (1 + speed * .045);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(sky.canvas, 0, 0, width, height);
    if (hoveredStar) drawStarSignal(ctx, hoveredStar, width, time);

    const water = ctx.createLinearGradient(0, horizon + 12, 0, height);
    water.addColorStop(0, '#1a0c15');
    water.addColorStop(.44, '#100911');
    water.addColorStop(1, '#060406');
    ctx.fillStyle = water;
    ctx.fillRect(0, horizon + 12, width, height - horizon - 12);
    for (const reflection of reflections) {
      const top = horizon + 23;
      const stretch = reflection.length * (.8 + .2 * Math.sin(time * 1.1 + reflection.phase));
      const beam = ctx.createLinearGradient(0, top, 0, top + stretch);
      beam.addColorStop(0, reflection.pale ? '#ffa2ac9c' : '#fd305676');
      beam.addColorStop(.34, '#ab294744');
      beam.addColorStop(1, '#a6264400');
      ctx.fillStyle = beam;
      ctx.fillRect(reflection.x, top, reflection.width, stretch);
    }

    ctx.drawImage(skyline, -28, 0, width + 56, height);
    drawTrails(ctx, trails, horizon, width, trafficTime, animated ? speed : 0);
  }

  function tick(now) {
    frame = 0;
    draw(now);
    schedule();
  }

  function schedule() {
    if (!frame && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
  }

  hero.addEventListener('pointermove', (event) => {
    if (!stars || !pointer.matches || event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    let nearest;
    let distance = 12 ** 2;
    for (const star of stars) {
      const squared = (star.x - x) ** 2 + (star.y - y) ** 2;
      if (squared >= distance) continue;
      distance = squared;
      nearest = star;
    }
    if (hoveredStar === nearest) return;
    hoveredStar = nearest;
    if (motion.matches) draw(performance.now());
  }, {passive: true, signal});
  const clearStar = () => {
    if (!hoveredStar) return;
    hoveredStar = undefined;
    if (motion.matches) draw(performance.now());
  };
  hero.addEventListener('pointerleave', clearStar, {signal});
  pointer.addEventListener('change', clearStar, {signal});
  const onScroll = () => {
    scroll = window.scrollY;
    clearStar();
  };
  window.addEventListener('scroll', onScroll, {passive: true, signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else schedule(); }, {signal});
  motion.addEventListener('change', () => {
    pause();
    if (motion.matches) draw(performance.now());
    else schedule();
  }, {signal});

  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else pause();
  });
  const dimensions = new ResizeObserver(resize);
  view.observe(hero);
  dimensions.observe(canvas);
  signal.addEventListener('abort', () => {
    pause();
    view.disconnect();
    dimensions.disconnect();
  }, {once: true});
}
