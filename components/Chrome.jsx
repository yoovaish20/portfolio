import { GH, LI, MAIL, EMAIL, InkButton, Logo, Ext } from './ui';
import { projects } from '@/lib/motion/projects';

const NAV = [
  ['#top', 'Home'],
  ['#work', 'Projects'],
  ['#skills', 'Skills'],
  ['#open-source', 'Open source'],
  ['#certificates', 'Certificates'],
  ['#about', 'About'],
];

export function Header() {
  return (
    <>
      <header className="site-header">
        <a className="site-header__logo" href="#top" aria-label="Vaishnavi Pal, home">
          <Logo />
        </a>
        <nav className="site-header__nav" aria-label="Main menu">
          {NAV.map(([h, t]) => (
            <a key={h} href={h}>
              {t}
            </a>
          ))}
          <InkButton href="#contact" variant="btn--sm">
            Contact
          </InkButton>
        </nav>
      </header>

      <button className="burger" type="button" aria-controls="menu" aria-expanded="false" aria-label="Open menu">
        <svg className="burger__ink" viewBox="0 0 36 24" aria-hidden="true">
          <path className="burger__stroke" d="M1 8C9 6.6 22 6.5 34.3 7.2Q35.6 7.4 35.6 8.3Q35.6 9.3 34.3 9.3C22 9.8 9 10 1.4 9.9Q.1 9.8.1 8.9Q.2 8.1 1 8Z" />
          <path className="burger__stroke" d="M12 15.6C19 14.8 26 14.8 34.4 15.4Q35.6 15.5 35.6 16.3Q35.6 17.2 34.4 17.2C26 17.6 19 17.6 12.2 17.4Q11 17.3 11 16.5Q11 15.7 12 15.6Z" />
        </svg>
      </button>

      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
        <canvas className="menu__ink" aria-hidden="true" />
        <div className="menu__body">
          <a className="menu__logo" href="#top" aria-hidden="true" tabIndex={-1}>
            <Logo />
          </a>
          <nav className="menu__nav" aria-label="Main menu">
            {NAV.map(([h, t], i) => (
              <a key={h} className="menu__link" href={h} aria-current={i === 0 ? 'page' : undefined}>
                {t}
              </a>
            ))}
          </nav>
          <div className="menu__foot">
            <InkButton href="#contact" variant="btn--paper">
              Contact
            </InkButton>
            <span className="menu__social">
              <a className="menu__mail link" href={MAIL}>
                Email
              </a>
              <Ext className="menu__mail link" href={GH}>
                GitHub
              </Ext>
              <Ext className="menu__mail link" href={LI}>
                LinkedIn
              </Ext>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__id">
          <span className="site-footer__logo">
            <Logo />
          </span>
          <p className="site-footer__line">Vaishnavi Pal · CS @ Newton School of Technology</p>
          <a className="site-footer__mail link" href={MAIL}>
            {EMAIL}
          </a>
          <span className="site-footer__social">
            <Ext className="link" href={GH}>
              GitHub
            </Ext>
            <Ext className="link" href={LI}>
              LinkedIn
            </Ext>
          </span>
        </div>
        <nav className="site-footer__nav" aria-label="Footer navigation">
          <div className="site-footer__col">
            <p className="site-footer__label">PAGES</p>
            <ul>
              {NAV.slice(1).concat([['#contact', 'Contact']]).map(([h, t]) => (
                <li key={h}>
                  <a href={h}>{t}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="site-footer__col">
            <p className="site-footer__label">PROJECTS</p>
            <ul>
              {projects.map((p) => (
                <li key={p.id}>
                  <Ext href={p.live || p.repo}>{p.name}</Ext>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="site-footer__legal">
        <span>© 2026 Vaishnavi Pal</span>
        <span>Hand-built with Next.js, GSAP &amp; WebGL</span>
      </div>
    </footer>
  );
}
