import { describe, expect, it } from 'vitest'
import { getGeneration } from './generations.js'

describe('getGeneration', () => {
  it('returns label and debut year for a known generation', () => {
    expect(getGeneration('generation-i')).toEqual({ label: 'I', year: 1996 })
    expect(getGeneration('generation-ix')).toEqual({ label: 'IX', year: 2022 })
  })

  it('returns null for an unknown generation', () => {
    expect(getGeneration('generation-x')).toBeNull()
  })
})
