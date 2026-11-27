import { GH, LI, InkButton, Ext } from './ui';

const TAGS = [
  ['HTML & CSS', 14.7, 54, 4.05],
  ['JavaScript', 32.5, 72, 3.6],
  ['Hackathons', 52, 76, 4.2],
  ['AI curious', 70, 60, 3.3],
];

export default function Hero() {
  return (
    <section className="hero">
      <div className="scene" aria-hidden="true">
        <div className="plane plane--sky" data-depth="4" />
        <div className="plane" data-depth="8">
          <img className="scene-img" data-art="far" alt="" />
        </div>
        <div className="plane" data-depth="11">
          <div className="hero__word">
            <span className="hero__marq">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i}>Vaishnavi</span>
              ))}
            </span>
          </div>
        </div>
        <div className="plane" data-depth="14">
          <img className="scene-img" data-art="mid" alt="" />
          <div className="mist mist--high" />
        </div>
        <div className="plane scene__leaves scene__leaves--back" data-depth="18" />
        <div className="plane" data-depth="22">
          <img className="scene-img scene-img--left" data-art="pineL" alt="" />
          <img className="scene-img scene-img--right" data-art="pineR" alt="" />
          <div className="mist mist--low" />
        </div>
        <div className="plane" data-depth="28">
          <img className="scene-img scene-img--rock" data-art="near" alt="" />
          <div className="scene__enso">
            <svg viewBox="0 0 400 400">
              <path className="enso__path" d="" />
            </svg>
            <span className="enso__seal" lang="ja">
              ヴ
            </span>
          </div>
        </div>
        <div className="plane" data-depth="36">
          <div className="mist mist--ground" />
          <div className="mist mist--hero" />
        </div>
        <div className="plane scene__leaves scene__leaves--front" data-depth="46" />
        <div className="plane" data-depth="58">
          <img className="scene-img scene-img--branch" data-art="branch" alt="" />
        </div>
        <div className="scene__fog" />
        <div className="scene__grain" />
        <div className="scene__melt" />
      </div>

      <button className="intro__skip" type="button">
        Skip{' '}
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 7 5 5-5 5M13 7l5 5-5 5" />
        </svg>
      </button>

      <div className="hero__inner">
        <p className="hero__label label">CS student · Newton School of Technology</p>
        <h1 className="hero__title">Learning to build the web, one brushstroke at a time</h1>
        <p className="hero__lead">
          I&apos;m Vaishnavi Pal, a first-year Computer Science student at Newton School of Technology. I build websites with HTML, CSS and JavaScript, and I&apos;m curious about how AI works on the inside.
        </p>
        <div className="hero__actions">
          <InkButton href="#work" icon>
            See my projects
          </InkButton>
          <Ext className="hero__gh link" href={GH}>
            GitHub
          </Ext>
          <Ext className="hero__gh link" href={LI}>
            LinkedIn
          </Ext>
        </div>
      </div>

      <div className="hero__tags">
        <img className="hero__tagbranch" data-art="tagBranch" alt="" aria-hidden="true" />
        <ul aria-label="What I do">
          {TAGS.map(([t, ax, ay, h]) => (
            <li key={t} style={{ '--ax': ax, '--ay': ay, '--h': h }}>
              <span className="tag">
                <span className="tag__text">{t}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
