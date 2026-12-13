// PokeAPI has no release year for a Pokémon, only its generation.
// Year = release year of the generation's first main-series games.
export const GENERATIONS = {
  'generation-i': { label: 'I', year: 1996 },
  'generation-ii': { label: 'II', year: 1999 },
  'generation-iii': { label: 'III', year: 2002 },
  'generation-iv': { label: 'IV', year: 2006 },
  'generation-v': { label: 'V', year: 2010 },
  'generation-vi': { label: 'VI', year: 2013 },
  'generation-vii': { label: 'VII', year: 2016 },
  'generation-viii': { label: 'VIII', year: 2019 },
  'generation-ix': { label: 'IX', year: 2022 },
}

export function getGeneration(name) {
  return GENERATIONS[name] ?? null
}
