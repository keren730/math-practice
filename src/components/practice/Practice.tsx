// A practice: the container that picks between a question and the results. The logic is in usePractice.
import { useApp } from '../../state/AppContext';
import { QuestionCard } from './QuestionCard';
import { Result } from './Result';
import { position } from './session';
import { usePractice } from './usePractice';

export function Practice({ id, resume }: { id: string; resume?: boolean }) {
  const { progress, back } = useApp();
  const p = usePractice(id, resume);
  const { session: s } = p;
  if (!s) return null;
  const { index, n } = position(s);

  if (p.phase === 'result') {
    return <Result s={s} summary={p.summary} name={progress.name} onRetryMistakes={p.retryMistakes} onAgain={p.again} onHome={p.home} />;
  }
  return (
    <QuestionCard key={p.round + ':' + s.i} q={s.qs[s.i]} index={index} n={n} title={s.title} score={s.score}
      last={s.i === s.qs.length - 1} nextIsTwin={!!s.qs[s.i + 1]?.twin}
      onExit={back} onMiss={p.onMiss} onDone={p.onDone} onNext={p.next} />
  );
}
