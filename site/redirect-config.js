/* Central outbound travel destinations. Add affiliate parameters only after written owner approval. */
window.TRAVEL_REDIRECTS = Object.freeze({
  flight: [
    { name: 'Google Flights', url: q => `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}` },
    { name: 'IRCTC Air', url: () => 'https://www.air.irctc.co.in/' },
    { name: 'IndiGo', url: () => 'https://www.goindigo.in/' },
    { name: 'Air India', url: () => 'https://www.airindia.com/' },
    { name: 'Akasa Air', url: () => 'https://www.akasaair.com/' },
    { name: 'SpiceJet', url: () => 'https://www.spicejet.com/' },
    { name: 'MakeMyTrip', url: () => 'https://www.makemytrip.com/flights/' },
    { name: 'EaseMyTrip', url: () => 'https://www.easemytrip.com/flights.html' },
    { name: 'Cleartrip', url: () => 'https://www.cleartrip.com/flights' }
  ],
  rail: [
    { name: 'IRCTC', url: () => 'https://www.irctc.co.in/nget/train-search' },
    { name: 'Indian Railways', url: () => 'https://www.indianrail.gov.in/enquiry/TBIS/TrainBetweenImportantStations.html' },
    { name: 'Ixigo', url: () => 'https://www.ixigo.com/trains' },
    { name: 'RailYatri', url: () => 'https://www.railyatri.in/' },
    { name: 'ConfirmTkt', url: () => 'https://www.confirmtkt.com/' }
  ]
});
