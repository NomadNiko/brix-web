export type Ingredient = {
  name: string;
  type: "measured" | "garnish";
  amount?: number;
  unitType?: "volume" | "weight";
  quantity?: string;
  displayNote?: string | null;
};

export type Instruction = {
  step: number;
  text: string;
};

export type Cocktail = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  category?: string | null;
  glassware: string;
  imageUrl?: string | null;
  ingredients: Ingredient[];
  instructions: Instruction[];
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};
