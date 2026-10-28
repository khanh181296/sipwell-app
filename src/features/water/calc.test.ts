import { dayTotal, goalFromBody, lastDays, streak } from './calc'

const at = (day: string, ml: number) => ({ id: day + ml, ml, at: 0 })

describe('water', () => {
  it('suggests about 33 ml per kg plus activity and heat, rounded to 50 ml', () => {
    expect(goalFromBody(60)).toBe(2000)
    expect(goalFromBody(73, 'moderate')).toBe(2900)
    expect(goalFromBody(60, 'active', true)).toBe(3250)
  })

  it('keeps the suggestion inside the goal range', () => {
    expect(goalFromBody(25)).toBe(1000)
    expect(goalFromBody(200, 'active', true)).toBe(5000)
  })

  it('totals a day and counts the goal streak', () => {
    const log = {
      '2026-10-17': [at('a', 2000)],
      '2026-10-18': [at('b', 1500), at('c', 600)],
      '2026-10-19': [at('d', 300)],
    }
    expect(dayTotal(log, '2026-10-18')).toBe(2100)
    // Today is not done yet, so the streak counts from yesterday
    expect(streak(log, 2000, new Date(2026, 9, 19, 12))).toBe(2)
    expect(lastDays(log, 3, new Date(2026, 9, 19, 12)).map((day) => day.ml)).toEqual([
      2000, 2100, 300,
    ])
  })
})
