export const TEST_CARDS = [
  { number: '4242 4242 4242 4242', outcome: 'approved' },
  { number: '4000 0000 0000 0002', outcome: 'declined' },
] as const;

export type TCardOutcome = (typeof TEST_CARDS)[number]['outcome'];

export const findTestCard = (number: string) => TEST_CARDS.find((card) => card.number === number);
