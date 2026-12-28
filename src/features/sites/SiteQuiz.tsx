import { useState } from 'react';
import type { SiteQuiz as QuizData } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';

export function SiteQuiz({ quiz }: { quiz: QuizData }) {
  const [selected, setSelected] = useState<string | null>(null);
  const question = quiz.question || quiz.q;
  const answer = quiz.answer || quiz.a;
  const correct = selected !== null && selected.trim().toLowerCase() === answer?.trim().toLowerCase();
  if (!question || !answer || quiz.options.length < 2) return null;
  return <details id="siteModalQuizArea" className="reading-section site-quiz">
    <summary>Discover &amp; Learn <small>Optional · 1 question</small></summary>
    <fieldset className="quiz-fieldset">
      <legend>{question}</legend>
      <div className="quiz-options">
        {quiz.options.map((option, index) => <button key={option} type="button"
          className="quiz-option" aria-pressed={selected === option}
          data-result={selected === option ? (correct ? 'correct' : 'incorrect') : undefined}
          onClick={() => setSelected(option)}>
          <span className="quiz-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
          <span>{option}</span>
          {selected === option && <Icon name={correct ? 'check' : 'close'} />}
        </button>)}
      </div>
    </fieldset>
    <div className="quiz-feedback" role="status" aria-live="polite" aria-atomic="true">
      {selected !== null && (correct ? <><strong>Correct!</strong><p>{quiz.explanation}</p></> : <><strong>Not quite.</strong><p>Take another look and try again.</p></>)}
    </div>
    {correct && <button type="button" className="quiz-reset" onClick={() => setSelected(null)}>Try again</button>}
  </details>;
}
