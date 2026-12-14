// The curriculum: topics, subtopics (with the workbook pages) and which generators feed each one.
import { qAddUnits, qCompareBig, qDigitValue, qExpanded, qLine, qLineSeg, qMiddle, qNeighbor, qNumGrid, qPlaceOp, qSeqMiss, qSeqNext, qSeqStep, qWriteNumber } from './decimal.js';
import { qAdd, qDiv, qMul, qOrder, qSub, qUnknown, qWord } from './arithmetic.js';
import { qCmpMixed, qCmpOne, qCmpSame, qFracKind, qFracOfQty, qFracShape, qFracTerms, qImproperWhole, qOrder3, qToImproper, qToMixed, qWholeFrac } from './fractions.js';
import { qAngle, qCmpAreas, qDiagName, qDiagonals, qGarden, qGrid, qLShape, qMissingSide, qPerimExpr, qRectAreaPer, qSameArea, qShapeProp, qSides, qSquare, qTriAngle, qTriSides } from './geometry.js';

export const TOPICS = [
 {id:'dec',title:'מבנה עשרוני',emoji:'🔢',color:'#3b4a9c',subs:[
  {id:'place',title:'ערך הספרה',pages:'עמ׳ 95-98, 101-104',gens:[qDigitValue,qAddUnits,qWriteNumber,qCompareBig,qExpanded,qPlaceOp]},
  {id:'line',title:'ישר המספרים',pages:'עמ׳ 117-121',gens:[qLine,qLine,qMiddle,qLineSeg]},
  {id:'seq',title:'סדרות ודילוגים שווים',pages:'עמ׳ 106-110, 135-137',gens:[qSeqNext,qSeqMiss,qSeqStep,qNeighbor,qNumGrid]}]},
 {id:'ar',title:'פעולות חשבון',emoji:'➕',color:'#b8503a',subs:[
  {id:'addsub',title:'חיבור וחיסור (כולל מציאת נעלם)',pages:'עמ׳ 131-134, 142-145',gens:[qAdd,qSub,qUnknown,qUnknown]},
  {id:'muldiv',title:'כפל, חילוק וסדר פעולות',pages:'עמ׳ 116',gens:[qMul,qDiv,qOrder,qOrder]},
  {id:'words',title:'בעיות מילוליות רב-שלביות',pages:'עמ׳ 114-115, 140-141',gens:[qWord]}]},
 {id:'fr',title:'שברים',emoji:'🍕',color:'#2f7a58',subs:[
  {id:'frid',title:'זיהוי השבר',pages:'עמ׳ 9-11, 13-15, 23-26, 47',gens:[qFracShape,qFracShape,qFracTerms,qFracOfQty,qFracKind,qWholeFrac]},
  {id:'frconv',title:'שבר מדומה ומספר מעורב',pages:'עמ׳ 30-35, 48-52',gens:[qToMixed,qToImproper,qImproperWhole,qFracKind]},
  {id:'frcmp',title:'השוואת שברים',pages:'עמ׳ 44-45, 54-56, 27-28',gens:[qCmpSame,qCmpSame,qCmpOne,qCmpMixed,qOrder3]}]},
 {id:'geo',title:'גיאומטריה',emoji:'📐',color:'#9a6b10',subs:[
  {id:'area',title:'שטח והיקף',pages:'חוברת גיאומטריה עמ׳ 72-83, 96-101',gens:[qRectAreaPer,qRectAreaPer,qSquare,qMissingSide,qCmpAreas,qGrid,qGarden,qLShape,qLShape,qPerimExpr,qSameArea]},
  {id:'shapes',title:'זוויות, אלכסונים וצלעות',pages:'חוברת גיאומטריה עמ׳ 30-36, 38-42, 54, 56-61',gens:[qAngle,qDiagonals,qSides,qDiagName,qShapeProp,qShapeProp,qTriAngle,qTriSides]}]}
];
export const ALLSUBS = TOPICS.flatMap(t=>t.subs);
