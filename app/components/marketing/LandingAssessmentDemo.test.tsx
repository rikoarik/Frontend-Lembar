import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LandingAssessmentDemo, { type DemoCopy } from './LandingAssessmentDemo';

const copy: DemoCopy = {
  eyebrow: 'Demo',
  title: 'Try an exam',
  body: 'Select an answer.',
  subject: 'Science',
  question: 'Which one is a producer?',
  options: ['Fungi', 'Plants', 'Animals'],
  submit: 'Check answer',
  retry: 'Try again',
  correct: 'Correct!',
  incorrect: 'Not quite.',
  explanation: 'Plants make their own food.',
  disclaimer: 'Local demonstration.',
};

describe('landing assessment demo', () => {
  it('requires a response, marks it, and supports resetting', () => {
    render(<LandingAssessmentDemo copy={copy} />);
    expect(screen.getByRole('button', { name: copy.submit })).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: 'Fungi' }));
    fireEvent.click(screen.getByRole('button', { name: copy.submit }));
    expect(screen.getByRole('status')).toHaveTextContent(copy.incorrect);
    fireEvent.click(screen.getByRole('button', { name: copy.retry }));
    expect(screen.getByRole('button', { name: copy.submit })).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: 'Plants' }));
    fireEvent.click(screen.getByRole('button', { name: copy.submit }));
    expect(screen.getByRole('status')).toHaveTextContent(copy.correct);
  });
});
