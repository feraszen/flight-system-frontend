// Test-only provider response; never imported by production code.
export const weatherFixtures = Array.from({ length: 3 }, () => ({
  hourly_units: { temperature_2m: '°C', precipitation_probability: '%', wind_speed_10m: 'km/h' },
  hourly: {
    time: Array.from({ length: 24 }, (_, index) => 1800000000 + index * 3600),
    temperature_2m: Array(24).fill(7), precipitation_probability: Array(24).fill(40), wind_speed_10m: Array(24).fill(12),
    weather_code: Array(24).fill(0),
  },
}))
