// ===================================================================
//  Flights / Travel — official links (airlines, airports, offers, train schedule)
// ===================================================================

// ===================================================================
//  Railway — official services (live status, PNR, booking...)
// ===================================================================
const RAIL_LINKS = [
  { icon: '🚆', url: 'https://enquiry.indianrail.gov.in/ntes/', name: { en: 'Live Train Status (NTES)', hi: 'ट्रेन की लाइव स्थिति (NTES)' }, d: { en: 'Running status, arrival/departure, delays, cancelled & diverted trains', hi: 'चलती ट्रेन की स्थिति, आगमन/प्रस्थान, देरी, रद्द और डायवर्ट ट्रेनें' } },
  { icon: '🎫', url: 'https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html', name: { en: 'PNR Status', hi: 'PNR स्थिति' }, d: { en: 'Check ticket confirmation and coach/berth', hi: 'टिकट कन्फ़र्मेशन और कोच/बर्थ देखें' } },
  { icon: '🔎', url: 'https://www.indianrail.gov.in/enquiry/TBIS/TrainBetweenImportantStations.html', name: { en: 'Trains Between Stations', hi: 'स्टेशनों के बीच ट्रेनें' }, d: { en: 'Find trains, timings and seat availability', hi: 'ट्रेनें, समय और सीट उपलब्धता खोजें' } },
  { icon: '💺', url: 'https://www.irctc.co.in', name: { en: 'IRCTC Ticket Booking', hi: 'IRCTC टिकट बुकिंग' }, d: { en: 'Official train ticket booking', hi: 'आधिकारिक ट्रेन टिकट बुकिंग' } },
  { icon: '🛟', url: 'https://railmadad.indianrailways.gov.in', name: { en: 'Rail Madad (Complaints)', hi: 'रेल मदद (शिकायत)' }, d: { en: 'Complaints & help during journey — helpline 139', hi: 'यात्रा में शिकायत और मदद — हेल्पलाइन 139' } },
  { icon: '🧳', url: 'https://www.irctctourism.com', name: { en: 'IRCTC Tourism', hi: 'IRCTC टूरिज़्म' }, d: { en: 'Official tour packages and offers', hi: 'आधिकारिक टूर पैकेज और ऑफ़र' } },
  { icon: '🏛️', url: 'https://indianrailways.gov.in', name: { en: 'Indian Railways', hi: 'भारतीय रेल' }, d: { en: 'Railway Board — news, circulars, recruitment notices', hi: 'रेलवे बोर्ड — समाचार, परिपत्र, भर्ती सूचनाएँ' } },
];

// Train ka schedule — Indian Railways ki official enquiry (free)
RAIL_LINKS.splice(2, 0,
  { icon: '🗓️', url: 'https://www.indianrail.gov.in/enquiry/SCHEDULE/TrainSchedule.html', name: { en: 'Train Schedule / Time Table', hi: 'ट्रेन का शेड्यूल / टाइम टेबल' }, d: { en: 'Full route, stations, arrival & departure times of any train (official)', hi: 'किसी भी ट्रेन का पूरा रूट, स्टेशन, आने-जाने का समय (आधिकारिक)' } },
  { icon: '📱', url: 'https://enquiry.indianrail.gov.in/mntes/', name: { en: 'NTES Mobile (Live + Schedule)', hi: 'NTES मोबाइल (लाइव + शेड्यूल)' }, d: { en: 'Mobile-friendly live running status, schedule and platform info', hi: 'मोबाइल पर लाइव स्थिति, शेड्यूल और प्लेटफ़ॉर्म जानकारी' } },
);

// Airlines — booking aur official offers
const AIRLINE_LINKS = [
  { icon: '✈️', logo: 'assets/airlines/indigo.webp?v=2', url: 'https://www.goindigo.in/', name: { en: 'IndiGo', hi: 'इंडिगो (IndiGo)' }, d: { en: 'Official booking, fares, offers and flight status', hi: 'आधिकारिक बुकिंग, किराया, ऑफ़र और फ़्लाइट स्टेटस' } },
  { icon: '✈️', logo: 'assets/airlines/airindia.webp', url: 'https://www.airindia.com/', name: { en: 'Air India', hi: 'एयर इंडिया' }, d: { en: 'Official booking, fares, offers and flight status', hi: 'आधिकारिक बुकिंग, किराया, ऑफ़र और फ़्लाइट स्टेटस' } },
  { icon: '✈️', logo: 'assets/airlines/aiexpress.webp', url: 'https://www.airindiaexpress.com/', name: { en: 'Air India Express', hi: 'एयर इंडिया एक्सप्रेस' }, d: { en: 'Official booking, fares and offers', hi: 'आधिकारिक बुकिंग, किराया और ऑफ़र' } },
  { icon: '🏷️', logo: 'assets/airlines/akasa.webp', url: 'https://www.akasaair.com/offers', name: { en: 'Akasa Air — Offers', hi: 'अकासा एयर — ऑफ़र' }, d: { en: 'Current official offers and discount codes', hi: 'मौजूदा आधिकारिक ऑफ़र और डिस्काउंट कोड' } },
  { icon: '✈️', logo: 'assets/airlines/spicejet.webp', url: 'https://www.spicejet.com/', name: { en: 'SpiceJet', hi: 'स्पाइसजेट' }, d: { en: 'Official booking, fares and offers', hi: 'आधिकारिक बुकिंग, किराया और ऑफ़र' } },
  { icon: '✈️', logo: 'assets/airlines/alliance.webp', url: 'https://www.allianceair.in/', name: { en: 'Alliance Air (Govt. airline)', hi: 'एलायंस एयर (सरकारी एयरलाइन)' }, d: { en: 'Regional flights incl. UDAN routes', hi: 'क्षेत्रीय उड़ानें, UDAN रूट समेत' } },
  { icon: '🎫', logo: 'assets/airlines/irctc.webp', url: 'https://www.air.irctc.co.in/', name: { en: 'IRCTC Air', hi: 'IRCTC एयर' }, d: { en: 'Government flight booking portal — compare fares of all airlines', hi: 'सरकारी फ़्लाइट बुकिंग पोर्टल — सभी एयरलाइनों का किराया एक जगह' } },
];

// Airports — live arrivals/departures (official)
const AIRPORT_LINKS = [
  { icon: '🛫', logo: 'assets/airlines/delhi.webp', url: 'https://www.newdelhiairport.in/live-flight-information', name: { en: 'Delhi Airport — Live Flights', hi: 'दिल्ली एयरपोर्ट — लाइव उड़ानें' }, d: { en: 'Live arrivals, departures, gates and delays', hi: 'लाइव आगमन, प्रस्थान, गेट और देरी' } },
  { icon: '🛫', logo: 'assets/airlines/bengaluru.webp', url: 'https://www.bengaluruairport.com/', name: { en: 'Bengaluru Airport', hi: 'बेंगलुरु एयरपोर्ट' }, d: { en: 'Flight status and airport information', hi: 'फ़्लाइट स्टेटस और एयरपोर्ट जानकारी' } },
  { icon: '🛫', logo: 'assets/airlines/hyderabad.webp', url: 'https://www.hyderabad.aero/', name: { en: 'Hyderabad Airport', hi: 'हैदराबाद एयरपोर्ट' }, d: { en: 'Flight status and airport information', hi: 'फ़्लाइट स्टेटस और एयरपोर्ट जानकारी' } },
  { icon: '🛫', logo: 'assets/airlines/aai.webp', url: 'https://www.chennaiairport.com/', name: { en: 'Chennai Airport', hi: 'चेन्नई एयरपोर्ट' }, d: { en: 'Flight status and airport information', hi: 'फ़्लाइट स्टेटस और एयरपोर्ट जानकारी' } },
  { icon: '🏢', logo: 'assets/airlines/aai.webp', url: 'https://www.aai.aero/', name: { en: 'Airports Authority of India', hi: 'भारतीय विमानपत्तन प्राधिकरण (AAI)' }, d: { en: 'All AAI airports, flight information and notices', hi: 'सभी AAI एयरपोर्ट, फ़्लाइट जानकारी और सूचनाएँ' } },
];

// Yatra ke liye zaroori
const TRAVEL_LINKS = [
  { icon: '🪪', url: 'https://digiyatra.com/', name: { en: 'DigiYatra', hi: 'डिजीयात्रा' }, d: { en: 'Paperless, face-based airport entry', hi: 'बिना काग़ज़, चेहरे से एयरपोर्ट एंट्री' } },
  { icon: '🛂', url: 'https://www.passportindia.gov.in/', name: { en: 'Passport Seva', hi: 'पासपोर्ट सेवा' }, d: { en: 'Apply / renew passport (official)', hi: 'पासपोर्ट आवेदन / नवीनीकरण (आधिकारिक)' } },
  { icon: '🏛️', url: 'https://www.civilaviation.gov.in/', name: { en: 'Ministry of Civil Aviation', hi: 'नागर विमानन मंत्रालय' }, d: { en: 'Passenger rights, UDAN scheme, travel advisories', hi: 'यात्री अधिकार, UDAN योजना, यात्रा सलाह' } },
  { icon: '🧳', url: 'https://www.irctctourism.com', name: { en: 'IRCTC Tourism', hi: 'IRCTC टूरिज़्म' }, d: { en: 'Official tour packages and offers', hi: 'आधिकारिक टूर पैकेज और ऑफ़र' } },
];
