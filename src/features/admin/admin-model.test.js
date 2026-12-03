import { describe, expect, it } from 'vitest'
import { createPreviewData, validateDraft, deletionBlocker, normaliseDraft } from './admin-model'

describe('proposed administration rules', () => {
  it('creates independent preview datasets for all five entities', () => {
    const a = createPreviewData(), b = createPreviewData()
    expect(Object.keys(a)).toEqual(['airports', 'airlines', 'aircraft', 'gates', 'flights'])
    a.airports[0].name = 'Changed'
    expect(b.airports[0].name).not.toBe('Changed')
  })
  it('requires airport fields and a valid IANA time zone', () => {
    const data = createPreviewData()
    expect(validateDraft('airports', {}, data)).toHaveProperty('name')
    expect(validateDraft('airports', { ...data.airports[0], timeZone: 'Not/AZone' }, data, 1)).toHaveProperty('timeZone')
  })
  it('normalises codes and rejects duplicates without rejecting the record being edited', () => {
    const data = createPreviewData()
    const draft = { ...data.airports[0], code: ' yyz ' }
    expect(normaliseDraft('airports', draft).code).toBe('YYZ')
    expect(validateDraft('airports', draft, data)).toHaveProperty('code')
    expect(validateDraft('airports', draft, data, 1)).toEqual({})
  })
  it('requires positive integer capacity and an existing airline', () => {
    const data = createPreviewData()
    expect(validateDraft('aircraft', { ...data.aircraft[0], capacity: '1.5', airlineId: '999' }, data, 1))
      .toEqual(expect.objectContaining({ capacity: expect.any(String), airlineId: expect.any(String) }))
  })
  it('scopes duplicate gate codes to their airport', () => {
    const data = createPreviewData()
    const draft = { code: data.gates[0].code, airportId: 1, terminal: '' }
    expect(validateDraft('gates', draft, data)).toHaveProperty('code')
    expect(validateDraft('gates', { ...draft, airportId: 2 }, data)).toEqual({})
  })
  it('rejects identical flight airports, reversed times and gates belonging to another airport', () => {
    const data = createPreviewData()
    const draft = { ...data.flights[0], arrivalAirportId: 2, departureAt: '2030-01-02T12:00', arrivalAt: '2030-01-01T12:00', departureGateId: 1 }
    const errors = validateDraft('flights', draft, data, 1)
    expect(errors).toHaveProperty('arrivalAirportId')
    expect(errors).toHaveProperty('arrivalAt')
    expect(errors).toHaveProperty('departureGateId')
  })
  it('accepts valid flights with optional unassigned gates', () => {
    const data = createPreviewData()
    expect(validateDraft('flights', { ...data.flights[0], departureGateId: '', arrivalGateId: '' }, data, 1)).toEqual({})
  })
  it.each([['airports', 1], ['airlines', 1], ['aircraft', 1], ['gates', 1]])('blocks removal of referenced %s records', (entity, id) => {
    expect(deletionBlocker(entity, id, createPreviewData())).toBeTruthy()
  })
  it('allows deleting an unused preview record and a flight', () => {
    expect(deletionBlocker('airports', 999, createPreviewData())).toBe('')
    expect(deletionBlocker('flights', 1, createPreviewData())).toBe('')
  })
})
