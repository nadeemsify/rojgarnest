// ---------- Location → Rajya (private jobs ke liye) ----------

// ISO state codes (SmartRecruiters jaise APIs "GJ", "JH" dete hain)
export const REGION_CODES = {
  AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala',
  MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland',
  OR: 'Odisha', OD: 'Odisha', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TG: 'Telangana', TS: 'Telangana',
  TR: 'Tripura', UP: 'Uttar Pradesh', UT: 'Uttarakhand', UK: 'Uttarakhand', WB: 'West Bengal', DL: 'Delhi', JK: 'Jammu & Kashmir',
  CH: 'Chandigarh', LA: 'Ladakh', PY: 'Puducherry', AN: 'Andaman & Nicobar Islands', LD: 'Lakshadweep', DH: 'Dadra & Nagar Haveli and Daman & Diu', DN: 'Dadra & Nagar Haveli and Daman & Diu', DD: 'Dadra & Nagar Haveli and Daman & Diu',
};

// Shehar → rajya. Lambe naam pehle (taaki "navi mumbai" jaisa sahi mile).
const CITIES = {
  'Andhra Pradesh': 'visakhapatnam vishakapatnam vizag vijayawada guntur nellore kurnool tirupati kakinada rajahmundry rajamahendravaram anantapur kadapa eluru ongole srikakulam vizianagaram machilipatnam sriharikota andhra',
  'Arunachal Pradesh': 'itanagar arunachal',
  'Assam': 'guwahati dibrugarh silchar jorhat tezpur nagaon tinsukia assam',
  'Bihar': 'patna gaya bhagalpur muzaffarpur darbhanga purnia arrah begusarai katihar hajipur bihar sharif chapra sasaram motihari bihar',
  'Chhattisgarh': 'raipur bhilai bilaspur korba durg rajnandgaon chhattisgarh',
  'Delhi': 'new delhi delhi',
  'Goa': 'panaji panjim margao vasco goa',
  'Gujarat': 'ahmedabad gandhinagar surat vadodara baroda rajkot bhavnagar jamnagar junagadh anand bharuch vapi sanand mehsana morbi gujarat halol mundra bhuj',
  'Haryana': 'gurugram gurgaon faridabad panipat ambala karnal hisar rohtak sonipat yamunanagar panchkula kurukshetra sonepat kundli manesar bahadurgarh rewari haryana',
  'Himachal Pradesh': 'shimla solan baddi dharamshala mandi kullu himachal',
  'Jharkhand': 'ranchi jamshedpur dhanbad bokaro deoghar hazaribagh giridih jharkhand',
  'Jammu & Kashmir': 'srinagar jammu anantnag baramulla kashmir',
  'Karnataka': 'bengaluru bangalore bangaluru mysuru mysore mangaluru mangalore hubli hubballi dharwad belagavi belgaum shivamogga shimoga davangere ballari bellary tumakuru tumkur udupi kalaburagi gulbarga hosur road electronic city whitefield karnataka',
  'Kerala': 'kochi cochin ernakulam thiruvananthapuram trivandrum kozhikode calicut thrissur kollam kannur palakkad kottayam alappuzha kerala',
  'Madhya Pradesh': 'indore bhopal gwalior jabalpur ujjain sagar satna rewa dewas ratlam pithampur madhya pradesh',
  'Maharashtra': 'navi mumbai mumbai thane pune nagpur nashik aurangabad chhatrapati sambhajinagar solapur kolhapur sangli amravati nanded akola jalgaon latur ahmednagar chakan pimpri chinchwad hinjewadi bhiwandi kalyan vasai panvel maharashtra',
  'Manipur': 'imphal manipur',
  'Meghalaya': 'shillong meghalaya',
  'Mizoram': 'aizawl mizoram',
  'Nagaland': 'kohima dimapur nagaland',
  'Odisha': 'bhubaneswar bhubaneshwar cuttack rourkela berhampur sambalpur balasore puri jharsuguda odisha orissa',
  'Punjab': 'ludhiana amritsar jalandhar patiala bathinda mohali sangrur hoshiarpur pathankot moga firozpur kurali punjab',
  'Rajasthan': 'jaipur jodhpur udaipur kota ajmer bikaner alwar bhilwara sikar neemrana bhiwadi sri ganganagar rajasthan',
  'Sikkim': 'gangtok sikkim',
  'Tamil Nadu': 'chennai coimbatore madurai tiruchirappalli trichy salem tiruppur tirunelveli vellore erode thoothukudi tuticorin hosur kanchipuram oragadam sriperumbudur ambur dindigul thanjavur nagercoil tamil nadu',
  'Telangana': 'hyderabad secunderabad warangal nizamabad karimnagar khammam telangana telengana',
  'Tripura': 'agartala tripura',
  'Uttar Pradesh': 'greater noida noida lucknow kanpur ghaziabad agra varanasi prayagraj allahabad meerut moradabad bareilly aligarh gorakhpur jhansi mathura saharanpur firozabad ayodhya uttar pradesh',
  'Uttarakhand': 'dehradun haridwar roorkee haldwani rudrapur rishikesh uttarakhand',
  'Chandigarh': 'chandigarh',
  'Ladakh': 'leh kargil ladakh',
  'Puducherry': 'puducherry pondicherry karaikal yanam',
  'Andaman & Nicobar Islands': 'port blair andaman nicobar',
  'Lakshadweep': 'kavaratti lakshadweep',
  'Dadra & Nagar Haveli and Daman & Diu': 'silvassa daman diu dadra',
  'West Bengal': 'kolkata calcutta kalyani howrah durgapur asansol siliguri bardhaman burdwan kharagpur haldia salt lake west bengal',
};
// Ek hi naam do jagah ho to galti na ho: "bihar sharif" Bihar mein; "hosur road" Karnataka (Bengaluru) mein, "hosur" Tamil Nadu.
const PAIRS = [];
for (const [state, list] of Object.entries(CITIES)) {
  // do-shabd wale naam alag pehchane: list mein known multi-word names
  const multi = ['navi mumbai', 'new delhi', 'greater noida', 'uttar pradesh', 'madhya pradesh', 'west bengal', 'tamil nadu', 'salt lake', 'electronic city', 'hosur road', 'sri ganganagar', 'bihar sharif', 'chhatrapati sambhajinagar', 'port blair'];
  let rest = ' ' + list + ' ';
  for (const m of multi) if (rest.includes(' ' + m + ' ')) { PAIRS.push([m, state]); rest = rest.replace(' ' + m + ' ', ' '); }
  rest.trim().split(/\s+/).forEach(c => c && PAIRS.push([c, state]));
}
PAIRS.sort((a, b) => b[0].length - a[0].length);
const RE = PAIRS.map(([c, s]) => [new RegExp('\\b' + c.replace(/ /g, '\\s+') + '\\b', 'i'), s]);

export function stateFromLocation(loc = '', region = '') {
  if (region && REGION_CODES[region.toUpperCase()]) return REGION_CODES[region.toUpperCase()];
  for (const [re, st] of RE) if (re.test(loc)) return st;
  return null;
}

const IN_RE = new RegExp('\\bindia\\b|\\bremote.?in\\b|' + PAIRS.map(p => '\\b' + p[0].replace(/ /g, '\\s+') + '\\b').join('|'), 'i');
export const isIndia = (loc = '') => IN_RE.test(loc) && !/indiana|indianapolis/i.test(loc);
