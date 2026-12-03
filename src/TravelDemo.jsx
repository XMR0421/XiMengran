import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './travel-demo.css';

const storageKey = 'portfolio-travel-demo-v1';
const steps = ['灵感', '条件', '生成', '计划', '经验', '执行'];
const notes = [
  { id: 'street', title: '杭州适合慢慢走的一条街', place: '南宋御街 · 中山中路', tag: '城市漫步 · 老街', author: '慢慢走的路人甲' },
  { id: 'coffee', title: '藏在巷子里的社区咖啡馆', place: '大兜路 · 小河直街一带', tag: '咖啡 · 散步', author: '一杯手冲的日常' },
  { id: 'mountain', title: '周末不赶路的城市漫步路线', place: '北山街 · 宝石山一带', tag: '城市漫步 · 拍照', author: '不赶路日记' },
  { id: 'gallery', title: '杭州小众展览与艺术空间', place: '天目里 · 艺术空间', tag: '展览 · 艺术', author: '周末小展览' },
  { id: 'city', title: '适合拍照的城市街角', place: '上城区 · 城市街道', tag: '拍照 · 散步', author: '街头观察员' },
  { id: 'food', title: '本地人常去的平价小店', place: '武林路 · 十奎巷', tag: '美食 · 平价', author: '杭州食记' },
];
const experiences = [
  ['路线体验补充', '北山街环湖步道', '北山街这段我走过三次，周末上午人还算少，过了十点半就开始挤了。宝石山那段台阶如果刚下过雨会滑，建议穿防滑一点的鞋。', '走过三遍的阿元'],
  ['消费提醒', '武林路小吃街', '武林路那一片小吃单价不贵但很容易买多。人均五十可以先当作预算，咖啡馆加甜点也会比单杯贵十来块。', '月底自救小组'],
  ['待核实 / 避坑', '天目里 · 当代艺术空间', '天目里的展经常换，出发前查一下当期展览和开放时间，有些展要提前预约。', '看展踩坑记录'],
];
const conditions = { duration: '一天', budget: 300, interests: ['咖啡探店', '城市漫步', '拍照打卡'], pace: '轻松慢逛', company: '和朋友' };
const progress = ['整理所选笔记中的地点与体验', '匹配你的时间、预算和兴趣', '生成可编辑的周末计划'];
const stopDetails = {
  breakfast: ['上城区 · 十奎巷', '笔记提醒“七点前去才有位子”，如果行程从早上开始，这是最划算的一站。', '40 分钟', ['当日营业时间', '是否容易排队', '是否还有座位']],
  street: ['上城区 · 中山中路 · 鼓楼以北', '笔记里说这条路“会想走两遍”，老房子和新小店混在一起，是整趟漫步最好铺开的一段。', '50 分钟', ['沿街店铺营业时间', '步行路线与交通']],
  community: ['上城区 · 馒头山', '两条笔记都提到这里，坡道、老社区和生活气混在一起，是拍照点里最耐逛的一个。', '55 分钟', ['社区道路施工情况', '是否需要绕行居民区']],
};

function readSavedPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved?.stops) && saved.options && Array.isArray(saved.sources)
      ? { ...saved, tips: saved.tips ?? [], initialStops: saved.initialStops ?? saved.stops }
      : null;
  } catch {
    return null;
  }
}

function buildPlan(sources, options) {
  const route = [
    ['breakfast', '十奎巷早点铺', '09:30 – 10:10', 25, '美食探索'],
    ['street', '南宋御街步行段', '10:25 – 11:15', 0, '城市漫步'],
    ['community', '馒头山社区', '11:30 – 12:25', 0, '拍照打卡'],
    ['coffee', '小河直街社区咖啡馆', '13:00 – 13:50', 38, '咖啡探店'],
    ['mountain', '北山街环湖步道', '14:00 – 15:00', 0, '城市漫步'],
    ['gallery', '天目里艺术空间', '14:30 – 15:30', 0, '展览艺术'],
    ['city', '上城区城市街角', '15:40 – 16:20', 0, '拍照打卡'],
    ['food', '武林路小吃街', '16:30 – 17:15', 50, '美食探索'],
  ];
  const preferred = route.filter(([id, , , , tag]) => sources.includes(id) || options.interests.includes(tag));
  const limit = options.duration === '半天' ? 2 : options.duration === '两天' ? 5 : 3;
  const count = options.pace === '尽可能多逛' ? limit + 1 : limit;
  const stops = [...new Set([route[0], ...route.filter(([id]) => sources.includes(id)), ...preferred, ...route])].slice(0, count)
    .sort((a, b) => route.indexOf(a) - route.indexOf(b))
    .map(([id, name, time, cost]) => ({ id, name, time, cost, note: '', done: false }));
  return { sources, options, stops, initialStops: stops, tips: [] };
}

function Choices({ label, help, values, selected, onChoose, details }) {
  return (
    <fieldset className="travel-demo-options">
      <legend>{label}</legend>
      {help && <p>{help}</p>}
      <div className={details ? 'travel-live-radio-list' : 'travel-live-chips'}>
      {values.map((value) => (
        <button key={value} type="button" aria-pressed={selected.includes(value)} onClick={() => onChoose(value)}>
          {details ? <><i aria-hidden="true" /><span><strong>{details[value][0]}</strong><small>{details[value][1]}</small></span></>
            : <>{selected.includes(value) && selected.length > 1 ? '✓ ' : ''}{value}</>}
        </button>
      ))}
      </div>
    </fieldset>
  );
}

export default function TravelDemo({ media }) {
  const [plan, setPlan] = useState(readSavedPlan);
  const [saved, setSaved] = useState(Boolean(plan));
  const [sources, setSources] = useState([]);
  const [options, setOptions] = useState(conditions);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const [editing, setEditing] = useState(null);
  const [pickedTips, setPickedTips] = useState([]);
  const [status, setStatus] = useState('');
  const [overlay, setOverlay] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(false);
  const titleRef = useRef(null);
  const phoneRef = useRef(null);
  const bodyRef = useRef(null);
  const dialogRef = useRef(null);
  const dialogTrigger = useRef(null);

  function go(next) {
    setEditing(null);
    setStatus('');
    setOverlay(null);
    if (next === 4) setPickedTips(plan.tips);
    setStep(next);
  }

  const previousStep = useRef(step);
  useLayoutEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    bodyRef.current.scrollTop = 0;
    const { top } = phoneRef.current.getBoundingClientRect();
    if (top < 78 || top > window.innerHeight - 220) {
      phoneRef.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (step !== 2) return;
    const timer = window.setTimeout(() => {
      if (phase < progress.length - 1) {
        setPhase(phase + 1);
        return;
      }
      setPlan(buildPlan(sources, options));
      setPickedTips([]);
      setSaved(false);
      go(3);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [step, phase, sources, options]);

  const toggle = (values, value) => values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
  const changeOption = (key, value) => setOptions((current) => ({ ...current, [key]: value }));
  const editPlan = (changes) => {
    setPlan((current) => ({ ...current, ...changes }));
    setSaved(false);
    setStatus('');
  };
  useLayoutEffect(() => {
    if (overlay) {
      dialogRef.current?.querySelector('button')?.focus({ preventScroll: true });
    } else {
      dialogTrigger.current?.focus({ preventScroll: true });
      dialogTrigger.current = null;
    }
  }, [overlay]);

  function openOverlay(next) {
    dialogTrigger.current = document.activeElement;
    setOverlay(next);
  }

  function handleDialogKeys(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOverlay(null);
    }
    if (event.key !== 'Tab') return;
    const buttons = Array.from(event.currentTarget.querySelectorAll('button:not(:disabled)'));
    const from = event.shiftKey ? buttons[0] : buttons.at(-1);
    const to = event.shiftKey ? buttons.at(-1) : buttons[0];
    if (document.activeElement === from) {
      event.preventDefault();
      to?.focus();
    }
  }

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function updateStop(id, changes) {
    editPlan({ stops: plan.stops.map((stop) => stop.id === id ? { ...stop, ...changes } : stop) });
  }

  function moveStop(index, offset) {
    const stops = [...plan.stops];
    const [stop] = stops.splice(index, 1);
    stops.splice(index + offset, 0, stop);
    const reordered = stops.map((item, position) => ({ ...item, time: plan.stops[position].time }));
    editPlan({ stops: reordered });
  }
  function savePlan() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(plan));
      setSaved(true);
      setStatus('已保存到此浏览器，刷新后可继续。');
    } catch {
      setStatus('浏览器无法保存，当前页仍可继续操作。');
    }
  }

  const titles = ['周末去哪儿？', '做一份适合你的计划', '生成计划', '计划详情', '出发前，看看大家的经验', '执行清单'];
  const total = plan?.stops.reduce((sum, stop) => sum + stop.cost, 0) ?? 0;
  const done = plan?.stops.filter((stop) => stop.done).length ?? 0;
  const headerTitles = ['拾行', '设置条件', '生成计划', '计划详情', '社区经验', '执行清单'];
  const budgetDetails = {
    300: ['300 元以内', '主打免费与平价'],
    500: ['500 元以内', '可以逛展、喝咖啡'],
    800: ['800 元以内', '含一顿正餐与门票'],
  };
  const paceDetails = {
    轻松慢逛: ['轻松慢逛', '少几个点，多待一会儿'],
    适中充实: ['适中充实', '该逛的都逛到'],
    尽可能多逛: ['尽可能多逛', '路线排满，走得多'],
  };

  return (
    <section className="travel-live" id="travel-demo" aria-label="拾行交互 Demo">
      <div className="travel-live-phone" ref={phoneRef}>
        <header className="travel-live-header" inert={Boolean(overlay)}>
          {step > 0 && <button type="button" aria-label="返回上一步"
            onClick={() => go([0, 0, 1, 1, 3, 3][step])}>‹</button>}
          <strong>{headerTitles[step]}</strong>
          {(step === 3 || step === 5) && <small>{saved ? '已保存' : '未保存'}</small>}
        </header>
        <nav aria-label="拾行流程" className="travel-live-steps" inert={Boolean(overlay)}>
          {steps.map((label, index) => (
            <button key={label} type="button" aria-current={step === index ? 'step' : undefined}
              disabled={index === 2 || index === step || (index === 1 && !sources.length) || (index >= 3 && !plan)}
              data-complete={index < step || undefined}
              onClick={() => go(index)}><span>{index < step ? '✓' : index + 1}</span> {label}</button>
          ))}
        </nav>
        <div className="travel-live-body" ref={bodyRef} tabIndex={0} aria-label={headerTitles[step]} inert={Boolean(overlay)}>
          <h3 ref={titleRef} tabIndex={-1} className={step === 2 || step === 3 ? 'travel-live-sr' : undefined}>{titles[step]}</h3>
          {step === 0 && <>
            <p>从收藏的灵感出发，拼出属于你的周末计划。</p>
            <small className="travel-live-badge">Demo 演示数据 · 非真实笔记</small>
            {plan && <div className="travel-live-card">
              <strong>{saved ? '已保存的计划' : '进行中的计划（未保存）'}</strong>
              <p>{plan.options.company}的杭州周末漫游 · {saved ? '刷新后仍可继续' : '返回计划页点「保存计划」可保留'}</p>
              <div className="travel-live-actions">
                <button type="button" onClick={() => go(3)}>继续编辑</button>
                <button type="button" onClick={() => go(5)}>执行清单</button>
              </div>
            </div>}
            <h4>✧ 我收藏的灵感</h4>
            <p>{sources.length ? `已选择 ${sources.length} 条笔记，AI 会优先从这些笔记里整理地点与体验。` : '选择 1 条以上笔记，就可以开始生成计划。'}</p>
            <div className="travel-live-notes">
              {notes.map(({ id, title, place, tag, author }) => (
                <button key={id} type="button" aria-pressed={sources.includes(id)}
                  onClick={() => setSources(toggle(sources, id))}>
                  <img src={media(`travel-demo-${id}.jpg`)} alt="" loading="lazy" width="224" height="275" />
                  <i aria-hidden="true">✓</i>
                  <span><strong>{title}</strong><small>{place}</small><small>{tag}</small><small>◉ {author}</small></span>
                </button>
              ))}
            </div>
            <p className="travel-live-notice">拾行会把收藏提到的地点与体验整理成计划。出发前请以地点官方信息为准。</p>
          </>}
          {step === 1 && <>
            <p>已选择 {sources.length} 条笔记，接下来告诉拾行你的时间和预算。</p>
            {plan && <p className="travel-live-notice">你已有一份计划。重新生成会覆盖当前计划及所有手动编辑（已保存的版本不受影响）。</p>}
            <Choices label="出行时间" help="决定行程能排进几个停留点" values={['半天', '一天', '两天']} selected={[options.duration]} onChoose={(value) => changeOption('duration', value)} />
            <Choices label="预算" help="按人均估算，不含往返大交通" values={[300, 500, 800]} details={budgetDetails} selected={[options.budget]} onChoose={(value) => changeOption('budget', value)} />
            <Choices label="兴趣偏好" help="可多选，至少选 1 个更容易生成合适的路线" values={['咖啡探店', '城市漫步', '展览艺术', '美食探索', '拍照打卡']}
              selected={options.interests} onChoose={(value) => changeOption('interests', toggle(options.interests, value))} />
            <Choices label="出行节奏" help="节奏越慢，停留点越少、每处待得越久" values={['轻松慢逛', '适中充实', '尽可能多逛']} details={paceDetails} selected={[options.pace]} onChoose={(value) => changeOption('pace', value)} />
            <Choices label="同行方式" help="会影响推荐理由里的提示" values={['一个人', '和朋友']} selected={[options.company]} onChoose={(value) => changeOption('company', value)} />
          </>}
          {step === 2 && <div className="travel-live-generation" role="status">
            <span className="travel-live-spinner" aria-hidden="true" />
            <strong>正在{progress[phase]}……</strong>
            <p>正在处理 3 个步骤，大概需要几秒钟</p>
            <ol>{progress.map((label, index) => <li key={label} data-phase={index === phase ? 'current' : undefined}>
              {index < phase ? '✓ ' : ''}{label}
            </li>)}</ol>
            <small className="travel-live-badge">ⓘ Demo 模拟生成 · 未调用真实大模型</small>
          </div>}
          {step === 3 && plan && <>
            <div className="travel-live-notice travel-live-summary">
              <strong>{plan.options.company}的杭州周末漫游</strong>
              <div className="travel-live-tags">
                <small>{plan.options.duration}</small><small>预算 ≤ ¥{plan.options.budget}</small>
                <small>来自 {plan.sources.length} 条笔记</small><small>{plan.stops.length} 站</small>
              </div>
            </div>
            <div><div className="travel-live-metric"><small>计划完成度</small><strong>{done} / {plan.stops.length}</strong></div>
              <progress max={Math.max(1, plan.stops.length)} value={done} aria-label="计划完成度" /></div>
            <div className="travel-live-card">
              <div className="travel-live-metric"><span><small>预估总花费</small><strong>¥{total}</strong></span>
                <span><small>预算上限</small><b>¥{plan.options.budget}</b></span></div>
              <progress max={plan.options.budget} value={total} aria-label="预算使用" />
              <div className="travel-live-metric"><small>已用 {Math.round(total / plan.options.budget * 100)}%</small><small>剩余 ¥{plan.options.budget - total}</small></div>
            </div>
            <div className="travel-live-actions travel-live-split">
              <button type="button" onClick={() => openOverlay({ type: 'checks' })}>⚠ 查看待核实信息</button>
              <button type="button" onClick={() => openOverlay({ type: 'restore' })}>⟳ 恢复初始计划</button>
            </div>
            <p className="travel-live-notice">✧ 路线和花费为演示估算，实际信息请以地点官方信息为准。</p>
            {plan.stops.map((stop, index) => {
              const [address, description, duration, checks] = stopDetails[stop.id] ?? ['杭州', '根据已选灵感整理的停留点。', '约 45 分钟', ['开放时间', '交通情况']];
              return (
              <article className="travel-live-card" key={stop.id}>
                <div className="travel-live-stop-time"><small>◷ {stop.time}</small><small>第 {index + 1} / {plan.stops.length} 站</small></div>
                <strong>{stop.name}</strong>
                <small>♧ {address}</small>
                <p>{description}</p>
                <div className="travel-live-tags">
                  <small>约 ¥{stop.cost}</small><small>◷ {duration}</small>
                  <button type="button" className="travel-live-check-tag" onClick={() => openOverlay({ type: 'checks', stop })}>⚠ {checks.length} 项待核实</button>
                </div>
                <small>{index === 0 ? '从出发地前往，交通时间待核实' : '距上一站约 15 分钟（步行 / 骑行估算）'}</small>
                {stop.note && <p>{stop.note}</p>}
                {editing?.id === stop.id ? (
                  <form className="travel-live-edit" onSubmit={(event) => {
                    event.preventDefault();
                    updateStop(stop.id, { name: editing.name.trim() || stop.name, cost: Number(editing.cost), note: editing.note });
                    setEditing(null);
                  }}>
                    <label>地点<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label>
                    <label>预估花费<input type="number" min="0" required value={editing.cost} onChange={(event) => setEditing({ ...editing, cost: event.target.value })} /></label>
                    <label>备注<textarea value={editing.note} onChange={(event) => setEditing({ ...editing, note: event.target.value })} /></label>
                    <div className="travel-live-actions"><button type="button" onClick={() => setEditing(null)}>取消</button><button type="submit">保存</button></div>
                  </form>
                ) : <div className="travel-live-actions travel-live-stop-actions">
                  <button type="button" onClick={() => openOverlay({ type: 'source', stop })}>▤ 来源笔记 {plan.sources.length}</button>
                  <button type="button" onClick={() => setEditing(stop)}>✎ 编辑</button>
                  <button type="button" aria-pressed={stop.done} onClick={() => updateStop(stop.id, { done: !stop.done })}>{stop.done ? '取消完成' : '✓ 标记完成'}</button>
                  <button type="button" disabled={index === 0} onClick={() => moveStop(index, -1)}>↑ 上移</button>
                  <button type="button" disabled={index === plan.stops.length - 1} onClick={() => moveStop(index, 1)}>↓ 下移</button>
                  <button type="button" onClick={() => openOverlay({ type: 'delete', stop })}>删除</button>
                </div>}
              </article>
              );
            })}
            {plan.tips.length > 0 && <div className="travel-live-notice"><strong>社区经验备注</strong>
              <ul>{plan.tips.map((index) => <li key={index}>{experiences[index][2]}</li>)}</ul>
            </div>}
          </>}
          {step === 4 && plan && <>
            <p>社区经验用于补充、核实和完善计划。这里的 AI 只负责整理和提示，不做事实判定。</p>
            <small className="travel-live-badge">以下 3 条为 Demo 模拟内容</small>
            <div className="travel-live-stack">
              {experiences.map(([label, place, detail, author], index) => (
                <button key={place} type="button" className="travel-live-card" aria-pressed={pickedTips.includes(index)}
                  onClick={() => setPickedTips(toggle(pickedTips, index))} data-tip={index}>
                  <span className="travel-live-metric"><strong><b>{author[0]}</b> {author}</strong><small>{label}</small></span>
                  <span>{detail}</span><small>♧ {place}　不在当前计划中</small>
                </button>
              ))}
            </div>
            {(pickedTips.length > 0 || plan.tips.length > 0) && <div className="travel-live-actions">
              <button type="button" className="travel-live-primary"
                onClick={() => { editPlan({ tips: pickedTips }); setStatus('已将选中经验写进行程备注'); }}>
                {pickedTips.length ? '把选中经验写进行程备注' : '移除已写入的经验'}</button></div>}
            <p className="travel-live-notice">ⓘ AI 归纳：3 条经验里，有 1 条是路线体验补充，另有 2 条提醒需要提前核实。</p>
            <form className="travel-live-edit travel-live-card" onSubmit={(event) => { event.preventDefault(); setAnswer(true); }}>
              <label>✎ 我有问题想问大家<textarea value={question} onChange={(event) => { setQuestion(event.target.value); setAnswer(false); }} placeholder="比如：这条路线雨天还能走吗？" /></label>
              <div className="travel-live-actions"><button className="travel-live-primary" type="submit" disabled={!question.trim()}>提交提问</button></div>
              {answer && <p>已记录提问。演示回答：出发前先查天气和景点开放信息，雨天优先安排室内停留点。</p>}
            </form>
            <p className="travel-live-notice">社区经验会随时间变化，出发前请以地点官方信息为准。</p>
          </>}
          {step === 5 && plan && <>
            <p>边走边勾，走完这一趟就算真的出发过了。</p>
            <div className="travel-live-notice travel-live-completion">
              <strong>{done} / {plan.stops.length}</strong><small>已完成行程</small>
              <progress max={Math.max(plan.stops.length, 1)} value={done} aria-label="行程完成进度" />
              <div className="travel-live-metric"><small>已完成花费约 ¥{plan.stops.filter((stop) => stop.done).reduce((sum, stop) => sum + stop.cost, 0)}</small>
                <small>全程 {plan.stops.length} 站</small></div>
            </div>
            {plan.stops.map((stop) => (
              <label className="travel-live-task" key={stop.id}>
                <input type="checkbox" checked={stop.done} onChange={(event) => editPlan({
                  stops: plan.stops.map((item) => item.id === stop.id ? { ...item, done: event.target.checked } : item),
                })} />
                <span><strong>{stop.name}</strong><small>◷ {stop.time} · {stopDetails[stop.id]?.[0] ?? '杭州'}</small><small>约 ¥{stop.cost}</small></span>
              </label>
            ))}
            <p className="travel-live-notice">{saved ? '当前计划已保存到本地，刷新页面后可恢复。' : '当前进度有改动，保存后刷新页面仍可恢复。'}</p>
            <div className="travel-live-stack">
              <button type="button" onClick={savePlan}>再次保存</button>
              <button type="button" onClick={() => go(3)}>回到计划详情继续编辑</button>
              <button type="button" onClick={() => openOverlay({ type: 'clear' })}>清空演示计划</button>
            </div>
          </>}
        </div>
        <p className="travel-live-status" role="status">{status}</p>
        {step !== 2 && <footer className="travel-live-footer" inert={Boolean(overlay)}>
          {step === 0 && <button type="button" className="travel-live-primary" disabled={!sources.length}
            onClick={() => go(1)}>{sources.length ? `用这些灵感生成计划（${sources.length}）` : '先选择至少 1 条笔记'}</button>}
          {step === 1 && <button type="button" className="travel-live-primary"
            onClick={() => { setPhase(0); go(2); }}>✧ 生成我的计划</button>}
          {step === 3 && <>
            <button type="button" className="travel-live-primary" onClick={savePlan}>保存计划</button>
            <div className="travel-live-split">
              <button type="button" onClick={() => go(4)}>查看社区经验</button>
              <button type="button" onClick={() => go(5)}>开始出发 · 执行清单</button>
            </div>
          </>}
          {step === 4 && <button type="button" className="travel-live-primary" onClick={() => go(3)}>返回计划详情</button>}
          {step === 5 && <button type="button" className="travel-live-primary" onClick={savePlan}>保存当前进度</button>}
        </footer>}
      {overlay && <div className="travel-live-overlay"
        onClick={(event) => { if (event.target === event.currentTarget) setOverlay(null); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="travel-live-dialog-title"
        className={`travel-live-dialog ${overlay.type === 'checks' ? 'travel-live-sheet' : ''}`}
        onKeyDown={handleDialogKeys}>
        {overlay?.type === 'checks' && <>
          <div className="travel-live-metric"><h4 id="travel-live-dialog-title">待核实信息</h4><button type="button" aria-label="关闭待核实信息" onClick={() => setOverlay(null)}>×</button></div>
          <p>内容根据演示计划整理，出发前请自行确认。</p>
          <ul>{(overlay.stop ? [overlay.stop] : plan.stops).flatMap((stop) =>
            (stopDetails[stop.id]?.[3] ?? ['开放时间', '交通情况']).map((item) => <li key={`${stop.id}-${item}`}>⚠ <strong>{stop.name}</strong> · {item}</li>))}</ul>
          <p className="travel-live-notice">拾行会提示待核实的问题，实际信息以地点官方公示为准。</p>
        </>}
        {overlay?.type === 'source' && <>
          <h4 id="travel-live-dialog-title">来源笔记</h4>
          <ul>{notes.filter((note) => plan.sources.includes(note.id)).map((note) => <li key={note.id}>{note.title} · {note.place}</li>)}</ul>
          <button type="button" onClick={() => setOverlay(null)}>关闭</button>
        </>}
        {['restore', 'delete', 'clear'].includes(overlay?.type) && <>
          <h4 id="travel-live-dialog-title">{{ restore: '恢复初始计划？', delete: '删除这一站？', clear: '清空演示计划？' }[overlay.type]}</h4>
          <p>{{ restore: '将丢弃已修改的行程、排序和完成状态，恢复生成时的样子。',
            delete: `将从当前行程移除「${overlay.stop?.name ?? ''}」。`, clear: '当前计划和此浏览器里的保存进度将被清空。' }[overlay.type]}</p>
          <div className="travel-live-split">
            <button type="button" onClick={() => setOverlay(null)}>取消</button>
            <button type="button" className="travel-live-primary" onClick={() => {
              if (overlay.type === 'restore') editPlan({ stops: plan.initialStops, tips: [] });
              if (overlay.type === 'delete') editPlan({ stops: plan.stops.filter((stop) => stop.id !== overlay.stop.id) });
              if (overlay.type === 'clear') {
                try { localStorage.removeItem(storageKey); } catch { setStatus('浏览器无法清除本地保存。'); setOverlay(null); return; }
                setPlan(null);
                setSaved(false);
                setSources([]);
                setOptions(conditions);
                go(0);
              }
              setEditing(null);
              setOverlay(null);
            }}>{{ restore: '恢复', delete: '删除', clear: '清空' }[overlay.type]}</button>
          </div>
        </>}
      </div>
      </div>}
      </div>
    </section>
  );
}
