export type CardBrief = {
  id: string;
  name: string;
  image: string;
};

export type CollectedCard = CardBrief & {
  count: number;
};

export type CardSetBrief = {
  id: string;
  name: string;
  logo?: string;
};

export type CardSet = CardSetBrief & {
  cards: CardBrief[];
};

export type CardCatalog = {
  sets: CardSet[];
  cardCount: number;
};

export type Pack = {
  id: string;
  setId: string;
  setName: string;
  logo?: string;
  cards: CardBrief[];
};
