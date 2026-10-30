import { uniqueIds, useWaterStore } from './store'

describe('water store', () => {
  beforeEach(() => useWaterStore.setState({ log: {} }))

  it('gives drinks logged in the same millisecond their own ids', () => {
    const now = new Date(2026, 9, 30, 9, 0, 0, 0)
    const { add } = useWaterStore.getState()
    add(500, now)
    add(500, now)
    add(500, now)
    const drinks = Object.values(useWaterStore.getState().log)[0]!
    expect(drinks).toHaveLength(3)
    expect(new Set(drinks.map((drink) => drink.id)).size).toBe(3)
  })

  it('repairs duplicate ids saved by older builds', () => {
    const drink = { id: '1', ml: 500, at: 1 }
    const fixed = uniqueIds({ '2026-10-30': [drink, drink, drink] })['2026-10-30']!
    expect(new Set(fixed.map((item) => item.id)).size).toBe(3)
  })
})
