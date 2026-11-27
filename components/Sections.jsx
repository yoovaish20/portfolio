import { GH, LI, MAIL, EMAIL, InkButton, Arrow, Ext } from './ui';
import { projects } from '@/lib/motion/projects';

export function Works() {
  return (
    <section className="works" id="work" aria-labelledby="works-title">
      <header className="chapter">
        <h2 className="chapter__title" id="works-title">
          Projects
        </h2>
        <p className="chapter__intro">Things I&apos;ve made at hackathons and on late nights. Small, honest, and a little better every time.</p>
        <div className="pond" aria-hidden="true">
          <div className="pond__band" />
          <div className="pond__reflection" lang="ja">
            <span>作品</span>
          </div>
          <img className="pond__ring" data-art="ripple2" alt="" />
          <div className="pond__branch">
            <img data-art="twig" alt="" />
          </div>
        </div>
      </header>

      <div className="grove">
        {projects.map((p, i) => {
          const side = i % 2 ? 'l' : 'r';
          const main = p.live || p.repo;
          return (
            <article key={p.id} className={`passage passage--${side}`} data-i={i} aria-labelledby={`p-${p.id}`}>
              <div className="passage__stage">
                <div className="passage__trunk" aria-hidden="true">
                  <img className="passage__trunk-img" alt="" />
                  <div className="passage__blooms" />
                </div>
                <div className="passage__petals" aria-hidden="true" />
                <div className="work-card">
                  <span className="work-card__rule work-card__rule--t" />
                  <span className="work-card__rule work-card__rule--m" />
                  <span className="work-card__rule work-card__rule--b" />
                  <span className="work-card__rule work-card__rule--l" />
                  <span className="work-card__rule work-card__rule--r" />
                  <div className="work-card__paper" />
                  <Ext className="work-card__media" href={main}>
                    <span className="sr-only">Open {p.name}</span>
                    <span className="work-depth">
                      <img className="work-card__img" alt="" />
                      <canvas className="work-card__gl" aria-hidden="true" />
                    </span>
                  </Ext>
                  <div className="work-card__info">
                    <div className="work-card__head">
                      <span className="work-card__num label">{String(i + 1).padStart(2, '0')}</span>
                      <span className="work-card__kind label">{p.kind}</span>
                    </div>
                    <h3 className="work-card__title" id={`p-${p.id}`}>
                      {p.name}
                    </h3>
                    <p className="work-card__desc">{p.desc}</p>
                    <ul className="work-card__tags">
                      {p.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="work-card__cta">
                    {p.live ? (
                      <>
                        <InkButton href={p.live} variant="btn--sm" icon>
                          Visit live site
                        </InkButton>
                        <Ext className="link" href={p.repo}>
                          Source code
                        </Ext>
                      </>
                    ) : (
                      <InkButton href={p.repo} variant="btn--sm" icon>
                        View on GitHub
                      </InkButton>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="works__foot">
        <p className="works__more label">More on GitHub</p>
        <ul className="works__list">
          <li>
            <Ext className="link" href="https://github.com/yoovaish20/COLLEGE-FEST-2026">
              VIBE 26 — college fest site in pure HTML &amp; CSS
            </Ext>
          </li>
          <li>
            <Ext className="link" href="https://github.com/yoovaish20/Enigma_lab">
              Enigma Lab — practice &amp; logbook
            </Ext>
          </li>
        </ul>
        <InkButton href="https://github.com/yoovaish20?tab=repositories" icon>
          All repositories
        </InkButton>
      </div>
    </section>
  );
}

const SKILLS = [
  ['Web fundamentals', 'Semantic HTML and modern CSS: grids, responsive layouts and animation, written by hand so I understand every line.', 'https://github.com/yoovaish20/COLLEGE-FEST-2026', 'See a pure HTML & CSS build'],
  ['JavaScript', 'Interactive pages, canvas drawing and talking to libraries in the browser, without a framework getting in the way.', 'https://github.com/yoovaish20/NIRMAN-3.0', 'See FixMyCampus'],
  ['AI & machine learning', 'Running a small language model fully in the browser taught me what perplexity, tokens and probabilities really are.', 'https://github.com/yoovaish20/perplexity-lab', 'See Perplexity Lab'],
  ['Hackathons & teamwork', 'Shipping under a deadline with a team: splitting work, using Git together and deploying to Vercel before the clock runs out.', 'https://nirman-3-0.vercel.app', 'See a hackathon build live'],
];

export function Skills() {
  return (
    <section className="skills" id="skills" aria-labelledby="skills-title">
      <div className="skills__inner">
        <div className="skills__lead">
          <h2 className="skills__title" id="skills-title">
            How I learn by building
          </h2>
          <p className="skills__intro">Every project starts as a question. I learn the idea, build a small version, then ship it somewhere real so people can use it. Then I start again with a harder question.</p>
          <div className="ripple" aria-hidden="true">
            <div className="ripple__water">
              <img className="ripple__ring" data-art="ripple1" alt="" />
              <img className="ripple__ring" data-art="ripple2" alt="" />
              <img className="ripple__ring" data-art="ripple3" alt="" />
              <img className="ripple__petal" data-art="petal" alt="" />
              <img className="ripple__mirror" data-art="petal" alt="" />
            </div>
            <ol className="ripple__steps">
              <li>LEARN</li>
              <li>BUILD</li>
              <li>SHIP</li>
            </ol>
          </div>
        </div>
        <ul className="skills__list">
          {SKILLS.map(([t, d, h, l]) => (
            <li key={t} className="skill link-host">
              <span className="skill__rule" aria-hidden="true" />
              <h3 className="skill__title">{t}</h3>
              <p className="skill__text">{d}</p>
              <Ext className="skill__link link" href={h}>
                {l} <Arrow />
              </Ext>
            </li>
          ))}
        </ul>
        <span className="skills__end" aria-hidden="true" />
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="profile" id="about" aria-labelledby="profile-title">
      <div className="profile__panel">
        <canvas className="profile__wash" aria-hidden="true" />
        <div className="profile__art" aria-hidden="true">
          <div className="profile__tree">
            <canvas className="profile__tree-gl" />
          </div>
          <div className="profile__person">
            <span className="profile__shadow" />
            <img className="profile__person-img" src="/vaishnavi.webp" alt="" width="651" height="805" decoding="async" />
            <canvas className="profile__person-gl" />
          </div>
          <div className="profile__petals" />
        </div>
        <div className="profile__text">
          <p className="profile__eyebrow label">About · Newton School of Technology</p>
          <h2 className="profile__title" id="profile-title">
            A first-year student with a sketchbook mind
          </h2>
          <p className="profile__body">I&apos;m in my first year of Computer Science at Newton School of Technology. I like learning by making: a fest website one week, a campus issue tracker at a hackathon the next, and a lab that opens up a language model after that. I care about how things look as much as how they work.</p>
          <span className="profile__rule" aria-hidden="true" />
          <ul className="profile__figures">
            <li>
              <span className="profile__num">
                1<span className="profile__plus">st</span>
              </span>
              <span className="profile__cap">YEAR CS</span>
            </li>
            <li>
              <span className="profile__num">
                15<span className="profile__plus">+</span>
              </span>
              <span className="profile__cap">PUBLIC REPOS</span>
            </li>
            <li>
              <span className="profile__num">3</span>
              <span className="profile__cap">LIVE SITES</span>
            </li>
          </ul>
          <p className="profile__clients">Currently learning: data structures, JavaScript in depth, and the basics of machine learning. Open to internships, hackathon teams and collaborations.</p>
          <InkButton href={GH} className="profile__btn" icon>
            My GitHub
          </InkButton>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact__lake" aria-hidden="true">
        <canvas className="contact__plate" />
        <canvas className="contact__water" />
        <span className="contact__glow" />
        <div className="contact__twig">
          <img data-art="twig2" alt="" />
        </div>
      </div>
      <div className="contact__text">
        <h2 className="contact__title" id="contact-title">
          Let&apos;s build something together
        </h2>
        <p className="contact__body">A hackathon team, a project idea, or just a question about something I made. I&apos;m always happy to talk.</p>
        <a className="contact__mail link" href={MAIL}>
          {EMAIL}
        </a>
        <div className="contact__actions">
          <InkButton href={MAIL} variant="btn--paper" className="contact__btn" icon>
            Email me
          </InkButton>
          <Ext className="contact__link link" href={LI}>
            LinkedIn
          </Ext>
          <Ext className="contact__link link" href={GH}>
            GitHub
          </Ext>
        </div>
      </div>
    </section>
  );
}
