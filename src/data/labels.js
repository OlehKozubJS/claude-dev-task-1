// PokeAPI has no Ukrainian names for types and stats.
const TYPE_LABELS = {
  normal: 'Нормальний',
  fire: 'Вогняний',
  water: 'Водний',
  electric: 'Електричний',
  grass: "Трав'яний",
  ice: 'Крижаний',
  fighting: 'Бойовий',
  poison: 'Отруйний',
  ground: 'Земляний',
  flying: 'Літаючий',
  psychic: 'Психічний',
  bug: 'Комашиний',
  rock: "Кам'яний",
  ghost: 'Привид',
  dragon: 'Драконячий',
  dark: 'Темний',
  steel: 'Сталевий',
  fairy: 'Феї',
}

const STAT_LABELS = {
  hp: "Здоров'я",
  attack: 'Атака',
  defense: 'Захист',
  'special-attack': 'Спец. атака',
  'special-defense': 'Спец. захист',
  speed: 'Швидкість',
}

export function typeLabel(name) {
  return TYPE_LABELS[name] ?? name
}

export function statLabel(name) {
  return STAT_LABELS[name] ?? name
}
