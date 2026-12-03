import React, { useEffect, useRef, useState } from 'react';

const stepAngle = .64;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wrap = (value, count) => ((value % count) + count) % count;

function makeCover(image, entry, aspect, panelWidth) {
  const texture = document.createElement('canvas');
  texture.width = 1000;
  texture.height = Math.round(texture.width / aspect);
  const ctx = texture.getContext('2d');
  const { width, height } = texture;
  ctx.fillStyle = '#151a23';
  ctx.fillRect(0, 0, width, height);
  if (image.complete && image.naturalWidth) {
    const cropWidth = Math.min(image.naturalWidth, image.naturalHeight * aspect);
    const cropHeight = Math.min(image.naturalHeight, image.naturalWidth / aspect);
    ctx.drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
      cropWidth, cropHeight, 0, 0, width, height);
  }
  const shade = ctx.createLinearGradient(0, height * .18, 0, height * .78);
  shade.addColorStop(0, 'transparent');
  shade.addColorStop(.46, '#080b14b8');
  shade.addColorStop(1, 'transparent');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.translate(width / 2, 0);
  ctx.letterSpacing = '6px';
  const cardFont = '"PingFang SC", "Microsoft YaHei", sans-serif';
  const reduction = 2 * width / panelWidth;
  ctx.font = '400 ' + Math.max(1, 74 - reduction) + 'px ' + cardFont;
  ctx.fillText(entry.name, 0, height * .442, width * .86);
  ctx.letterSpacing = '2px';
  ctx.font = '400 ' + Math.max(1, 31 - reduction) + 'px ' + cardFont;
  ctx.fillText(entry.summary, 0, height * .553, width * .86);
  return texture;
}

function paintGallery(ctx, width, height, images, scene) {
  const focal = width * .99;
  const radius = width * .64;
  const baseDepth = width * .66;
  const middle = height * .49;
  const hits = [];
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const center = Math.round(scene.position);
  // All image columns share a cylinder. Their projected heights vary with depth.
  for (const offset of [-2, 2, -1, 1, 0]) {
    const slot = center + offset;
    const index = wrap(slot, images.length);
    const image = images[index];
    const panelHeight = width * .57 * image.height / image.width;
    const angle = (slot - scene.position) * stepAngle + scene.yaw * .055;
    const prominence = 1 - Math.min(1, Math.abs(slot - scene.position));
    const size = Math.min(.82 + .18 * prominence + .028 * scene.zoom * prominence, (height - 36) / panelHeight);
    const brightness = clamp(1 - Math.abs(angle) * .37, .49, 1);
    const bounds = [];
    const stripCount = clamp(Math.ceil(width * .075), 48, 110);
    const sourceWidth = image.width / stripCount;
    const panelWidth = width * .57;
    const cornerRadius = Math.min(30, panelWidth / 2, panelHeight / 2);

    const project = (u) => {
      const theta = angle + (u * 2 - 1) * .314 * size;
      const scale = focal / (baseDepth + radius * (1 - Math.cos(theta)));
      const cornerX = Math.max(0, cornerRadius - Math.min(u, 1 - u) * panelWidth);
      const inset = cornerRadius - Math.sqrt(cornerRadius ** 2 - cornerX ** 2);
      const half = (panelHeight / 2 - inset) * scale / 1.5 * size;
      const y = middle + scene.pitch * 13 / (1 + Math.abs(theta));
      return { x: width / 2 + radius * Math.sin(theta) * scale, top: y - half, bottom: y + half, inset };
    };

    // Clip the projected texture as a single silhouette, independent of the image strips.
    const outline = [];
    const outlineSteps = stripCount * 2;
    let previous = project(0);
    const stripEdges = [previous];
    for (let point = 1; point <= outlineSteps; point++) {
      const next = project(point / outlineSteps);
      if (point % 2 === 0) stripEdges.push(next);
      if (next.x > previous.x) {
        if (!outline.length) outline.push(previous);
        outline.push(next);
      }
      previous = next;
    }
    if (outline.length < 2) continue;
    const silhouette = new Path2D();
    silhouette.moveTo(outline[0].x, outline[0].top);
    for (const point of outline) silhouette.lineTo(point.x, point.top);
    for (let point = outline.length - 1; point >= 0; point--) {
      silhouette.lineTo(outline[point].x, outline[point].bottom);
    }
    silhouette.closePath();

    ctx.save();
    ctx.clip(silhouette);
    for (let strip = 0; strip < stripCount; strip++) {
      const left = stripEdges[strip];
      const right = stripEdges[strip + 1];
      if (right.x > left.x && right.x > 0 && left.x < width) {
        const top = (left.top + right.top) / 2;
        const bottom = (left.bottom + right.bottom) / 2;
        const stripWidth = right.x - left.x + .65;
        const inset = (left.inset + right.inset) / panelHeight * (bottom - top);
        ctx.drawImage(image, sourceWidth * strip, 0, sourceWidth, image.height,
          left.x - .32, top - inset - 1, stripWidth, bottom - top + 2 * inset + 2);
        bounds.push([left.x, right.x, top, bottom]);
      }
    }
    if (brightness < .997) {
      ctx.fillStyle = 'rgba(8,9,11,' + (1 - brightness) + ')';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
    hits.unshift({ index, bounds });
  }
  scene.hits = hits;
}

export default function CoverGallery({ entries, media, getInitialIndex, onOpen }) {
  const stage = useRef(null);
  const canvas = useRef(null);
  const progress = useRef(null);
  const motion = useRef(null);
  const drag = useRef(null);
  const [active, setActive] = useState(getInitialIndex);
  const count = entries.length;
  const imageUrls = entries.map((entry) => media(entry.coverImage || entry.image)).join('|');
  const coverTitles = JSON.stringify(entries.map(({ name, summary, wideCover, originalCover }) => ({ name, summary, wideCover, originalCover })));

  useEffect(() => {
    const el = stage.current;
    const surface = canvas.current;
    const ctx = surface.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const titles = JSON.parse(coverTitles);
    let textures = [];
    const initialIndex = getInitialIndex();
    const images = imageUrls.split('|').map((url, index) => {
      const img = new Image();
      img.decoding = 'async';
      img.fetchPriority = index === initialIndex ? 'high' : 'low';
      img.src = url;
      return img;
    });
    let frame = 0;
    let timer = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    let needsPaint = true;
    let visible = true;
    let lastProgress;
    let lastActive = initialIndex;
    let resumeAt = performance.now() + 1600;
    const scene = { position: initialIndex, target: initialIndex, yaw: 0, pitch: 0, zoom: 0, hovered: false, pointerX: 0, pointerY: 0, hits: [] };
    motion.current = scene;

    function redraw(now) {
      frame = 0;
      const elapsed = time ? Math.min(48, now - time) : 16;
      time = now;
      const autoplay = !reduced.matches && now >= resumeAt && !drag.current && !scene.hovered
        && !el.matches(':focus-within');
      if (autoplay) {
        scene.target += elapsed / 7000;
        publishActive(Math.round(scene.target));
      }
      const ease = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 110);
      scene.position += (scene.target - scene.position) * ease;
      scene.yaw += ((reduced.matches ? 0 : scene.pointerX) - scene.yaw) * ease;
      scene.pitch += ((reduced.matches ? 0 : scene.pointerY) - scene.pitch) * ease;
      const zoomTarget = !reduced.matches && scene.hovered && !drag.current ? 1 : 0;
      scene.zoom += (zoomTarget - scene.zoom) * ease;
      const moving = Math.abs(scene.target - scene.position) + Math.abs(scene.pointerX - scene.yaw) + Math.abs(scene.pointerY - scene.pitch) + Math.abs(zoomTarget - scene.zoom);
      if (visible && width && height && (needsPaint || autoplay || moving > .001)) {
        paintGallery(ctx, width, height, textures, scene);
        needsPaint = false;
      }
      const cycle = Math.floor(scene.target / count) * count;
      const position = clamp(scene.position - cycle, 0, count - 1);
      const dashOffset = 100 - (position + 1) / count * 100;
      if (visible && dashOffset !== lastProgress) {
        progress.current.style.strokeDashoffset = String(dashOffset);
        lastProgress = dashOffset;
      }
      if (!reduced.matches) requestDraw();
      else time = 0;
    }

    function requestDraw() {
      if (!frame) frame = requestAnimationFrame(redraw);
    }
    function publishActive(index) {
      const next = wrap(index, count);
      if (next === lastActive) return;
      lastActive = next;
      setActive(next);
    }
    scene.draw = requestDraw;
    scene.settle = (index) => {
      clearTimeout(timer);
      needsPaint = true;
      resumeAt = performance.now() + 2200;
      scene.target = index;
      publishActive(index);
      requestDraw();
    };

    function restoreCover(event) {
      if (!event.persisted) return;
      const index = getInitialIndex();
      scene.position = index;
      scene.settle(index);
    }

    function resize() {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      if (width && height) ctx.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0);
      refreshTextures();
    }

    function refreshTextures(event) {
      if (!width || !height) return;
      const aspect = .57 * width / Math.min(height * .94, width * .64);
      function makeTexture(image, index) {
        const title = titles[index];
        const ratio = title.originalCover && image.naturalHeight
          ? image.naturalWidth / image.naturalHeight
          : aspect;
        return makeCover(image, title,
          title.wideCover ? Math.max(ratio, 2.1) : ratio, .57 * width);
      }
      if (event && textures.length) {
        const index = images.indexOf(event.currentTarget);
        textures[index] = makeTexture(images[index], index);
      } else {
        textures = images.map(makeTexture);
      }
      const firstCover = textures[0];
      const restHeight = width * .57 * firstCover.height / firstCover.width;
      const arc = progress.current.ownerSVGElement;
      arc.style.top = height * .49 + restHeight / 2 - 14 + 'px';
      arc.style.visibility = 'visible';
      needsPaint = true;
      requestDraw();
    }

    function wheel(event) {
      if (event.ctrlKey || drag.current) return;
      const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
      const cycle = Math.floor(scene.target / count) * count;
      const last = cycle + count - 1;
      if (!delta || (delta < 0 && scene.target <= cycle) || (delta > 0 && scene.target >= last)) return;
      event.preventDefault();
      resumeAt = performance.now() + 2200;
      clearTimeout(timer);
      scene.target = clamp(scene.target + delta / 175, cycle, last);
      requestDraw();
      timer = setTimeout(() => scene.settle(Math.round(scene.target)), 145);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      needsPaint = true;
      requestDraw();
    });
    visibility.observe(surface);
    images.forEach((image) => image.addEventListener('load', refreshTextures));
    el.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('pageshow', restoreCover);
    reduced.addEventListener('change', requestDraw);
    return () => {
      observer.disconnect();
      visibility.disconnect();
      el.removeEventListener('wheel', wheel);
      window.removeEventListener('pageshow', restoreCover);
      reduced.removeEventListener('change', requestDraw);
      images.forEach((image) => image.removeEventListener('load', refreshTextures));
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [count, imageUrls, coverTitles, getInitialIndex]);

  function step(direction) {
    const scene = motion.current;
    if (scene) scene.settle(Math.round(scene.target) + direction);
  }

  function move(event) {
    const scene = motion.current;
    if (!scene) return;
    const rect = canvas.current.getBoundingClientRect();
    if (event.pointerType === 'mouse') {
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const center = scene.hits[0];
      scene.hovered = Boolean(center?.bounds.some(([left, right, top, bottom]) => x >= left && x <= right && y >= top && y <= bottom));
      scene.pointerX = clamp(2 * (event.clientX - rect.left) / rect.width - 1, -1, 1);
      scene.pointerY = clamp(2 * (event.clientY - rect.top) / rect.height - 1, -1, 1);
    }
    const gesture = drag.current;
    if (gesture?.id === event.pointerId) {
      const dx = event.clientX - gesture.x;
      if (Math.abs(dx) >= 8) gesture.moved = true;
      if (gesture.moved) scene.target = gesture.start - dx / Math.max(155, rect.width * .26);
    }
    scene.draw();
  }

  function end(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    const scene = motion.current;
    if (gesture.moved) {
      const shift = scene.target - gesture.start;
      const origin = Math.round(gesture.start);
      scene.settle(event.type === 'pointercancel' ? origin : origin + (Math.abs(shift) > .12 ? Math.sign(shift) * Math.max(1, Math.round(Math.abs(shift))) : 0));
      return;
    }
    if (event.type === 'pointercancel') return;
    const rect = canvas.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const hit = scene.hits.find(({ bounds }) => bounds.some(([left, right, top, bottom]) => x >= left && x <= right && y >= top && y <= bottom));
    if (hit) onOpen(entries[hit.index]);
  }

  return (
    <section className="cover" id="home" aria-labelledby="cover-title">
      <div className="shell cover-heading">
        <p className="label">2024 — 2026</p>
      </div>
      <div className="cover-stage" ref={stage} aria-label="作品与实习展廊">
        <canvas ref={canvas} className="cover-canvas" aria-hidden="true"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0 || !motion.current) return;
            const scene = motion.current;
            scene.settle(Math.round(scene.target));
            drag.current = { id: event.pointerId, start: scene.target, x: event.clientX, moved: false };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          onPointerLeave={() => {
            const scene = motion.current;
            if (!scene) return;
            scene.pointerX = 0;
            scene.pointerY = 0;
            scene.hovered = false;
            scene.draw();
          }} />
        <svg className="cover-progress" viewBox="0 0 132 24" role="progressbar"
          aria-label="轮播进度" aria-valuemin={1} aria-valuemax={count} aria-valuenow={active + 1}>
          <path d="M3 21 Q66 -13 129 21" />
          <path ref={progress} className="cover-progress-fill" d="M3 21 Q66 -13 129 21" pathLength="100" />
        </svg>
        <div className="cover-meta">
        <button className="cover-title-button" type="button" onClick={() => onOpen(entries[active])}
          onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            step(event.key === 'ArrowRight' ? 1 : -1);
          }}
          aria-label={'查看详情：' + entries[active].name}>
          <strong>{entries[active].name}</strong>
          <span>{entries[active].summary}</span>
        </button>
        </div>
      </div>
    </section>
  );
}


