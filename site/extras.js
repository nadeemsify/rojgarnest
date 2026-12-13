// ===================================================================
//  Health department (scraper ke naye sources ke liye)
// ===================================================================
DEPTS.health = { en: 'Hospital / Health', hi: 'अस्पताल / स्वास्थ्य' };
DEPTS.hospitality = { en: 'Hotel / Hospitality', hi: 'होटल / हॉस्पिटैलिटी' };
DEPTS.exchange = { en: 'Employment Exchange / Rozgar', hi: 'रोज़गार कार्यालय' };
DEPTS.aviation = { en: 'Airport / Airline', hi: 'एयरपोर्ट / एयरलाइन' };

// Rajyon ke rozgar / employment exchange portals (district-wise registration aur vacancy)
PORTALS.push(
  { level: 'state', state: 'Uttar Pradesh', dept: 'exchange', name: 'UP Sewayojan / Rojgaar Sangam', name_hi: 'उ.प्र. सेवायोजन / रोज़गार संगम', url: 'https://rojgaarsangam.up.gov.in', en: 'Private & outsourcing jobs, Rozgar Mela, district employment offices', hi: 'प्राइवेट व आउटसोर्सिंग नौकरियाँ, रोज़गार मेला, ज़िला सेवायोजन कार्यालय' },
  { level: 'state', state: 'Haryana', dept: 'exchange', name: 'HREX — Haryana Employment', name_hi: 'HREX — हरियाणा रोज़गार विभाग', url: 'https://hrex.gov.in', en: 'Registration, renewal, allowance and latest vacancies', hi: 'पंजीकरण, नवीनीकरण, भत्ता और नई रिक्तियाँ' },
  { level: 'state', state: 'Punjab', dept: 'exchange', name: 'Punjab Rozgar Portal', name_hi: 'पंजाब रोज़गार पोर्टल', url: 'https://punjabrozgar.punjab.gov.in', en: 'Govt & private jobs, job fairs, District Bureau of Employment', hi: 'सरकारी व प्राइवेट नौकरियाँ, रोज़गार मेले, ज़िला रोज़गार ब्यूरो' },
  { level: 'state', state: 'Himachal Pradesh', dept: 'exchange', name: 'HP Employment (EEMIS)', name_hi: 'हिमाचल रोज़गार (EEMIS)', url: 'https://eemis.hp.nic.in', en: 'Employment exchange registration and vacancies', hi: 'रोज़गार कार्यालय पंजीकरण और रिक्तियाँ' },
  { level: 'state', state: 'Madhya Pradesh', dept: 'exchange', name: 'MP Rojgar Portal', name_hi: 'म.प्र. रोज़गार पोर्टल', url: 'https://mprojgar.gov.in', en: 'Registration, job fairs and career portal', hi: 'पंजीकरण, रोज़गार मेले और करियर पोर्टल' },
  { level: 'state', state: 'Maharashtra', dept: 'exchange', name: 'Mahaswayam Rojgar', name_hi: 'महास्वयं रोज़गार', url: 'https://rojgar.mahaswayam.gov.in', en: 'Division-wise vacancy lists and job fairs', hi: 'विभाग-वार रिक्ति सूची और रोज़गार मेले' },
  { level: 'state', state: 'Tamil Nadu', dept: 'exchange', name: 'TN Private Jobs Portal', name_hi: 'तमिलनाडु प्राइवेट जॉब्स पोर्टल', url: 'https://www.tnprivatejobs.tn.gov.in', en: 'District job fairs and private vacancies', hi: 'ज़िला रोज़गार मेले और प्राइवेट रिक्तियाँ' },
  { level: 'state', state: 'West Bengal', dept: 'exchange', name: 'Employment Bank WB', name_hi: 'एम्प्लॉयमेंट बैंक पश्चिम बंगाल', url: 'https://employmentbankwb.gov.in', en: 'Job advertisements and job drives', hi: 'नौकरी विज्ञापन और जॉब ड्राइव' },
  { level: 'state', state: 'Jharkhand', dept: 'exchange', name: 'Jharniyojan', name_hi: 'झारनियोजन', url: 'https://jharniyojan.jharkhand.gov.in', en: 'Live vacancies with district, salary and last date', hi: 'ज़िला, वेतन और अंतिम तिथि के साथ लाइव रिक्तियाँ' },
  { level: 'state', state: 'Chhattisgarh', dept: 'exchange', name: 'e-Rojgar Chhattisgarh', name_hi: 'ई-रोज़गार छत्तीसगढ़', url: 'https://erojgar.cg.gov.in', en: 'Employment registration, Rozgar Mela, Agniveer training', hi: 'रोज़गार पंजीकरण, रोज़गार मेला, अग्निवीर प्रशिक्षण' },
  { level: 'state', state: 'Uttarakhand', dept: 'exchange', name: 'Uttarakhand Rojgar (Sewayojan)', name_hi: 'उत्तराखंड सेवायोजन', url: 'https://rojgar.uk.gov.in', en: 'Training & employment directorate, district offices', hi: 'प्रशिक्षण एवं सेवायोजन निदेशालय, ज़िला कार्यालय' },
  { level: 'state', state: 'Telangana', dept: 'exchange', name: 'Telangana Employment', name_hi: 'तेलंगाना रोज़गार', url: 'https://employment.telangana.gov.in', en: 'Job fairs, registration and vacancies', hi: 'रोज़गार मेले, पंजीकरण और रिक्तियाँ' },
  { level: 'state', state: 'Assam', dept: 'exchange', name: 'Assam Employment', name_hi: 'असम रोज़गार', url: 'https://employment.assam.gov.in', en: 'Employment exchange services', hi: 'रोज़गार कार्यालय सेवाएँ' },
);

// ===================================================================
//  Job tags — Exam / Post / Group aur Qualification (scraper/tags.js jaisa)
// ===================================================================
const TAGS = {
  post: {
    upsc: { en: 'UPSC', hi: 'UPSC' }, ssc: { en: 'SSC', hi: 'SSC' },
    upscCse: { en: 'UPSC CSE', hi: 'UPSC CSE' }, upscCds: { en: 'UPSC CDS', hi: 'UPSC CDS' },
    upscNda: { en: 'UPSC NDA / NA', hi: 'UPSC NDA / NA' }, upscCapf: { en: 'UPSC CAPF', hi: 'UPSC CAPF' },
    upscEpfo: { en: 'UPSC EPFO', hi: 'UPSC EPFO' }, upscEngg: { en: 'UPSC Engineering Services', hi: 'UPSC इंजीनियरिंग सेवा' },
    upscIesIss: { en: 'UPSC IES / ISS', hi: 'UPSC IES / ISS' }, upscCms: { en: 'UPSC CMS', hi: 'UPSC CMS' },
    upscGeo: { en: 'UPSC Geo-Scientist', hi: 'UPSC भू-वैज्ञानिक' }, upscForest: { en: 'UPSC Forest Service', hi: 'UPSC वन सेवा' },
    upscMedical: { en: 'UPSC Medical Officer', hi: 'UPSC चिकित्सा अधिकारी' }, upscPharmacist: { en: 'UPSC Pharmacist', hi: 'UPSC फार्मासिस्ट' },
    upscAsstProf: { en: 'UPSC Assistant Professor', hi: 'UPSC सहायक प्रोफेसर' },
    sscCgl: { en: 'SSC CGL', hi: 'SSC CGL' }, sscChsl: { en: 'SSC CHSL', hi: 'SSC CHSL' },
    sscMts: { en: 'SSC MTS', hi: 'SSC MTS' }, sscCpo: { en: 'SSC CPO', hi: 'SSC CPO' }, sscGd: { en: 'SSC GD', hi: 'SSC GD' },
    rrbNtpc: { en: 'RRB NTPC', hi: 'RRB NTPC' }, rrbGroupD: { en: 'RRB Group D', hi: 'RRB Group D' }, rrbAlp: { en: 'RRB ALP', hi: 'RRB ALP' },
    ibpsPo: { en: 'IBPS PO', hi: 'IBPS PO' }, ibpsClerk: { en: 'IBPS Clerk', hi: 'IBPS क्लर्क' },
    sbiPo: { en: 'SBI PO', hi: 'SBI PO' }, sbiClerk: { en: 'SBI Clerk', hi: 'SBI क्लर्क' },
    ugcNet: { en: 'UGC NET', hi: 'UGC NET' }, ctet: { en: 'CTET', hi: 'CTET' },
    kvsPrt: { en: 'KVS PRT', hi: 'KVS PRT' }, kvsTgt: { en: 'KVS TGT', hi: 'KVS TGT' }, kvsPgt: { en: 'KVS PGT', hi: 'KVS PGT' },
    bank: { en: 'Bank', hi: 'बैंक' }, finance: { en: 'Finance / Accounts', hi: 'फाइनेंस / अकाउंट्स' }, railway: { en: 'Railway', hi: 'रेलवे' },
    police: { en: 'Police / Defence', hi: 'पुलिस / सेना' }, teacher: { en: 'Teacher', hi: 'शिक्षक' },
    hospital: { en: 'Hospital / Doctor', hi: 'अस्पताल / डॉक्टर' }, jr: { en: 'Junior Resident', hi: 'जूनियर रेज़िडेंट' }, sr: { en: 'Senior Resident', hi: 'सीनियर रेज़िडेंट' },
    clerk: { en: 'Clerk', hi: 'क्लर्क' }, jrclerk: { en: 'Junior Clerk', hi: 'जूनियर क्लर्क' },
    grpA: { en: 'Group A', hi: 'ग्रुप A' }, grpB: { en: 'Group B', hi: 'ग्रुप B' }, grpC: { en: 'Group C', hi: 'ग्रुप C' }, grpD: { en: 'Group D', hi: 'ग्रुप D' },
    itsec: { en: 'IT Sector', hi: 'IT सेक्टर' }, engg: { en: 'Engineering', hi: 'इंजीनियरिंग' }, apprentice: { en: 'Apprentice / Intern', hi: 'अप्रेंटिस / इंटर्न' }, hotel: { en: 'Hotel / Hospitality', hi: 'होटल / हॉस्पिटैलिटी' },
  },
  qual: {
    q10: { en: '10th Pass', hi: '10वीं पास' }, q12: { en: '12th Pass', hi: '12वीं पास' }, grad: { en: 'Graduate', hi: 'ग्रेजुएट' },
    btech: { en: 'B.Tech / BE', hi: 'B.Tech / BE' }, mtech: { en: 'M.Tech', hi: 'M.Tech' }, bca: { en: 'BCA / MCA', hi: 'BCA / MCA' },
    bba: { en: 'BBA', hi: 'BBA' }, mba: { en: 'MBA', hi: 'MBA' }, accounts: { en: 'Accounts', hi: 'अकाउंट्स' },
    ca: { en: 'CA', hi: 'CA' }, icwa: { en: 'ICWA / CMA', hi: 'ICWA / CMA' }, phd: { en: 'PhD', hi: 'PhD' },
    mbbs: { en: 'MBBS / MD', hi: 'MBBS / MD' }, nursing: { en: 'Nursing', hi: 'नर्सिंग' }, diploma: { en: 'Diploma', hi: 'डिप्लोमा' }, iti: { en: 'ITI', hi: 'ITI' },
  },
};

// ===================================================================
//  Study material — sarkari / official free platforms
// ===================================================================
const STUDY_LINKS = [
  { icon: '🧒', url: 'https://ncert.nic.in/', name: { en: 'Nursery / Foundational Stage — NCERT', hi: 'नर्सरी / फाउंडेशनल स्टेज — NCERT' }, d: { en: 'Official foundational-stage curriculum and free learning resources for preschool to Grade 2', hi: 'प्री-स्कूल से कक्षा 2 तक का आधिकारिक फाउंडेशनल पाठ्यक्रम और मुफ़्त सामग्री' } },
  { icon: '🏫', url: 'https://cbseacademic.nic.in/curriculum_2027.html', name: { en: 'CBSE Curriculum 2026–27 — Classes 9–12', hi: 'CBSE पाठ्यक्रम 2026–27 — कक्षा 9–12' }, d: { en: 'Official subject-wise secondary and senior-secondary syllabus', hi: 'आधिकारिक विषय-वार माध्यमिक और सीनियर सेकेंडरी सिलेबस' } },
  { icon: '🤖', url: 'https://cbseacademic.nic.in/ct-ai.html', name: { en: 'CBSE Curriculum Resources — Classes 3–8', hi: 'CBSE पाठ्यक्रम सामग्री — कक्षा 3–8' }, d: { en: 'Official free student and teacher curriculum resources', hi: 'आधिकारिक मुफ़्त छात्र और शिक्षक पाठ्यक्रम सामग्री' } },
  { icon: '🇮🇳', url: 'https://diksha.gov.in/explore', name: { en: 'All State/UT Boards — DIKSHA', hi: 'सभी राज्य/UT बोर्ड — DIKSHA' }, d: { en: 'Choose state, board, medium, class 1–12 and subject for free official content', hi: 'राज्य, बोर्ड, माध्यम, कक्षा 1–12 और विषय चुनकर मुफ़्त आधिकारिक सामग्री पाएँ' } },
  { icon: '📘', url: 'https://cisce.org/icse-regulations-and-syllabuses-2027/', name: { en: 'CISCE ICSE Syllabuses 2027', hi: 'CISCE ICSE सिलेबस 2027' }, d: { en: 'Official subject-wise ICSE Class 10 regulations and syllabuses', hi: 'आधिकारिक विषय-वार ICSE कक्षा 10 नियम व सिलेबस' } },
  { icon: '📙', url: 'https://cisce.org/isc-regulations-and-syllabuses-2027/', name: { en: 'CISCE ISC Syllabuses 2027', hi: 'CISCE ISC सिलेबस 2027' }, d: { en: 'Official subject-wise ISC Class 12 regulations and syllabuses', hi: 'आधिकारिक विषय-वार ISC कक्षा 12 नियम व सिलेबस' } },
  { icon: '🌐', url: 'https://rcbengaluru.nios.ac.in/senior-secondary-courses-material.html', name: { en: 'NIOS Class 10 & 12 Course Material', hi: 'NIOS कक्षा 10 और 12 पाठ्य सामग्री' }, d: { en: 'Free official secondary and senior-secondary curriculum and subject material', hi: 'मुफ़्त आधिकारिक सेकेंडरी और सीनियर सेकेंडरी पाठ्यक्रम व विषय सामग्री' } },
  { icon: '📗', url: 'https://ncert.nic.in/textbook.php', name: { en: 'NCERT Textbooks', hi: 'NCERT किताबें' }, d: { en: 'Free PDF books for Class 1–12 — the base for UPSC, SSC and state exams', hi: 'कक्षा 1–12 की मुफ़्त PDF किताबें — UPSC, SSC, राज्य परीक्षाओं का आधार' } },
  { icon: '🎓', url: 'https://swayam.gov.in', name: { en: 'SWAYAM', hi: 'SWAYAM' }, d: { en: 'Free online courses by IITs, IIMs and central universities', hi: 'IIT, IIM और केंद्रीय विश्वविद्यालयों के मुफ़्त ऑनलाइन कोर्स' } },
  { icon: '⚙️', url: 'https://nptel.ac.in', name: { en: 'NPTEL', hi: 'NPTEL' }, d: { en: 'Engineering & science video lectures from IITs (GATE, PSU prep)', hi: 'IIT के इंजीनियरिंग और विज्ञान वीडियो लेक्चर (GATE, PSU तैयारी)' } },
  { icon: '📱', url: 'https://diksha.gov.in', name: { en: 'DIKSHA', hi: 'दीक्षा (DIKSHA)' }, d: { en: 'School content, practice and teacher training', hi: 'स्कूल सामग्री, अभ्यास और शिक्षक प्रशिक्षण' } },
  { icon: '🏫', url: 'https://www.nios.ac.in', name: { en: 'NIOS', hi: 'NIOS' }, d: { en: 'Open schooling — 10th/12th study material', hi: 'ओपन स्कूलिंग — 10वीं/12वीं की पढ़ाई सामग्री' } },
  { icon: '📚', url: 'https://ndl.iitkgp.ac.in', name: { en: 'National Digital Library', hi: 'राष्ट्रीय डिजिटल लाइब्रेरी' }, d: { en: 'Lakhs of free books, papers and exam resources', hi: 'लाखों मुफ़्त किताबें, पेपर और परीक्षा संसाधन' } },
  { icon: '🛠️', url: 'https://www.skillindiadigital.gov.in', name: { en: 'Skill India Digital', hi: 'स्किल इंडिया डिजिटल' }, d: { en: 'Free skill courses and certificates', hi: 'मुफ़्त स्किल कोर्स और सर्टिफ़िकेट' } },
  { icon: '📝', url: 'https://mppsc.mp.gov.in/Syllabus', name: { en: 'MPPSC Syllabus & Old Papers', hi: 'MPPSC सिलेबस व पुराने पेपर' }, d: { en: 'Official syllabus and previous question papers', hi: 'आधिकारिक सिलेबस और पिछले प्रश्न पत्र' } },
  { icon: '📝', url: 'https://apsc.nic.in/questions_2023.php', name: { en: 'APSC Previous Papers', hi: 'APSC पिछले प्रश्न पत्र' }, d: { en: 'Assam PSC question papers, exam-wise', hi: 'असम PSC के प्रश्न पत्र, परीक्षा के अनुसार' } },
  { icon: '🏛️', url: 'https://upsc.gov.in/examinations/exam-calendar', name: { en: 'UPSC CSE / ESE / CDS / NDA / CAPF / CMS', hi: 'UPSC CSE / ESE / CDS / NDA / CAPF / CMS' }, d: { en: 'Official calendar, notifications, syllabus, admit cards, results and previous papers', hi: 'आधिकारिक कैलेंडर, नोटिफिकेशन, सिलेबस, एडमिट कार्ड, रिजल्ट और पुराने पेपर' } },
  { icon: '🧾', url: 'https://ssc.gov.in/', name: { en: 'SSC CGL / CHSL / MTS / CPO / GD', hi: 'SSC CGL / CHSL / MTS / CPO / GD' }, d: { en: 'Official notices, application links, exam dates, answer keys and results', hi: 'आधिकारिक नोटिस, आवेदन लिंक, परीक्षा तिथि, आंसर की और रिजल्ट' } },
  { icon: '🚆', url: 'https://www.rrbapply.gov.in/', name: { en: 'Railway RRB NTPC / Group D / ALP', hi: 'रेलवे RRB NTPC / Group D / ALP' }, d: { en: 'Official railway recruitment applications and notices', hi: 'रेलवे की आधिकारिक भर्ती आवेदन और नोटिस' } },
  { icon: '🏦', url: 'https://www.ibps.in/', name: { en: 'IBPS PO / Clerk / SO / RRB', hi: 'IBPS PO / Clerk / SO / RRB' }, d: { en: 'Official banking calendar, notifications, syllabus and results', hi: 'आधिकारिक बैंकिंग कैलेंडर, नोटिफिकेशन, सिलेबस और रिजल्ट' } },
  { icon: '💳', url: 'https://sbi.co.in/web/careers', name: { en: 'SBI PO / Clerk / SO', hi: 'SBI PO / Clerk / SO' }, d: { en: 'SBI careers, recruitment notices and application links', hi: 'SBI करियर, भर्ती नोटिस और आवेदन लिंक' } },
  { icon: '⚙️', url: 'https://jeemain.nta.nic.in/', name: { en: 'JEE Main', hi: 'JEE Main' }, d: { en: 'NTA official registration, information bulletin, answer key and result', hi: 'NTA का आधिकारिक रजिस्ट्रेशन, बुलेटिन, आंसर की और रिजल्ट' } },
  { icon: '🎓', url: 'https://jeeadv.ac.in/', name: { en: 'JEE Advanced', hi: 'JEE Advanced' }, d: { en: 'Official IIT admission schedule, syllabus and previous papers', hi: 'IIT का आधिकारिक प्रवेश शेड्यूल, सिलेबस और पुराने पेपर' } },
  { icon: '🩺', url: 'https://exams.nta.ac.in/NEET/', name: { en: 'NEET UG', hi: 'NEET UG' }, d: { en: 'Official NTA medical entrance information, notices and results', hi: 'NTA की आधिकारिक मेडिकल प्रवेश जानकारी, नोटिस और रिजल्ट' } },
  { icon: '🧪', url: 'https://gate2026.iitg.ac.in/', name: { en: 'GATE', hi: 'GATE' }, d: { en: 'Official GATE application, syllabus, mock test and question papers', hi: 'GATE का आधिकारिक आवेदन, सिलेबस, मॉक टेस्ट और प्रश्न पत्र' } },
  { icon: '⚖️', url: 'https://consortiumofnlus.ac.in/', name: { en: 'CLAT / AILET', hi: 'CLAT / AILET' }, d: { en: 'Official law entrance notifications, syllabus and counselling links', hi: 'कानून प्रवेश नोटिफिकेशन, सिलेबस और काउंसलिंग लिंक' } },
  { icon: '📚', url: 'https://exams.nta.ac.in/CUET-UG/', name: { en: 'CUET UG / PG', hi: 'CUET UG / PG' }, d: { en: 'Official university entrance application, syllabus and results', hi: 'विश्वविद्यालय प्रवेश आवेदन, सिलेबस और रिजल्ट' } },
  { icon: '🔬', url: 'https://ugcnet.nta.ac.in/', name: { en: 'UGC NET / CSIR NET', hi: 'UGC NET / CSIR NET' }, d: { en: 'Official eligibility, subject syllabus, answer key and result', hi: 'आधिकारिक पात्रता, विषय सिलेबस, आंसर की और रिजल्ट' } },
];
