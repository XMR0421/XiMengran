import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './travel-panel.css';

// Coordinates in the 768 px reference artwork.
const introBlocks = [
  [38, 45, 195, 67], [38, 104, 218, 138], [37, 193, 282, 228],
  [37, 239, 282, 285], [37, 295, 282, 319], [37, 330, 282, 353],
  [37, 398, 106, 411],
];
const researchRows = [
  [38, 56], [65, 76], [76, 87], [87, 98], [98, 109], [109, 121],
  [134, 144], [144, 156], [156, 167],
];
const researchBlocks = [
  ...researchRows.map(([top, bottom], order) => [49, top, 344, bottom, order]),
  ...researchRows.slice(0, -1).map(([top, bottom], order) => [416, top, 728, bottom, order]),
  [68, 237, 700, 255, researchRows.length],
];

const demoScreens = {
  2: [
    [36, 83, 104, 218],
    [150, 83, 105, 218],
    [276, 83, 105, 218],
    [391, 83, 105, 218],
    [518, 83, 105, 218],
    [633, 83, 105, 218],
  ],
  3: [
    [35, 52, 106, 218],
    [150, 52, 106, 218],
    [265, 52, 106, 218],
    [389, 52, 105, 218],
    [504, 52, 105, 218],
    [631, 52, 98, 218],
  ],
};

const heroScreens = Object.entries(demoScreens).flatMap(([panel, screens]) =>
  screens.map((crop) => ({ crop, panel: Number(panel) })));
const heroLanes = [
  [0, 6, 4],
  [1, 7, 9],
  [2, 8, 10],
  [3, 5, 11],
];
const heroTrackOrder = [1, 2, 3, 0, 1, 2, 3, 0];
const heroTrackPhases = [-6, -19, -13, -9, -17, -4, -22, -11];

function travelArtworkUrl(media, index) {
  return media(`travel-detail-${index + 1}.${index < 2 ? 'webp' : 'png'}`);
}

function TravelIllustration({ media }) {
  return (
    <div className="travel-illustration" aria-hidden="true">
      <div className="travel-illustration-grid">
        {heroTrackOrder.map((lane, index) => (
          <div className="travel-illustration-track" key={index} style={{ '--lane-phase': `${heroTrackPhases[index]}s` }}>
            {[0, 1, 2].map((repeat) => (
              <div className="travel-illustration-set" key={repeat}>
                {heroLanes[lane].map((screen) => {
                  const { crop: [left, top, width, height], panel } = heroScreens[screen];
                  return <div className="travel-illustration-screen" key={screen} style={{
                    aspectRatio: `${width} / ${height}`,
                    backgroundImage: `url("${travelArtworkUrl(media, panel)}")`,
                    backgroundSize: `${76800 / width}% ${33640 / height}%`,
                    backgroundPosition: `${left * 100 / (768 - width)}% ${top * 100 / (336.4 - height)}%`,
                  }} />;
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TravelPanel({ index, height, alt, media }) {
  const panel = useRef(null);
  const dialog = useRef(null);
  const previewImage = useRef(null);
  const previewSource = useRef(null);
  const zoom = useRef(null);
  const closing = useRef(false);
  const [preview, setPreview] = useState(null);
  const animated = index < 2;
  const artwork = travelArtworkUrl(media, index);

  useEffect(() => {
    const element = panel.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.classList.toggle('travel-panel-visible', entry.isIntersecting);
    }, { rootMargin: '-88px 0px -12% 0px' });
    element.classList.add('travel-panel-observed');
    observer.observe(element);
    return () => observer.disconnect();
  }, [animated]);

  function animatePreview(reverse) {
    const image = previewImage.current;
    const original = previewSource.current.getBoundingClientRect();
    const large = image.getBoundingClientRect();
    const x = original.left + original.width / 2 - large.left - large.width / 2;
    const y = original.top + original.height / 2 - large.top - large.height / 2;
    const small = { transform: `translate(${x}px, ${y}px) scale(${original.width / large.width}, ${original.height / large.height})` };
    const full = { transform: 'none' };
    return image.animate(reverse ? [full, small] : [small, full], {
      duration: reverse ? 200 : 240, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'both',
    });
  }

  useLayoutEffect(() => {
    if (!preview) return;
    dialog.current.showModal();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) zoom.current = animatePreview(false);
  }, [preview]);

  async function closePreview() {
    if (closing.current || !dialog.current.open) return;
    closing.current = true;
    zoom.current?.cancel();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await animatePreview(true).finished.catch(() => {});
    }
    dialog.current.close();
    closing.current = false;
  }

  const original = <img className="project-art" src={artwork} width="3840" height={height}
    alt={alt} loading={index === 0 ? 'eager' : 'lazy'} />;
  const percentY = (value) => `${value * 500 / height}%`;
  if (!animated) {
    return (
      <div ref={panel} className="travel-demo" style={{ '--travel-artwork': `url("${artwork}")` }}>
        {original}
        <div className="travel-demo-entrance" style={{
          top: percentY(demoScreens[index][0][1] - 4),
          height: percentY(226),
        }}>
          {demoScreens[index].map(([left, top, width, screenHeight], order) => {
            const cropLeft = left - 3;
            const cropTop = top - 4;
            const cropWidth = width + 6;
            const cropHeight = screenHeight + 8;
            const number = (index - 2) * 6 + order + 1;
            return <button key={left} type="button" className="travel-demo-phone" aria-label={`放大手机界面 ${number}`}
              aria-haspopup="dialog" onClick={(event) => {
                previewSource.current = event.currentTarget;
                setPreview({ number, width: width * 5, height: screenHeight * 5 });
              }} style={{
              left: `${cropLeft / 7.68}%`,
              width: `${cropWidth / 7.68}%`,
              backgroundSize: `${76800 / cropWidth}% ${height * 20 / cropHeight}%`,
              backgroundPosition: `${cropLeft * 100 / (768 - cropWidth)}% ${cropTop * 100 / (height / 5 - cropHeight)}%`,
              '--phone-offset': order < 3 ? '-160%' : '160%',
              '--phone-delay': `${(order < 3 ? order : 5 - order) * 170}ms`,
            }} />;
          })}
        </div>
        {index === 3 && <a className="travel-demo-entry" href="#travel-demo">体验拾行交互 Demo ↓</a>}
        <dialog ref={dialog} className="travel-screen-preview" aria-label={preview ? `手机界面 ${preview.number} 大图` : undefined}
          onClick={closePreview} onCancel={(event) => { event.preventDefault(); closePreview(); }}
          onClose={() => setPreview(null)}>
          {preview && <button type="button" aria-label="关闭大图">
            <img ref={previewImage} src={media(`travel-screen-${preview.number}.png`)}
              width={preview.width} height={preview.height} alt={`手机界面 ${preview.number}`} />
          </button>}
        </dialog>
      </div>
    );
  }

  const regions = index === 0 ? introBlocks : researchBlocks;
  return (
    <div ref={panel} className={`travel-panel travel-panel-${index + 1}`}
      style={{ '--travel-artwork': `url("${artwork}")` }}>
      {original}
      <img className="travel-panel-background" alt="" width="3840" height={height}
        src={media(`travel-detail-${index + 1}-background.webp`)} />
      {index === 0 && <TravelIllustration media={media} />}
      {regions.map(([left, top, right, bottom, order], indexInPanel) => (
        <div key={`${left}-${top}`} className="travel-text-slice" aria-hidden="true" style={{
          '--slice-delay': `${(order ?? indexInPanel) * (index === 0 ? 95 : 145)}ms`,
          '--slice-clip': `inset(${percentY(top)} ${(768 - right) / 7.68}% ${percentY(height / 5 - bottom)} ${left / 7.68}%)`,
        }} />
      ))}
    </div>
  );
}
