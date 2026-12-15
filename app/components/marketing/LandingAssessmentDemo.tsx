'use client';

import { useId, useState } from 'react';

export type DemoCopy = {
  eyebrow: string;
  title: string;
  body: string;
  subject: string;
  question: string;
  options: string[];
  submit: string;
  retry: string;
  correct: string;
  incorrect: string;
  explanation: string;
  disclaimer: string;
};

export default function LandingAssessmentDemo({ copy }: { copy: DemoCopy }) {
  const name = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <section
      id="demo-ujian"
      className="scroll-mt-24 bg-brand-accent px-margin-mobile py-16 md:px-8 lg:py-24"
    >
      <div className="mx-auto grid max-w-container-max items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <p className="mb-4 text-caption font-semibold uppercase tracking-widest text-brand-moss">
            {copy.eyebrow}
          </p>
          <h2 className="font-display-lg text-display-lg leading-tight text-white">{copy.title}</h2>
          <p className="mt-5 max-w-lg text-body-lead text-white/90">{copy.body}</p>
          <p className="mt-6 max-w-lg text-body-sm text-white/80">{copy.disclaimer}</p>
        </div>
        <form
          className="min-w-0 rounded-2xl border border-brand-line bg-white p-5 text-brand-ink sm:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (selected !== null) setSubmitted(true);
          }}
        >
          <p className="mb-4 text-caption font-semibold uppercase tracking-wider text-brand-sage">
            {copy.subject}
          </p>
          <fieldset disabled={submitted}>
            <legend className="mb-5 text-body-lead font-semibold">{copy.question}</legend>
            <div className="grid gap-2">
              {copy.options.map((option, index) => (
                <label
                  key={index}
                  className={`flex min-h-11 items-center gap-3 rounded-lg border px-4 py-3 text-body-sm ${selected === index ? 'border-brand-sage bg-brand-accent-soft' : 'border-brand-line hover:bg-brand-paper'}`}
                >
                  <input
                    type="radio"
                    name={name}
                    checked={selected === index}
                    onChange={() => setSelected(index)}
                    className="h-4 w-4 shrink-0 accent-brand-accent"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {submitted ? (
            <>
              <div
                role="status"
                className="mt-5 rounded-lg bg-brand-accent-soft p-4 text-brand-accent"
              >
                <p className="font-semibold">{selected === 1 ? copy.correct : copy.incorrect}</p>
                <p className="mt-1 text-body-sm">{copy.explanation}</p>
              </div>
              <button
                type="button"
                className="mt-4 min-h-11 rounded-lg border border-brand-accent px-4 py-2 font-semibold text-brand-accent hover:bg-brand-accent-soft"
                onClick={() => {
                  setSelected(null);
                  setSubmitted(false);
                }}
              >
                {copy.retry}
              </button>
            </>
          ) : (
            <button
              type="submit"
              disabled={selected === null}
              className="mt-5 min-h-11 w-full rounded-lg bg-brand-accent px-5 py-3 font-semibold text-white hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copy.submit}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
