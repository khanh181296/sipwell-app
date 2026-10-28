import { bestStreak, dayTotal, goalFromBody, lastDays, reminderTimes, streak } from './calc'
import { moodFor } from './components/cup'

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

  it('changes the cup face with the share of the goal', () => {
    expect(moodFor(400 / 2000)).toBe('thirsty')
    expect(moodFor(500 / 2000)).toBe('meh')
    expect(moodFor(1300 / 2000)).toBe('happy')
    expect(moodFor(2000 / 2000)).toBe('full')
  })

  it('finds the longest streak of days that met the goal', () => {
    const log = {
      '2026-10-01': [at('a', 2000)],
      '2026-10-02': [at('b', 2000)],
      '2026-10-03': [at('c', 2000)],
      '2026-10-05': [at('d', 2000)],
      '2026-10-06': [at('e', 500)],
    }
    expect(bestStreak(log, 2000)).toBe(3)
  })

  it('spreads reminders from wake-up to bedtime', () => {
    expect(reminderTimes({ start: '08:00', end: '21:00', everyMinutes: 120 })).toEqual([
      '08:00',
      '10:00',
      '12:00',
      '14:00',
      '16:00',
      '18:00',
      '20:00',
    ])
    expect(reminderTimes({ start: '07:00', end: '09:00', everyMinutes: 90 })).toEqual([
      '07:00',
      '08:30',
    ])
  })
})
