import aigcArtwork from './aigc-artwork.json';
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import HealthCase from './HealthCase.jsx';
import TextileOpening from './TextileOpening.jsx';
import CoverGallery from './CoverGallery.jsx';
import TravelPanel from './TravelPanel.jsx';
import TravelDemo from './TravelDemo.jsx';
import './style.css';

const InstituteIcons = lazy(() => import('./InstituteIcons.jsx'));

const email = '2958267343@qq.com';
const media = (file) => import.meta.env.BASE_URL + 'media/' + file;

const projects = [
  { name: '杜仲健康', summary: '让社区就医与健康服务更易使用', type: 'APP 设计 · 用户体验', image: 'health-cover.png', coverImage: 'health-cover-optimized.webp', originalCover: true, detail: 'health-case.jpg', description: '围绕社区就医服务完成用户调研、旅程梳理和移动端交互设计，呈现从功能架构到关键界面的设计过程。' },
  { name: '布期而遇', summary: '用数字展陈呈现传统纺织工艺', type: 'Web 设计 · 非遗纺织', image: 'textile.webp', wideCover: true, detail: 'textile-case.jpg', description: '以传统纺织手工艺为主题，从市场调研、信息架构到多端页面设计，探索非遗内容的数字化呈现。' },
  { name: '小红书 AI+ 社区体验', summary: '把社区收藏变成可执行的出行计划', type: 'Vibe Coding · 交互原型', image: 'travel.webp', detail: 'travel-case.webp', description: '围绕社区收藏和出行规划设计 AI 辅助流程，将收藏与灵感转化为可执行的出行计划。' },
  { name: 'AI 视觉探索', summary: '生成式视觉中的角色、海报与场景', type: 'AIGC · 视觉设计', image: 'aigc.webp', description: '通过生成式工具探索海报、角色、图标和场景，并整理为多组视觉实验。' },
];

const experience = [
  ['方太集团', 'UED 设计', '2026.03 – 2026.09', '参与智能家居 AI 助手与多端体验设计，独立负责内部 AIGC 视频制作平台的 0–1 设计。'],
  ['中国科学院软件研究所', 'UX 设计', '2025.09 – 2026.01', '参与 B 端需求分析与交互方案迭代，跟进产品交付前测试。'],
  ['摩博信息技术有限公司', 'UI 设计', '2025.01 – 2025.03', '负责游戏娱乐模块界面与交互改版，与产品和研发协同落地。'],
];

const internshipTitles = ['方太实习', '中科院软件所实习', '摩博公司实习'];
const internshipSummaries = ['智能家居 AI 与多端产品体验', 'B 端交互设计与交付前测试', '游戏界面改版与体验优化'];
const internshipCovers = experience.map(([, role, date, description], index) => ({
  name: internshipTitles[index], summary: internshipSummaries[index], type: '实习经历 · ' + role, date, description,
  image: ['fotile.webp', 'institute.webp', 'game.webp'][index],
}));

const strengths = [
  ['UX Research', '研究与交互', '通过竞品分析、用户调研识别痛点与需求点，将复杂需求转化为清晰的信息架构和任务流程'],
  ['Visual Design', '界面与视觉', '为C端和B端系统设计高保真界面，沉淀组件规范，协同研发跟进设计还原'],
  ['AI Prototyping', 'AI 与原型', '设计 AI 对话与任务流程，用 Vibe Coding 搭建可交互原型，验证核心体验'],
];

function SectionHeading({ label, title, id }) {
  return <header className="section-heading"><p className="label">{label}</p><h2 id={id}>{title}</h2></header>;
}

const home = import.meta.env.BASE_URL;
const aboutUrl = home + 'about';
const isAboutPage = window.location.pathname.replace(/\/$/, '') === aboutUrl;
const entries = [...projects.slice(0, 2), ...internshipCovers, ...projects.slice(2)];
const projectKey = (entry) => entry.image.replace(/\.[^.]+$/, '');
const projectUrl = (entry) => home + '?project=' + encodeURIComponent(projectKey(entry));
const homeForProject = (entry) => home + '?card=' + encodeURIComponent(projectKey(entry));
function getCoverIndex() {
  const key = new URLSearchParams(window.location.search).get('card');
  return Math.max(0, entries.findIndex((entry) => projectKey(entry) === key));
}

function openCoverProject(entry) {
  window.history.replaceState(window.history.state, '', homeForProject(entry));
  window.location.assign(projectUrl(entry));
}
const selectedKey = new URLSearchParams(window.location.search).get('project');
const selectedProject = isAboutPage ? undefined : entries.find((entry) => projectKey(entry) === selectedKey);
if (isAboutPage) document.title = '关于我 · 习梦然';
if (selectedProject) document.title = selectedProject.name + ' · 习梦然';

const travelDetailPanels = [
  [2266, '小红书 AI×社区体验设计与拾行项目介绍'],
  [1582, '核心用户画像与痛点定义'],
  [1682, 'Demo 页面 1–3：选择收藏、补充出行条件与 AI 生成'],
  [1682, 'Demo 页面 4–6：计划详情、社区经验与执行清单'],
];

const fotileScreenColumns = [
  [[1, 378, 812, '知味首页'], [2, 378, 1254, '创建家庭成员档案']],
  [[3, 378, 816, '语音助手思考中'], [4, 378, 1032, '对话建档：家庭成员信息']],
  [[5, 378, 814, '语音助手连接与示例提示'], [6, 378, 812, '知味首页与快捷入口']],
  [[7, 380, 794, '健康膳食助手和每周推荐'], [8, 378, 812, '语音推荐与营养成分'], [9, 376, 1026, '健康档案摘要']],
  [[10, 378, 812, '菜谱营养与养生功效'], [11, 378, 1120, '对话建档：身高、体重和劳动强度']],
  [[12, 378, 818, 'AI 多菜速烹'], [13, 378, 812, '语音菜谱推荐'], [14, 382, 817, 'AI 多菜速烹等待中']],
];
const fotileScreens = [0, 1, 2].flatMap((row) =>
  fotileScreenColumns.flatMap((column) => column[row] ? [column[row]] : []))
  .sort((a, b) => Number(a[2] >= 1000) - Number(b[2] >= 1000));
const fotilePlatformScreens = [
  '菜谱列表中的动作审核', '我的菜谱与图片制作状态', '菠菜炒猪肝的分镜与合成结果',
  '从素材库选择菜谱素材', '菜谱提交审核与审核记录', '工作台看板与素材概览',
  '上传素材表单', '新建素材分类弹窗',
];

const fotileUploadScreens = [
  [9, 2160, '上传图片空状态'], [10, 2160, '已上传菜谱图片'],
  [12, 3016, '已上传菜谱视频'], [13, 2160, '上传文案空状态'],
];

function measureFotileStack(assistant) {
  if (!assistant || !('ResizeObserver' in window)) return;

  const platform = assistant.nextElementSibling;
  const fs = platform.nextElementSibling;
  const pairs = [[assistant, platform], [platform, fs]];
  const fsRows = [...fs.querySelectorAll('.fotile-fs-row')];
  const clampProgress = (value) => Math.max(0, Math.min(1, value));
  let frame = 0;
  const updateClip = () => {
    frame = 0;
    const clips = pairs.map(([card, next]) => {
      const bounds = card.getBoundingClientRect();
      return Math.min(bounds.height, Math.max(0, bounds.bottom - next.getBoundingClientRect().top));
    });
    const viewport = document.documentElement.clientHeight;
    const remaining = document.documentElement.scrollHeight - viewport - window.scrollY;
    const motion = fsRows.map((row) => {
      const bounds = row.getBoundingClientRect();
      const center = bounds.top + bounds.height / 2;
      const start = viewport + bounds.height / 2;
      const end = Math.max(viewport * 0.1, center - remaining);
      const progress = clampProgress((start - center) / Math.max(1, start - end));
      const zoom = Math.min(1, Math.sin(Math.PI * progress) ** 2 / 0.9);
      return { zoom, shift: (0.5 - progress) * Math.min(64, viewport * 0.08) };
    });
    pairs.forEach(([card], index) => card.style.setProperty('--fotile-covered', clips[index] + 'px'));
    fsRows.forEach((row, index) => {
      const { zoom, shift } = motion[index];
      row.style.setProperty('--fotile-fs-zoom', zoom);
      row.style.setProperty('--fotile-fs-shift', shift + 'px');
    });
  };
  const scheduleClip = () => {
    if (!frame) frame = requestAnimationFrame(updateClip);
  };
  const observer = new ResizeObserver(() => {
    const heights = pairs.map(([card]) => card.offsetHeight);
    pairs.forEach(([card], index) => card.style.setProperty('--fotile-card-height', heights[index] + 'px'));
    scheduleClip();
  });
  [assistant, platform, fs].forEach((card) => observer.observe(card));
  window.addEventListener('scroll', scheduleClip, { passive: true });
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', scheduleClip);
    cancelAnimationFrame(frame);
  };
}

function observeFotileRows(gallery) {
  if (!gallery || !('IntersectionObserver' in window)) return;

  const rows = gallery.querySelectorAll('[data-reveal-row]');
  const observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio >= 0.15) target.dataset.entered = 'true';
      else if (intersectionRatio === 0) delete target.dataset.entered;
    }
  }, { threshold: [0, 0.15] });

  rows.forEach((row) => {
    row.dataset.observed = 'true';
    observer.observe(row);
  });
  return () => observer.disconnect();
}

function FotilePlatformGallery() {
  const renderScreen = ([number, height, alt]) => (
    <img key={number} className="project-art" src={media(`fotile-platform-${number}.webp`)}
      width="3840" height={height} alt={alt} loading="lazy" decoding="async" />
  );

  return (
    <>
      <div className="shell fotile-platform-screens" ref={observeFotileRows}>
        {[0, 2, 4, 6].map((start) => (
          <div className="fotile-platform-row" data-reveal-row key={start}>
            {fotilePlatformScreens.slice(start, start + 2).map((alt, index) =>
              renderScreen([start + index + 1, 2160, alt]))}
          </div>
        ))}
      </div>
      <div className="fotile-upload-gallery" role="group" tabIndex={0} aria-label="菜谱上传界面展示">
        <div className="fotile-upload-track">
          {[false, true].map((duplicate) => (
            <div className="fotile-upload-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {fotileUploadScreens.map(([number, height, alt]) => renderScreen([number, height, duplicate ? '' : alt]))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const showcasePrivacyNote = '（所展示设计效果均不涉及公司隐私）';
const screenShowcaseNote = '部分界面展示' + showcasePrivacyNote;

function InstituteChartStrip() {
  const charts = ['环形图', '柱状图', '面积图', '雷达图', '仪表盘'];
  return (
    <div className="institute-chart-strip" role="group" aria-label="图表组件" tabIndex={0}>
      <div className="institute-chart-track">
        {[false, true].map((duplicate) => (
          <div className="institute-chart-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
            {charts.map((label, index) => (
              <img key={label} src={media('institute-chart-' + (index + 1) + '.png')}
                alt={duplicate ? '' : label} decoding="async" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function InstituteComponentArtwork() {
  const pieces = [
    [10, 100, 439, 413, '对抗演习活动卡片'],
    [496, 100, 439, 413, '综合演练活动卡片'],
    [2, 545, 930, 276, '智能内容生成流程'],
    [984, 88, 436, 750, '投送信息制品表单'],
    [1429, 88, 478, 318, '信息制品状态表格'],
    [1424, 437, 489, 390, '上传信息制品弹窗'],
    [1918, 95, 466, 309, '文件资料分布图'],
    [1918, 460, 484, 342, '知识热度排行'],
  ];

  return (
    <div className="institute-component-art">
      {pieces.map(([x, y, width, height, alt], index) => (
        <img key={alt} src={media('institute-component-' + (index + 1) + '.png')}
          width={width} height={height} alt={alt} loading="lazy" decoding="async"
          style={{ left: x / 2402 * 100 + '%', top: y / 890 * 100 + '%', width: width / 2402 * 100 + '%' }} />
      ))}
    </div>
  );
}

function observeInstituteEntrance(card) {
  if (!card || !('IntersectionObserver' in window)) return;

  const artwork = card.querySelector('.institute-component-art');
  const targets = artwork ? [card, artwork] : card.querySelectorAll('.institute-screen');
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute('data-entered', isIntersecting);
    }
  }, { rootMargin: '0px 0px -24px' });
  for (const target of targets) {
    target.setAttribute('data-observed', '');
    observer.observe(target);
  }
  return () => observer.disconnect();
}

function InstituteShowcase() {
  const screenGroups = [
    { file: 'dashboard', count: 6, width: 1400, height: 788, label: '数据可视化大屏' },
    { file: 'workshop', count: 9, width: 1400, height: 788, label: '专家研讨工具界面' },
    { file: '22', count: 5, width: 805, height: 451, label: '业务管理界面' },
  ];
  return (
    <>
      <section className="institute-showcase institute-screens" ref={observeInstituteEntrance} aria-labelledby="institute-screens-title">
        <header className="institute-card-heading">
          <h2 id="institute-screens-title">B端数字大屏设计</h2>
          <p>{screenShowcaseNote}</p>
        </header>
        {screenGroups.flatMap(({ file, count, width, height, label }) =>
          Array.from({ length: count }, (_, index) => {
            const number = index + 1;
            const src = media('institute-screen-' + file + '-' + number + '.webp');
            const alt = label + ' ' + number;
            return (
              <div key={src} className="institute-screen">
                <div className="institute-screen-surface">
                  <img className="project-art" src={src} width={width} height={height}
                    alt={alt} loading="lazy" decoding="async" />
                </div>
              </div>
            );
          }))}
      </section>
      <Suspense fallback={null}>
        <InstituteIcons media={media} privacyNote={showcasePrivacyNote} />
      </Suspense>
      <section className="institute-showcase institute-components" ref={observeInstituteEntrance} aria-labelledby="institute-components-title">
        <header className="institute-card-heading">
          <h2 id="institute-components-title">组件设计</h2>
          <p>部分效果展示{showcasePrivacyNote}</p>
        </header>
        <InstituteComponentArtwork />
        <InstituteChartStrip />
      </section>
    </>
  );
}

function GameShowcase() {
  return (
    <section className="project-showcase game-showcase" aria-labelledby="game-showcase-title">
      <header className="institute-card-heading">
        <h2 id="game-showcase-title">C端游戏设计</h2>
        <p>{screenShowcaseNote}</p>
      </header>
      {[0, 1].map((row) => (
        <div className="game-showcase-row" key={row}>
          {Array.from({ length: 8 }, (_, index) => {
            const number = row * 8 + index + 1;
            return (
              <div className="game-showcase-tile" key={number}>
                <img src={media(`game-screen-${number}.jpg`)} alt={`游戏界面 ${number}`}
                  width="1080" height="1918" loading="lazy" decoding="async" />
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

function AigcShowcase() {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);
  const rows = [0, 1].map((parity) => aigcArtwork.filter((_, index) => index % 2 === parity));

  return (
    <>
      <section className="project-showcase aigc-showcase" aria-label="AI 视觉作品展示">
        {rows.map((row, rowIndex) => (
          <div className="aigc-strip" key={rowIndex}>
            <div className="aigc-track">
              {[false, true].map((duplicate) => (
                <div className="aigc-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                  {row.map(({ file, width, height, label }, index) => (
                    <button key={file} type="button" className="aigc-tile" tabIndex={duplicate ? -1 : undefined}
                      aria-label={'放大' + label + ' ' + (index * 2 + rowIndex + 1)} aria-haspopup="dialog"
                      style={{ '--tile-size': [1, 0.74, 0.88, 0.65][index % 4] }}
                      onClick={() => {
                        setSelected({ file, label });
                        dialog.current.showModal();
                      }}>
                      <img src={media(file)} width={width} height={height} alt={duplicate ? '' : label} decoding="async" />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <dialog className="aigc-preview" ref={dialog} aria-label={selected?.label}
        onClick={() => dialog.current.close()}>
        <button type="button" aria-label="关闭大图">
          {selected && <img src={media(selected.file)} alt={selected.label} />}
        </button>
      </dialog>
    </>
  );
}

function ProjectBackTop({ className, label }) {
  return (
    <footer className={className}>
      <button type="button" className="health-case-back-top" aria-label={label}
        onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20V4m-7 7 7-7 7 7" />
        </svg>
      </button>
    </footer>
  );
}

function ProjectPage({ entry }) {
  if (projectKey(entry) === 'travel') {
    return (
      <main className="project-page project-page-travel" aria-label={entry.name}>
        <figure className="case-figure">
          {travelDetailPanels.map(([height, alt], index) => (
            <TravelPanel key={alt} index={index} height={height} alt={alt} media={media} />
          ))}
        </figure>
        <TravelDemo media={media} />
        <ProjectBackTop className="travel-back-top" label="返回拾行顶部" />
      </main>
    );
  }

  const isHealth = projectKey(entry) === 'health-cover';
  const isTextile = projectKey(entry) === 'textile';
  const isFotile = projectKey(entry) === 'fotile';
  const isInstitute = projectKey(entry) === 'institute';
  const isAigc = projectKey(entry) === 'aigc';
  const isGame = projectKey(entry) === 'game';
  const hasSharedShowcase = isAigc || isGame;
  const hasDarkShowcase = isFotile || isInstitute || hasSharedShowcase;
  const pageVariant = isHealth ? 'project-page-health'
    : isTextile ? 'project-page-textile'
    : isFotile ? 'project-page-fotile'
    : isInstitute ? 'project-page-institute' : '';
  return (
    <main className={['project-page', pageVariant, hasDarkShowcase && 'project-page-dark-showcase'].filter(Boolean).join(' ')}>
      <div className="shell">
      {isHealth ? <HealthCase media={media} /> : isTextile ? <TextileOpening media={media} /> : <>
      <header className="shell section-heading project-heading">
        <p className="label">{entry.type}{entry.date && ' · ' + entry.date}</p>
        <h1>{entry.name}</h1>
        <p className="project-description">{entry.description}{isInstitute && showcasePrivacyNote}</p>
      </header>
        {isFotile ? (<>
          <section className="fotile-assistant" ref={measureFotileStack} aria-labelledby="fotile-assistant-title">
            <div className="shell fotile-assistant-intro">
              <h2 id="fotile-assistant-title">【方太幸福家APP AI助手】AI产品体验设计</h2>
              <p className="fotile-showcase-note">{screenShowcaseNote}</p>
              <p><strong>产品研究：</strong>围绕智能感、健康感、IP 个性化及情感化对话 4 个维度，开展主流 AI 助手竞品调研，分析产品功能、交互模式及场景应用，识别智能厨房场景下的产品机会与体验优化方向</p>
              <p><strong>交互设计：</strong>围绕 AI 对话、健康建议、场景推荐等核心功能，设计意图输入、AI反馈、用户决策及设备执行的完整交互流程，探索 AI 从“信息回答”向“任务协同”的交互模式转变</p>
              <p><strong>产品规划：</strong>基于竞品洞察及业务场景分析，梳理 AI 功能入口机会点与核心用户需求，规划 AI 助手重点应用场景，输出初版功能及对话交互方案，为后续产品设计提供决策参考</p>
            </div>
            <div className="fotile-screens" role="group" tabIndex={0} aria-label="方太知味与健康膳食助手界面展示">
              <div className="fotile-screen-track">
                {[false, true].map((duplicate) => (
                  <div className="fotile-screen-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                    {fotileScreens.map(([number, width, height, alt]) => (
                      <img className="project-art" data-long-screen={height >= 1000 || undefined}
                        key={number} src={media(`fotile-screen-${number}.png`)}
                        width={width} height={height} alt={duplicate ? '' : alt} decoding="async" />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="fotile-platform" aria-labelledby="fotile-platform-title">
            <div className="shell fotile-assistant-intro">
              <h2 id="fotile-platform-title">【AIGC 视频菜制作平台】从0到1B端AI内容产品设计</h2>
              <p className="fotile-showcase-note">{screenShowcaseNote}</p>
              <p><strong>效率优化：</strong>参与 AIGC 视频菜制作平台流程优化，项目整体单道菜制作周期由 4–5 天缩短至 2–3 天，制作工具由 5 个精简至 2 个，人工操作环节由 10 项减少至 8 项</p>
              <p><strong>产品设计：</strong>梳理菜谱视频从文案拆解、图片生成、语音制作到视频合成与审核的完整生产链路，识别流程断点及重复操作，参与平台功能需求梳理、核心流程规划与交互方案设计</p>
              <p><strong>方案迭代：</strong>结合平台使用问题及内容生产需求，分析人工操作成本与流程效率瓶颈，提出自动化流程优化建议，推动 AI 能力与内容生产环节融合</p>
            </div>
            <FotilePlatformGallery />
          </section>
          <section className="fotile-fs" aria-labelledby="fotile-fs-title">
            <div className="shell fotile-assistant-intro">
              <h2 id="fotile-fs-title">【FS 智能家居 APP】交互设计与产品体验优化</h2>
              <p className="fotile-showcase-note">{screenShowcaseNote}</p>
              <p><strong>交互设计：</strong>围绕智能家居设备控制及用户使用场景，梳理产品功能逻辑与核心操作流程，完成相关页面交互原型设计，提升功能信息层级与操作流程的清晰度</p>
              <p><strong>需求协同：</strong>参与 APP 二期需求评审及设计迭代，结合产品需求与设备功能逻辑优化交互方案，协同推进设计方案完善，为产品功能开发及体验落地提供支持</p>
            </div>
            <div className="fotile-fs-screens">
              <div className="fotile-fs-row" style={{ aspectRatio: '2433 / 1480' }}>
                <img className="project-art" src={media('fotile-fs-1.png')} width="2433" height="1480"
                  alt="FS 智能家居 APP 设备控制交互原型" loading="lazy" decoding="async" />
              </div>
              <div className="fotile-fs-row" style={{ aspectRatio: '2432 / 1626' }}>
                <img className="project-art" src={media('fotile-fs-2.png')} width="2432" height="1626"
                  alt="FS 智能家居 APP 网关配网与智能照明交互原型" loading="lazy" decoding="async" />
              </div>
            </div>
          </section>
        </>) : isInstitute ? <InstituteShowcase /> : isAigc ? <AigcShowcase /> : isGame ? <GameShowcase /> : <figure className="case-reveal case-figure">
          <img className="project-art" src={media(entry.detail || entry.image)} alt={entry.name + '设计展示'} />
        </figure>}
      </>}
      </div>
      {hasDarkShowcase && <ProjectBackTop className="project-back-top" label={'返回' + entry.name + '顶部'} />}
    </main>
  );
}

function AboutPage() {
  return (
    <main className="about-page">
    <section className="shell section" id="about" aria-labelledby="about-title">
      <header className="section-heading"><p className="label">ABOUT</p><h1 id="about-title">关于我</h1></header>
      <div className="about-grid">
        <img className="portrait" src={media('portrait.webp')} alt="习梦然的个人头像" loading="lazy" />
        <div className="bio">
          <h3>习梦然</h3>
          <p><strong>获奖经历：</strong>一等奖学金、2026年度校级优秀研究生、2025/2026优秀共青团干部、2025UKDA英国新概念设计奖（秋季赛）中国分赛区二等奖、第四届HKDADC香港数字艺术设计大赛二等奖；2022年全国大学生英语竞赛三等奖、国家励志奖学金X2、校内二等奖学金、优秀学生干部、优秀共青团员、年度三好学生、校级2024年度优秀毕业生、2024届河南省优秀毕业生；全国大学生英语竞赛国家三等奖</p>
          <p><strong>荣誉证书：</strong>英语四级证书、英语六级证书、高中美术教师资格证、普通话证书、演出经纪人资格证</p>
          <div className="bio-contact">
            <div>邮箱：<a href={'mailto:' + email}>{email}</a></div>
            <div>电话：<a href="tel:18237973109">18237973109</a>（微信同号）</div>
          </div>
          <div className="stats"><div><strong>03</strong><span>段设计实习</span></div><div><strong>04</strong><span>个精选项目</span></div><div><strong>0–1</strong><span>内部 AI 平台设计</span></div></div>
        </div>
      </div>
      <div className="timeline">
        {experience.map(([company, role, date, detail]) => <article key={company}><p className="label">{date}</p><div><h3>{company} <span>{role}</span></h3><p>{detail}</p></div></article>)}
      </div>
    </section>
      <section className="shell section" id="skills" aria-labelledby="skills-title">
        <SectionHeading label="CAPABILITIES" title="设计能力" id="skills-title" />
        <div className="strengths">{strengths.map(([label, title, body]) => <article key={title}><p className="label">{label}</p><h3>{title}</h3><p>{body}</p></article>)}</div>
      </section>
    </main>
  );
}
function PortfolioIntro({ onEnter }) {
  return (
    <main className="portfolio-intro">
      <div className="portfolio-intro-content">
        <div className="portfolio-intro-mark" aria-hidden="true"><span /></div>
        <div className="portfolio-intro-heading">
          <span className="portfolio-intro-greeting" aria-hidden="true">hi</span>
          <h1>我是习梦然</h1>
        </div>
        <div className="portfolio-intro-details">
          <p>27届交互设计硕士研究生<br />跟我一起发现AI的无限可能</p>
          <button type="button" className="pill solid" onClick={onEnter}>点击进入 <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </main>
  );
}

function App() {
  const [listView, setListView] = useState(false);
  const isGallery = !isAboutPage && !selectedProject;
  const [showIntro, setShowIntro] = useState(() => isGallery
    && (!new URLSearchParams(window.location.search).has('card')
      || performance.getEntriesByType('navigation')[0]?.type === 'reload'));
  useEffect(() => {
    if (!isGallery) return;
    function restoreGallery(event) {
      if (event.persisted && new URLSearchParams(window.location.search).has('card')) setListView(false);
    }
    window.addEventListener('pageshow', restoreGallery);
    return () => window.removeEventListener('pageshow', restoreGallery);
  }, [isGallery]);
  if (showIntro) {
    return <PortfolioIntro onEnter={() => setShowIntro(false)} />;
  }
  return (
    <>
      <header className={selectedKey === 'health-cover' && selectedProject ? 'topbar topbar-project topbar-health' : selectedProject ? 'topbar topbar-project' : 'topbar'}>
        <div className={'shell nav' + (isGallery ? ' nav-gallery' : '')}>
          {isAboutPage || selectedProject ? <a className="pill nav-home" href={selectedProject ? homeForProject(selectedProject) : home}>HOME</a> : (
            <div className="nav-identity">
              <a className="nav-name" href={home}>习梦然</a>
              <h1 id="cover-title">交互设计作品集</h1>
            </div>
          )}
          {isGallery && (
            <div className="view-switch" role="group" aria-label="作品浏览方式">
              <button type="button" aria-pressed={!listView} onClick={() => setListView(false)}>HOME</button>
              <span aria-hidden="true">•</span>
              <button type="button" aria-pressed={listView} onClick={() => setListView(true)}>list</button>
            </div>
          )}
          {isAboutPage ? (
            <div className="about-downloads" role="group" aria-label="PDF 下载">
              <a className="pill" href={media('resume.pdf')} download="习梦然-个人简历.pdf" aria-label="下载简历 PDF"><span>简历</span></a>
              <a className="pill" href={media('portfolio.pdf')} download="习梦然作品集_compressed.pdf" aria-label="下载作品集 PDF"><span>作品集</span></a>
            </div>
          ) : <a className="pill" href={aboutUrl}>个人简历</a>}
        </div>
      </header>
      {isAboutPage ? <AboutPage /> : selectedProject ? <ProjectPage entry={selectedProject} /> : <main className={listView ? 'gallery-index' : undefined}>
        {listView ? (
          <ul className="shell gallery-list" aria-label="项目与实习列表">
            {entries.map((entry) => (
              <li key={entry.name}>
                <a href={projectUrl(entry)} onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  openCoverProject(entry);
                }}>
                  <strong>{entry.name}</strong>
                  <small>{entry.date || entry.type}</small>
                  <img src={media(entry.coverImage || entry.image)} alt="" loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        ) : <CoverGallery entries={entries} media={media} getInitialIndex={getCoverIndex} onOpen={openCoverProject} />}
      </main>}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);



