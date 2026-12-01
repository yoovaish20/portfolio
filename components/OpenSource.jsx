import { Arrow, Ext } from './ui';

const REPO = 'S-AI-Projects/Data-Science-For-Beginners';
const BASE = `https://github.com/${REPO}`;

// [pull request, issue it fixes, topic, what the lab covers, course area, lines added]
// All are open pull requests awaiting review (checked 1 Dec 2026).
const PRS = [
  [108, 41, 'Histogram boundary accounting', 'Runnable concept example', 'Intro · Statistics & probability', 204],
  [109, 42, 'Training-only imputation', 'Boundary-case lesson extension', 'Working with data · Python', 176],
  [110, 43, 'Client-consent gate', 'State machine, comparing two approaches', 'Lifecycle · Analyzing', 240],
  [111, 44, 'Security-scenario rubric', 'Invariant and state trace', 'Cloud · Low code', 266],
  [112, 45, 'Histogram boundary accounting', 'Offline service adapter', 'Visualization · Distributions', 202],
  [113, 46, 'Chart-data consistency', 'Refactoring the teaching example', 'Visualization · Quantities', 199],
  [114, 47, 'Client-consent gate', 'Worked example with regression checks', 'Lifecycle · Analyzing', 320],
  [115, 48, 'Parameterized local query', 'Failure and recovery example', 'Working with data · Non-relational', 216],
  [116, 49, 'Security-scenario rubric', 'Evaluation experiment', 'Intro · Defining data science', 288],
  [117, 50, 'Security-scenario rubric', 'Scenario assessment', 'Cloud · Low code', 251],
];
const LINES = PRS.reduce((n, p) => n + p[5], 0);

export default function OpenSource() {
  return (
    <section className="oss" id="open-source" aria-labelledby="oss-title">
      <div className="oss__inner">
        <header className="oss__head">
          <div>
            <p className="oss__eyebrow label">Open source</p>
            <h2 className="oss__title" id="oss-title">
              Pull requests &amp; problems solved
            </h2>
          </div>
          <p className="oss__intro">
            Ten contributions to <Ext className="link" href={BASE}>{REPO}</Ext>. Each one closes an issue assigned to me with a small Python lab for a lesson in the course: the code, unit tests for normal, boundary and edge cases, and a README.
          </p>
        </header>

        <ul className="oss__figures" aria-label="Summary">
          <li><span className="oss__num">{PRS.length}</span><span className="oss__cap">PULL REQUESTS</span></li>
          <li><span className="oss__num">{PRS.length}</span><span className="oss__cap">ISSUES ADDRESSED</span></li>
          <li><span className="oss__num">{LINES.toLocaleString('en-US')}<span className="oss__plus">+</span></span><span className="oss__cap">LINES ADDED</span></li>
        </ul>

        <ol className="oss__list">
          {PRS.map(([pr, issue, topic, what, area, add]) => (
            <li key={pr} className="pr link-host">
              <span className="pr__rule" aria-hidden="true" />
              <span className="pr__num label">#{pr}</span>
              <div className="pr__body">
                <h3 className="pr__title">
                  <Ext className="pr__link" href={`${BASE}/pull/${pr}`}>
                    {topic}: {what.charAt(0).toLowerCase() + what.slice(1)}
                  </Ext>
                </h3>
                <p className="pr__meta">
                  <span>{area}</span>
                  <span aria-hidden="true">·</span>
                  <Ext className="pr__issue link" href={`${BASE}/issues/${issue}`}>Fixes issue #{issue}</Ext>
                </p>
              </div>
              <span className="pr__add">+{add}</span>
              <span className="pr__state label"><span className="pr__dot" aria-hidden="true" />Open</span>
              <span className="pr__arrow" aria-hidden="true"><Arrow /></span>
            </li>
          ))}
        </ol>

        <Ext className="oss__all link" href={`${BASE}/pulls?q=is%3Apr+author%3Ayoovaish20`}>
          See all my pull requests on GitHub <Arrow />
        </Ext>
      </div>
    </section>
  );
}
