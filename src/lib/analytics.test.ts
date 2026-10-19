import { analytics, setAnalyticsProvider } from './analytics'

describe('analytics', () => {
  it('forwards typed events to the provider', () => {
    const provider = { track: jest.fn(), screen: jest.fn(), identify: jest.fn() }
    setAnalyticsProvider(provider)

    analytics.track({ name: 'body_profile_saved', child: false })
    analytics.screen('/notes')

    expect(provider.track).toHaveBeenCalledWith('body_profile_saved', { child: false })
    expect(provider.screen).toHaveBeenCalledWith('/notes')
  })
})
