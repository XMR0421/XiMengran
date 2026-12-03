import React, { useEffect, useRef, useState } from 'react';
import './health-case.css';
import interfaceMockups from './health-interface-mockups.json';
import interfaceHome from './health-interface-home.json';
import interfaceLayers from './health-interface-layers.json';
import iconPanels from './health-icon-panels.json';
import visualRegions from './health-visual-regions.json';
import schemeRegions from './health-scheme-regions.json';
import strategyCards from './health-strategy-cards.json';

const revealTrigger = '0px 0px -5% 0px';
const overviewHeight = 1782;
const textRowEdges = [0, 310, 568, 720, 867, 942, 1002, 1100, 1228, 1302, 1400, overviewHeight];
const analysisCrop = Math.round(726 * 3672 / 3103);
const analysisHeight = 3672 - analysisCrop;
const analysisCopyRows = [727, 998, 1166, 1454];
const analysisQuoteRows = [[2116, 2214], [2343, 2732], [2569, 5772], [2797, 5180]];
const analysisTop = (row) => (Math.round(row * 3672 / 3103) - analysisCrop) / analysisHeight * 100 + '%';

const upgradeLabels = [
  ['left', 222, ['流程闭环', '操作便捷性', '信息完整度', '效率优先', '信息透明度']],
  ['right', 296, ['信息层级清晰', '提升视觉品质', '体验一致性', '品牌视觉统一']],
];
const architectureCharts = [
  ['doctor', 1258, 2394, '杜仲健康医生端信息架构'],
  ['patient', 2581, 3437, '杜仲健康患者端信息架构'],
];
const processDescription = '从研究到交付的双钻设计流程图';

export default function HealthCase({ media }) {
  const content = useRef(null);
  const process = useRef(null);
  const journey = useRef(null);
  const strategy = useRef(null);
  const scheme = useRef(null);
  const visualStage = useRef(null);
  const [phoneTilt, setPhoneTilt] = useState(null);
  const [interfaceTilts, setInterfaceTilts] = useState({});
  const [prescriptionStep, setPrescriptionStep] = useState(0);
  const [patientPopups, setPatientPopups] = useState({});
  const [hoveredArc, setHoveredArc] = useState(null);
  const [iconReplay, setIconReplay] = useState(0);
  const [particleBurst, setParticleBurst] = useState(null);
  const particleId = useRef(0);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle('health-case-enter', isIntersecting);
        target.classList.toggle('health-case-pending', !isIntersecting);
        if (!isIntersecting) {
          if (target.dataset.healthReveal === 'icons') setIconReplay(0);
          if (target.dataset.healthReveal === 'prescription') setPrescriptionStep(0);
        }
      }
    }, { rootMargin: revealTrigger });

    content.current.querySelectorAll('[data-health-reveal]').forEach((panel) => {
      panel.classList.add('health-case-pending');
      observer.observe(panel);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const processCard = process.current.querySelector('.health-case-process-art');
    const diagram = processCard.querySelector('.health-case-process-diagram');
    const journeyPanel = journey.current;
    const strategyPanel = strategy.current;
    const schemePanel = scheme.current;
    const visualPanel = visualStage.current;
    const page = content.current.closest('.project-page-health');
    let pinTop = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top, height } = processCard.getBoundingClientRect();
      const traveled = window.innerHeight - top;
      const progress = Math.max(0, Math.min(1, traveled / Math.max(1, height)));
      diagram.style.setProperty('--health-process-hidden', (1 - progress) * 100 + '%');
      for (const [foreground, background] of [[journeyPanel, strategyPanel], [schemePanel, visualPanel]]) {
        const overlap = Math.max(0, Math.min(
          foreground.offsetHeight,
          background.getBoundingClientRect().top - pinTop,
        ));
        background.style.setProperty('--health-strategy-overlap', -overlap + 'px');
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const resize = () => {
      pinTop = parseFloat(getComputedStyle(page).getPropertyValue('--health-cover-top'));
      update();
    };
    resize();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
    };
  }, []);

  function trackAnalysisArc(event) {
    if (event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * 970 - 484;
    const y = (event.clientY - bounds.top) / bounds.height * 973 - 487;
    const radius = Math.hypot(x, y);
    const angle = (Math.atan2(y, x) * 180 / Math.PI + 505) % 360;
    if (radius >= 350 && radius < 478) {
      setHoveredArc(angle < 70 ? 0 : angle < 190 ? 1 : angle < 290 ? 2 : 3);
    } else if (radius >= 200 && radius < 310) {
      setHoveredArc(angle >= 60 && angle < 280 ? 4 : 5);
    } else {
      setHoveredArc(null);
    }
  }

  function scatterGradient(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const left = event.detail ? (event.clientX - bounds.left) / bounds.width * 100 : 50;
    const top = event.detail ? (event.clientY - bounds.top) / bounds.height * 100 : 50;
    const particles = Array.from({ length: 72 }, (_, index) => {
      const angle = index / 72 * Math.PI * 2;
      const distance = 18 + Math.random() * Math.min(150, bounds.width * 0.28);
      return {
        '--health-particle-x': Math.cos(angle) * distance * 1.25 + 'px',
        '--health-particle-y': Math.sin(angle) * distance * 0.72 + 'px',
        '--health-particle-size': 2 + Math.random() * 4 + 'px',
      };
    });
    setParticleBurst({ id: ++particleId.current, left, top, particles });
  }

  const source = (name, extension = 'webp') => media('health-case-' + name + '.' + extension);

  const processArtwork = (
    <span className="health-case-process-art">
      <img src={source('process-background')} width={3840} height={2582} alt="设计流程：从研究到交付" />
      <img className="health-case-process-diagram" src={source('process-diagram')}
        width={3320} height={1888} alt={processDescription} />
    </span>
  );

  return (
    <div className="health-case" ref={content}>
      <section aria-label="项目概览">
        <div className="health-case-cover-stage">
          <div className="health-case-overview" data-health-reveal="overview">
              <img src={source('overview-background')} width={3840} height={1782} alt="" fetchPriority="high" />
              {textRowEdges.slice(0, -1).map((top, index) => {
                const bottom = textRowEdges[index + 1];
                return (
                  <img key={top} className="health-case-overview-text" src={source('overview-text')}
                    width={3840} height={overviewHeight} alt=""
                    style={{
                      clipPath: `inset(${top / overviewHeight * 100}% 0 ${(overviewHeight - bottom) / overviewHeight * 100}% 0)`,
                      '--health-text-row': index,
                    }}
                    onLoad={(event) => event.currentTarget.classList.add('health-case-text-ready')} />
                );
              })}
              <div className="health-case-sr">
                <p>UX Design</p>
                <h1>杜仲健康</h1>
                <p>互联网医疗 ｜ 用户体验设计 ｜ AI健康</p>
                <p>用户研究 / 需求分析 / 交互设计 / 信息架构 / 高保真</p>
                <h2>医生端−开方</h2>
                <p>杜仲健康医生端APP是为仲景宛西制药设计的线上开方平台，可以辅助医生用户快速接诊开方，实时处理关联患者信息和接诊信息，通过AI、大数据等新一代信息技术的发展，支持接诊数据详细的分类统计</p>
                <h2>患者端−问诊</h2>
                <p>杜仲健康患者端是一款专为患者设计的线上问诊小程序，可以辅助患者用户快速问诊用方，实时与关联医生沟通为患者提供可信、便捷的问诊服务</p>
                <p>系统化体验设计 + AI能力赋能，提升线上中医问诊体验</p>
              </div>
          </div>
          <div className="health-case-mockups">
            <img src={source('mockups')} width={3840} height={2314} alt="医生端与患者端界面样机" />
          </div>
          <div className="health-case-process" ref={process}>
            {processArtwork}
          </div>
        </div>
      </section>
      <section className="health-case-research" aria-label="用户研究">
        <div className="health-case-analysis">
          <img src={source('analysis-interactive')} width={3840} height={analysisHeight}
            alt="用户诉求问题汇总及用户画像。患者端用户占 78%，医生端用户占 22%。" />
          <div className="health-case-analysis-copy" data-health-reveal="analysis">
            {analysisCopyRows.map((row, index) => (
              <img key={row} src={source('analysis-copy-' + index)} alt=""
                style={{ top: analysisTop(row), '--health-text-row': index }} />
            ))}
          </div>
          <div className="health-case-sr">
            <h2>用户分析</h2>
            <p>对于有线上问诊需求且使用医疗类APP的人群进行数据分析，从用户占比以及对中医药了解程度进行分析研究。</p>
            <p>根据数据得出结论，杜仲健康平台以患者端为核心用户群体，且大部分用户对于中医药的不够了解。</p>
            <p>数据来源：杜仲健康平台用户统计、百度文库《医疗健康APP用户行为调研报告》等。</p>
          </div>
          <div className="health-case-analysis-interactions">
            {[[2130, 'patient', '患者画像：李女士'], [2965, 'doctor', '医生画像：张医生']].map(([left, name, label]) => (
              <img key={name} className="health-case-analysis-persona"
                src={source('analysis-' + name, 'png')} width={685} height={790} loading="lazy" alt={label}
                style={{ left: left / 3840 * 100 + '%', top: 1350 / analysisHeight * 100 + '%' }} />
            ))}
            <span className="health-case-analysis-ring" aria-hidden="true"
              onPointerMove={trackAnalysisArc} onPointerLeave={() => setHoveredArc(null)}>
              {Array.from({ length: 6 }, (_, index) => (
                <img key={index} className={hoveredArc === index ? 'health-case-arc-hovered' : undefined}
                  src={source('analysis-arc-' + index)} width={970} height={973} loading="lazy" alt="" />
              ))}
            </span>
            {analysisQuoteRows.map(([row, width], index) => (
              <span key={row} className={'health-case-quote-row' + (index < 2 ? ' health-case-quote-row-short' : '')}
                style={{ top: analysisTop(row), '--health-quote-width': width, '--health-quote-exit': index === 0 ? '62%' : '57%' }} data-health-reveal="quotes" aria-hidden="true">
                <span className="health-case-quote-track">
                  {[0, 1].map((copy) => (
                    <span key={copy}><img src={source('complaints-' + index)} alt="" /></span>
                  ))}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className="health-case-journey" ref={journey}>
          <img src={source('journey')} width={3840} height={2514} alt="用户体验地图" />
        </div>
      </section>
      <div className="health-case-strategy" ref={strategy}>
        <div className="health-case-strategy-content">
          <div className="health-case-strategy-art">
            <img src={source('strategy')} width={3840} height={3676} loading="lazy"
              alt="设计策略：洞察行为触发点，探索优化切入口" />
            {strategyCards.map(([x, y, width, height], index) => (
              <span key={index} className="health-case-strategy-card" aria-hidden="true"
                style={{ left: x / 3840 * 100 + '%', top: y / 3676 * 100 + '%', width: width / 3840 * 100 + '%' }}>
                <img src={source('strategy-card-' + index)} width={width} height={height} loading="lazy" alt="" />
              </span>
            ))}
          </div>
          <div className="health-case-upgrade" data-health-reveal="upgrade">
            <img src={source('upgrade')} width={3840} height={2060} loading="lazy"
              alt="基于业务诉求重塑用户体验，涵盖产品维度、业务目标与设计维度" />
            <div className="health-case-upgrade-labels">
              {upgradeLabels.map(([side, step, labels]) => labels.map((label, index) => (
                <img key={label} className={'health-case-upgrade-' + side}
                  src={source('upgrade-' + side + '-' + index)} width={600} height={128} alt={label}
                  style={{ top: index * step / 2060 * 100 + '%', '--health-upgrade-index': index }} />
              )))}
            </div>
          </div>
          <div className="health-case-architecture">
            <img src={source('architecture')} width={3840} height={3564} loading="lazy"
              alt="Design Concept · 信息架构 · Part 03/04" />
            {architectureCharts.map(([side, top, bottom, description]) => (
              <div key={side} className={'health-case-architecture-chart health-case-architecture-' + side}
                style={{ top: top / 3564 * 100 + '%' }} data-health-reveal="architecture">
                <img src={source('architecture-' + side)} width={3840} height={bottom - top} loading="lazy"
                  alt={description} />
              </div>
            ))}
          </div>
          <section className="health-case-scheme" ref={scheme} aria-label="方案设计">
            <img src={source('scheme')} width={3840} height={2542} loading="lazy" alt="" />
            {schemeRegions.map(([name, description, left, top, right, bottom]) => {
              const isPhone = name === 'phone';
              const isCard = ['appointment', 'record', 'heart', 'pressure', 'weight'].includes(name);
              const regionClass = isPhone ? ' health-case-scheme-phone' : isCard ? ' health-case-scheme-card' : '';
              const image = (
                <img src={source('scheme-' + name)} width={right - left} height={bottom - top}
                  loading="lazy" alt={isPhone ? '' : description} />
              );
              return (
                <div key={name} className={'health-case-scheme-region' + regionClass}
                  data-health-reveal="scheme" style={{
                    left: left / 3840 * 100 + '%',
                    top: top / 2542 * 100 + '%',
                    width: (right - left) / 3840 * 100 + '%',
                  }}>
                  {isPhone ? (
                    <button type="button" data-tilt={phoneTilt}
                      aria-label={phoneTilt === 'left' ? '向右倾斜医生端样机' : '向左倾斜医生端样机'}
                      onClick={() => setPhoneTilt((tilt) => tilt === 'left' ? 'right' : 'left')}>{image}</button>
                  ) : image}
                </div>
              );
            })}
          </section>
          <div className="health-case-visual-stage" ref={visualStage}>
            <div className="health-case-visual-stage-content">
              <section className="health-case-visual" aria-label="视觉设计">
                <img src={source('visual')} width={3840} height={3358} loading="lazy"
                  alt="Design Presentation · 视觉设计 · Part 04/04" />
                {visualRegions.map(([name, description, left, top, width, height, swatches]) => (
                  <div key={name} className="health-case-visual-region" data-health-reveal="visual" style={{
                    left: left / 3840 * 100 + '%',
                    top: top / 3358 * 100 + '%',
                    width: width / 3840 * 100 + '%',
                    '--health-scheme-entry': left < 1920 ? '-64px' : '64px',
                  }}>
                    <img src={source('visual-' + name)} width={width} height={height} loading="lazy" alt={description} />
                    {swatches.map(([color, x, y, swatchWidth, swatchHeight], index) => (
                      <img key={color} className="health-case-visual-swatch"
                        src={source('visual-' + name + '-' + index)} width={swatchWidth} height={swatchHeight}
                        loading="lazy" alt={color} style={{
                          left: x / width * 100 + '%',
                          top: y / height * 100 + '%',
                          width: swatchWidth / width * 100 + '%',
                        }} />
                    ))}
                  </div>
                ))}
              </section>
              <section className="health-case-icons" aria-label="图标设计">
                <button type="button" className="health-case-icons-replay" data-health-reveal="icons"
                  data-activated={iconReplay > 0 ? "" : undefined} aria-label="播放图标设计板块动画" onClick={() => setIconReplay((replay) => replay + 1)}>
                  <img src={source('icons')} width={3840} height={3130} loading="lazy" alt="图标设计 · Part 04/04" />
                  {iconPanels.map(([label, left, top, width, height], index) => (
                    <img key={label + iconReplay} className="health-case-icon-panel"
                      src={source('icons-panel-' + index)} width={width} height={height} loading="lazy" alt={label}
                      style={{
                        left: left / 3840 * 100 + '%',
                        top: top / 3130 * 100 + '%',
                        width: width / 3840 * 100 + '%',
                        '--health-icon-delay': index * 65 + 'ms',
                      }} />
                  ))}
                </button>
              </section>
              <section className="health-case-interface" aria-label="界面展示">
                <img src={source('interface')} width={3840} height={13636} loading="lazy"
                  alt="渐变背景 · 界面展示" />
                <button className="health-case-gradient-hit" type="button" aria-label="播放渐变粒子效果"
                  onClick={scatterGradient}>
                  {particleBurst && (
                    <span key={particleBurst.id} className="health-case-particle-origin" aria-hidden="true"
                      style={{ left: particleBurst.left + '%', top: particleBurst.top + '%' }}
                      onAnimationEnd={() => setParticleBurst((burst) => burst?.id === particleBurst.id ? null : burst)}>
                      {particleBurst.particles.map((style, index) => <span key={index} style={style} />)}
                    </span>
                  )}
                </button>
                {interfaceLayers.map(([name, description, left, top, width, height]) => (
                  <div key={name} className="health-case-interface-layer" data-health-reveal={name === '2' ? 'prescription' : 'interface'}
                    style={{ left: left / 3840 * 100 + '%', top: top / 13636 * 100 + '%', width: width / 3840 * 100 + '%' }}>
                    {name === '1' ? (
                      <div className="health-case-interface-home" style={{ aspectRatio: width + ' / ' + height }}>
                        {interfaceHome.map(([part, label, x, y, partWidth, partHeight, delay, motion]) => (
                          <img key={part} className={'health-case-interface-part health-case-interface-' + motion}
                            src={source('interface-home-' + part)} width={partWidth} height={partHeight} loading="lazy"
                            alt={label} style={{
                              left: x / width * 100 + '%',
                              top: y / height * 100 + '%',
                              width: partWidth / width * 100 + '%',
                              '--health-interface-delay': delay + 'ms',
                            }} />
                        ))}
                      </div>
                    ) : name === '2' ? (
                      <button type="button" className="health-case-interface-mockup-stage health-case-prescription"
                        aria-label="依次显示自主开方样机"
                        onClick={() => setPrescriptionStep((step) => Math.min(step + 1, interfaceMockups.prescription.length))}>
                        <img src={source('interface-prescription')} width={width} height={height} loading="lazy" alt={description} />
                        {interfaceMockups.prescription.map(([x, y, mockWidth, mockHeight], index) => (
                          <img key={index} className="health-case-interface-mockup health-case-prescription-phone"
                            data-visible={index < prescriptionStep ? '' : undefined}
                            src={source('interface-prescription-' + index)} width={mockWidth} height={mockHeight}
                            loading="lazy" alt={'自主开方步骤 ' + (index + 1)} style={{
                              left: x / width * 100 + '%', top: y / height * 100 + '%', width: mockWidth / width * 100 + '%',
                            }} />
                        ))}
                        {interfaceMockups.arrows.map(([x, y, arrowWidth, arrowHeight], index) => (
                          <img key={index} className="health-case-interface-mockup health-case-prescription-phone"
                            data-visible={index < prescriptionStep ? '' : undefined}
                            src={source('interface-prescription-arrow-' + index)} width={arrowWidth} height={arrowHeight}
                            loading="lazy" alt="" style={{
                              left: x / width * 100 + '%', top: y / height * 100 + '%', width: arrowWidth / width * 100 + '%',
                            }} />
                        ))}
                      </button>
                    ) : (name === '3' || name === '5') ? (
                      <div className="health-case-interface-mockup-stage">
                        <img src={source(name === '3' ? 'interface-consult' : 'interface-other')}
                          width={width} height={height} loading="lazy" alt={description} />
                        {interfaceMockups[name === '3' ? 'consult' : 'other'].map(([x, y, mockWidth, mockHeight], index) => {
                          const tiltKey = name + '-' + index;
                          const asset = name === '3' ? 'consult' : 'other';
                          return (
                            <button key={tiltKey} type="button" className="health-case-interface-mockup health-case-consult-phone"
                              data-tilt={interfaceTilts[tiltKey]} aria-label={'倾斜' + description + '样机 ' + (index + 1)}
                              onClick={() => setInterfaceTilts((tilts) => ({
                                ...tilts, [tiltKey]: tilts[tiltKey] === 'left' ? 'right' : 'left',
                              }))}
                              style={{ left: x / width * 100 + '%', top: y / height * 100 + '%', width: mockWidth / width * 100 + '%' }}>
                              <img src={source('interface-' + asset + '-' + index)} width={mockWidth} height={mockHeight}
                                loading="lazy" alt="" />
                            </button>
                          );
                        })}
                      </div>
                    ) : name === '4' ? (
                      <div className="health-case-interface-mockup-stage">
                        <img src={source('interface-patient')} width={width} height={height} loading="lazy" alt={description} />
                        {interfaceMockups.patient.map(([[x, y, mockWidth, mockHeight], panels], index) => (
                          <React.Fragment key={index}>
                            {patientPopups[index] && panels.map(([part, left, top, partWidth, partHeight]) => (
                              <img key={part} className="health-case-interface-mockup health-case-patient-popup"
                                src={source('interface-patient-' + index + '-' + part)} width={partWidth} height={partHeight}
                                loading="lazy" alt={part === 'popup' ? '患者端样机 ' + (index + 1) + ' 的界面详情' : '对应设计说明'}
                                style={{ left: left / width * 100 + '%', top: top / height * 100 + '%', width: partWidth / width * 100 + '%' }} />
                            ))}
                            <button type="button" className="health-case-interface-mockup health-case-patient-hit"
                              aria-label={'患者端样机 ' + (index + 1) + ' 的弹窗和说明'} aria-pressed={Boolean(patientPopups[index])}
                              onClick={() => setPatientPopups((popups) => ({ ...popups, [index]: !popups[index] }))}
                              style={{
                                left: x / width * 100 + '%', top: y / height * 100 + '%',
                                width: mockWidth / width * 100 + '%', height: mockHeight / height * 100 + '%',
                              }} />
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <img src={source('interface-' + name)} width={width} height={height}
                        loading="lazy" alt={description} />
                    )}
                  </div>
                ))}
                <button type="button" className="health-case-back-top" aria-label="返回杜仲健康顶部"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20V4m-7 7 7-7 7 7" />
                  </svg>
                </button>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
