// Choices offered in forms, also used to check what the server receives.

export const CATEGORIES = [
  "Pokémon",
  "Yu-Gi-Oh!",
  "One Piece",
  "Lorcana",
  "Other TCG",
  "Singles",
  "Sealed product",
  "Graded slabs",
  "Japanese imports",
  "Vintage",
  "Accessories",
  "Sports cards",
] as const;

export const STATES = [
  "NSW",
  "VIC",
  "QLD",
  "WA",
  "SA",
  "TAS",
  "ACT",
  "NT",
] as const;

export const MAX_TABLES = 4;
