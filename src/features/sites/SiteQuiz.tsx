import { useState } from 'react';
import { useLanguage } from '../../services/language';
import type { SiteQuiz as QuizData } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';

export function SiteQuiz({ quiz }: { quiz: QuizData }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);
  const { question, answer } = quiz;
  const correct = selected !== null && selected.trim().toLowerCase() === answer.trim().toLowerCase();
  return <details id="siteModalQuizArea" className="reading-section site-quiz">
    <summary>{t('Discover & Learn')} <small>{t("Optional · 1 question")}</small></summary>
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
      {selected !== null && (correct ? <><strong>{t("Correct!")}</strong><p>{quiz.explanation}</p></> : <><strong>{t("Not quite.")}</strong><p>{t("Take another look and try again.")}</p></>)}
    </div>
    {correct && <button type="button" className="quiz-reset" onClick={() => setSelected(null)}>{t("Try again")}</button>}
  </details>;
}
