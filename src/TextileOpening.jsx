import React, { useEffect, useRef, useState } from 'react';
import './textile-opening.css';

const introHeight = 1726;
const textBands = [[565, 663], [700, 910], [936, 1003], [1156, 1355], [1438, 1538]];
const marketCards = [
  [200, 588, 628, 201, 'pill'],
  [1060, 588, 888, 201, 'pill'],
  [2180, 588, 540, 201, 'pill'],
  [2952, 588, 687, 201, 'pill'],
  [200, 928, 1056, 221],
  [1392, 928, 1056, 221],
  [2584, 928, 1056, 221],
  [200, 1288, 3440, 221],
];
const objectiveColumns = [[182, 1056], [1374, 2248]];
const objectiveRows = [426, 792, 1158, 1524];
const visualDetails = [
  [304, 372, 698, 948, 60],
  [1134, 372, 698, 440, 60],
  [1134, 880, 698, 440, 60],
  [2166, 344, 336, 336, 0],
];
const strategyCards = [
  ...[714, 1730, 2748].map((left) => [left, 924, 900, 168]),
  ...[1172, 1558, 1944].flatMap((top, row) => [
    [row === 0 ? 204 : 208, top, 392, 306],
    ...[row === 0 ? 714 : 716, row === 0 ? 1730 : 1732, 2748].map((left) => [left, top, 900, 306]),
  ]),
];

function useTextileVisibility(onExit, rootMargin = '0px 0px -10% 0px') {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!('IntersectionObserver' in window)) {
      element.setAttribute('data-entered', '');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.toggleAttribute('data-entered-from-above', entry.boundingClientRect.top < 0);
      } else {
        element.removeAttribute('data-entered-from-above');
      }
      element.toggleAttribute('data-entered', entry.isIntersecting);
      if (!entry.isIntersecting) onExit?.(false);
    }, { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [onExit, rootMargin]);

  return ref;
}

function TextileJourney({ media }) {
  const [revealed, setRevealed] = useState(false);
  const panel = useTextileVisibility(setRevealed);
  const image = media('textile-journey.png');

  return (
    <section ref={panel} className="case-chapter textile-journey-panel" aria-label="用户旅程地图">
      <figure className="case-figure">
        <div className="textile-journey" data-revealed={revealed ? '' : undefined}>
          <img className="project-art" src={image} width="3840" height="2600" alt="" loading="lazy" />
          <div className="textile-journey-chart">
            {revealed && (
              <img className="textile-journey-art" src={media('textile-journey-chart.png')} width="1588" height="863"
                alt="布艺爱好者在计划学习、搜集资料、准备材料、学习制作及保存分享过程中的行为、情绪和需求。" />
            )}
          </div>
          <button type="button" className="textile-journey-trigger" aria-expanded={revealed}
            aria-label={revealed ? '用户旅程地图已展开' : '展开用户旅程地图'}
            onClick={() => setRevealed(true)} />
        </div>
      </figure>
    </section>
  );
}

function TextileObjectives({ media }) {
  const panel = useTextileVisibility();
  const profile = useTextileVisibility();

  return (
    <div className="textile-objective-stack">
      <figure ref={panel} className="case-figure textile-objective">
        <img className="project-art" src={media('textile-objective-background.png')} width="3840" height="1990"
          alt="产品目标。让非遗布艺文化看得见、学得会、传得开，兼顾学术性、传播性、教学性和商业性。" />
        {objectiveColumns.map(([left, width]) => (
          <div key={left} className="textile-objective-column" aria-hidden="true">
            {objectiveRows.map((top) => (
              <span key={top} className="textile-market-card textile-objective-card" style={{
                left: left / 3840 * 100 + '%',
                top: top / 1990 * 100 + '%',
                width: width / 3840 * 100 + '%',
                height: 231 / 1990 * 100 + '%',
                borderRadius: `${62 / width * 100}% / ${62 / 231 * 100}%`,
                backgroundImage: `url("${media('textile-product-objective.png')}")`,
                backgroundSize: `${3840 / width * 100}% ${1990 / 231 * 100}%`,
                backgroundPosition: `${left / (3840 - width) * 100}% ${top / (1990 - 231) * 100}%`,
              }} />
            ))}
          </div>
        ))}
      </figure>
      <figure ref={profile} className="case-figure textile-profile">
        <img className="project-art" src={media('textile-user-profile.png')} width="3840" height="2448"
          alt="用户画像。布艺爱好者、布艺传承人和布艺小白的核心特征、需求、痛点与设计策略。" />
      </figure>
    </div>
  );
}

const bookSpreads = [
  ['扎染技法介绍', 344, 596, 1050, 1070], ['制作过程介绍', 1156, 592, 1864, 1066],
  ['制作工具介绍', 1964, 596, 2668, 1069], ['AR视频扫描观看（扎染）', 2776, 596, 3482, 1069],
  ['苏绣文化介绍', 343, 1214, 1049, 1686], ['苏绣技法介绍', 1150, 1214, 1857, 1686],
  ['传承意义介绍', 1970, 1214, 2668, 1686], ['AR视频扫描观看（苏绣）', 2776, 1214, 3482, 1686],
  ['宝相花纹样', 344, 1818, 1050, 2287], ['牡丹花纹样', 1150, 1818, 1857, 2287],
  ['荷花纹样', 1970, 1818, 2668, 2287], ['卷草花纹样', 2776, 1808, 3494, 2287],
];

function TextileBookArt({ media }) {
  const [selected, setSelected] = useState(null);
  const panel = useRef(null);
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const dialog = useRef(null);
  const thumbnail = useRef(null);
  const opening = useRef(null);
  const closing = useRef(false);

  useEffect(() => {
    const listeners = new AbortController();
    const navigation = document.querySelector('.topbar-project');
    let hasEntered = false;
    let frame = 0;

    function checkVisibility() {
      frame = 0;
      const { top, bottom, height } = panel.current.getBoundingClientRect();
      const viewportTop = Math.max(0, navigation?.getBoundingClientRect().bottom ?? 0);
      const viewportBottom = document.documentElement.clientHeight;
      if (hasEntered) {
        if (!dialog.current.open && (bottom <= viewportTop || top >= viewportBottom)) {
          hasEntered = false;
          setEntered(false);
          setReady(false);
        }
        return;
      }
      const availableHeight = viewportBottom - viewportTop;
      const center = top + height / 2;
      const isVisible = height > availableHeight
        ? top <= viewportTop + 1 && center >= viewportTop && center <= viewportBottom
        : top >= viewportTop - 1 && bottom <= viewportBottom + 1;
      if (height <= 0 || availableHeight <= 0 || !isVisible) return;

      hasEntered = true;
      setEntered(true);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReady(true);
    }

    function scheduleVisibilityCheck() {
      if (!frame) frame = requestAnimationFrame(checkVisibility);
    }

    window.addEventListener('scroll', scheduleVisibilityCheck, { passive: true, signal: listeners.signal });
    window.addEventListener('resize', scheduleVisibilityCheck, { signal: listeners.signal });
    checkVisibility();
    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  function spreadStyle(spread, isThumbnail = false) {
    const [, left, top, right, bottom] = spread;
    const index = bookSpreads.indexOf(spread);
    const width = right - left;
    const height = bottom - top;
    return {
      ...(isThumbnail && {
        left: `${left / 3840 * 100}%`,
        top: `${top / 2600 * 100}%`,
        width: `${width / 3840 * 100}%`,
        '--deal-delay': `${index * 105}ms`,
        '--stack-x': `${(1920 + (index - 5.5) * 13 - (left + right) / 2) / width * 100}%`,
        '--stack-y': `${(1080 + (index - 5.5) * 22 - (top + bottom) / 2) / height * 100}%`,
      }),
      aspectRatio: `${width} / ${height}`,
      backgroundImage: `url("${media(`textile-book-spread-${String(index + 1).padStart(2, '0')}.png`)}")`,
      backgroundSize: '100% 100%',
    };
  }

  function animateSpread(reverse) {
    const preview = dialog.current.querySelector('button');
    const origin = thumbnail.current.getBoundingClientRect();
    const target = preview.getBoundingClientRect();
    const offset = `translate(${origin.left - target.left}px, ${origin.top - target.top}px) scale(${origin.width / target.width})`;
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320;
    return preview.animate([{ transform: offset }, { transform: 'none' }], {
      duration, direction: reverse ? 'reverse' : 'normal', easing: 'ease-in-out', fill: 'both',
    });
  }

  useEffect(() => {
    if (!selected) return;
    const modal = dialog.current;
    modal.showModal();
    opening.current = animateSpread(false);
  }, [selected]);

  async function closePreview() {
    if (closing.current || !dialog.current.open) return;
    closing.current = true;
    const animation = opening.current;
    if (animation.playState === 'running') {
      animation.reverse();
      await animation.finished;
    } else {
      animation.cancel();
      await animateSpread(true).finished;
    }
    dialog.current.close();
    setSelected(null);
    closing.current = false;
  }

  return (
    <div ref={panel} className="textile-book-art" data-entered={entered ? '' : undefined}
      onAnimationEnd={(event) => {
        if (event.animationName === 'textile-book-spread') setReady(true);
      }}>
      <img className="project-art" src={media('textile-book-background.png')} width="3840" height="2600"
        alt="书籍设计" loading="lazy" decoding="async" />
      {bookSpreads.map((spread) => (
        <button key={spread[0]} type="button" className="textile-book-thumbnail" style={spreadStyle(spread, true)}
          aria-label={`放大${spread[0]}`} aria-haspopup="dialog" disabled={!ready}
          onClick={(event) => {
            thumbnail.current = event.currentTarget;
            setSelected(spread);
          }} />
      ))}
      <dialog ref={dialog} className="textile-book-dialog" aria-label={selected?.[0]}
        onCancel={(event) => {
          event.preventDefault();
          closePreview();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePreview();
        }}>
        {selected && <button type="button" className="textile-book-preview" style={spreadStyle(selected)}
          aria-label={`缩小${selected[0]}`} onClick={closePreview} />}
      </dialog>
    </div>
  );
}

const categoryIllustrations = [
  [919, 5186, 863, 557],
  [920, 5782, 862, 554],
  [920, 6378, 862, 570],
  [920, 6988, 862, 590],
  [2058, 5310, 868, 2176],
];

function TextileCategoryZoom({ media }) {
  const [expanded, setExpanded] = useState({});
  const timers = useRef(new Map());

  useEffect(() => {
    const activeTimers = timers.current;
    return () => activeTimers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function enlarge(index) {
    window.clearTimeout(timers.current.get(index));
    setExpanded((current) => ({ ...current, [index]: true }));
    const transition = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360;
    timers.current.set(index, window.setTimeout(() => {
      setExpanded((current) => ({ ...current, [index]: false }));
      timers.current.delete(index);
    }, 1000 + transition));
  }

  return (
    <div className="textile-category-zoom" role="group" aria-label="布艺分类插图">
      {categoryIllustrations.map(([left, top, width, height], index) => (
        <button key={top} type="button" className="textile-category-illustration"
          aria-label={`放大布艺分类插图 ${index + 1}`} aria-pressed={!!expanded[index]}
          onClick={() => enlarge(index)}
          style={{
            left: `${left / 3840 * 100}%`,
            top: `${top / 12218 * 100}%`,
            width: `${width / 3840 * 100}%`,
            height: `${height / 12218 * 100}%`,
            backgroundImage: `url("${media(`textile-category-${index + 1}.png`)}")`,
          }} />
      ))}
    </div>
  );
}

const interfaceMockups = [
  ['craft', 450, 0, 878, 3948],
  ['shop', 1486, 0, 866, 2244],
  ['exhibition', 2510, 0, 884, 3220],
];

function TextileMockupEntrance({ media }) {
  const desktop = useTextileVisibility();
  const phone = useTextileVisibility();

  return (
    <div className="textile-mockup-entrance" aria-hidden="true">
      <div ref={desktop} className="textile-mockup-desktop">
        {interfaceMockups.map(([name, left, top, width, height]) => (
          <img key={name} src={media(`textile-interface-${name}.png`)} alt="" loading="lazy"
            width={width} height={height} style={{
              left: `${left / 3840 * 100}%`,
              top: `${top / 4178 * 100}%`,
              width: `${width / 3840 * 100}%`,
            }} />
        ))}
      </div>
      <div ref={phone} className="textile-mockup-phone">
        <img src={media('textile-interface-phone.png')} alt="" loading="lazy" width="414" height="838" />
      </div>
    </div>
  );
}

function TextilePractice({ media }) {
  const architecture = useTextileVisibility();
  const interfaceHeading = useRef(null);
  const interfaceHome = useRef(null);
  const [interfaceHeadingFinished, setInterfaceHeadingFinished] = useState(false);
  const structure = media('textile-practice-9.png');
  const visual = media('textile-practice-10.png');
  const interfaceArt = media('textile-interface-updated.webp');

  useEffect(() => {
    const heading = interfaceHeading.current;
    const home = interfaceHome.current;
    if (!('IntersectionObserver' in window)) {
      heading.setAttribute('data-entered', '');
      home.setAttribute('data-entered', '');
      return;
    }

    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      // Keep the opening running if the viewer scrolls into the home section early.
      heading.toggleAttribute('data-entered', visible.size > 0);
      home.toggleAttribute('data-entered', visible.has(home));
      if (!visible.size) setInterfaceHeadingFinished(false);
    }, { rootMargin: '0px 0px -10% 0px' });
    observer.observe(heading);
    observer.observe(home);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="case-chapter textile-practice" aria-label="设计实践">
      <figure ref={architecture} className="case-figure textile-architecture">
        <img className="project-art" src={structure} width="3840" height="2370"
          alt="设计实践与信息架构" loading="lazy" decoding="async" />
        <div className="textile-architecture-content" aria-hidden="true">
          <img className="project-art" src={structure} width="3840" height="2370" alt="" loading="lazy" decoding="async" />
        </div>
      </figure>
      <div className="textile-interface-stack">
        <figure className="case-figure textile-visual">
          <img className="project-art" src={visual} width="3840" height="1508"
            alt="视觉设计，包含品牌色、标志和字体规范" loading="lazy" decoding="async" />
          {visualDetails.map(([left, top, width, height, radius]) => (
            <span key={`${left}-${top}`} className="textile-market-card" aria-hidden="true" style={{
              left: left / 3840 * 100 + '%',
              top: top / 1508 * 100 + '%',
              width: width / 3840 * 100 + '%',
              height: height / 1508 * 100 + '%',
              borderRadius: `${radius / width * 100}% / ${radius / height * 100}%`,
              backgroundImage: `url("${visual}")`,
              backgroundSize: `${3840 / width * 100}% ${1508 / height * 100}%`,
              backgroundPosition: `${left / (3840 - width) * 100}% ${top / (1508 - height) * 100}%`,
            }} />
          ))}
        </figure>
        <figure className="case-figure textile-interface" data-heading-finished={interfaceHeadingFinished || undefined}>
          <img className="project-art" src={interfaceArt} width="3840" height="12218"
            alt="界面展示" loading="lazy" decoding="async" />
          <div ref={interfaceHeading} className="textile-interface-heading" aria-hidden="true"
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget.lastElementChild && event.animationName === 'textile-interface-arrive') {
                setInterfaceHeadingFinished(true);
              }
            }}>
            <img className="project-art" src={media('textile-interface-heading.png')} width="3840" height="1820"
              alt="" loading="lazy" />
            {[[180, 720, 1351, 650], [1640, 470, 2071, 1320]].map(([left, top, width, height]) => (
              <span key={left} className="textile-interface-piece" style={{
                left: left / 3840 * 100 + '%',
                top: top / 1820 * 100 + '%',
                width: width / 3840 * 100 + '%',
                height: height / 1820 * 100 + '%',
                backgroundImage: `url("${interfaceArt}")`,
                backgroundSize: `${3840 / width * 100}% ${12218 / height * 100}%`,
                backgroundPosition: `${left / (3840 - width) * 100}% ${top / (12218 - height) * 100}%`,
              }} />
            ))}
          </div>
          <div ref={interfaceHome} className="textile-interface-home" aria-hidden="true">
            <img className="project-art" src={media('textile-interface-home-base.png')}
              width="3840" height="2980" alt="" loading="lazy" decoding="async" />
            <img className="textile-interface-home-side textile-interface-home-left"
              src={media('textile-interface-home-left.png')} width="1070" height="2980" alt="" loading="lazy" decoding="async" />
            <img className="textile-interface-home-side textile-interface-home-right"
              src={media('textile-interface-home-right.png')} width="760" height="2980" alt="" loading="lazy" decoding="async" />
          </div>
          <TextileCategoryZoom media={media} />
          <TextileMockupEntrance media={media} />
        </figure>
        </div>
      <figure className="case-figure textile-practice-end">
        <TextileBookArt media={media} />
        <button type="button" className="health-case-back-top" aria-label="返回布期而遇顶部"
          onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20V4m-7 7 7-7 7 7" />
          </svg>
        </button>
      </figure>
    </section>
  );
}

export default function TextileOpening({ media }) {
  const intro = useTextileVisibility();
  const demand = useTextileVisibility();
  const strategyTable = useTextileVisibility(undefined, '0px 0px -38% 0px');
  const market = media('textile-market-blended.webp');
  const strategy = media('textile-strategy-7.png');
  return (
    <>
      <header ref={intro} className="textile-intro">
        <div className="textile-intro-copy">
          <span>UX Design · 用户研究 / 需求分析 / 交互设计 / 信息架构 / 高保真</span>
          <h1>布期而遇</h1>
          <p>Web平台 ｜ AR图书 ｜ 线下工坊</p>
          <p>基于非遗布艺文化的数字化平台，通过线上线下融合（AR图书+Web平台+线下工坊），以信息可视化和趣味交互为手段，解决非遗文化“传播难、学习难、传承难”的核心问题</p>
          <p>内容数字化 + 交互趣味化 + 体验场景化</p>
        </div>
        <img className="project-art" src={media('textile-intro-extended-background.webp')} width="3840" height={introHeight} alt="" />
        {textBands.map(([top, bottom], index) => (
          <img key={top} className="textile-intro-text project-art" src={media('textile-intro-extended-text.png')}
            width="3840" height={introHeight} alt="" style={{
              clipPath: `inset(${top / introHeight * 100}% 0 ${(introHeight - bottom) / introHeight * 100}% 0)`,
              '--textile-delay': `${index * 140}ms`,
            }} />
        ))}
      </header>
      <div className="textile-market-stack">
        <section className="textile-market" aria-label="市场调研">
          <img className="project-art" src={market} width="3840" height="1754"
            alt="市场调研。网络资源有限且杂乱，想了解却不知道从哪里开始，文字介绍太枯燥，不会制作也无法参与。传统传播方式存在壁垒，年轻用户接触减少，文化传承出现断层。如何通过数字化体验，让年轻用户主动了解并参与布艺非遗文化？" />
          {marketCards.map(([left, top, width, height, shape]) => (
            <span key={`${left}-${top}`} className="textile-market-card" aria-hidden="true" style={{
              left: left / 3840 * 100 + '%',
              top: top / 1754 * 100 + '%',
              width: width / 3840 * 100 + '%',
              height: height / 1754 * 100 + '%',
              borderRadius: shape === 'pill' ? '999px' : `${62 / width * 100}% / ${62 / height * 100}%`,
              backgroundImage: `url("${market}")`,
              backgroundSize: `${3840 / width * 100}% ${1754 / height * 100}%`,
              backgroundPosition: `${left / (3840 - width) * 100}% ${top / (1754 - height) * 100}%`,
            }} />
          ))}
        </section>
        <figure className="case-figure textile-market-analysis">
          <img className="project-art" src={media('textile-market-analysis.png')} width="3840" height="2164"
            alt="市场分析。项目聚焦体验非遗、探索式学习和文化连接。" />
        </figure>
      </div>
      <div className="case-chapter textile-strategy">
        <div className="textile-strategy-stack">
          <div className="textile-journey-stack">
            <TextileObjectives media={media} />
            <TextileJourney media={media} />
          </div>
          <figure ref={strategyTable} className="case-figure textile-strategy-table">
            <img className="project-art" src={media('textile-strategy-background.png')} width="3840" height="2464"
              loading="lazy" decoding="async" alt="体验升级策略，从痛点解构到设计重构" />
            {strategyCards.map(([left, top, width, height]) => (
              <span key={`${left}-${top}`} className="textile-market-card textile-strategy-cell" aria-hidden="true" style={{
                '--strategy-column': left < 700 ? 0 : left < 1700 ? 1 : left < 2700 ? 2 : 3,
                left: left / 3840 * 100 + '%',
                top: top / 2464 * 100 + '%',
                width: width / 3840 * 100 + '%',
                height: height / 2464 * 100 + '%',
                borderRadius: `${40 / width * 100}% / ${40 / height * 100}%`,
                backgroundImage: `url("${strategy}")`,
                backgroundSize: `${3840 / width * 100}% ${2464 / height * 100}%`,
                backgroundPosition: `${left / (3840 - width) * 100}% ${top / (2464 - height) * 100}%`,
              }} />
            ))}
          </figure>
        </div>
        <figure ref={demand} className="case-figure textile-demand">
          <div className="textile-demand-art">
            <img className="project-art" src={media('textile-demand-tier-background.png')} width="3840" height="2458"
              loading="lazy" decoding="async" alt="需求挖掘，展示魅力型、期望型和必备型需求" />
            {[1, 2, 3].map((tier, index) => (
              <img key={tier} className="project-art textile-demand-tier" src={media(`textile-demand-tier-${tier}.png`)}
                style={{ '--demand-tier-delay': `${index * 520}ms` }}
                width="3840" height="2458" loading="lazy" decoding="async" alt="" />
            ))}
          </div>
        </figure>
      </div>
      <TextilePractice media={media} />
    </>
  );
}
