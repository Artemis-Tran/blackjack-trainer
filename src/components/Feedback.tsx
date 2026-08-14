import { actionDetails } from '../ui/format';
import type { PlayerAction, StrategySituation } from '../domain/types';

export interface GradeResult {
  submitted: PlayerAction;
  accepted: readonly PlayerAction[];
  correct: boolean;
}

export function Feedback({
  result,
  situation,
}: {
  result: GradeResult;
  situation: StrategySituation;
}) {
  const accepted = result.accepted
    .map((action) => actionDetails[action].label)
    .join(' or ');
  return (
    <section
      className={`feedback ${result.correct ? 'correct' : 'incorrect'}`}
      role="status"
      aria-live="polite"
    >
      <strong>{result.correct ? 'Correct' : 'Correction'}</strong>
      <p>
        {result.correct
          ? `${actionDetails[result.submitted].label} is the Basic Strategy action.`
          : `You chose ${actionDetails[result.submitted].label}. The accepted action is ${accepted}.`}
      </p>
      <details open={!result.correct}>
        <summary>Why?</summary>
        <p>
          For {situation.kind} {situation.value} against dealer{' '}
          {situation.dealer}, {accepted} has the best expected value under the
          active Table Rules.
        </p>
      </details>
    </section>
  );
}
