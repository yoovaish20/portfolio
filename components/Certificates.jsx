import { Arrow } from './ui';

// [file in /public/certificates, issuer, title, line, tier]
const CERTS = [
  ['worldquant-gold', 'WorldQuant BRAIN', 'Gold level', 'Reached Gold in the WorldQuant Challenge, building quantitative alphas on the BRAIN platform.', 'gold'],
  ['worldquant-silver', 'WorldQuant BRAIN', 'Silver level', 'Silver level in the WorldQuant Challenge.', 'silver'],
  ['worldquant-bronze', 'WorldQuant BRAIN', 'Bronze level', 'Bronze level in the WorldQuant Challenge, where my quant journey started.', 'bronze'],
  ['vestra-the-last-market', 'Shark Sphere · NST Pune', 'VESTRA: The Last Market', 'A live financial trading simulation, competing as team Alpha Duo.', 'part'],
];

export default function Certificates() {
  return (
    <section className="certs" id="certificates" aria-labelledby="certs-title">
      <div className="certs__inner">
        <header className="certs__head">
          <h2 className="certs__title" id="certs-title">
            Certificates
          </h2>
          <p className="certs__intro">Challenges I&apos;ve taken on outside class, from quant research on WorldQuant BRAIN to a live trading simulation at my college.</p>
        </header>
        <ul className="certs__list">
          {CERTS.map(([file, issuer, title, text, tier]) => (
            <li key={file} className={`cert cert--${tier} link-host`}>
              <span className="cert__frame">
                <img className="cert__img" src={`/certificates/${file}.jpg`} alt={`${title} certificate from ${issuer}`} loading="lazy" decoding="async" width="960" height="540" />
              </span>
              <span className="cert__meta">
                <span className="cert__issuer label">{issuer}</span>
                <span className="cert__dot" aria-hidden="true" />
              </span>
              <h3 className="cert__title">{title}</h3>
              <p className="cert__text">{text}</p>
              <a className="cert__link link" href={`/certificates/${file}.pdf`} target="_blank" rel="noopener">
                View certificate <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
