// Explicit test data only. Never imported by production modules.
export const finalAirports = [
  { id: 1, iataCode: 'YYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' },
  { id: 2, iataCode: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates', timezone: 'Asia/Dubai' },
  { id: 3, iataCode: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', timezone: 'Europe/Berlin' },
]
const route = (id, origin, destination, airlineId, airlineName, aircraftModel, day, departureGateNumber, arrivalGateNumber, status = 'SCHEDULED') => ({
  id, flightNumber: `DEMO10${id}`, airlineId, aircraftId: airlineId, originAirportId: origin, destinationAirportId: destination,
  originAirportCode: finalAirports.find(a => a.id === origin).iataCode, destinationAirportCode: finalAirports.find(a => a.id === destination).iataCode,
  departureGateId: departureGateNumber ? origin : null, arrivalGateId: arrivalGateNumber ? destination : null,
  departureGateNumber, arrivalGateNumber, airlineName, aircraftModel,
  scheduledDeparture: `2030-01-0${day}T09:00:00Z`, scheduledArrival: `2030-01-0${day}T17:00:00Z`, status,
})
export const finalFlights = [
  route(1, 2, 3, 2, 'Emirates', 'A380', 1, 'B2', 'C3'),
  route(2, 3, 1, 3, 'Lufthansa', 'A350', 2, 'C3', 'A1'),
  route(3, 1, 2, 1, 'Air Canada', '737 MAX', 3, 'A1', 'B2', 'BOARDING'),
  route(4, 2, 1, 2, 'Emirates', 'A380', 4, null, null, 'DELAYED'),
]
