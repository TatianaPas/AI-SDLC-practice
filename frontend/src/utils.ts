export function localCalendarDate(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function pipelineDropPosition(
  cards: readonly { id: number }[],
  movingDealId: number,
  targetDealId?: number,
  movingCenterY?: number,
  targetCenterY?: number,
) {
  const remainingCards = cards.filter((card) => card.id !== movingDealId);
  if (targetDealId === undefined) return remainingCards.length;

  const targetIndex = remainingCards.findIndex(
    (card) => card.id === targetDealId,
  );
  if (targetIndex < 0) return remainingCards.length;

  const insertAfter =
    movingCenterY !== undefined &&
    targetCenterY !== undefined &&
    movingCenterY > targetCenterY;
  return targetIndex + Number(insertAfter);
}
