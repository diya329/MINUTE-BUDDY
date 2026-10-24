import { Department } from '../types';

export interface SubCategory {
  id: string;
  nameEn: string;
  nameHi: string;
}

export interface CategoryInfo {
  id: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;
  defaultDepartment: Department;
  subcategories: SubCategory[];
  isSensitive?: boolean;
  isRefundRelated?: boolean;
}

export const CAMPUS_CATEGORIES: CategoryInfo[] = [
  {
    id: 'electricity',
    nameEn: 'Electricity & Lighting',
    nameHi: 'बिजली एवं प्रकाश',
    descriptionEn: 'Power outages, tube lights, fans, faulty sockets, MCB trip',
    descriptionHi: 'बिजली गुल, ट्यूबलाइट, पंखे, खराब सॉकेट, एमसीबी ट्रिप',
    icon: 'Zap',
    defaultDepartment: 'Estate & Electricity',
    subcategories: [
      { id: 'tube_light', nameEn: 'Tube light / Bulb fused', nameHi: 'ट्यूबलाइट / बल्ब फ्यूज' },
      { id: 'ceiling_fan', nameEn: 'Ceiling Fan not working / noisy', nameHi: 'पंखे की खराबी या आवाज' },
      { id: 'power_socket', nameEn: 'Power Socket dead / sparked', nameHi: 'पावर सॉकेट बंद या स्पार्क' },
      { id: 'mcb_trip', nameEn: 'Frequent MCB tripping', nameHi: 'बार-बार एमसीबी ट्रिप होना' },
      { id: 'streetlight', nameEn: 'Campus / Pathway streetlights dark', nameHi: 'रास्ते की स्ट्रीटलाइट बंद' },
    ],
  },
  {
    id: 'water_supply',
    nameEn: 'Water Supply & Drinking Water',
    nameHi: 'जल आपूर्ति एवं पेयजल',
    descriptionEn: 'RO purifiers, water coolers, tap flow, low pressure',
    descriptionHi: 'आरओ वाटर प्यूरीफायर, वाटर कूलर, पानी का कम दबाव',
    icon: 'Droplets',
    defaultDepartment: 'Water & Plumbing',
    subcategories: [
      { id: 'ro_purifier', nameEn: 'RO Purifier filter dirty / not working', nameHi: 'आरओ फिल्टर गंदा या बंद' },
      { id: 'water_cooler', nameEn: 'Water Cooler not chilling / foul odor', nameHi: 'वाटर कूलर ठंडा नहीं कर रहा' },
      { id: 'low_pressure', nameEn: 'No water supply / low pressure in tanks', nameHi: 'पानी की सप्लाई नहीं / कम प्रेशर' },
      { id: 'tank_overflow', nameEn: 'Overhead tank overflow / leaking', nameHi: 'पानी की टंकी ओवरफ्लो / लीकेज' },
    ],
  },
  {
    id: 'classroom_maintenance',
    nameEn: 'Classroom Maintenance',
    nameHi: 'कक्षा रखरखाव',
    descriptionEn: 'Broken benches, podiums, AC, windows, whiteboards',
    descriptionHi: 'टूटी हुई बेंच, पोडियम, एसी, खिड़कियां, व्हाइटबोर्ड',
    icon: 'GraduationCap',
    defaultDepartment: 'Academic & Classroom Tech',
    subcategories: [
      { id: 'broken_furniture', nameEn: 'Broken desk / lecture hall chairs', nameHi: 'टूटी बेंच / कुर्सियां' },
      { id: 'classroom_ac', nameEn: 'Classroom AC not cooling / leaking', nameHi: 'कक्षा का एसी ठंडा नहीं कर रहा' },
      { id: 'whiteboard_damage', nameEn: 'Whiteboard stained / broken stand', nameHi: 'व्हाइटबोर्ड खराब / टूटा स्टैंड' },
      { id: 'window_door', nameEn: 'Window glass cracked / door latch stuck', nameHi: 'खिड़की का शीशा टूटा / कुंडी खराब' },
    ],
  },
  {
    id: 'projector_smartboard',
    nameEn: 'Projector & Smart Board',
    nameHi: 'प्रोजेक्टर एवं स्मार्ट बोर्ड',
    descriptionEn: 'Display failure, HDMI ports, audio systems, wireless mic',
    descriptionHi: 'प्रोजेक्टर डिस्प्ले, एचडीएमआई, साउंड सिस्टम, माइक',
    icon: 'MonitorPlay',
    defaultDepartment: 'Academic & Classroom Tech',
    subcategories: [
      { id: 'projector_lamp', nameEn: 'Projector not turning on / lamp failure', nameHi: 'प्रोजेक्टर चालू नहीं हो रहा' },
      { id: 'hdmi_audio', nameEn: 'HDMI cable faulty / no audio feed', nameHi: 'एचडीएमआई केबल खराब / ऑडियो नहीं' },
      { id: 'smartboard_touch', nameEn: 'Smartboard touch calibration off', nameHi: 'स्मार्टबोर्ड टच काम नहीं कर रहा' },
      { id: 'podium_mic', nameEn: 'Teacher podium microphone whistling / dead', nameHi: 'माइक बंद या सीटी मार रहा है' },
    ],
  },
  {
    id: 'hostel_maintenance',
    nameEn: 'Hostel Maintenance',
    nameHi: 'छात्रावास रखरखाव',
    descriptionEn: 'Geysers, bed frames, room door locks, study tables',
    descriptionHi: 'गीजर, बेड फ्रेम, कमरे का ताला, स्टडी टेबल',
    icon: 'Home',
    defaultDepartment: 'Hostel Administration',
    subcategories: [
      { id: 'geyser_not_heating', nameEn: 'Bathroom Geyser not heating', nameHi: 'गीजर पानी गर्म नहीं कर रहा' },
      { id: 'door_lock_broken', nameEn: 'Room door lock damaged / key stuck', nameHi: 'कमरे का ताला टूटा / चाबी फंसी' },
      { id: 'cot_bed_frame', nameEn: 'Cot / Bed frame broken', nameHi: 'बेड फ्रेम / पलंग टूटा हुआ' },
      { id: 'cupboard_hinge', nameEn: 'Almirah / Cupboard door fallen', nameHi: 'अलमारी का दरवाजा टूटा' },
    ],
  },
  {
    id: 'hostel_cleanliness',
    nameEn: 'Hostel Cleanliness & Sanitation',
    nameHi: 'छात्रावास स्वच्छता एवं सफाई',
    descriptionEn: 'Corridor sweeping, overflowing dustbins, pest control',
    descriptionHi: 'गलियारे की सफाई, कूड़ेदान भरना, कीट नियंत्रण',
    icon: 'Sparkles',
    defaultDepartment: 'Hostel Administration',
    subcategories: [
      { id: 'corridor_cleaning', nameEn: 'Floor not swept / mopped for days', nameHi: 'फ्लोर की सफाई नहीं हुई' },
      { id: 'dustbin_overflow', nameEn: 'Common dustbins overflowing', nameHi: 'डस्टबिन कचरे से भर गया' },
      { id: 'pest_mosquitoes', nameEn: 'Mosquito menace / pest control needed', nameHi: 'मच्छर / पेस्ट कंट्रोल की आवश्यकता' },
    ],
  },
  {
    id: 'food_canteen',
    nameEn: 'Food Quality & Canteen Hygiene',
    nameHi: 'भोजन की गुणवत्ता एवं कैंटीन स्वच्छता',
    descriptionEn: 'Mess food quality, stale snacks, hygiene, overcharging',
    descriptionHi: 'मेस का खाना, बासी नाश्ता, स्वच्छता, अधिक दाम',
    icon: 'UtensilsCrossed',
    defaultDepartment: 'Canteen & Vending Committee',
    subcategories: [
      { id: 'uncooked_food', nameEn: 'Under-cooked food / foreign object found', nameHi: 'कच्चा खाना या आपत्तिजनक वस्तु' },
      { id: 'hygiene_mess', nameEn: 'Kitchen / Utensil washing hygiene poor', nameHi: 'बर्तनों व रसोई की अस्वच्छता' },
      { id: 'mess_menu_violation', nameEn: 'Menu not followed / insufficient quantity', nameHi: 'तय मेनू न देना / कम मात्रा' },
      { id: 'canteen_overcharging', nameEn: 'Overcharging above MRP in campus shop', nameHi: 'एमआरपी से अधिक पैसे लेना' },
    ],
  },
  {
    id: 'washroom_plumbing',
    nameEn: 'Washroom & Plumbing',
    nameHi: 'शौचालय एवं प्लंबिंग',
    descriptionEn: 'Flush leak, clogged drains, broken taps, foul odor',
    descriptionHi: 'फ्लश लीकेज, नाली जाम, टूटा नल, बदबू',
    icon: 'Wrench',
    defaultDepartment: 'Water & Plumbing',
    subcategories: [
      { id: 'flush_leak', nameEn: 'Continuous flush tank running / broken', nameHi: 'फ्लश लगातार बह रहा है' },
      { id: 'clogged_drain', nameEn: 'Washroom sink / floor drain choked', nameHi: 'वॉशबेसिन या नाली जाम' },
      { id: 'broken_tap', nameEn: 'Water tap broken / water spraying', nameHi: 'नल टूटा हुआ / पानी बह रहा' },
      { id: 'hygiene_plumbing', nameEn: 'Extreme foul odor / unhygienic toilets', nameHi: 'शौचालय में तीव्र दुर्गंध' },
    ],
  },
  {
    id: 'wifi_internet',
    nameEn: 'Wi-Fi & Internet',
    nameHi: 'वाई-फाई एवं इंटरनेट',
    descriptionEn: 'No signal, captive portal login, packet drops, lab LAN',
    descriptionHi: 'सिग्नल गायब, लॉगिन समस्या, लैब लैन केबल',
    icon: 'Wifi',
    defaultDepartment: 'IT & Wi-Fi Services',
    subcategories: [
      { id: 'hostel_wifi_down', nameEn: 'Hostel wing Wi-Fi AP completely down', nameHi: 'होस्टल विंग का वाईफाई बंद' },
      { id: 'captive_portal', nameEn: 'Captive portal LDAP login failing', nameHi: 'कैंपस लॉगिन पोर्टल एरर' },
      { id: 'slow_speed', nameEn: 'Extreme bandwidth throttling (< 1 Mbps)', nameHi: 'इंटरनेट की गति बहुत धीमी' },
      { id: 'lab_lan', nameEn: 'Computer Lab LAN ports offline', nameHi: 'कंप्यूटर लैब लैन केबल बंद' },
    ],
  },
  {
    id: 'vending_machine',
    nameEn: 'Vending Machine Issues',
    nameHi: 'वेंडिंग मशीन समस्याएं',
    descriptionEn: 'Physical jam, item stuck in coil, machine unresponsive',
    descriptionHi: 'सामान कॉइल में अटका, मशीन हैंग, कीपैड खराब',
    icon: 'Package',
    defaultDepartment: 'Canteen & Vending Committee',
    isRefundRelated: true,
    subcategories: [
      { id: 'item_stuck', nameEn: 'Item stuck in dispensing spiral', nameHi: 'सामान स्प्रिंग में अटक गया' },
      { id: 'keypad_unresponsive', nameEn: 'Keypad / touch screen unresponsive', nameHi: 'कीपैड काम नहीं कर रहा' },
      { id: 'machine_offline', nameEn: 'Machine screen frozen / out of stock error', nameHi: 'मशीन स्क्रीन फ्रीज' },
    ],
  },
  {
    id: 'failed_payments_missing_items',
    nameEn: 'Failed Payments & Missing Items',
    nameHi: 'असफल भुगतान एवं न मिला सामान',
    descriptionEn: 'UPI debited but vending machine or canteen did not dispense',
    descriptionHi: 'यूपीआई से पैसे कटे पर वेंडिंग मशीन से सामान नहीं निकला',
    icon: 'CreditCard',
    defaultDepartment: 'Canteen & Vending Committee',
    isRefundRelated: true,
    subcategories: [
      { id: 'upi_debited_no_dispense', nameEn: 'UPI payment debited, item not dispensed', nameHi: 'यूपीआई कटा पर सामान नहीं मिला' },
      { id: 'double_debited', nameEn: 'Double charged on single transaction', nameHi: 'एक ही आर्डर पर दो बार पैसे कटे' },
      { id: 'wrong_item_dispensed', nameEn: 'Different/wrong item dropped from machine', nameHi: 'गलत सामान निकला' },
    ],
  },
  {
    id: 'refund_requests',
    nameEn: 'Refund Assistance & Verification',
    nameHi: 'रिफंड सहायता एवं सत्यापन',
    descriptionEn: 'Track and verify official campus refunds with UTR reference',
    descriptionHi: 'यूटीआर नंबर के साथ कैंपस रिफंड ट्रैक और सत्यापित करें',
    icon: 'Receipt',
    defaultDepartment: 'Canteen & Vending Committee',
    isRefundRelated: true,
    subcategories: [
      { id: 'vending_upi_refund', nameEn: 'Vending Machine UPI reversal pending', nameHi: 'वेंडिंग मशीन यूपीआई रिफंड लंबित' },
      { id: 'canteen_token_refund', nameEn: 'Canteen counter token unused / refund', nameHi: 'कैंटीन टोकन रिफंड' },
      { id: 'fest_card_refund', nameEn: 'College fest prepaid card balance refund', nameHi: 'फेस्ट कार्ड बैलेंस रिफंड' },
    ],
  },
  {
    id: 'library_facilities',
    nameEn: 'Library Facilities',
    nameHi: 'पुस्तकालय सुविधाएं',
    descriptionEn: 'AC cooling, reading room quietness, RFID gates, book scanner',
    descriptionHi: 'एसी कूलिंग, शांति, आरएफआईडी गेट, बुक स्कैनर',
    icon: 'BookOpen',
    defaultDepartment: 'Academic & Classroom Tech',
    subcategories: [
      { id: 'reading_room_ac', nameEn: 'Reading Room AC not cooling / warm air', nameHi: 'रीडिंग रूम का एसी खराब' },
      { id: 'study_lamp', nameEn: 'Cubicle study lamps not working', nameHi: 'स्टडी लैंप बंद हैं' },
      { id: 'noise_disturbance', nameEn: 'Staff counter / discussion zone noise', nameHi: 'पुस्तकालय में अत्यधिक शोर' },
      { id: 'rfid_turnstile', nameEn: 'Entry RFID turnstile gate not scanning', nameHi: 'आरएफआईडी गेट काम नहीं कर रहा' },
    ],
  },
  {
    id: 'transport_facilities',
    nameEn: 'Transport & Campus Bus',
    nameHi: 'परिवहन एवं कैंपस बस सेवा',
    descriptionEn: 'Bus timetable, shuttle breakdowns, rash driving, bus stop shed',
    descriptionHi: 'बस समय सारिणी, शटल खराबी, बस स्टॉप शेड',
    icon: 'Bus',
    defaultDepartment: 'Transport Facilities',
    subcategories: [
      { id: 'bus_schedule_delay', nameEn: 'Campus Shuttle skipped schedule / delayed > 30m', nameHi: 'शटल बस 30 मिनट से अधिक लेट' },
      { id: 'bus_overcrowding', nameEn: 'Extreme overcrowding / students left behind', nameHi: 'बस में अत्यधिक भीड़' },
      { id: 'bus_safety', nameEn: 'Rash driving / broken door latch on bus', nameHi: 'लापरवाह ड्राइविंग / टूटा दरवाजा' },
    ],
  },
  {
    id: 'safety_harassment',
    nameEn: 'Harassment & Campus Safety',
    nameHi: 'उत्पीड़न एवं परिसर सुरक्षा (गोपनीय)',
    descriptionEn: 'Strictly confidential: Anti-Ragging, safety hazards, harassment',
    descriptionHi: 'अत्यंत गोपनीय: रैगिंग, सुरक्षा खतरा, छेड़छाड़',
    icon: 'ShieldAlert',
    defaultDepartment: 'Anti-Ragging & Campus Safety',
    isSensitive: true,
    subcategories: [
      { id: 'ragging_intimidation', nameEn: 'Ragging or senior intimidation', nameHi: 'रैगिंग या डराना-धमकाना' },
      { id: 'harassment_verbal_physical', nameEn: 'Verbal, physical, or online harassment', nameHi: 'मौखिक, शारीरिक या ऑनलाइन उत्पीड़न' },
      { id: 'dark_isolated_spot', nameEn: 'Dark unlit pathway / safety risk after dusk', nameHi: 'रात में अंधेरा व असुरक्षित रास्ता' },
      { id: 'unauthorized_trespassers', nameEn: 'Unauthorized outsiders in campus/hostels', nameHi: 'अनधिकृत बाहरी व्यक्तियों का प्रवेश' },
    ],
  },
  {
    id: 'other',
    nameEn: 'Other Campus Issues',
    nameHi: 'अन्य परिसर समस्याएं',
    descriptionEn: 'Any other issues not listed in the categories above',
    descriptionHi: 'ऊपर दी गई श्रेणियों के अतिरिक्त कोई अन्य समस्या',
    icon: 'HelpCircle',
    defaultDepartment: 'General Campus Admin',
    subcategories: [
      { id: 'general_infrastructure', nameEn: 'General infrastructure repair', nameHi: 'सामान्य बुनियादी ढांचा मरम्मत' },
      { id: 'sports_ground', nameEn: 'Sports ground / gym equipment issue', nameHi: 'खेल मैदान / जिम उपकरण समस्या' },
      { id: 'general_administration', nameEn: 'Administrative office assistance', nameHi: 'प्रशासनिक कार्यालय सहायता' },
    ],
  },
];

export const CAMPUS_BUILDINGS = [
  'Ramanujan Academic Complex (Block A)',
  'Aryabhatta Science & Tech Block (Block B)',
  'Lecture Hall Complex (LHC 101 - 204)',
  'Central University Library',
  'Hostel Block 3 (Boys - Tagore Bhawan)',
  'Hostel Block 4 (Boys - Kalam Bhawan)',
  'Hostel Block 2 (Girls - Kalpana Chawla Bhawan)',
  'Hostel Block 1 (Girls - Gargi Bhawan)',
  'Student Center & Main Cafeteria',
  'Indoor Sports Complex & Gymnasium',
  'Campus Health & Medical Centre',
  'Main Administrative Block',
];

export const PRESET_QR_LOCATIONS = [
  {
    id: 'QR-VEND-02',
    name: 'Vending Machine #02 - Main Cafeteria Ground Floor',
    building: 'Student Center & Main Cafeteria',
    floor: 'Ground Floor Lobby',
    category: 'failed_payments_missing_items',
    subcategory: 'upi_debited_no_dispense',
    isVending: true,
    machineId: 'VM-CAFE-02',
  },
  {
    id: 'QR-LHC-102',
    name: 'Lecture Hall 102 - AV & Projector Console',
    building: 'Lecture Hall Complex (LHC 101 - 204)',
    floor: '1st Floor Room 102',
    category: 'projector_smartboard',
    subcategory: 'projector_lamp',
    isVending: false,
  },
  {
    id: 'QR-H3-WASH2',
    name: 'Hostel 3 (Tagore) - 2nd Floor East Washroom',
    building: 'Hostel Block 3 (Boys - Tagore Bhawan)',
    floor: '2nd Floor East Wing',
    category: 'washroom_plumbing',
    subcategory: 'flush_leak',
    isVending: false,
  },
  {
    id: 'QR-LIB-STUDY',
    name: 'Central Library - 3rd Floor Digital Reference Section',
    building: 'Central University Library',
    floor: '3rd Floor Quiet Zone',
    category: 'wifi_internet',
    subcategory: 'slow_speed',
    isVending: false,
  },
  {
    id: 'QR-H2-GEYSER',
    name: 'Hostel 2 (Kalpana Chawla) - 1st Floor Solar/Electric Geyser',
    building: 'Hostel Block 2 (Girls - Kalpana Chawla Bhawan)',
    floor: '1st Floor Utility Room',
    category: 'hostel_maintenance',
    subcategory: 'geyser_not_heating',
    isVending: false,
  },
];
