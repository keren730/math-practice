import { useToday } from './useToday';

// The badges: earned ones in colour, the rest greyed with what to do to get them.
export function BadgeShelf() {
  const { badges } = useToday();
  const earned = badges.filter(b => b.earned).length;
  return (
    <section className="badges" aria-label="התגים שלי">
      <h3>התגים שלי <small>{earned} מתוך {badges.length}</small></h3>
      <div className="bgrid">
        {badges.map(b => (
          <div key={b.id} className={'badge' + (b.earned ? ' on' : '')}>
            <span className="be" aria-hidden="true">{b.emoji}</span>
            <b>{b.earned ? b.title : b.hint}</b>
            <span className="sr">{b.earned ? 'התג הושג' : 'עוד לא הושג'}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
