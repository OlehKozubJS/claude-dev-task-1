import { describe, expect, it } from 'vitest'
import { statLabel, typeLabel } from './labels.js'

describe('labels', () => {
  it('translates known types and stats', () => {
    expect(typeLabel('grass')).toBe("Трав'яний")
    expect(typeLabel('fairy')).toBe('Феї')
    expect(statLabel('special-attack')).toBe('Спец. атака')
  })

  it('falls back to the API name for unknown values', () => {
    expect(typeLabel('stellar')).toBe('stellar')
    expect(statLabel('accuracy')).toBe('accuracy')
  })
})
