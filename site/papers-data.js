// APNE AAP BANTI HAI — haath se mat badlein. Badlav: scripts/papers/manifest.json, phir: node scripts/papers/fetch.mjs
// Har file hamari site (site/<file>) par hai; "src" sirf credit ke liye dikhaya jata hai, download hamari file se hota hai.
const STUDY_CATEGORIES = [
 {
  "id": "upsc",
  "icon": "🏛️",
  "name": [
   "UPSC",
   "UPSC"
  ],
  "d": [
   "Civil Services (Main) papers",
   "सिविल सेवा (मुख्य) के पेपर"
  ]
 },
 {
  "id": "state-psc",
  "icon": "🗺️",
  "name": [
   "State PSC (RAS, HCS)",
   "राज्य लोक सेवा आयोग (RAS, HCS)"
  ],
  "d": [
   "State civil services papers from RPSC and HPSC",
   "RPSC और HPSC की राज्य सिविल सेवा परीक्षाओं के पेपर"
  ]
 },
 {
  "id": "police",
  "icon": "👮",
  "name": [
   "Police & CAPF",
   "पुलिस और CAPF"
  ],
  "d": [
   "Sub Inspector and Assistant Commandant papers",
   "सब इंस्पेक्टर और असिस्टेंट कमांडेंट के पेपर"
  ]
 },
 {
  "id": "engineering",
  "icon": "🛠️",
  "name": [
   "JE / AE Engineering",
   "JE / AE इंजीनियरिंग"
  ],
  "d": [
   "Junior Engineer, Assistant Engineer and Engineering Services",
   "जूनियर इंजीनियर, असिस्टेंट इंजीनियर और इंजीनियरिंग सेवा"
  ]
 },
 {
  "id": "ssc-state",
  "icon": "📋",
  "name": [
   "Staff Selection (CET, Patwari, VDO)",
   "कर्मचारी चयन (CET, पटवारी, VDO)"
  ],
  "d": [
   "Rajasthan Staff Selection Board papers",
   "राजस्थान कर्मचारी चयन बोर्ड के पेपर"
  ]
 },
 {
  "id": "teaching",
  "icon": "👩‍🏫",
  "name": [
   "Teaching (REET)",
   "शिक्षक भर्ती (REET)"
  ],
  "d": [
   "Primary and upper primary teacher papers",
   "प्राथमिक और उच्च प्राथमिक शिक्षक भर्ती के पेपर"
  ]
 },
 {
  "id": "cbse",
  "icon": "🏫",
  "name": [
   "CBSE Board (Class 10 & 12)",
   "CBSE बोर्ड (कक्षा 10 और 12)"
  ],
  "d": [
   "Official sample papers and marking schemes",
   "आधिकारिक सैंपल पेपर और मार्किंग स्कीम"
  ]
 }
];
const STUDY_EXAMS = [
 {
  "id": "cse-mains",
  "cat": "upsc",
  "name": [
   "Civil Services (Main) — GS & Essay",
   "सिविल सेवा (मुख्य) — सामान्य अध्ययन और निबंध"
  ]
 },
 {
  "id": "ras",
  "cat": "state-psc",
  "name": [
   "RAS / RTS — Rajasthan State Services (RPSC)",
   "RAS / RTS — राजस्थान राज्य सेवा (RPSC)"
  ]
 },
 {
  "id": "hcs-pre",
  "cat": "state-psc",
  "name": [
   "HCS (Executive Branch) Preliminary — Haryana (HPSC)",
   "HCS (कार्यकारी शाखा) प्रारंभिक — हरियाणा (HPSC)"
  ]
 },
 {
  "id": "capf",
  "cat": "police",
  "name": [
   "UPSC CAPF (Assistant Commandant) — Paper II",
   "UPSC CAPF (असिस्टेंट कमांडेंट) — पेपर II"
  ]
 },
 {
  "id": "rpsc-si",
  "cat": "police",
  "name": [
   "Rajasthan Sub Inspector (RPSC)",
   "राजस्थान सब इंस्पेक्टर (RPSC)"
  ]
 },
 {
  "id": "ese-mains",
  "cat": "engineering",
  "name": [
   "UPSC Engineering Services (Main)",
   "UPSC इंजीनियरिंग सेवा (मुख्य)"
  ]
 },
 {
  "id": "rpsc-aen",
  "cat": "engineering",
  "name": [
   "Rajasthan Assistant Engineer (RPSC AEn)",
   "राजस्थान असिस्टेंट इंजीनियर (RPSC AEn)"
  ]
 },
 {
  "id": "rssb-jen",
  "cat": "engineering",
  "name": [
   "Rajasthan Junior Engineer (RSSB JEN)",
   "राजस्थान जूनियर इंजीनियर (RSSB JEN)"
  ]
 },
 {
  "id": "rssb-cet-grad",
  "cat": "ssc-state",
  "name": [
   "Rajasthan CET — Graduation Level",
   "राजस्थान CET — स्नातक स्तर"
  ]
 },
 {
  "id": "rssb-cet-12",
  "cat": "ssc-state",
  "name": [
   "Rajasthan CET — Senior Secondary Level",
   "राजस्थान CET — सीनियर सेकेंडरी स्तर"
  ]
 },
 {
  "id": "rssb-patwar",
  "cat": "ssc-state",
  "name": [
   "Rajasthan Patwari",
   "राजस्थान पटवारी"
  ]
 },
 {
  "id": "rssb-vdo",
  "cat": "ssc-state",
  "name": [
   "Rajasthan Village Development Officer (VDO)",
   "राजस्थान ग्राम विकास अधिकारी (VDO)"
  ]
 },
 {
  "id": "reet-mains",
  "cat": "teaching",
  "name": [
   "REET Mains — Primary & Upper Primary Teacher (L-1, L-2)",
   "REET मुख्य — प्राथमिक और उच्च प्राथमिक शिक्षक (L-1, L-2)"
  ]
 },
 {
  "id": "class-10",
  "cat": "cbse",
  "name": [
   "Class 10 — Sample Papers 2026-27",
   "कक्षा 10 — सैंपल पेपर 2026-27"
  ]
 },
 {
  "id": "class-12",
  "cat": "cbse",
  "name": [
   "Class 12 — Sample Papers 2026-27",
   "कक्षा 12 — सैंपल पेपर 2026-27"
  ]
 }
];
const STUDY_ITEMS = [
 {"id":"upsc-cse-mains-2026-gs-1","cat":"upsc","exam":"cse-mains","year":2026,"kind":"paper","lang":"bi","title":["General Studies Paper I","सामान्य अध्ययन प्रश्न पत्र I"],"file":"papers/upsc/cse-mains/2026-gs-1.pdf","srcName":"UPSC (upsc.gov.in)","size":1889276,"sha":"49418ba3d1a93de1","src":"https://www.upsc.gov.in/uploads/2026/09/QP-CSM-26-010926-GENERAL-STUDIES-PAPER-I-2.pdf"},
 {"id":"upsc-cse-mains-2026-gs-2","cat":"upsc","exam":"cse-mains","year":2026,"kind":"paper","lang":"bi","title":["General Studies Paper II","सामान्य अध्ययन प्रश्न पत्र II"],"file":"papers/upsc/cse-mains/2026-gs-2.pdf","srcName":"UPSC (upsc.gov.in)","size":4014279,"sha":"471efa8ae48dde45","src":"https://www.upsc.gov.in/uploads/2026/09/QP-CSM-26-010926-GENERAL-STUDIES-PAPER-II-1.pdf"},
 {"id":"upsc-cse-mains-2026-gs-3","cat":"upsc","exam":"cse-mains","year":2026,"kind":"paper","lang":"bi","title":["General Studies Paper III","सामान्य अध्ययन प्रश्न पत्र III"],"file":"papers/upsc/cse-mains/2026-gs-3.pdf","srcName":"UPSC (upsc.gov.in)","size":4831811,"sha":"1de20983aa9349d1","src":"https://www.upsc.gov.in/uploads/2026/09/QP-CSM-26-010926-GENERAL-STUDIES-PAPER-III-1.pdf"},
 {"id":"upsc-cse-mains-2026-gs-4","cat":"upsc","exam":"cse-mains","year":2026,"kind":"paper","lang":"bi","title":["General Studies Paper IV","सामान्य अध्ययन प्रश्न पत्र IV"],"file":"papers/upsc/cse-mains/2026-gs-4.pdf","srcName":"UPSC (upsc.gov.in)","size":6355803,"sha":"ab99c581df0d150a","src":"https://www.upsc.gov.in/uploads/2026/09/QP-CSM-26-010926-GENERAL-STUDIES-PAPER-IV-1.pdf"},
 {"id":"upsc-cse-mains-2026-essay","cat":"upsc","exam":"cse-mains","year":2026,"kind":"paper","lang":"bi","title":["Essay","निबंध"],"file":"papers/upsc/cse-mains/2026-essay.pdf","srcName":"UPSC (upsc.gov.in)","size":1230171,"sha":"a8eee6ee4af529eb","src":"https://www.upsc.gov.in/uploads/2026/09/QP-CSM-26-010926-ESSAY-1.pdf"},
 {"id":"upsc-cse-mains-2025-gs-1","cat":"upsc","exam":"cse-mains","year":2025,"kind":"paper","lang":"bi","title":["General Studies Paper I","सामान्य अध्ययन प्रश्न पत्र I"],"file":"papers/upsc/cse-mains/2025-gs-1.pdf","srcName":"UPSC (upsc.gov.in)","size":1836345,"sha":"4061e40713ec1669","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-i-1-1.pdf"},
 {"id":"upsc-cse-mains-2025-gs-2","cat":"upsc","exam":"cse-mains","year":2025,"kind":"paper","lang":"bi","title":["General Studies Paper II","सामान्य अध्ययन प्रश्न पत्र II"],"file":"papers/upsc/cse-mains/2025-gs-2.pdf","srcName":"UPSC (upsc.gov.in)","size":2469533,"sha":"98cd272cf419d868","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-ii-1-1.pdf"},
 {"id":"upsc-cse-mains-2025-gs-3","cat":"upsc","exam":"cse-mains","year":2025,"kind":"paper","lang":"bi","title":["General Studies Paper III","सामान्य अध्ययन प्रश्न पत्र III"],"file":"papers/upsc/cse-mains/2025-gs-3.pdf","srcName":"UPSC (upsc.gov.in)","size":2855683,"sha":"9a99a53daa610a3c","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-iii-9.pdf"},
 {"id":"upsc-cse-mains-2025-gs-4","cat":"upsc","exam":"cse-mains","year":2025,"kind":"paper","lang":"bi","title":["General Studies Paper IV","सामान्य अध्ययन प्रश्न पत्र IV"],"file":"papers/upsc/cse-mains/2025-gs-4.pdf","srcName":"UPSC (upsc.gov.in)","size":7177300,"sha":"9661f7eba9ccf785","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-iv-9.pdf"},
 {"id":"upsc-cse-mains-2025-essay","cat":"upsc","exam":"cse-mains","year":2025,"kind":"paper","lang":"bi","title":["Essay","निबंध"],"file":"papers/upsc/cse-mains/2025-essay.pdf","srcName":"UPSC (upsc.gov.in)","size":1000901,"sha":"f838185428fcf1b9","src":"https://www.upsc.gov.in/uploads/2026/07/essay-9.pdf"},
 {"id":"upsc-cse-mains-2024-gs-1","cat":"upsc","exam":"cse-mains","year":2024,"kind":"paper","lang":"bi","title":["General Studies Paper I","सामान्य अध्ययन प्रश्न पत्र I"],"file":"papers/upsc/cse-mains/2024-gs-1.pdf","srcName":"UPSC (upsc.gov.in)","size":1825565,"sha":"9c7a61d0c1875518","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-i-3-1.pdf"},
 {"id":"upsc-cse-mains-2024-gs-2","cat":"upsc","exam":"cse-mains","year":2024,"kind":"paper","lang":"bi","title":["General Studies Paper II","सामान्य अध्ययन प्रश्न पत्र II"],"file":"papers/upsc/cse-mains/2024-gs-2.pdf","srcName":"UPSC (upsc.gov.in)","size":2114093,"sha":"179d7c49d3a8a268","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-ii-3-1.pdf"},
 {"id":"upsc-cse-mains-2024-gs-3","cat":"upsc","exam":"cse-mains","year":2024,"kind":"paper","lang":"bi","title":["General Studies Paper III","सामान्य अध्ययन प्रश्न पत्र III"],"file":"papers/upsc/cse-mains/2024-gs-3.pdf","srcName":"UPSC (upsc.gov.in)","size":2231090,"sha":"e84b4cd672d5aa98","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-iii-1-1.pdf"},
 {"id":"upsc-cse-mains-2024-gs-4","cat":"upsc","exam":"cse-mains","year":2024,"kind":"paper","lang":"bi","title":["General Studies Paper IV","सामान्य अध्ययन प्रश्न पत्र IV"],"file":"papers/upsc/cse-mains/2024-gs-4.pdf","srcName":"UPSC (upsc.gov.in)","size":10217123,"sha":"92b215497de8f279","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-paper-iv-1-1.pdf"},
 {"id":"upsc-cse-mains-2024-essay","cat":"upsc","exam":"cse-mains","year":2024,"kind":"paper","lang":"bi","title":["Essay","निबंध"],"file":"papers/upsc/cse-mains/2024-essay.pdf","srcName":"UPSC (upsc.gov.in)","size":1011955,"sha":"a8143c094ff0091f","src":"https://www.upsc.gov.in/uploads/2026/07/essay-1-1.pdf"},
 {"id":"cbse-10-2027-science-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["Science — Sample Paper","विज्ञान — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-science-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":878483,"sha":"09bf85a26357d9b3","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/Science-SQP.pdf"},
 {"id":"cbse-10-2027-science-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["Science — Marking Scheme","विज्ञान — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-science-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":594540,"sha":"58226ef89c7adb7f","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/Science-MS.pdf"},
 {"id":"cbse-10-2027-englishl-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["English (Language & Literature) — Sample Paper","अंग्रेज़ी (लैंग्वेज एंड लिटरेचर) — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-englishl-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":422376,"sha":"211cdf7db97794fe","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/EnglishL-SQP.pdf"},
 {"id":"cbse-10-2027-englishl-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["English (Language & Literature) — Marking Scheme","अंग्रेज़ी (लैंग्वेज एंड लिटरेचर) — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-englishl-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":326456,"sha":"35c525185dc8d782","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/EnglishL-MS.pdf"},
 {"id":"cbse-10-2027-englishcomm-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["English (Communicative) — Sample Paper","अंग्रेज़ी (कम्युनिकेटिव) — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-englishcomm-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":286901,"sha":"ebc24ab4746b2517","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/EnglishComm-SQP.pdf"},
 {"id":"cbse-10-2027-englishcomm-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["English (Communicative) — Marking Scheme","अंग्रेज़ी (कम्युनिकेटिव) — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-englishcomm-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":262225,"sha":"b4f8b09a335ccfca","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/EnglishComm-MS.pdf"},
 {"id":"cbse-10-2027-hindicoursea-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"hi","title":["Hindi Course A — Sample Paper","हिंदी कोर्स A — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-hindicoursea-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":478751,"sha":"9a093d5f8cffcfa1","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/HindiCourseA-SQP.pdf"},
 {"id":"cbse-10-2027-hindicoursea-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"hi","title":["Hindi Course A — Marking Scheme","हिंदी कोर्स A — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-hindicoursea-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":644272,"sha":"86145aa2750f418a","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/HindiCourseA-MS.pdf"},
 {"id":"cbse-10-2027-hindicourseb-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"hi","title":["Hindi Course B — Sample Paper","हिंदी कोर्स B — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-hindicourseb-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":588597,"sha":"05d85760fe3d1103","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/HindiCourseB-SQP.pdf"},
 {"id":"cbse-10-2027-hindicourseb-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"hi","title":["Hindi Course B — Marking Scheme","हिंदी कोर्स B — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-hindicourseb-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":577520,"sha":"52de19c85dfc6b1c","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/HindiCourseB-MS.pdf"},
 {"id":"cbse-10-2027-mathsbasic-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["Mathematics (Basic) — Sample Paper","गणित (बेसिक) — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-mathsbasic-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":1864508,"sha":"a3ed6742959a07ff","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/MathsBasic-SQP.pdf"},
 {"id":"cbse-10-2027-mathsbasic-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["Mathematics (Basic) — Marking Scheme","गणित (बेसिक) — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-mathsbasic-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":1169174,"sha":"0066ae1c17a4ac35","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/MathsBasic-MS.pdf"},
 {"id":"cbse-10-2027-mathsstandard-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["Mathematics (Standard) — Sample Paper","गणित (स्टैंडर्ड) — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-mathsstandard-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":3014269,"sha":"9dec9cd2850c410b","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/MathsStandard-SQP.pdf"},
 {"id":"cbse-10-2027-mathsstandard-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["Mathematics (Standard) — Marking Scheme","गणित (स्टैंडर्ड) — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-mathsstandard-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":2153065,"sha":"5447c8c31176395b","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/MathsStandard-MS.pdf"},
 {"id":"cbse-10-2027-socialscience-sqp","cat":"cbse","exam":"class-10","year":2027,"kind":"sample","lang":"en","title":["Social Science — Sample Paper","सामाजिक विज्ञान — सैंपल पेपर"],"file":"papers/cbse/class-10/2026-27-socialscience-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":445354,"sha":"048679b1708f171a","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/SocialScience-SQP.pdf"},
 {"id":"cbse-10-2027-socialscience-ms","cat":"cbse","exam":"class-10","year":2027,"kind":"marking","lang":"en","title":["Social Science — Marking Scheme","सामाजिक विज्ञान — मार्किंग स्कीम"],"file":"papers/cbse/class-10/2026-27-socialscience-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":187727,"sha":"d21f30a143e1e53c","src":"https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/SocialScience-MS.pdf"},
 {"id":"cbse-12-2027-accountancy-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Accountancy — Sample Paper","लेखाशास्त्र — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-accountancy-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":276853,"sha":"35298fb86c3a53ab","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Accountancy-SQP.pdf"},
 {"id":"cbse-12-2027-accountancy-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Accountancy — Marking Scheme","लेखाशास्त्र — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-accountancy-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":309800,"sha":"a56accd3c4f783e5","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Accountancy-MS.pdf"},
 {"id":"cbse-12-2027-biology-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Biology — Sample Paper","जीव विज्ञान — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-biology-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":594913,"sha":"fdc0617326bf0ad6","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Biology-SQP.pdf"},
 {"id":"cbse-12-2027-biology-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Biology — Marking Scheme","जीव विज्ञान — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-biology-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":392676,"sha":"867f80267cd70b7a","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Biology-MS.pdf"},
 {"id":"cbse-12-2027-businessstudies-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Business Studies — Sample Paper","व्यवसाय अध्ययन — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-businessstudies-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":434930,"sha":"e19a97587367a237","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/BusinessStudies-SQP.pdf"},
 {"id":"cbse-12-2027-businessstudies-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Business Studies — Marking Scheme","व्यवसाय अध्ययन — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-businessstudies-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":193617,"sha":"a1cee32858459261","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/BusinessStudies-MS.pdf"},
 {"id":"cbse-12-2027-chemistry-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Chemistry — Sample Paper","रसायन विज्ञान — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-chemistry-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":661645,"sha":"fb94ce8e81d196eb","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Chemistry-SQP.pdf"},
 {"id":"cbse-12-2027-chemistry-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Chemistry — Marking Scheme","रसायन विज्ञान — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-chemistry-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":696937,"sha":"9ad0ccd3f7c7db73","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Chemistry-MS.pdf"},
 {"id":"cbse-12-2027-economics-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Economics — Sample Paper","अर्थशास्त्र — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-economics-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":2851439,"sha":"a533c1eb7257a435","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Economics-SQP.pdf"},
 {"id":"cbse-12-2027-economics-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Economics — Marking Scheme","अर्थशास्त्र — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-economics-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":90756,"sha":"589e3a5605e0092a","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Economics-MS.pdf"},
 {"id":"cbse-12-2027-englishcore-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["English Core — Sample Paper","अंग्रेज़ी कोर — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-englishcore-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":417773,"sha":"41f618fd95d77e4a","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/EnglishCore-SQP.pdf"},
 {"id":"cbse-12-2027-englishcore-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["English Core — Marking Scheme","अंग्रेज़ी कोर — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-englishcore-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":273918,"sha":"306e8e4b5b9101e9","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/EnglishCore-MS.pdf"},
 {"id":"cbse-12-2027-geography-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Geography — Sample Paper","भूगोल — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-geography-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":630593,"sha":"5312711812e79acb","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Geography-SQP.pdf"},
 {"id":"cbse-12-2027-geography-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Geography — Marking Scheme","भूगोल — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-geography-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":512328,"sha":"8ad0e17b0521b0d7","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Geography-MS.pdf"},
 {"id":"cbse-12-2027-hindicore-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"hi","title":["Hindi Core — Sample Paper","हिंदी कोर — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-hindicore-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":1161116,"sha":"42d8c74cbeaa3524","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/HindiCore-SQP.pdf"},
 {"id":"cbse-12-2027-hindicore-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"hi","title":["Hindi Core — Marking Scheme","हिंदी कोर — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-hindicore-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":472500,"sha":"c1b0522b569e8fa5","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/HindiCore-MS.pdf"},
 {"id":"cbse-12-2027-history-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["History — Sample Paper","इतिहास — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-history-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":429526,"sha":"8b6185859721c070","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/History-SQP.pdf"},
 {"id":"cbse-12-2027-history-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["History — Marking Scheme","इतिहास — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-history-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":315399,"sha":"83b34630364c13b5","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/History-MS.pdf"},
 {"id":"cbse-12-2027-maths-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Mathematics — Sample Paper","गणित — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-maths-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":1229951,"sha":"705d2d63fe927b42","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Maths-SQP.pdf"},
 {"id":"cbse-12-2027-maths-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Mathematics — Marking Scheme","गणित — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-maths-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":2510840,"sha":"383e0dd4f2f8db95","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Maths-MS.pdf"},
 {"id":"cbse-12-2027-physics-sqp","cat":"cbse","exam":"class-12","year":2027,"kind":"sample","lang":"en","title":["Physics — Sample Paper","भौतिक विज्ञान — सैंपल पेपर"],"file":"papers/cbse/class-12/2026-27-physics-sqp.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":841132,"sha":"ab406f5a98544cbe","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Physics-SQP.pdf"},
 {"id":"cbse-12-2027-physics-ms","cat":"cbse","exam":"class-12","year":2027,"kind":"marking","lang":"en","title":["Physics — Marking Scheme","भौतिक विज्ञान — मार्किंग स्कीम"],"file":"papers/cbse/class-12/2026-27-physics-ms.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":894203,"sha":"7aec844a3c6f4c4d","src":"https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Physics-MS.pdf"},
 {"id":"capf-2026-general-studies-essay-and-comprehension","cat":"police","exam":"capf","year":2026,"kind":"paper","lang":"bi","title":["General Studies, Essay and Comprehension (Paper II)","सामान्य अध्ययन, निबंध और बोधगम्यता (प्रश्न पत्र II)"],"file":"papers/police/capf/2026-general-studies-essay-and-comprehension.pdf","srcName":"UPSC (upsc.gov.in)","size":3106549,"sha":"996463ac3be1a659","src":"https://www.upsc.gov.in/uploads/2026/07/QP-CAPF-Exam-2026-GENERAL-STUDIES-ESSAY-AND-COMPREHENSION-200726.pdf"},
 {"id":"ese-mains-2026-civil-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Civil Engineering — Paper I","सिविल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2026-civil-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":6575118,"sha":"f1eee6c27b49a69f","src":"https://www.upsc.gov.in/uploads/2026/07/civil-engineering-paper-i-31.pdf"},
 {"id":"ese-mains-2026-civil-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Civil Engineering — Paper II","सिविल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2026-civil-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":3756022,"sha":"5836ac33d11ed964","src":"https://www.upsc.gov.in/uploads/2026/07/civil-engineering-paper-ii-31.pdf"},
 {"id":"ese-mains-2026-mechanical-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Mechanical Engineering — Paper I","मैकेनिकल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2026-mechanical-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":6425011,"sha":"74e04c842c9c9e46","src":"https://www.upsc.gov.in/uploads/2026/07/mechanical-engineering-paper-i-31.pdf"},
 {"id":"ese-mains-2026-mechanical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Mechanical Engineering — Paper II","मैकेनिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2026-mechanical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":4412480,"sha":"8125b31d52d7aecb","src":"https://www.upsc.gov.in/uploads/2026/07/mechanical-engineering-paper-ii-31.pdf"},
 {"id":"ese-mains-2026-electrical-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper I","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2026-electrical-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":4838686,"sha":"c99c79c419e02f0d","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-i-21.pdf"},
 {"id":"ese-mains-2026-electrical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper II","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2026-electrical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":4403705,"sha":"cce3111ce68f9025","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-ii-21.pdf"},
 {"id":"ese-mains-2026-electronics-and-telecommunication-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper I","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2026-electronics-and-telecommunication-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":3995221,"sha":"588a3a124b00ce1c","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-engineering-paper-i-8.pdf"},
 {"id":"ese-mains-2026-electronics-and-telecommunication-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2026,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper II","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2026-electronics-and-telecommunication-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":4113086,"sha":"0aa5e6d3ecba902b","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-engineering-paper-ii-8.pdf"},
 {"id":"ese-mains-2025-civil-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Civil Engineering — Paper II","सिविल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2025-civil-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":5966648,"sha":"a64d3c0dcb0faaa6","src":"https://www.upsc.gov.in/uploads/2026/07/civil-engineering-paper-ii-3-1.pdf"},
 {"id":"ese-mains-2025-mechanical-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Mechanical Engineering — Paper I","मैकेनिकल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2025-mechanical-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":5466453,"sha":"b7739b80fbff7fe2","src":"https://www.upsc.gov.in/uploads/2026/07/mechanical-engineering-paper-i-3-1.pdf"},
 {"id":"ese-mains-2025-mechanical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Mechanical Engineering — Paper II","मैकेनिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2025-mechanical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":5194253,"sha":"24f698a80b06a97e","src":"https://www.upsc.gov.in/uploads/2026/07/mechanical-engineering-paper-ii-3-1.pdf"},
 {"id":"ese-mains-2025-electrical-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper I","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2025-electrical-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":4728895,"sha":"3cc6c0fbd935b4d4","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-i-2-2.pdf"},
 {"id":"ese-mains-2025-electrical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper II","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2025-electrical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":6417252,"sha":"024639647065d057","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-ii-2-2.pdf"},
 {"id":"ese-mains-2025-electronics-and-telecommunication-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper I","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2025-electronics-and-telecommunication-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":4337373,"sha":"f3579715184231bf","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-engineering-paper-i-1-1.pdf"},
 {"id":"ese-mains-2025-electronics-and-telecommunication-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2025,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper II","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2025-electronics-and-telecommunication-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":2989313,"sha":"66cd3ce40812b7a0","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-engineering-paper-ii-1-1.pdf"},
 {"id":"capf-2025-general-studies-essay-and-comprehension","cat":"police","exam":"capf","year":2025,"kind":"paper","lang":"bi","title":["General Studies, Essay and Comprehension (Paper II)","सामान्य अध्ययन, निबंध और बोधगम्यता (प्रश्न पत्र II)"],"file":"papers/police/capf/2025-general-studies-essay-and-comprehension.pdf","srcName":"UPSC (upsc.gov.in)","size":2995832,"sha":"36a438abb46e2d44","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-essay-and-comprehension-9.pdf"},
 {"id":"capf-2024-general-studies-essay-and-comprehension","cat":"police","exam":"capf","year":2024,"kind":"paper","lang":"bi","title":["General Studies, Essay and Comprehension (Paper II)","सामान्य अध्ययन, निबंध और बोधगम्यता (प्रश्न पत्र II)"],"file":"papers/police/capf/2024-general-studies-essay-and-comprehension.pdf","srcName":"UPSC (upsc.gov.in)","size":5108163,"sha":"60e2d67b63f9c83d","src":"https://www.upsc.gov.in/uploads/2026/07/general-studies-essay-and-comprehension-1-1.pdf"},
 {"id":"ese-mains-2024-civil-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Civil Engineering — Paper II","सिविल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2024-civil-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":3638920,"sha":"1b61dcd484c89cca","src":"https://www.upsc.gov.in/uploads/2026/07/civil-engineering-paper-ii-6-1.pdf"},
 {"id":"ese-mains-2024-mechanical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Mechanical Engineering — Paper II","मैकेनिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2024-mechanical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":4172070,"sha":"7231bb2b0097de62","src":"https://www.upsc.gov.in/uploads/2026/07/mechanical-engineering-paper-ii-6-1.pdf"},
 {"id":"ese-mains-2024-electrical-engineering-paper-i","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper I","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2024-electrical-engineering-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":7027004,"sha":"4aac0b0ce4e2dd86","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-i-4-1.pdf"},
 {"id":"ese-mains-2024-electrical-engineering-paper-ii","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Electrical Engineering — Paper II","इलेक्ट्रिकल इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2024-electrical-engineering-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":3940673,"sha":"020938846fee43f1","src":"https://www.upsc.gov.in/uploads/2026/07/electrical-engineering-paper-ii-4-1.pdf"},
 {"id":"ese-mains-2024-electronics-and-telecommunication-paper-i","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper I","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र I"],"file":"papers/engineering/ese-mains/2024-electronics-and-telecommunication-paper-i.pdf","srcName":"UPSC (upsc.gov.in)","size":7093392,"sha":"97b302a61399fa72","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-paper-i-1.pdf"},
 {"id":"ese-mains-2024-electronics-and-telecommunication-paper-ii","cat":"engineering","exam":"ese-mains","year":2024,"kind":"paper","lang":"en","title":["Electronics and Telecommunication Engineering — Paper II","इलेक्ट्रॉनिक्स एवं दूरसंचार इंजीनियरिंग — प्रश्न पत्र II"],"file":"papers/engineering/ese-mains/2024-electronics-and-telecommunication-paper-ii.pdf","srcName":"UPSC (upsc.gov.in)","size":3929403,"sha":"16fefa3f8667c37e","src":"https://www.upsc.gov.in/uploads/2026/07/electronics-and-telecommunication-paper-ii-1.pdf"},
 {"id":"rpsc-si-2021-re-exam-general-hindi","cat":"police","exam":"rpsc-si","year":2021,"kind":"paper","lang":"bi","title":["General Hindi (Re-Exam)","सामान्य हिंदी (पुनः परीक्षा)"],"file":"papers/police/rpsc-si/2021-re-exam-general-hindi.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":7720683,"sha":"3ca9ea238932fea5","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/101589DC-F86C-4855-80FC-9C5DAC4A487E.pdf"},
 {"id":"rpsc-aen-2024-mains-paper-ii-social-aspects-of-engineering","cat":"engineering","exam":"rpsc-aen","year":2024,"kind":"paper","lang":"bi","title":["Mains — Paper II: Social Aspects of Engineering","मुख्य — प्रश्न पत्र II: इंजीनियरिंग के सामाजिक पहलू"],"file":"papers/engineering/rpsc-aen/2024-mains-paper-ii-social-aspects-of-engineering.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":7928506,"sha":"53a1848a6dd57f01","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/53004858-4F40-4B54-A3B3-3B1A89F004FE.pdf"},
 {"id":"rpsc-aen-2024-mains-paper-i-hindi","cat":"engineering","exam":"rpsc-aen","year":2024,"kind":"paper","lang":"bi","title":["Mains — Paper I: Hindi","मुख्य — प्रश्न पत्र I: हिंदी"],"file":"papers/engineering/rpsc-aen/2024-mains-paper-i-hindi.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":6379928,"sha":"6aaddbc093f358d6","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/369488C0-E3CC-4290-B68A-865FCAD56879.pdf"},
 {"id":"ras-2024-pre-exam","cat":"state-psc","exam":"ras","year":2024,"kind":"paper","lang":"bi","title":["Prelims — General Knowledge & General Science","प्रारंभिक — सामान्य ज्ञान और सामान्य विज्ञान"],"file":"papers/state-psc/ras/2024-pre-exam.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":2779675,"sha":"77e0dee99a1b4691","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/8554F13A-94F1-424A-9504-2419778F8FE4.pdf"},
 {"id":"ras-2023-mains-exam-paper-iv","cat":"state-psc","exam":"ras","year":2023,"kind":"paper","lang":"bi","title":["Mains — Paper IV","मुख्य — प्रश्न पत्र IV"],"file":"papers/state-psc/ras/2023-mains-exam-paper-iv.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":1015663,"sha":"fc2e9f283bb88c25","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/B0FA89D0-3AD0-48A2-809D-62045AF7E15C.pdf"},
 {"id":"ras-2023-mains-exam-paper-iii","cat":"state-psc","exam":"ras","year":2023,"kind":"paper","lang":"bi","title":["Mains — Paper III","मुख्य — प्रश्न पत्र III"],"file":"papers/state-psc/ras/2023-mains-exam-paper-iii.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":1774243,"sha":"b39a55b1488c57ff","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/0F188A26-70E5-4D69-8984-ABA03F43A01B.pdf"},
 {"id":"ras-2023-mains-exam-paper-ii","cat":"state-psc","exam":"ras","year":2023,"kind":"paper","lang":"bi","title":["Mains — Paper II","मुख्य — प्रश्न पत्र II"],"file":"papers/state-psc/ras/2023-mains-exam-paper-ii.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":2615765,"sha":"21d67c33bce73988","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/70CD86F9-83BC-421B-8D3E-EED667F89955.pdf"},
 {"id":"ras-2023-mains-exam-paper-i","cat":"state-psc","exam":"ras","year":2023,"kind":"paper","lang":"bi","title":["Mains — Paper I","मुख्य — प्रश्न पत्र I"],"file":"papers/state-psc/ras/2023-mains-exam-paper-i.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":2055476,"sha":"0aa2fe29ffed6106","src":"https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/BE2760D0-0938-4F8D-BF9A-1D50E42F4F1E.pdf"},
 {"id":"rssb-jen-2024-question-paper-civil-degree-d137","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Civil — Degree (code D137)","सिविल — डिग्री (कोड D137)"],"file":"papers/engineering/rssb-jen/2024-question-paper-civil-degree-d137.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2253284,"sha":"03b1e2c886c6681b","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053287.pdf"},
 {"id":"rssb-jen-2024-question-paper-civil-diploma-g161","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Civil — Diploma (code G161)","सिविल — डिप्लोमा (कोड G161)"],"file":"papers/engineering/rssb-jen/2024-question-paper-civil-diploma-g161.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":295866,"sha":"3c306effe1a2a4dc","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053316.pdf"},
 {"id":"rssb-jen-2024-question-paper-electrical-degree-e185","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Electrical — Degree (code E185)","इलेक्ट्रिकल — डिग्री (कोड E185)"],"file":"papers/engineering/rssb-jen/2024-question-paper-electrical-degree-e185.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":482809,"sha":"ba05d0335679ae45","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053372.pdf"},
 {"id":"rssb-jen-2024-question-paper-electrical-diploma-a139","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Electrical — Diploma (code A139)","इलेक्ट्रिकल — डिप्लोमा (कोड A139)"],"file":"papers/engineering/rssb-jen/2024-question-paper-electrical-diploma-a139.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2029533,"sha":"c76814798b9cc1ed","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053423.pdf"},
 {"id":"rssb-jen-2024-question-paper-mechanical-degree-j163","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Mechanical — Degree (code J163)","मैकेनिकल — डिग्री (कोड J163)"],"file":"papers/engineering/rssb-jen/2024-question-paper-mechanical-degree-j163.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":401333,"sha":"3c2a4c8d75fed848","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053462.pdf"},
 {"id":"rssb-jen-2024-question-paper-mechanical-diploma-h135","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Mechanical — Diploma (code H135)","मैकेनिकल — डिप्लोमा (कोड H135)"],"file":"papers/engineering/rssb-jen/2024-question-paper-mechanical-diploma-h135.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":1945278,"sha":"3c6a5524af0e8842","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053496.pdf"},
 {"id":"rssb-jen-2024-question-paper-mechanical-electrical-degree-b129","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Mechanical/Electrical — Degree (code B129)","मैकेनिकल/इलेक्ट्रिकल — डिग्री (कोड B129)"],"file":"papers/engineering/rssb-jen/2024-question-paper-mechanical-electrical-degree-b129.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":4112720,"sha":"ddd6c00c6506f4c8","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053585.pdf"},
 {"id":"rssb-jen-2024-question-paper-mechanical-electrical-diploma-f167","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Mechanical/Electrical — Diploma (code F167)","मैकेनिकल/इलेक्ट्रिकल — डिप्लोमा (कोड F167)"],"file":"papers/engineering/rssb-jen/2024-question-paper-mechanical-electrical-diploma-f167.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":555370,"sha":"ed45df77dd22233e","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053627.pdf"},
 {"id":"rssb-jen-2024-question-paper-civil-agriculture-degree-c131","cat":"engineering","exam":"rssb-jen","year":2024,"kind":"paper","lang":"bi","title":["Civil/Agriculture — Degree (code C131)","सिविल/कृषि — डिग्री (कोड C131)"],"file":"papers/engineering/rssb-jen/2024-question-paper-civil-agriculture-degree-c131.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":3869048,"sha":"4ef05a22cad3131f","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1747053700.pdf"},
 {"id":"rssb-vdo-2025-question-paper","cat":"ssc-state","exam":"rssb-vdo","year":2025,"kind":"paper","lang":"bi","title":["Question Paper","प्रश्न पत्र"],"file":"papers/ssc-state/rssb-vdo/2025-question-paper.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2833249,"sha":"e41ee319b119acca","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1762955641.pdf"},
 {"id":"reet-mains-2025-question-paper-general-l-1-zz8","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["General — Level 1 (code ZZ8)","सामान्य — लेवल 1 (कोड ZZ8)"],"file":"papers/teaching/reet-mains/2025-question-paper-general-l-1-zz8.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2113370,"sha":"11efb31778a57c0d","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1773058475.pdf"},
 {"id":"reet-mains-2025-question-paper-english-l-2-pqr","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["English — Level 2 (code PQR)","अंग्रेज़ी — लेवल 2 (कोड PQR)"],"file":"papers/teaching/reet-mains/2025-question-paper-english-l-2-pqr.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":1913441,"sha":"e9ea2b532c537398","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1773058622.pdf"},
 {"id":"reet-mains-2025-question-paper-hindi-l-2-dhd68","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["Hindi — Level 2 (code DHD68)","हिंदी — लेवल 2 (कोड DHD68)"],"file":"papers/teaching/reet-mains/2025-question-paper-hindi-l-2-dhd68.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":3766690,"sha":"06b54f158083eb60","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1773058710.pdf"},
 {"id":"reet-mains-2025-question-paper-science-maths-l-2-3n4y","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["Science-Maths — Level 2 (code 3N4Y)","विज्ञान-गणित — लेवल 2 (कोड 3N4Y)"],"file":"papers/teaching/reet-mains/2025-question-paper-science-maths-l-2-3n4y.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2213020,"sha":"d90aa2e4518e38f9","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1772188794.pdf"},
 {"id":"reet-mains-2025-question-paper-sanskrit-l-2-xq190","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["Sanskrit — Level 2 (code XQ190)","संस्कृत — लेवल 2 (कोड XQ190)"],"file":"papers/teaching/reet-mains/2025-question-paper-sanskrit-l-2-xq190.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":3502589,"sha":"8a578137153581a9","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1772188901.pdf"},
 {"id":"reet-mains-2025-question-paper-social-science-l-2-67vx","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["Social Science — Level 2 (code 67VX)","सामाजिक विज्ञान — लेवल 2 (कोड 67VX)"],"file":"papers/teaching/reet-mains/2025-question-paper-social-science-l-2-67vx.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":4133974,"sha":"8d2854668b6b6324","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1772189001.pdf"},
 {"id":"reet-mains-2025-question-paper-sanskrit-l-1-2pp12","cat":"teaching","exam":"reet-mains","year":2025,"kind":"paper","lang":"bi","title":["Sanskrit — Level 1 (code 2PP12)","संस्कृत — लेवल 1 (कोड 2PP12)"],"file":"papers/teaching/reet-mains/2025-question-paper-sanskrit-l-1-2pp12.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":3890950,"sha":"6a59c23f4585cad4","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1772189148.pdf"},
 {"id":"rssb-patwar-2025-question-paper-spz8-shift-i","cat":"ssc-state","exam":"rssb-patwar","year":2025,"kind":"paper","lang":"bi","title":["Shift I (code SPZ8)","पाली I (कोड SPZ8)"],"file":"papers/ssc-state/rssb-patwar/2025-question-paper-spz8-shift-i.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":1810504,"sha":"6f03a521ed16de0c","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1757073277.pdf"},
 {"id":"rssb-patwar-2025-question-paper-dq69-shift-ii","cat":"ssc-state","exam":"rssb-patwar","year":2025,"kind":"paper","lang":"bi","title":["Shift II (code DQ69)","पाली II (कोड DQ69)"],"file":"papers/ssc-state/rssb-patwar/2025-question-paper-dq69-shift-ii.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2707266,"sha":"a86894b3b2ad436a","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1757073321.pdf"},
 {"id":"rssb-cet-grad-2024-question-paper-a11","cat":"ssc-state","exam":"rssb-cet-grad","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code A11)","प्रश्न पत्र (कोड A11)"],"file":"papers/ssc-state/rssb-cet-grad/2024-question-paper-a11.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":694621,"sha":"2dcb0231e3d51c89","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1732105313.pdf"},
 {"id":"rssb-cet-grad-2024-question-paper-a15","cat":"ssc-state","exam":"rssb-cet-grad","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code A15)","प्रश्न पत्र (कोड A15)"],"file":"papers/ssc-state/rssb-cet-grad/2024-question-paper-a15.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":687805,"sha":"747c5d8725098833","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1732105342.pdf"},
 {"id":"rssb-cet-grad-2024-question-paper-a17","cat":"ssc-state","exam":"rssb-cet-grad","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code A17)","प्रश्न पत्र (कोड A17)"],"file":"papers/ssc-state/rssb-cet-grad/2024-question-paper-a17.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":740483,"sha":"1a1d697a6e5606d1","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1732105366.pdf"},
 {"id":"rssb-cet-grad-2024-question-paper-b23","cat":"ssc-state","exam":"rssb-cet-grad","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code B23)","प्रश्न पत्र (कोड B23)"],"file":"papers/ssc-state/rssb-cet-grad/2024-question-paper-b23.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":274355,"sha":"8f34b760fa4b3966","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1732105403.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-s17","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code S17)","प्रश्न पत्र (कोड S17)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-s17.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2375575,"sha":"ee95b408fdb986c2","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404407.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-q13","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code Q13)","प्रश्न पत्र (कोड Q13)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-q13.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2228623,"sha":"1534c0ca22014114","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404450.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-r15","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code R15)","प्रश्न पत्र (कोड R15)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-r15.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2236557,"sha":"023b66a6874ea0e8","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404499.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-t19","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code T19)","प्रश्न पत्र (कोड T19)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-t19.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2341359,"sha":"791d6d1518fbf7d8","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404553.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-p12","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code P12)","प्रश्न पत्र (कोड P12)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-p12.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":2291608,"sha":"e88dbfb8c67ca384","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404604.pdf"},
 {"id":"rssb-cet-12-2024-question-paper-v23","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"paper","lang":"bi","title":["Question Paper (code V23)","प्रश्न पत्र (कोड V23)"],"file":"papers/ssc-state/rssb-cet-12/2024-question-paper-v23.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":282092,"sha":"1903d93975be8613","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1733404649.pdf"},
 {"id":"rssb-cet-12-2026-question-paper-01-12-evening-shift-set-01-601p","cat":"ssc-state","exam":"rssb-cet-12","year":2026,"kind":"paper","lang":"bi","title":["1 Dec 2026 — Evening shift (code 601P)","1 दिसंबर 2026 — शाम की पाली (कोड 601P)"],"file":"papers/ssc-state/rssb-cet-12/2026-question-paper-01-12-evening-shift-set-01-601p.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":554142,"sha":"a55a5f8f045ac68b","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1796375867.pdf"},
 {"id":"rssb-cet-12-2026-question-paper-02-12-morning-shift-set-01-56z","cat":"ssc-state","exam":"rssb-cet-12","year":2026,"kind":"paper","lang":"bi","title":["2 Dec 2026 — Morning shift (code 56Z)","2 दिसंबर 2026 — सुबह की पाली (कोड 56Z)"],"file":"papers/ssc-state/rssb-cet-12/2026-question-paper-02-12-morning-shift-set-01-56z.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":4314981,"sha":"a4f559cbfb8dc5b2","src":"https://rssb.rajasthan.gov.in/storage/questionpaper_item/1796376279.pdf"},
 {"id":"hcs-pre-2023-gs","cat":"state-psc","exam":"hcs-pre","year":2023,"kind":"paper","lang":"bi","title":["Paper I — General Studies","प्रश्न पत्र I — सामान्य अध्ययन"],"file":"papers/state-psc/hcs-pre/2023-gs.pdf","srcName":"HPSC (hpsc.gov.in)","size":1857671,"sha":"1f2c815cbbbc841b","src":"https://hpsc.gov.in/Portals/0/HCS_Pre_GS1_2023.pdf"},
 {"id":"hcs-pre-2023-csat","cat":"state-psc","exam":"hcs-pre","year":2023,"kind":"paper","lang":"bi","title":["Paper II — CSAT","प्रश्न पत्र II — CSAT"],"file":"papers/state-psc/hcs-pre/2023-csat.pdf","srcName":"HPSC (hpsc.gov.in)","size":1171023,"sha":"22d8d9f9a9ac8e64","src":"https://hpsc.gov.in/Portals/0/HCS_Pre_CSAT1_2023.pdf"},
 {"id":"hcs-pre-2022-gs","cat":"state-psc","exam":"hcs-pre","year":2022,"kind":"paper","lang":"bi","title":["Paper I — General Studies","प्रश्न पत्र I — सामान्य अध्ययन"],"file":"papers/state-psc/hcs-pre/2022-gs.pdf","srcName":"HPSC (hpsc.gov.in)","size":2638348,"sha":"5a658a2f7435f530","src":"https://hpsc.gov.in/Portals/0/GS_2022_Master%20QBooket_21_05_2023.pdf"},
 {"id":"hcs-pre-2022-csat","cat":"state-psc","exam":"hcs-pre","year":2022,"kind":"paper","lang":"bi","title":["Paper II — CSAT","प्रश्न पत्र II — CSAT"],"file":"papers/state-psc/hcs-pre/2022-csat.pdf","srcName":"HPSC (hpsc.gov.in)","size":2499843,"sha":"98018fc2ec60fa9c","src":"https://hpsc.gov.in/Portals/0/CSAT_2022_Master%20QBooket_21_05_2023.pdf"},
 {"id":"hcs-pre-2021-gs","cat":"state-psc","exam":"hcs-pre","year":2021,"kind":"paper","lang":"bi","title":["Paper I — General Studies","प्रश्न पत्र I — सामान्य अध्ययन"],"file":"papers/state-psc/hcs-pre/2021-gs.pdf","srcName":"HPSC (hpsc.gov.in)","size":6395242,"sha":"4b492568f8f2d61e","src":"https://hpsc.gov.in/Portals/0/01_Q_Paper_1_GS_Master_Copy_unlocked.pdf"},
 {"id":"hcs-pre-2021-csat","cat":"state-psc","exam":"hcs-pre","year":2021,"kind":"paper","lang":"bi","title":["Paper II — CSAT","प्रश्न पत्र II — CSAT"],"file":"papers/state-psc/hcs-pre/2021-csat.pdf","srcName":"HPSC (hpsc.gov.in)","size":6470335,"sha":"a7467485f8e8fe10","src":"https://hpsc.gov.in/Portals/0/02_Q_Paper_2_CSAT_Master%20Copy_25-7-2022_unlocked.pdf"},
 {"id":"ras-ras-pre-syllabus-hindi","cat":"state-psc","exam":"ras","year":2026,"kind":"syllabus","lang":"hi","title":["RAS Prelims — Syllabus (Hindi)","RAS प्रारंभिक — पाठ्यक्रम (हिंदी)"],"file":"notes/official/state-psc/ras/ras-pre-syllabus-hindi.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":132533,"sha":"7132fc7130805c27","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/72EB70FF-69B4-4E9E-A7EE-8D71543BCE34.pdf"},
 {"id":"ras-ras-pre-syllabus-english","cat":"state-psc","exam":"ras","year":2026,"kind":"syllabus","lang":"en","title":["RAS Prelims — Syllabus (English)","RAS प्रारंभिक — पाठ्यक्रम (अंग्रेज़ी)"],"file":"notes/official/state-psc/ras/ras-pre-syllabus-english.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":101824,"sha":"7477adbcf131a1f3","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/7D943B35-2D9E-4E50-BC3E-3726268AE18B.pdf"},
 {"id":"ras-ras-mains-syllabus-hindi","cat":"state-psc","exam":"ras","year":2026,"kind":"syllabus","lang":"hi","title":["RAS Mains — Syllabus (Hindi)","RAS मुख्य — पाठ्यक्रम (हिंदी)"],"file":"notes/official/state-psc/ras/ras-mains-syllabus-hindi.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":188694,"sha":"03c24d09358cd64a","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/AA44F830-0A8A-426A-B2F5-0B55C7A6DAB1.pdf"},
 {"id":"ras-ras-mains-syllabus-english","cat":"state-psc","exam":"ras","year":2026,"kind":"syllabus","lang":"en","title":["RAS Mains — Syllabus (English)","RAS मुख्य — पाठ्यक्रम (अंग्रेज़ी)"],"file":"notes/official/state-psc/ras/ras-mains-syllabus-english.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":251766,"sha":"e32d8cc57043bf66","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/238A2E0E-B0D0-49C2-8E5E-D299A915037F.pdf"},
 {"id":"ras-ras-mains-scheme","cat":"state-psc","exam":"ras","year":2026,"kind":"syllabus","lang":"bi","title":["RAS Mains — Exam Scheme","RAS मुख्य — परीक्षा योजना"],"file":"notes/official/state-psc/ras/ras-mains-scheme.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":13766,"sha":"787812bb6ff78ce7","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/C112D918-2998-45A0-BE42-3A7A82DFF032.pdf"},
 {"id":"hcs-pre-hcs-syllabus","cat":"state-psc","exam":"hcs-pre","year":2026,"kind":"syllabus","lang":"en","title":["HCS Prelims & Mains — Syllabus","HCS प्रारंभिक और मुख्य — पाठ्यक्रम"],"file":"notes/official/state-psc/hcs-pre/hcs-syllabus.pdf","srcName":"HPSC (hpsc.gov.in)","size":435997,"sha":"fc146023d93fc61b","src":"https://hpsc.gov.in/Portals/0/Syllabus_HCS_2025_28_01_2026.pdf"},
 {"id":"rpsc-si-si-syllabus-paper-1","cat":"police","exam":"rpsc-si","year":2025,"kind":"syllabus","lang":"bi","title":["Sub Inspector — Syllabus Paper I","सब इंस्पेक्टर — पाठ्यक्रम प्रश्न पत्र I"],"file":"notes/official/police/rpsc-si/si-syllabus-paper-1.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":97220,"sha":"c5d9c99c6dbbac82","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/B1186D1E-D4A8-4699-8D06-608E930CEECE.pdf"},
 {"id":"rpsc-si-si-syllabus-paper-2","cat":"police","exam":"rpsc-si","year":2025,"kind":"syllabus","lang":"bi","title":["Sub Inspector — Syllabus Paper II","सब इंस्पेक्टर — पाठ्यक्रम प्रश्न पत्र II"],"file":"notes/official/police/rpsc-si/si-syllabus-paper-2.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":120854,"sha":"9d0d9eb88a0ce95c","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/A1E1781F-8C6F-44BD-9DF2-E75D3D258617.pdf"},
 {"id":"rpsc-si-si-physical-test","cat":"police","exam":"rpsc-si","year":2025,"kind":"syllabus","lang":"bi","title":["Sub Inspector — Physical Test Scheme","सब इंस्पेक्टर — शारीरिक परीक्षा योजना"],"file":"notes/official/police/rpsc-si/si-physical-test.pdf","srcName":"RPSC (rpsc.rajasthan.gov.in)","size":40388,"sha":"4140c05f208b2655","src":"https://rpsc.rajasthan.gov.in/Static/Syllabus/C9AFDB5C-42AB-43D2-9C5D-9218DD00BBED.pdf"},
 {"id":"rssb-cet-grad-cet-grad-syllabus","cat":"ssc-state","exam":"rssb-cet-grad","year":2024,"kind":"syllabus","lang":"bi","title":["CET Graduation Level — Scheme & Syllabus","CET स्नातक स्तर — योजना और पाठ्यक्रम"],"file":"notes/official/ssc-state/rssb-cet-grad/cet-grad-syllabus.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":1080490,"sha":"c2145cc57cf7c64c","src":"https://rssb.rajasthan.gov.in/storage/syllabus_item/1724935234.pdf"},
 {"id":"rssb-cet-12-cet-12-syllabus","cat":"ssc-state","exam":"rssb-cet-12","year":2024,"kind":"syllabus","lang":"bi","title":["CET Senior Secondary Level — Scheme & Syllabus","CET सीनियर सेकेंडरी स्तर — योजना और पाठ्यक्रम"],"file":"notes/official/ssc-state/rssb-cet-12/cet-12-syllabus.pdf","srcName":"RSSB (rssb.rajasthan.gov.in)","size":1079156,"sha":"c1d98fa33985314c","src":"https://rssb.rajasthan.gov.in/storage/syllabus_item/1724934435.pdf"},
 {"id":"class-10-curriculum-maths","cat":"cbse","exam":"class-10","year":2027,"kind":"syllabus","lang":"en","title":["Mathematics — Curriculum 2026-27","गणित — पाठ्यक्रम 2026-27"],"file":"notes/official/cbse/class-10/curriculum-maths.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":270782,"sha":"d773e7c12b99e0bd","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1X_2026-27.pdf"},
 {"id":"class-10-curriculum-science","cat":"cbse","exam":"class-10","year":2027,"kind":"syllabus","lang":"en","title":["Science — Curriculum 2026-27","विज्ञान — पाठ्यक्रम 2026-27"],"file":"notes/official/cbse/class-10/curriculum-science.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":279280,"sha":"1bec4a9e44452b22","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Science_SecP1_2026-27.pdf"},
 {"id":"class-10-curriculum-socialscience","cat":"cbse","exam":"class-10","year":2027,"kind":"syllabus","lang":"en","title":["Social Science — Curriculum 2026-27","सामाजिक विज्ञान — पाठ्यक्रम 2026-27"],"file":"notes/official/cbse/class-10/curriculum-socialscience.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":524927,"sha":"99d21fd5e2fdddb9","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/SocialScience_SecP1X_2026-27.pdf"},
 {"id":"class-12-curriculum-physics","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Physics — Curriculum 2026-27 (Class 11-12)","भौतिक विज्ञान — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-physics.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":345709,"sha":"9e32271cf5a86caa","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Physics_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-chemistry","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Chemistry — Curriculum 2026-27 (Class 11-12)","रसायन विज्ञान — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-chemistry.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":639598,"sha":"5610f09d357d3ccc","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Chemistry_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-biology","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Biology — Curriculum 2026-27 (Class 11-12)","जीव विज्ञान — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-biology.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":414058,"sha":"3a5767515b41b12b","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Biology_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-maths","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Mathematics — Curriculum 2026-27 (Class 11-12)","गणित — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-maths.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":452732,"sha":"5bf4105d4076189f","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Maths_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-accountancy","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Accountancy — Curriculum 2026-27 (Class 11-12)","लेखाशास्त्र — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-accountancy.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":206804,"sha":"4a87dbd15758e42c","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Accountancy_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-businessstudies","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Business Studies — Curriculum 2026-27 (Class 11-12)","व्यवसाय अध्ययन — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-businessstudies.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":311404,"sha":"94230c4d0627fc91","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/BusinessStudies_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-economics","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Economics — Curriculum 2026-27 (Class 11-12)","अर्थशास्त्र — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-economics.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":226045,"sha":"927800c6e72b3775","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Economics_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-history","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["History — Curriculum 2026-27 (Class 11-12)","इतिहास — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-history.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":706235,"sha":"7c0c1280f90db4cf","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/History_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-geography","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Geography — Curriculum 2026-27 (Class 11-12)","भूगोल — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-geography.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":448847,"sha":"00e85430d75f8063","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Geography_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-politicalscience","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["Political Science — Curriculum 2026-27 (Class 11-12)","राजनीति विज्ञान — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-politicalscience.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":603854,"sha":"0914d089d6cd78cf","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/PoliticalScience_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-english-core","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"en","title":["English Core — Curriculum 2026-27 (Class 11-12)","अंग्रेज़ी कोर — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-english-core.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":849440,"sha":"d2af35ab80de3dc6","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/English_core_SecP2_2026-27.pdf"},
 {"id":"class-12-curriculum-hindi-core","cat":"cbse","exam":"class-12","year":2027,"kind":"syllabus","lang":"hi","title":["Hindi Core — Curriculum 2026-27 (Class 11-12)","हिंदी कोर — पाठ्यक्रम 2026-27 (कक्षा 11-12)"],"file":"notes/official/cbse/class-12/curriculum-hindi-core.pdf","srcName":"CBSE (cbseacademic.nic.in)","size":1286597,"sha":"5edab54393581154","src":"https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Hindi_Core_SecP2_2026-27.pdf"}
];
