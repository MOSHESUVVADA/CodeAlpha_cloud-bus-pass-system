/**
  Cloud-Based Bus Pass System - Core App Logic
  Simulates database using localStorage and handles shared UI shell elements.
*/

// --- DATABASE SIMULATION MANAGER ---
const DEFAULT_USERS = [
  {
    "id": "u1",
    "name": "System Administrator",
    "email": "admin@cloudbus.com",
    "password": "admin123",
    "phone": "9876543210",
    "role": "admin",
    "status": "active",
    "joinedDate": "2026-01-15"
  },
  {
    "id": "u2",
    "name": "Jane Doe",
    "email": "user@cloudbus.com",
    "password": "user123",
    "phone": "9876543211",
    "role": "user",
    "status": "active",
    "joinedDate": "2026-02-20"
  }
];

const DEFAULT_ROUTES = [
  {"id": "ap-r1", "routeNumber": "APSRTC-AP-001", "source": "Srikakulam", "destination": "Arasavalli (Sun Temple)", "fare": 36.0, "distance": 24, "duration": "28 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r2", "routeNumber": "APSRTC-AP-002", "source": "Srikakulam", "destination": "Kalingapatnam Beach", "fare": 19.5, "distance": 13, "duration": "15 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r3", "routeNumber": "APSRTC-AP-003", "source": "Srikakulam", "destination": "Srimukhalingam Temple", "fare": 67.5, "distance": 45, "duration": "54 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r4", "routeNumber": "APSRTC-AP-004", "source": "Srikakulam", "destination": "Dr. B.R. Ambedkar University (Etcherla)", "fare": 14.4, "distance": 12, "duration": "24 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r5", "routeNumber": "APSRTC-AP-005", "source": "Srikakulam", "destination": "GMR Institute of Technology (Rajam)", "fare": 14.4, "distance": 12, "duration": "24 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r6", "routeNumber": "APSRTC-AP-006", "source": "Srikakulam", "destination": "Narasannapeta", "fare": 29.9, "distance": 23, "duration": "34 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r7", "routeNumber": "APSRTC-AP-007", "source": "Srikakulam", "destination": "Tekkali", "fare": 27.3, "distance": 21, "duration": "31 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r8", "routeNumber": "APSRTC-AP-008", "source": "Srikakulam", "destination": "Etcherla", "fare": 75.4, "distance": 58, "duration": "87 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r9", "routeNumber": "APSRTC-AP-009", "source": "Srikakulam", "destination": "Rajam", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r10", "routeNumber": "APSRTC-AP-010", "source": "Parvathipuram", "destination": "Kurupam Fort", "fare": 31.5, "distance": 21, "duration": "25 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r11", "routeNumber": "APSRTC-AP-011", "source": "Parvathipuram", "destination": "Thotapalli Barrage", "fare": 96.0, "distance": 64, "duration": "1.6 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r12", "routeNumber": "APSRTC-AP-012", "source": "Parvathipuram", "destination": "Govt Degree College Salur", "fare": 7.2, "distance": 6, "duration": "12 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r13", "routeNumber": "APSRTC-AP-013", "source": "Parvathipuram", "destination": "Kurupam", "fare": 20.8, "distance": 16, "duration": "24 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r14", "routeNumber": "APSRTC-AP-014", "source": "Parvathipuram", "destination": "Palakonda", "fare": 26.0, "distance": 20, "duration": "30 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r15", "routeNumber": "APSRTC-AP-015", "source": "Parvathipuram", "destination": "Bhamini", "fare": 36.4, "distance": 28, "duration": "42 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r16", "routeNumber": "APSRTC-AP-016", "source": "Parvathipuram", "destination": "Seethampeta", "fare": 37.7, "distance": 29, "duration": "43 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r17", "routeNumber": "APSRTC-AP-017", "source": "Vizianagaram", "destination": "Bobbili Fort", "fare": 111.0, "distance": 74, "duration": "1.9 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r18", "routeNumber": "APSRTC-AP-018", "source": "Vizianagaram", "destination": "Ramatheertham Temple", "fare": 19.5, "distance": 13, "duration": "15 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r19", "routeNumber": "APSRTC-AP-019", "source": "Vizianagaram", "destination": "MVGR College of Engineering", "fare": 26.4, "distance": 22, "duration": "44 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r20", "routeNumber": "APSRTC-AP-020", "source": "Vizianagaram", "destination": "JNTU Vizianagaram", "fare": 13.2, "distance": 11, "duration": "22 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r21", "routeNumber": "APSRTC-AP-021", "source": "Vizianagaram", "destination": "Gajapathinagaram", "fare": 78.0, "distance": 60, "duration": "90 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r22", "routeNumber": "APSRTC-AP-022", "source": "Vizianagaram", "destination": "Nellimarla", "fare": 72.8, "distance": 56, "duration": "84 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r23", "routeNumber": "APSRTC-AP-023", "source": "Vizianagaram", "destination": "Cheepurupalli", "fare": 76.7, "distance": 59, "duration": "88 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r24", "routeNumber": "APSRTC-AP-024", "source": "Vizianagaram", "destination": "Srungavarapukota", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r25", "routeNumber": "APSRTC-AP-025", "source": "Visakhapatnam (Vizag)", "destination": "Rushikonda Beach", "fare": 94.5, "distance": 63, "duration": "1.6 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r26", "routeNumber": "APSRTC-AP-026", "source": "Visakhapatnam (Vizag)", "destination": "Kailasagiri", "fare": 57.0, "distance": 38, "duration": "45 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r27", "routeNumber": "APSRTC-AP-027", "source": "Visakhapatnam (Vizag)", "destination": "Yarada Beach", "fare": 100.5, "distance": 67, "duration": "1.7 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r28", "routeNumber": "APSRTC-AP-028", "source": "Visakhapatnam (Vizag)", "destination": "R.K. Beach", "fare": 67.5, "distance": 45, "duration": "54 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r29", "routeNumber": "APSRTC-AP-029", "source": "Visakhapatnam (Vizag)", "destination": "Simhachalam Temple", "fare": 15.0, "distance": 10, "duration": "12 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r30", "routeNumber": "APSRTC-AP-030", "source": "Visakhapatnam (Vizag)", "destination": "Andhra University (AU)", "fare": 34.8, "distance": 29, "duration": "58 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r31", "routeNumber": "APSRTC-AP-031", "source": "Visakhapatnam (Vizag)", "destination": "GITAM University", "fare": 36.0, "distance": 30, "duration": "60 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r32", "routeNumber": "APSRTC-AP-032", "source": "Visakhapatnam (Vizag)", "destination": "Gayatri Vidya Parishad (GVP)", "fare": 12.0, "distance": 10, "duration": "20 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r33", "routeNumber": "APSRTC-AP-033", "source": "Visakhapatnam (Vizag)", "destination": "Bheemunipatnam (Bheemili)", "fare": 76.7, "distance": 59, "duration": "88 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r34", "routeNumber": "APSRTC-AP-034", "source": "Visakhapatnam (Vizag)", "destination": "Pendurthi", "fare": 54.6, "distance": 42, "duration": "63 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r35", "routeNumber": "APSRTC-AP-035", "source": "Visakhapatnam (Vizag)", "destination": "Anandapuram", "fare": 46.8, "distance": 36, "duration": "54 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r36", "routeNumber": "APSRTC-AP-036", "source": "Visakhapatnam (Vizag)", "destination": "Padmanabham", "fare": 41.6, "distance": 32, "duration": "48 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r37", "routeNumber": "APSRTC-AP-037", "source": "Anakapalli", "destination": "Kondakarla Ava Lake", "fare": 43.5, "distance": 29, "duration": "34 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r38", "routeNumber": "APSRTC-AP-038", "source": "Anakapalli", "destination": "Bo\u5bf9\u5916 (Bojjannakonda Caves)", "fare": 55.5, "distance": 37, "duration": "44 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r39", "routeNumber": "APSRTC-AP-039", "source": "Anakapalli", "destination": "Dadi Institute of Engineering", "fare": 34.8, "distance": 29, "duration": "58 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r40", "routeNumber": "APSRTC-AP-040", "source": "Anakapalli", "destination": "Yelamanchili", "fare": 46.8, "distance": 36, "duration": "54 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r41", "routeNumber": "APSRTC-AP-041", "source": "Anakapalli", "destination": "Narsipatnam", "fare": 27.3, "distance": 21, "duration": "31 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r42", "routeNumber": "APSRTC-AP-042", "source": "Anakapalli", "destination": "Chodavaram", "fare": 26.0, "distance": 20, "duration": "30 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r43", "routeNumber": "APSRTC-AP-043", "source": "Anakapalli", "destination": "Kasimkota", "fare": 50.7, "distance": 39, "duration": "58 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r44", "routeNumber": "APSRTC-AP-044", "source": "Paderu", "destination": "Araku Valley (Hill Station)", "fare": 33.0, "distance": 22, "duration": "26 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r45", "routeNumber": "APSRTC-AP-045", "source": "Paderu", "destination": "Lambasingi (Kashmir of AP)", "fare": 82.5, "distance": 55, "duration": "1.4 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r46", "routeNumber": "APSRTC-AP-046", "source": "Paderu", "destination": "Borra Caves", "fare": 81.0, "distance": 54, "duration": "1.4 hrs", "busType": "Tourist", "status": "active"},
  {"id": "ap-r47", "routeNumber": "APSRTC-AP-047", "source": "Paderu", "destination": "Katiki Waterfalls", "fare": 64.5, "distance": 43, "duration": "51 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r48", "routeNumber": "APSRTC-AP-048", "source": "Paderu", "destination": "Chaparai", "fare": 22.5, "distance": 15, "duration": "18 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r49", "routeNumber": "APSRTC-AP-049", "source": "Paderu", "destination": "Govt Junior College Araku", "fare": 33.6, "distance": 28, "duration": "56 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r50", "routeNumber": "APSRTC-AP-050", "source": "Paderu", "destination": "Ananthagiri", "fare": 57.2, "distance": 44, "duration": "66 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r51", "routeNumber": "APSRTC-AP-051", "source": "Paderu", "destination": "Dumbriguda", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r52", "routeNumber": "APSRTC-AP-052", "source": "Paderu", "destination": "Hukumpeta", "fare": 28.6, "distance": 22, "duration": "33 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r53", "routeNumber": "APSRTC-AP-053", "source": "Paderu", "destination": "Munchingi Puttu", "fare": 50.7, "distance": 39, "duration": "58 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r54", "routeNumber": "APSRTC-AP-054", "source": "Kakinada", "destination": "Coringa Wildlife Sanctuary", "fare": 30.0, "distance": 20, "duration": "24 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r55", "routeNumber": "APSRTC-AP-055", "source": "Kakinada", "destination": "Hope Island", "fare": 120.0, "distance": 80, "duration": "2.0 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r56", "routeNumber": "APSRTC-AP-056", "source": "Kakinada", "destination": "Uppada Beach", "fare": 70.5, "distance": 47, "duration": "56 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r57", "routeNumber": "APSRTC-AP-057", "source": "Kakinada", "destination": "JNTU Kakinada (JNTUK)", "fare": 30.0, "distance": 25, "duration": "50 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r58", "routeNumber": "APSRTC-AP-058", "source": "Kakinada", "destination": "PR Govt College", "fare": 28.8, "distance": 24, "duration": "48 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r59", "routeNumber": "APSRTC-AP-059", "source": "Kakinada", "destination": "Samarlakota", "fare": 49.4, "distance": 38, "duration": "57 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r60", "routeNumber": "APSRTC-AP-060", "source": "Kakinada", "destination": "Prathipadu", "fare": 66.3, "distance": 51, "duration": "76 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r61", "routeNumber": "APSRTC-AP-061", "source": "Kakinada", "destination": "Gollaprolu", "fare": 35.1, "distance": 27, "duration": "40 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r62", "routeNumber": "APSRTC-AP-062", "source": "Kakinada", "destination": "Jaggampeta", "fare": 78.0, "distance": 60, "duration": "90 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r63", "routeNumber": "APSRTC-AP-063", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Dowleswaram Barrage", "fare": 27.0, "distance": 18, "duration": "21 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r64", "routeNumber": "APSRTC-AP-064", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Kadiyapulanka Flower Gardens", "fare": 22.5, "distance": 15, "duration": "18 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r65", "routeNumber": "APSRTC-AP-065", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Rallabandi Subbarao Museum", "fare": 58.5, "distance": 39, "duration": "46 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r66", "routeNumber": "APSRTC-AP-066", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Adikavi Nannaya University", "fare": 34.8, "distance": 29, "duration": "58 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r67", "routeNumber": "APSRTC-AP-067", "source": "Rajamahendravaram (Rajahmundry)", "destination": "GIET Engineering College", "fare": 16.8, "distance": 14, "duration": "28 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r68", "routeNumber": "APSRTC-AP-068", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Kadiyam", "fare": 26.0, "distance": 20, "duration": "30 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r69", "routeNumber": "APSRTC-AP-069", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Rajanagaram", "fare": 37.7, "distance": 29, "duration": "43 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r70", "routeNumber": "APSRTC-AP-070", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Gokavaram", "fare": 27.3, "distance": 21, "duration": "31 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r71", "routeNumber": "APSRTC-AP-071", "source": "Rajamahendravaram (Rajahmundry)", "destination": "Korukonda", "fare": 50.7, "distance": 39, "duration": "58 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r72", "routeNumber": "APSRTC-AP-072", "source": "Amalapuram", "destination": "Dindi Resorts", "fare": 67.5, "distance": 45, "duration": "54 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r73", "routeNumber": "APSRTC-AP-073", "source": "Amalapuram", "destination": "Antarvedi Temple", "fare": 102.0, "distance": 68, "duration": "1.7 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r74", "routeNumber": "APSRTC-AP-074", "source": "Amalapuram", "destination": "Adurru Buddhist Site", "fare": 84.0, "distance": 56, "duration": "1.4 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r75", "routeNumber": "APSRTC-AP-075", "source": "Amalapuram", "destination": "BVC Engineering College Odalarevu", "fare": 12.0, "distance": 10, "duration": "20 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r76", "routeNumber": "APSRTC-AP-076", "source": "Amalapuram", "destination": "Mummidivaram", "fare": 49.4, "distance": 38, "duration": "57 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r77", "routeNumber": "APSRTC-AP-077", "source": "Amalapuram", "destination": "Malkipuram", "fare": 48.1, "distance": 37, "duration": "55 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r78", "routeNumber": "APSRTC-AP-078", "source": "Amalapuram", "destination": "Razole", "fare": 36.4, "distance": 28, "duration": "42 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r79", "routeNumber": "APSRTC-AP-079", "source": "Amalapuram", "destination": "Kothapeta", "fare": 74.1, "distance": 57, "duration": "85 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r80", "routeNumber": "APSRTC-AP-080", "source": "Eluru", "destination": "Dwaraka Tirumala (Chinna Tirupati)", "fare": 66.0, "distance": 44, "duration": "52 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r81", "routeNumber": "APSRTC-AP-081", "source": "Eluru", "destination": "Kolleru Lake Bird Sanctuary", "fare": 28.5, "distance": 19, "duration": "22 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r82", "routeNumber": "APSRTC-AP-082", "source": "Eluru", "destination": "Sir C.R. Reddy College", "fare": 28.8, "distance": 24, "duration": "48 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r83", "routeNumber": "APSRTC-AP-083", "source": "Eluru", "destination": "Ramachandra College of Engineering", "fare": 30.0, "distance": 25, "duration": "50 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r84", "routeNumber": "APSRTC-AP-084", "source": "Eluru", "destination": "Chintalapudi", "fare": 32.5, "distance": 25, "duration": "37 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r85", "routeNumber": "APSRTC-AP-085", "source": "Eluru", "destination": "Denduluru", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r86", "routeNumber": "APSRTC-AP-086", "source": "Eluru", "destination": "Koyyalagudem", "fare": 39.0, "distance": 30, "duration": "45 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r87", "routeNumber": "APSRTC-AP-087", "source": "Eluru", "destination": "Polavaram (Project)", "fare": 32.5, "distance": 25, "duration": "37 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r88", "routeNumber": "APSRTC-AP-088", "source": "Bhimavaram", "destination": "Palakollu Ksheerarama", "fare": 103.5, "distance": 69, "duration": "1.7 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r89", "routeNumber": "APSRTC-AP-089", "source": "Bhimavaram", "destination": "Bhimavaram Somarama", "fare": 87.0, "distance": 58, "duration": "1.4 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r90", "routeNumber": "APSRTC-AP-090", "source": "Bhimavaram", "destination": "SRKR Engineering College", "fare": 15.6, "distance": 13, "duration": "26 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r91", "routeNumber": "APSRTC-AP-091", "source": "Bhimavaram", "destination": "Vishnu Educational Society", "fare": 30.0, "distance": 25, "duration": "50 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r92", "routeNumber": "APSRTC-AP-092", "source": "Bhimavaram", "destination": "Palakollu", "fare": 76.7, "distance": 59, "duration": "88 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r93", "routeNumber": "APSRTC-AP-093", "source": "Bhimavaram", "destination": "Undi", "fare": 65.0, "distance": 50, "duration": "75 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r94", "routeNumber": "APSRTC-AP-094", "source": "Bhimavaram", "destination": "Akividu", "fare": 37.7, "distance": 29, "duration": "43 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r95", "routeNumber": "APSRTC-AP-095", "source": "Bhimavaram", "destination": "Achanta", "fare": 75.4, "distance": 58, "duration": "87 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r96", "routeNumber": "APSRTC-AP-096", "source": "Machilipatnam", "destination": "Manginapudi Beach", "fare": 76.5, "distance": 51, "duration": "1.3 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r97", "routeNumber": "APSRTC-AP-097", "source": "Machilipatnam", "destination": "Panduranga Swamy Temple", "fare": 25.5, "distance": 17, "duration": "20 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r98", "routeNumber": "APSRTC-AP-098", "source": "Machilipatnam", "destination": "Krishna University", "fare": 14.4, "distance": 12, "duration": "24 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r99", "routeNumber": "APSRTC-AP-099", "source": "Machilipatnam", "destination": "Pamarru", "fare": 22.1, "distance": 17, "duration": "25 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r100", "routeNumber": "APSRTC-AP-100", "source": "Machilipatnam", "destination": "Pedana", "fare": 45.5, "distance": 35, "duration": "52 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r101", "routeNumber": "APSRTC-AP-101", "source": "Machilipatnam", "destination": "Challapalli", "fare": 52.0, "distance": 40, "duration": "60 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r102", "routeNumber": "APSRTC-AP-102", "source": "Machilipatnam", "destination": "Avanigadda", "fare": 41.6, "distance": 32, "duration": "48 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r103", "routeNumber": "APSRTC-AP-103", "source": "Vijayawada", "destination": "Kanakadurga Temple", "fare": 27.0, "distance": 18, "duration": "21 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r104", "routeNumber": "APSRTC-AP-104", "source": "Vijayawada", "destination": "Kondapalli Fort", "fare": 55.5, "distance": 37, "duration": "44 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r105", "routeNumber": "APSRTC-AP-105", "source": "Vijayawada", "destination": "Prakasam Barrage", "fare": 75.0, "distance": 50, "duration": "1.2 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r106", "routeNumber": "APSRTC-AP-106", "source": "Vijayawada", "destination": "Bhavani Island", "fare": 55.5, "distance": 37, "duration": "44 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r107", "routeNumber": "APSRTC-AP-107", "source": "Vijayawada", "destination": "Undavalli Caves", "fare": 109.5, "distance": 73, "duration": "1.8 hrs", "busType": "Tourist", "status": "active"},
  {"id": "ap-r108", "routeNumber": "APSRTC-AP-108", "source": "Vijayawada", "destination": "SRR & CVR Govt College", "fare": 20.4, "distance": 17, "duration": "34 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r109", "routeNumber": "APSRTC-AP-109", "source": "Vijayawada", "destination": "RGUKT IIIT Nuzvid", "fare": 30.0, "distance": 25, "duration": "50 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r110", "routeNumber": "APSRTC-AP-110", "source": "Vijayawada", "destination": "Mylavaram", "fare": 57.2, "distance": 44, "duration": "66 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r111", "routeNumber": "APSRTC-AP-111", "source": "Vijayawada", "destination": "Nandigama", "fare": 31.2, "distance": 24, "duration": "36 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r112", "routeNumber": "APSRTC-AP-112", "source": "Vijayawada", "destination": "Tiruvuru", "fare": 40.3, "distance": 31, "duration": "46 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r113", "routeNumber": "APSRTC-AP-113", "source": "Vijayawada", "destination": "Kanchikacherla", "fare": 29.9, "distance": 23, "duration": "34 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r114", "routeNumber": "APSRTC-AP-114", "source": "Guntur", "destination": "Mangalagiri Panakala Lakshmi Narasimha Temple", "fare": 61.5, "distance": 41, "duration": "49 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r115", "routeNumber": "APSRTC-AP-115", "source": "Guntur", "destination": "Uppalapadu Bird Sanctuary", "fare": 117.0, "distance": 78, "duration": "1.9 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r116", "routeNumber": "APSRTC-AP-116", "source": "Guntur", "destination": "Acharya Nagarjuna University (ANU)", "fare": 15.6, "distance": 13, "duration": "26 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r117", "routeNumber": "APSRTC-AP-117", "source": "Guntur", "destination": "RVR & JC College of Engineering", "fare": 33.6, "distance": 28, "duration": "56 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r118", "routeNumber": "APSRTC-AP-118", "source": "Guntur", "destination": "Tadikonda", "fare": 67.6, "distance": 52, "duration": "78 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r119", "routeNumber": "APSRTC-AP-119", "source": "Guntur", "destination": "Pedakakani", "fare": 54.6, "distance": 42, "duration": "63 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r120", "routeNumber": "APSRTC-AP-120", "source": "Guntur", "destination": "Chebrolu", "fare": 67.6, "distance": 52, "duration": "78 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r121", "routeNumber": "APSRTC-AP-121", "source": "Guntur", "destination": "Ponnur", "fare": 52.0, "distance": 40, "duration": "60 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r122", "routeNumber": "APSRTC-AP-122", "source": "Narasaraopet", "destination": "Gandikota Palnadu", "fare": 84.0, "distance": 56, "duration": "1.4 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r123", "routeNumber": "APSRTC-AP-123", "source": "Narasaraopet", "destination": "Nagarjunakonda Buddhist Museum", "fare": 57.0, "distance": 38, "duration": "45 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r124", "routeNumber": "APSRTC-AP-124", "source": "Narasaraopet", "destination": "Ethipothala Waterfalls", "fare": 40.5, "distance": 27, "duration": "32 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r125", "routeNumber": "APSRTC-AP-125", "source": "Narasaraopet", "destination": "Govt College Narasaraopet", "fare": 25.2, "distance": 21, "duration": "42 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r126", "routeNumber": "APSRTC-AP-126", "source": "Narasaraopet", "destination": "Gurazala", "fare": 59.8, "distance": 46, "duration": "69 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r127", "routeNumber": "APSRTC-AP-127", "source": "Narasaraopet", "destination": "Dachepalli", "fare": 26.0, "distance": 20, "duration": "30 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r128", "routeNumber": "APSRTC-AP-128", "source": "Narasaraopet", "destination": "Vinukonda", "fare": 23.4, "distance": 18, "duration": "27 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r129", "routeNumber": "APSRTC-AP-129", "source": "Narasaraopet", "destination": "Chilakaluripet", "fare": 28.6, "distance": 22, "duration": "33 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r130", "routeNumber": "APSRTC-AP-130", "source": "Bapatla", "destination": "Suryalanka Beach", "fare": 43.5, "distance": 29, "duration": "34 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r131", "routeNumber": "APSRTC-AP-131", "source": "Bapatla", "destination": "Chirala Beach (Vodarevu)", "fare": 45.0, "distance": 30, "duration": "36 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r132", "routeNumber": "APSRTC-AP-132", "source": "Bapatla", "destination": "Bapatla Engineering College (BEC)", "fare": 36.0, "distance": 30, "duration": "60 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r133", "routeNumber": "APSRTC-AP-133", "source": "Bapatla", "destination": "Agricultural College Bapatla", "fare": 31.2, "distance": 26, "duration": "52 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r134", "routeNumber": "APSRTC-AP-134", "source": "Bapatla", "destination": "Karlapalem", "fare": 54.6, "distance": 42, "duration": "63 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r135", "routeNumber": "APSRTC-AP-135", "source": "Bapatla", "destination": "Pittalavanipalem", "fare": 68.9, "distance": 53, "duration": "79 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r136", "routeNumber": "APSRTC-AP-136", "source": "Bapatla", "destination": "Addanki", "fare": 24.7, "distance": 19, "duration": "28 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r137", "routeNumber": "APSRTC-AP-137", "source": "Bapatla", "destination": "Inkollu", "fare": 50.7, "distance": 39, "duration": "58 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r138", "routeNumber": "APSRTC-AP-138", "source": "Ongole", "destination": "Cumbum Lake", "fare": 87.0, "distance": 58, "duration": "1.4 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r139", "routeNumber": "APSRTC-AP-139", "source": "Ongole", "destination": "Singarakonda Temple", "fare": 103.5, "distance": 69, "duration": "1.7 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r140", "routeNumber": "APSRTC-AP-140", "source": "Ongole", "destination": "Bhairavakona Caves", "fare": 115.5, "distance": 77, "duration": "1.9 hrs", "busType": "Tourist", "status": "active"},
  {"id": "ap-r141", "routeNumber": "APSRTC-AP-141", "source": "Ongole", "destination": "QIS College of Engineering", "fare": 15.6, "distance": 13, "duration": "26 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r142", "routeNumber": "APSRTC-AP-142", "source": "Ongole", "destination": "Podili", "fare": 65.0, "distance": 50, "duration": "75 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r143", "routeNumber": "APSRTC-AP-143", "source": "Ongole", "destination": "Giddalur", "fare": 19.5, "distance": 15, "duration": "22 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r144", "routeNumber": "APSRTC-AP-144", "source": "Ongole", "destination": "Cumbum", "fare": 75.4, "distance": 58, "duration": "87 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r145", "routeNumber": "APSRTC-AP-145", "source": "Ongole", "destination": "Darsi", "fare": 28.6, "distance": 22, "duration": "33 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r146", "routeNumber": "APSRTC-AP-146", "source": "Nellore", "destination": "Mypadu Beach", "fare": 117.0, "distance": 78, "duration": "1.9 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r147", "routeNumber": "APSRTC-AP-147", "source": "Nellore", "destination": "Pulicat Lake (Bird Sanctuary)", "fare": 66.0, "distance": 44, "duration": "52 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r148", "routeNumber": "APSRTC-AP-148", "source": "Nellore", "destination": "Nelapattu Bird Sanctuary", "fare": 79.5, "distance": 53, "duration": "1.3 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r149", "routeNumber": "APSRTC-AP-149", "source": "Nellore", "destination": "Jonnavada Kamakshi Temple", "fare": 36.0, "distance": 24, "duration": "28 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r150", "routeNumber": "APSRTC-AP-150", "source": "Nellore", "destination": "Vikrama Simhapuri University", "fare": 16.8, "distance": 14, "duration": "28 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r151", "routeNumber": "APSRTC-AP-151", "source": "Nellore", "destination": "Narayana Engineering College", "fare": 21.6, "distance": 18, "duration": "36 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r152", "routeNumber": "APSRTC-AP-152", "source": "Nellore", "destination": "Sullurpeta", "fare": 32.5, "distance": 25, "duration": "37 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r153", "routeNumber": "APSRTC-AP-153", "source": "Nellore", "destination": "Venkatagiri", "fare": 57.2, "distance": 44, "duration": "66 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r154", "routeNumber": "APSRTC-AP-154", "source": "Nellore", "destination": "Atmakur", "fare": 19.5, "distance": 15, "duration": "22 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r155", "routeNumber": "APSRTC-AP-155", "source": "Nellore", "destination": "Naidupet", "fare": 40.3, "distance": 31, "duration": "46 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r156", "routeNumber": "APSRTC-AP-156", "source": "Kurnool", "destination": "Konda Reddy Fort", "fare": 111.0, "distance": 74, "duration": "1.9 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r157", "routeNumber": "APSRTC-AP-157", "source": "Kurnool", "destination": "Oravakallu Rock Garden", "fare": 48.0, "distance": 32, "duration": "38 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r158", "routeNumber": "APSRTC-AP-158", "source": "Kurnool", "destination": "Rollapadu Wildlife Sanctuary", "fare": 111.0, "distance": 74, "duration": "1.9 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r159", "routeNumber": "APSRTC-AP-159", "source": "Kurnool", "destination": "Rayalaseema University", "fare": 9.6, "distance": 8, "duration": "16 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r160", "routeNumber": "APSRTC-AP-160", "source": "Kurnool", "destination": "G. Pulla Reddy Engineering College", "fare": 30.0, "distance": 25, "duration": "50 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r161", "routeNumber": "APSRTC-AP-161", "source": "Kurnool", "destination": "Dhone", "fare": 44.2, "distance": 34, "duration": "51 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r162", "routeNumber": "APSRTC-AP-162", "source": "Kurnool", "destination": "Pattikonda", "fare": 71.5, "distance": 55, "duration": "82 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r163", "routeNumber": "APSRTC-AP-163", "source": "Kurnool", "destination": "Nandikotkur", "fare": 61.1, "distance": 47, "duration": "70 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r164", "routeNumber": "APSRTC-AP-164", "source": "Kurnool", "destination": "Kodumur", "fare": 68.9, "distance": 53, "duration": "79 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r165", "routeNumber": "APSRTC-AP-165", "source": "Nandyal", "destination": "Srisailam Mallikarjuna Jyotirlinga", "fare": 52.5, "distance": 35, "duration": "42 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r166", "routeNumber": "APSRTC-AP-166", "source": "Nandyal", "destination": "Mahanandi Temple", "fare": 43.5, "distance": 29, "duration": "34 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r167", "routeNumber": "APSRTC-AP-167", "source": "Nandyal", "destination": "Belum Caves", "fare": 85.5, "distance": 57, "duration": "1.4 hrs", "busType": "Tourist", "status": "active"},
  {"id": "ap-r168", "routeNumber": "APSRTC-AP-168", "source": "Nandyal", "destination": "Yaganti Temple", "fare": 45.0, "distance": 30, "duration": "36 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r169", "routeNumber": "APSRTC-AP-169", "source": "Nandyal", "destination": "RGMCET Nandyal", "fare": 26.4, "distance": 22, "duration": "44 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r170", "routeNumber": "APSRTC-AP-170", "source": "Nandyal", "destination": "Allagadda", "fare": 62.4, "distance": 48, "duration": "72 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r171", "routeNumber": "APSRTC-AP-171", "source": "Nandyal", "destination": "Atmakur Nandyal", "fare": 19.5, "distance": 15, "duration": "22 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r172", "routeNumber": "APSRTC-AP-172", "source": "Nandyal", "destination": "Koilkuntla", "fare": 68.9, "distance": 53, "duration": "79 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r173", "routeNumber": "APSRTC-AP-173", "source": "Nandyal", "destination": "Banaganapalle", "fare": 45.5, "distance": 35, "duration": "52 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r174", "routeNumber": "APSRTC-AP-174", "source": "Anantapur", "destination": "Gooty Fort", "fare": 108.0, "distance": 72, "duration": "1.8 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r175", "routeNumber": "APSRTC-AP-175", "source": "Anantapur", "destination": "Aluru Kona Waterfall", "fare": 18.0, "distance": 12, "duration": "14 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r176", "routeNumber": "APSRTC-AP-176", "source": "Anantapur", "destination": "JNTU Anantapur (JNTUA)", "fare": 9.6, "distance": 8, "duration": "16 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r177", "routeNumber": "APSRTC-AP-177", "source": "Anantapur", "destination": "Sri Krishnadevaraya University (SKU)", "fare": 19.2, "distance": 16, "duration": "32 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r178", "routeNumber": "APSRTC-AP-178", "source": "Anantapur", "destination": "Rayadurg", "fare": 44.2, "distance": 34, "duration": "51 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r179", "routeNumber": "APSRTC-AP-179", "source": "Anantapur", "destination": "Uravakonda", "fare": 39.0, "distance": 30, "duration": "45 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r180", "routeNumber": "APSRTC-AP-180", "source": "Anantapur", "destination": "Singanamala", "fare": 23.4, "distance": 18, "duration": "27 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r181", "routeNumber": "APSRTC-AP-181", "source": "Anantapur", "destination": "Kalyandurg", "fare": 39.0, "distance": 30, "duration": "45 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r182", "routeNumber": "APSRTC-AP-182", "source": "Puttaparthi", "destination": "Prasanthi Nilayam (Puttaparthi)", "fare": 30.0, "distance": 20, "duration": "24 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r183", "routeNumber": "APSRTC-AP-183", "source": "Puttaparthi", "destination": "Lepakshi Veerabhadra Temple", "fare": 30.0, "distance": 20, "duration": "24 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r184", "routeNumber": "APSRTC-AP-184", "source": "Puttaparthi", "destination": "Penukonda Fort", "fare": 108.0, "distance": 72, "duration": "1.8 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r185", "routeNumber": "APSRTC-AP-185", "source": "Puttaparthi", "destination": "Sri Sathya Sai Institute of Higher Learning", "fare": 8.4, "distance": 7, "duration": "14 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r186", "routeNumber": "APSRTC-AP-186", "source": "Puttaparthi", "destination": "Kadiri", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r187", "routeNumber": "APSRTC-AP-187", "source": "Puttaparthi", "destination": "Penukonda", "fare": 29.9, "distance": 23, "duration": "34 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r188", "routeNumber": "APSRTC-AP-188", "source": "Puttaparthi", "destination": "Madakasira", "fare": 29.9, "distance": 23, "duration": "34 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r189", "routeNumber": "APSRTC-AP-189", "source": "Puttaparthi", "destination": "Bukkapatnam", "fare": 74.1, "distance": 57, "duration": "85 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r190", "routeNumber": "APSRTC-AP-190", "source": "Kadapa", "destination": "Gandikota (Grand Canyon of India)", "fare": 105.0, "distance": 70, "duration": "1.8 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r191", "routeNumber": "APSRTC-AP-191", "source": "Kadapa", "destination": "Vontimitta Kodandarama Temple", "fare": 120.0, "distance": 80, "duration": "2.0 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r192", "routeNumber": "APSRTC-AP-192", "source": "Kadapa", "destination": "Ameen Peer Dargah (Asthana)", "fare": 46.5, "distance": 31, "duration": "37 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r193", "routeNumber": "APSRTC-AP-193", "source": "Kadapa", "destination": "Yogi Vemana University", "fare": 15.6, "distance": 13, "duration": "26 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r194", "routeNumber": "APSRTC-AP-194", "source": "Kadapa", "destination": "KSRM College of Engineering", "fare": 25.2, "distance": 21, "duration": "42 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r195", "routeNumber": "APSRTC-AP-195", "source": "Kadapa", "destination": "Pulivendula", "fare": 68.9, "distance": 53, "duration": "79 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r196", "routeNumber": "APSRTC-AP-196", "source": "Kadapa", "destination": "Jammalamadugu", "fare": 54.6, "distance": 42, "duration": "63 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r197", "routeNumber": "APSRTC-AP-197", "source": "Kadapa", "destination": "Mydukur", "fare": 36.4, "distance": 28, "duration": "42 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r198", "routeNumber": "APSRTC-AP-198", "source": "Kadapa", "destination": "Badvel", "fare": 63.7, "distance": 49, "duration": "73 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r199", "routeNumber": "APSRTC-AP-199", "source": "Madanapalle", "destination": "Horsley Hills (Hill Station)", "fare": 52.5, "distance": 35, "duration": "42 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r200", "routeNumber": "APSRTC-AP-200", "source": "Madanapalle", "destination": "Tallapaka (Annamacharya Birthplace)", "fare": 73.5, "distance": 49, "duration": "58 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r201", "routeNumber": "APSRTC-AP-201", "source": "Madanapalle", "destination": "Gurramkonda Fort", "fare": 91.5, "distance": 61, "duration": "1.5 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r202", "routeNumber": "APSRTC-AP-202", "source": "Madanapalle", "destination": "MITS Madanapalle", "fare": 31.2, "distance": 26, "duration": "52 mins", "busType": "City Metro", "status": "active"},
  {"id": "ap-r203", "routeNumber": "APSRTC-AP-203", "source": "Madanapalle", "destination": "Rayachoti", "fare": 72.8, "distance": 56, "duration": "84 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r204", "routeNumber": "APSRTC-AP-204", "source": "Madanapalle", "destination": "Lakkireddipalli", "fare": 49.4, "distance": 38, "duration": "57 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r205", "routeNumber": "APSRTC-AP-205", "source": "Madanapalle", "destination": "Pileru", "fare": 55.9, "distance": 43, "duration": "64 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r206", "routeNumber": "APSRTC-AP-206", "source": "Madanapalle", "destination": "Railway Kodur", "fare": 62.4, "distance": 48, "duration": "72 mins", "busType": "Palle Velugu", "status": "active"},
  {"id": "ap-r207", "routeNumber": "APSRTC-AP-207", "source": "Chittoor", "destination": "Kanipakam Vinayaka Temple", "fare": 100.5, "distance": 67, "duration": "1.7 hrs", "busType": "Express", "status": "active"},
  {"id": "ap-r208", "routeNumber": "APSRTC-AP-208", "source": "Chittoor", "destination": "Kailasakona Waterfalls", "fare": 37.5, "distance": 25, "duration": "30 mins", "busType": "Tourist", "status": "active"},
  {"id": "ap-r209", "routeNumber": "APSRTC-AP-209", "source": "Chittoor", "destination": "Gurramkonda Fort", "fare": 61.5, "distance": 41, "duration": "49 mins", "busType": "Express", "status": "active"},
  {"id": "ap-r210", "routeNumber": "APSRTC-AP-210", "source": "Chittoor", "destination": "Sreenivasa Institute of Technology", "fare": 14.4, "distance": 12, "duration": "24 mins", "busType": "City Metro", "status": "active"}
];

const DEFAULT_BOOKINGS = [
  {
    "id": "PASS-2026-0601-0001",
    "userId": "u2",
    "routeId": "ap-r1",
    "passType": "Monthly",
    "startDate": "2026-06-01",
    "endDate": "2026-06-30",
    "fare": 2880.00,
    "status": "active",
    "bookedAt": "2026-06-01T08:30:00.000Z"
  }
];

const db = {
  // Initialize Database
  init: function() {
    try {
      // Force migration check: If old routes exist or they don't contain the new AP route code format, clear them
      const currentRoutes = localStorage.getItem('routes');
      const parsedRoutes = currentRoutes ? JSON.parse(currentRoutes) : [];
      if (!currentRoutes || !currentRoutes.includes('APSRTC-AP-') || parsedRoutes.length < 150) {
        localStorage.removeItem('routes');
        localStorage.removeItem('bookings'); // Clear old bookings as route IDs changed
      }
      // 1. Initialize Users
      if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify(DEFAULT_USERS));
      }

      // 2. Initialize Routes
      if (!localStorage.getItem('routes')) {
        localStorage.setItem('routes', JSON.stringify(DEFAULT_ROUTES));
      }

      // 3. Initialize Bookings
      if (!localStorage.getItem('bookings')) {
        localStorage.setItem('bookings', JSON.stringify(DEFAULT_BOOKINGS));
      }
    } catch (err) {
      console.error("Failed to initialize database simulation:", err);
    }
  },

  // CRUD Helpers
  get: function(table) {
    const data = localStorage.getItem(table);
    return data ? JSON.parse(data) : [];
  },

  set: function(table, data) {
    localStorage.setItem(table, JSON.stringify(data));
  }
};

// --- AUTHENTICATION SESSION HELPERS ---
function getCurrentUser() {
  const userJson = localStorage.getItem('currentUser');
  return userJson ? JSON.parse(userJson) : null;
}

function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('currentUser');
}

function checkAuthentication(requiredRole = null) {
  const user = getCurrentUser();
  const page = window.location.pathname.split('/').pop() || 'index.html';
  
  if (!user) {
    // If not logged in and trying to access private page, redirect
    if (['booking.html', 'mypasses.html', 'admin.html'].includes(page)) {
      window.location.href = 'login.html';
    }
  } else {
    // If logged in and on auth pages, redirect to dashboard or passes
    if (['login.html', 'register.html'].includes(page)) {
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'mypasses.html';
      }
    }
    
    // Check role access
    if (requiredRole && user.role !== requiredRole) {
      if (requiredRole === 'admin') {
        window.location.href = 'index.html'; // Regular user trying to access admin panel
      }
    }
  }
}

// --- DYNAMIC SHELL RENDERING ---
function renderHeaderFooter() {
  const header = document.querySelector('header');
  if (header) {
    const currentUser = getCurrentUser();
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    let navLinksHtml = `
      <li class="nav-item ${currentPage === 'index.html' ? 'active' : ''}"><a href="index.html">Home</a></li>
    `;
    
    if (currentUser) {
      if (currentUser.role === 'admin') {
        navLinksHtml += `
          <li class="nav-item ${currentPage === 'admin.html' ? 'active' : ''}"><a href="admin.html">Admin Dashboard</a></li>
        `;
      } else {
        navLinksHtml += `
          <li class="nav-item ${currentPage === 'booking.html' ? 'active' : ''}"><a href="booking.html">Book Pass</a></li>
          <li class="nav-item ${currentPage === 'mypasses.html' ? 'active' : ''}"><a href="mypasses.html">My Passes</a></li>
        `;
      }
      navLinksHtml += `
        <li class="user-badge">
          <div class="user-badge-avatar">${currentUser.name.charAt(0)}</div>
          <span>${currentUser.name}</span>
        </li>
        <li class="nav-item"><a href="#" id="btnLogout" class="btn-nav">Sign Out</a></li>
      `;
    } else {
      navLinksHtml += `
        <li class="nav-item ${currentPage === 'login.html' ? 'active' : ''}"><a href="login.html">Sign In</a></li>
        <li class="nav-item ${currentPage === 'register.html' ? 'active' : ''}"><a href="register.html" class="btn-nav">Sign Up</a></li>
      `;
    }

    header.innerHTML = `
      <div class="nav-container">
        <a href="index.html" class="logo-link">
          <svg class="logo-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#06b6d4" />
                <stop offset="100%" stop-color="#8b5cf6" />
              </linearGradient>
            </defs>
            <path d="M4 16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v8zm14-8h-3v3h3V8zm0 5h-3v3h3v-3zM9 8H6v3h3V8zm0 5H6v3h3v-3z"/>
          </svg>
          CloudBus
        </a>
        <button class="menu-toggle" id="mobileMenuToggle" aria-label="Toggle Navigation">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <ul class="nav-links" id="navLinks">
          ${navLinksHtml}
        </ul>
      </div>
    `;

    // Handle logout click
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
      btnLogout.addEventListener('click', (e) => {
        e.preventDefault();
        clearSession();
        window.location.href = 'index.html';
      });
    }

    // Handle mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinksList = document.getElementById('navLinks');
    if (mobileMenuToggle && navLinksList) {
      mobileMenuToggle.addEventListener('click', () => {
        const isVisible = navLinksList.style.display === 'flex';
        navLinksList.style.display = isVisible ? 'none' : 'flex';
        navLinksList.style.flexDirection = 'column';
        navLinksList.style.position = 'absolute';
        navLinksList.style.top = '100%';
        navLinksList.style.left = '0';
        navLinksList.style.width = '100%';
        navLinksList.style.background = 'var(--bg-primary)';
        navLinksList.style.padding = '1.5rem';
        navLinksList.style.borderBottom = '1px solid var(--glass-border)';
      });
    }
  }

  // Inject Footer
  const footer = document.querySelector('footer');
  if (footer) {
    footer.innerHTML = `
      <p>&copy; 2026 CloudBus System. Made with passion for seamless urban transit.</p>
    `;
  }
}

// Global bootstrap
db.init(); // Run synchronously immediately

document.addEventListener('DOMContentLoaded', () => {
  checkAuthentication();
  renderHeaderFooter();
});
