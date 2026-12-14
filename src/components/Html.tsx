import type { CSSProperties, ElementType } from 'react';

// Question text, explanations and figures are HTML written by the question generators in this repo
// (never typed by a kid), so they are rendered as markup. Anything a kid types goes through normal JSX.
export function Html({ html, as: Tag = 'div', className, style }: { html: string; as?: ElementType; className?: string; style?: CSSProperties }) {
  return <Tag className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />;
}
