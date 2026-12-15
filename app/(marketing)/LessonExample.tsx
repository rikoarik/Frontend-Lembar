import styles from './home.module.css';
import story from './example.module.css';

type Props = { title: string; copy: (key: string) => string };

export function LessonExample({ title, copy }: Props) {
  return (
    <section id="contoh-hasil" className={story.example} aria-labelledby="example-title">
      <div className={styles.wrap + ' ' + story.layout}>
        <div className={story.source}>
          <h2 id="example-title" data-reveal>
            {title}
          </h2>
          <p>{copy('example.intro')}</p>
          <svg
            className={story.fractions}
            viewBox="0 0 320 120"
            role="img"
            aria-label={copy('example.diagram')}
            data-reveal
          >
            {[62, 258].map((cx, i) => (
              <g key={cx} transform={'translate(' + cx + ' 60)'}>
                <circle r="54" fill="var(--mint)" />
                <path className={story.half} d="M 0 -54 A54 54 0 0 1 0 54 Z" fill="var(--lime)" />
                <g fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle r="54" />
                  <path d="M0 -54V54" />
                  {i === 1 && <path className={story.divide} pathLength="1" d="M-54 0H54" />}
                </g>
              </g>
            ))}
            <path
              d="M146 54H174M146 66H174"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div data-reveal="paper">
          <article className={story.page}>
            <div className={story.subject}>{copy('example.subject')}</div>
            <h3>{copy('example.topic')}</h3>
            <div className={story.exercise}>
              <h4>{copy('example.choice')}</h4>
              <p>{copy('example.question')}</p>
              <ol>
                {['1/4', '2/4', '3/4', '4/4'].map((fraction, i) => (
                  <li key={fraction}>
                    <span>{String.fromCharCode(65 + i)}.</span> {fraction}
                    {i === 1 && (
                      <>
                        <span className="sr-only">{copy('example.key')}</span>
                        <svg viewBox="0 0 100 46" aria-hidden>
                          <path
                            pathLength="1"
                            d="M75 6C53 -1 3 4 4 25C5 50 99 45 96 19C95 6 54 3 32 10"
                          />
                        </svg>
                      </>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div className={story.exercise}>
              <h4>{copy('example.essay')}</h4>
              <p>{copy('example.prompt')}</p>
              <p className={story.answer}>{copy('example.answer')}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
