/* Central outbound travel destinations.
   Flight booking hamare travel partner EizyTrips par hoti hai. Har link par RojgarNest ka
   tag (utm_source / ref) jaata hai, taaki EizyTrips ko pata chale booking hamare through aayi. */
const EIZY_TAG = 'utm_source=rojgarnest&utm_medium=referral&utm_campaign=rojgarnest_flights&ref=rojgarnest';
window.EIZY_FLIGHT = ({ from, to, date, returnDate, adults = 1, cabin = 'Economy', direct = false }) => {
  const d = v => v ? new Date(`${v}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const p = new URLSearchParams({ journeytype: returnDate ? 'Roundtrip' : 'Oneway', origin: from, destination: to, adults: String(adults), child: '0', infant: '0',
    departdate: d(date), returndate: d(returnDate), cabinclass: cabin, direct_flight: direct ? '1' : '0', preferred_carriers: '', result_fare_type: 'RegularFare' });
  return `https://www.eizytrips.com/flight/search?${p}&${EIZY_TAG}`;
};
window.TRAVEL_REDIRECTS = Object.freeze({
  flight: [
    { name: 'EizyTrips', url: () => `https://www.eizytrips.com/flight?${EIZY_TAG}` }
  ],
  rail: [
    { name: 'IRCTC', url: () => 'https://www.irctc.co.in/nget/train-search' },
    { name: 'Indian Railways', url: () => 'https://www.indianrail.gov.in/enquiry/TBIS/TrainBetweenImportantStations.html' },
    { name: 'Ixigo', url: () => 'https://www.ixigo.com/trains' },
    { name: 'RailYatri', url: () => 'https://www.railyatri.in/' },
    { name: 'ConfirmTkt', url: () => 'https://www.confirmtkt.com/' }
  ]
});
