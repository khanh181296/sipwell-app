import { useWaterStore } from './store'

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
})
