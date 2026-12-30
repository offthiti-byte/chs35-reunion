/**
 * ฉ.ส. 35 — Initial Rich Seed Data (12 Rooms ม.6.1–ม.6.12)
 * Includes: Reunion Events, Polls, Announcements, Digital Yearbook,
 * Room LINE Groups, Room Lounge Chats, Retirement Travel Club, & Care/Friends-Help-Friends Board.
 */

export const INITIAL_ROOMS = [
  { id: 1, code: 'ม.6.1', motto: 'สายวิทย์-คณิต รักเรียนและรักเพื่อน', targetMembers: 42, lineGroupName: 'ฉ.ส.35 ห้อง 6/1 รวมพลคนเก่ง', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room601' },
  { id: 2, code: 'ม.6.2', motto: 'วิทย์-คณิต เฮฮาสามัคคีไม่มีเปลี่ยน', targetMembers: 40, lineGroupName: 'ฉ.ส.35 ม.6/2 เพื่อนกันตลอดไป', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room602' },
  { id: 3, code: 'ม.6.3', motto: 'รวมตัวเมื่อไหร่ เสียงหัวเราะเต็มห้อง', targetMembers: 40, lineGroupName: 'ม.6/3 ฉ.ส.35 สายฮา', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room603' },
  { id: 4, code: 'ม.6.4', motto: 'เพื่อนกันวันวาน ผูกพันข้ามเวลา', targetMembers: 38, lineGroupName: 'ห้อง 6/4 เฉลิมขวัญฯ 35', lineGroupUrl: '' },
  { id: 5, code: 'ม.6.5', motto: 'สายกิจกรรม จัดเต็มทุกงานเลี้ยงรุ่น', targetMembers: 42, lineGroupName: 'ฉ.ส.35 ม.6/5 จัดเต็ม', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room605' },
  { id: 6, code: 'ม.6.6', motto: 'มิตรภาพอบอุ่นใต้ร่มพญาสัตตบรรณ', targetMembers: 38, lineGroupName: '6/6 ใต้ร่มพญาสัตตบรรณ', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room606' },
  { id: 7, code: 'ม.6.7', motto: 'สายศิลป์-คำนวณ จี๊ดจ๊าดประจำรุ่น', targetMembers: 40, lineGroupName: 'ม.6/7 ฉ.ส.35 เฟรนด์ชิป', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room607' },
  { id: 8, code: 'ม.6.8', motto: 'เพื่อนแท้ไม่มีวันจาง ห่างแค่ไหนก็คิดถึง', targetMembers: 38, lineGroupName: 'ห้อง 6/8 ฉ.ส.35', lineGroupUrl: '' },
  { id: 9, code: 'ม.6.9', motto: 'สายศิลป์-ภาษา อบอุ่นมีสไตล์', targetMembers: 40, lineGroupName: 'ฉ.ส.35 6/9 ศิลป์-ภาษา', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room609' },
  { id: 10, code: 'ม.6.10', motto: 'ตัวตึงหลังห้อง รวมพลครบทีมเสมอ', targetMembers: 38, lineGroupName: 'แก๊ง 6/10 ฉ.ส.35', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room610' },
  { id: 11, code: 'ม.6.11', motto: 'ใจถึง พึ่งได้ รักกันไม่เคยเปลี่ยน', targetMembers: 38, lineGroupName: '6/11 ฉ.ส.35 รักกันมั่นคง', lineGroupUrl: '' },
  { id: 12, code: 'ม.6.12', motto: 'ปิดท้ายอย่างสง่า ฮาและอบอุ่นที่สุด', targetMembers: 40, lineGroupName: 'ฉ.ส.35 ม.6/12 รวมดาว', lineGroupUrl: 'https://line.me/R/ti/g/chs35-room612' }
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-2569',
    buddhistYear: 2570,
    title: 'คืนสู่เหย้า ฉ.ส. 35 “35 ปีใต้ร่มพญาสัตตบรรณ”',
    themeName: 'น้ำเงิน–ขาว–ไฮไลท์แดง สง่างามสดใสยุค 90s',
    eventDateIso: '2027-03-13T17:00:00+07:00',
    displayDate: 'วันเสาร์ที่ 13 มีนาคม 2570 • (กำลังโหวตเวลาและสถานที่)',
    venueName: 'อยู่ระหว่างโหวตเลือกสถานที่ (จ.พิษณุโลก)',
    venueMapUrl: 'https://maps.google.com/?q=Phitsanulok+Thailand',
    feeMember: 1200,
    feeGuest: 800,
    paymentMethodNote: 'โอนผ่าน PromptPay QR หรือโอนเข้าบัญชีธนาคารกลาง แล้วแนบสลิปในหน้า “ลงทะเบียน” (หรือฝากตัวแทนห้องโอนรวมได้)',
    paymentDeadlineDisplay: 'ภายในวันอาทิตย์ที่ 28 กุมภาพันธ์ 2570 (เพื่อยืนยันจำนวนโต๊ะ)',
    bankName: 'ธนาคารกรุงไทย (KTB)',
    bankAccountHolder: 'นางสาวประธานรุ่น เฉลิมขวัญฯ 35 (บัญชีกลางรุ่น)',
    bankAccountNo: '601-0-88535-2',
    promptpayId: '0812345678',
    promptpayAccountName: 'บัญชีกลางรุ่น ฉ.ส. 35 (โดยประธานรุ่นและเหรัญญิก)',
    customQrDataUrl: '',
    externalAlbumUrl: 'https://www.facebook.com/search/top?q=%E0%B8%89%E0%B8%AD%E0%B8%AA%E0%B8%AD(%E0%B9%80%E0%B8%89%E0%B8%A5%E0%B8%B4%E0%B8%A1%E0%B8%82%E0%B8%A7%E0%B8%B1%E0%B8%8D%E0%B8%AA%E0%B8%95%E0%B8%A3%E0%B8%B5~%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%99%E0%B8%9B%E0%B8%B535)',
    isActive: true
  },
  {
    id: 'evt-2568',
    buddhistYear: 2569,
    title: 'พบปะสังสรรค์ ฉ.ส. 35 ประจำปี 2569',
    themeName: 'สบายๆ สไตล์ยีนส์-ขาว ย้อนยุค 2535',
    eventDateIso: '2026-11-21T18:00:00+07:00',
    displayDate: 'วันเสาร์ที่ 21 พฤศจิกายน 2569 • 18:00 น.',
    venueName: 'โรงแรมท็อปแลนด์ พิษณุโลก',
    venueMapUrl: 'https://maps.google.com/?q=Topland+Hotel+Phitsanulok',
    feeMember: 1000,
    feeGuest: 700,
    paymentMethodNote: 'โอนเข้าบัญชีกลางรุ่น ฉ.ส. 35',
    paymentDeadlineDisplay: 'ภายใน 10 พฤศจิกายน 2569',
    bankName: 'ธนาคารกรุงไทย (KTB)',
    bankAccountHolder: 'บัญชีกลางรุ่น ฉ.ส. 35',
    bankAccountNo: '601-0-88535-2',
    promptpayId: '0812345678',
    promptpayAccountName: 'บัญชีกลางรุ่น ฉ.ส. 35',
    customQrDataUrl: '',
    externalAlbumUrl: '',
    isActive: false
  }
];

export const INITIAL_PROFILES = [
  {
    id: 'p-president',
    roomId: 1,
    nickname: 'ประธานรุ่น (คุณ)',
    maidenName: 'ประธานรุ่น เฉลิมขวัญฯ 35',
    currentName: 'ประธานรุ่น เฉลิมขวัญฯ 35',
    schoolAlias: 'หัวหน้าใหญ่สายประสาน 12 ห้อง',
    phone: '081-234-5678',
    lineId: 'chs35_president',
    email: 'chs35.president@example.com',
    province: 'พิษณุโลก',
    occupation: 'ประธานรุ่น ฉ.ส. 35 • ผู้ดูแลกลาง',
    bioQuote: 'อยากให้บ้าน ฉ.ส. 35 เป็นที่รวมใจเพื่อนทั้ง 12 ห้อง ทั้งงานเลี้ยงรุ่นและทริปเที่ยววัยเก๋าไปด้วยกันนานๆ นะ!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#1B2A4A',
    role: 'president',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 35,
    friendshipNotes: [
      { id: 'fn-1', authorName: 'นก (ม.6.5)', text: 'ขอบคุณท่านประธานที่ช่วยทำบ้านกลางให้รุ่นเรานะ ใช้ง่ายมาก!', createdAt: '2 วันก่อน' }
    ]
  },
  {
    id: 'p-102',
    roomId: 1,
    nickname: 'เอ๋',
    maidenName: 'สุภาพร จันทร์สว่าง',
    currentName: 'สุภาพร วัฒนากุล',
    schoolAlias: 'เอ๋สมุดเลกเชอร์สวย',
    phone: '089-412-3301',
    lineId: 'ae_chs35',
    email: 'ae.601@example.com',
    province: 'พิษณุโลก',
    occupation: 'พยาบาลวิชาชีพชำนาญการ (รพ.พุทธชินราช)',
    bioQuote: 'คิดถึงบรรยากาศนั่งใต้ต้นพญาสัตตบรรณตอนพักเที่ยง ใครแวะมาพิษณุโลกทักหาได้เสมอค่ะ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#3D7A68',
    role: 'room_rep',
    isHealthExpert: true,
    expertBadge: '🩺 พยาบาลวิชาชีพ',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 18,
    friendshipNotes: [
      { id: 'fn-2', authorName: 'ตุ๊กตา (ม.6.1)', text: 'เจอกันงานนี้แน่นอนเอ๋! คิดถึงมาก', createdAt: '3 วันที่แล้ว' }
    ]
  },
  {
    id: 'p-103',
    roomId: 1,
    nickname: 'ตุ๊กตา',
    maidenName: 'กนกวรรณ ศรีสุวรรณ',
    currentName: 'กนกวรรณ ศรีสุวรรณ',
    schoolAlias: 'ตุ๊กตาเสียงหวาน',
    phone: '081-775-9921',
    lineId: 'tukta_601',
    email: 'tukta.601@example.com',
    province: 'กรุงเทพมหานคร',
    occupation: 'เจ้าของร้านขนมไทยโฮมเมด “บ้านตุ๊กตา”',
    bioQuote: 'เตรียมวางแผนเกษียณแล้ว ใครจัดทริปเที่ยวไหนชวนด้วยนะ เพื่อน 6/1 และทุกห้องสั่งขนมมีส่วนลดพิเศษจ้า',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#C89B3C',
    role: 'alumni',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 14,
    friendshipNotes: []
  },
  {
    id: 'p-201',
    roomId: 2,
    nickname: 'เจี๊ยบ',
    maidenName: 'นิตยา พงษ์พานิช',
    currentName: 'นิตยา อินทรประเสริฐ',
    schoolAlias: 'เจี๊ยบหัวหน้าห้อง 6/2',
    phone: '086-930-4412',
    lineId: 'jeab602_chs',
    email: 'jeab.602@example.com',
    province: 'พิษณุโลก',
    occupation: 'ข้าราชการครู ชำนาญการพิเศษ',
    bioQuote: 'เพื่อน 6/2 ใครยังไม่เข้ากลุ่ม LINE ห้อง กดเข้าจากหน้าห้องได้เลยนะ คิดถึงทุกคน!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#E06D53',
    role: 'room_rep',
    isHealthExpert: false,
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 22,
    friendshipNotes: []
  },
  {
    id: 'p-202',
    roomId: 2,
    nickname: 'หมอต้อม',
    maidenName: 'พญ.ทิพวรรณ วัฒนากิจ',
    currentName: 'พญ.ทิพวรรณ วัฒนากิจ',
    schoolAlias: 'ต้อมเด็กเรียนหน้าห้อง',
    phone: '081-944-5502',
    lineId: 'dr_tom_chs35',
    email: 'dr.tom@example.com',
    province: 'พิษณุโลก',
    occupation: 'อายุรแพทย์ (รพ.พุทธชินราช) • ที่ปรึกษาสุขภาพรุ่น 35',
    bioQuote: 'เข้าสู่วัย 50+ เตรียมเกษียณอย่างแข็งแรงกันนะเพื่อนๆ มีคำถามสุขภาพ เบาหวาน ความดัน ข้อเข่า แวะมาตั้งคำถามคุยกันในมุมหมอได้เลยจ้า!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#1F7A5C',
    role: 'alumni',
    isHealthExpert: true,
    expertBadge: '🩺 อายุรแพทย์',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 42,
    friendshipNotes: []
  },
  {
    id: 'p-301',
    roomId: 3,
    nickname: 'เปิ้ล',
    maidenName: 'ปิยะพร แสงทอง',
    currentName: 'ปิยะพร เลิศวิไล',
    schoolAlias: 'เปิ้ลนักวิ่ง 4x100',
    phone: '085-221-8890',
    lineId: 'apple_603',
    email: 'apple.603@example.com',
    province: 'เชียงใหม่',
    occupation: 'เจ้าของโฮมสเตย์เล็กๆ ที่แม่ริม (รับเพื่อน ฉ.ส.35 ฟรีอาหารเช้า!)',
    bioQuote: 'เกษียณเมื่อไหร่มาพักโฮมสเตย์ที่เชียงใหม่กันนะเพื่อนๆ ห้อง 6/3 และทั้งรุ่นยินดีต้อนรับเสมอ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#2E5A88',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 29,
    friendshipNotes: []
  },
  {
    id: 'p-401',
    roomId: 4,
    nickname: 'อ้อย',
    maidenName: 'วิไลวรรณ ชูใจ',
    currentName: 'วิไลวรรณ ภักดี',
    schoolAlias: 'อ้อยมือคีย์บอร์ด',
    phone: '081-553-2091',
    lineId: 'oi_604',
    email: 'oi.604@example.com',
    province: 'นนทบุรี',
    occupation: 'ผู้จัดการฝ่ายบัญชี',
    bioQuote: 'ไม่ได้เจอเพื่อนหลายคนเกือบ 20 ปี ปีนี้เคลียร์คิวไปพิษณุโลกแน่นอนค่ะ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#6B4E71',
    role: 'room_rep',
    isVerified: true,
    showPhone: false,
    showLine: true,
    heartsCount: 11,
    friendshipNotes: []
  },
  {
    id: 'p-501',
    roomId: 5,
    nickname: 'นก',
    maidenName: 'ศิริรัตน์ มณีโชติ',
    currentName: 'ศิริรัตน์ ธนากิจ',
    schoolAlias: 'นกเชียร์ลีดเดอร์สีฟ้า',
    phone: '089-851-7744',
    lineId: 'nok_chs605',
    email: 'nok.605@example.com',
    province: 'พิษณุโลก',
    occupation: 'เจ้าของร้านกาแฟ & เบเกอรี่ ริมแม่น้ำน่าน',
    bioQuote: 'สายกิจกรรม 6/5 พร้อมลุยทั้งงานเลี้ยงรุ่นและทริปเที่ยวญี่ปุ่นปีหน้าจ้า!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#C89B3C',
    role: 'room_rep',
    isPrDelegate: true,
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 27,
    friendshipNotes: []
  },
  {
    id: 'p-502',
    roomId: 5,
    nickname: 'อ้อ',
    maidenName: 'อรุณี สุขสำราญ',
    currentName: 'อรุณี สุขสำราญ',
    schoolAlias: 'อ้อโต๊ะหลังริมหน้าต่าง',
    phone: '082-334-1120',
    lineId: 'or_605',
    email: 'or.605@example.com',
    province: 'ชลบุรี',
    occupation: 'ที่ปรึกษาด้าน HR & วางแผนเกษียณ',
    bioQuote: 'รอเจอนกและเพื่อนๆ 6/5 ทุกคนนะคะ ใครอยากปรึกษาวางแผนเกษียณคุยกันได้ฟรีเลย',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#3D7A68',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 15,
    friendshipNotes: []
  },
  {
    id: 'p-601',
    roomId: 6,
    nickname: 'เก๋',
    maidenName: 'กัลยาณี ใจดี',
    currentName: 'กัลยาณี บุญมี',
    schoolAlias: 'เก๋ยิ้มหวาน',
    phone: '084-611-2233',
    lineId: 'kae_606',
    email: 'kae.606@example.com',
    province: 'พิษณุโลก',
    occupation: 'เภสัชกร (ร้านยาเพื่อนเก๋)',
    bioQuote: 'สุขภาพวัย 50+ สำคัญที่สุด มีคำถามเรื่องยาหรือวิตามินทักถามเก๋ได้เลยนะเพื่อนๆ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#1B2A4A',
    role: 'room_rep',
    isHealthExpert: true,
    expertBadge: '💊 เภสัชกร',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 24,
    friendshipNotes: []
  },
  {
    id: 'p-701',
    roomId: 7,
    nickname: 'ปุ๊ก',
    maidenName: 'พัชราภา ทองดี',
    currentName: 'พัชราภา สิริวัฒน์',
    schoolAlias: 'ปุ๊กศิลป์คำนวณ',
    phone: '081-902-3345',
    lineId: 'pook_607',
    email: 'pook.607@example.com',
    province: 'กรุงเทพมหานคร',
    occupation: 'ผู้บริหารสาขาธนาคาร',
    bioQuote: 'คิดถึงก๋วยเตี๋ยวห้อยขากับแก๊ง 6/7 มาก เจอกันงานเลี้ยงรุ่นนะ!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#E06D53',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 19,
    friendshipNotes: []
  },
  {
    id: 'p-801',
    roomId: 8,
    nickname: 'น้อย',
    maidenName: 'นงนุช พรมมา',
    currentName: 'นงนุช พรมมา',
    schoolAlias: 'น้อยห้องสมุด',
    phone: '087-120-5567',
    lineId: 'noi_608',
    email: 'noi.608@example.com',
    province: 'สุโขทัย',
    occupation: 'เจ้าของสวนเกษตรอินทรีย์ & ผ้าทอสุโขทัย',
    bioQuote: 'ชวนเพื่อนๆ จัดทริปมาเที่ยวสุโขทัย-พิษณุโลกหลังเกษียณกันนะคะ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#3D7A68',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 16,
    friendshipNotes: []
  },
  {
    id: 'p-901',
    roomId: 9,
    nickname: 'แหม่ม',
    maidenName: 'มยุรี รัตนากร',
    currentName: 'มยุรี เดชะกุล',
    schoolAlias: 'แหม่มศิลป์ฝรั่งเศส',
    phone: '081-664-7890',
    lineId: 'mam_609',
    email: 'mam.609@example.com',
    province: 'ภูเก็ต',
    occupation: 'ธุรกิจท่องเที่ยว & ไกด์อิสระ',
    bioQuote: 'ใครอยากจัดทริปเที่ยวทะเลอันดามันหรือยุโรปวัยเก๋า ทักแหม่มเลย ช่วยจัดให้ราคาเพื่อนรัก!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#2E5A88',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 31,
    friendshipNotes: []
  },
  {
    id: 'p-1001',
    roomId: 10,
    nickname: 'ติ๋ม',
    maidenName: 'เตือนใจ สุขใจ',
    currentName: 'เตือนใจ ศรีเมือง',
    schoolAlias: 'ติ๋มเสียงดังฟังชัด',
    phone: '089-231-9087',
    lineId: 'tim_610',
    email: 'tim.610@example.com',
    province: 'พิษณุโลก',
    occupation: 'ธุรกิจส่วนตัว',
    bioQuote: '6/10 รวมตัวให้ครบนะปีนี้! ใครยังไม่ได้โอนรีบทักมา',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#C89B3C',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 13,
    friendshipNotes: []
  },
  {
    id: 'p-1101',
    roomId: 11,
    nickname: 'กบ',
    maidenName: 'กรกนก วงศ์ใหญ่',
    currentName: 'กรกนก วงศ์ใหญ่',
    schoolAlias: 'กบนักบาส',
    phone: '086-445-6123',
    lineId: 'kob_611',
    email: 'kob.611@example.com',
    province: 'ปทุมธานี',
    occupation: 'วิศวกรโครงการ',
    bioQuote: 'คิดถึงเพื่อน 6/11 และเพื่อนทุกห้องที่เคยวิ่งเล่นด้วยกันครับ/ค่ะ',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#6B4E71',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 12,
    friendshipNotes: []
  },
  {
    id: 'p-1201',
    roomId: 12,
    nickname: 'หมวย',
    maidenName: 'มณีรัตน์ แซ่ลิ้ม',
    currentName: 'มณีรัตน์ พิพัฒน์สกุล',
    schoolAlias: 'หมวย 6/12 ตัวแม่กิจกรรม',
    phone: '081-889-1212',
    lineId: 'muay_612',
    email: 'muay.612@example.com',
    province: 'พิษณุโลก',
    occupation: 'เจ้าของร้านทอง & เหรัญญิกช่วยรุ่น',
    bioQuote: 'ห้อง 6/12 พร้อมมาก! โอนเงินแล้วรีบเซฟ E-Ticket มาอวดกันในไลน์ห้องนะทุกคน',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#E06D53',
    role: 'room_rep',
    isVerified: true,
    showPhone: true,
    showLine: true,
    heartsCount: 25,
    friendshipNotes: []
  },
  {
    id: 'p-1202',
    roomId: 12,
    nickname: 'แป้ง',
    maidenName: 'ปวีณา สุขสวัสดิ์',
    currentName: 'ปวีณา รัตนโชติ',
    schoolAlias: 'แป้งหน้าห้อง',
    phone: '089-112-3456',
    lineId: 'pang_612',
    email: 'pang.612@example.com',
    province: 'ขอนแก่น',
    occupation: 'อาจารย์มหาวิทยาลัย',
    bioQuote: 'รอเพื่อนยืนยันสิทธิ์เข้าห้อง 6/12 อยู่นะจ๊ะ คิดถึงทุกคนมาก!',
    photoThenUrl: '',
    photoNowUrl: '',
    avatarTone: '#3D7A68',
    role: 'alumni',
    isVerified: false, // ตัวอย่างสมาชิกใหม่ที่รอตัวแทนห้อง/ประธานรุ่นกดอนุมัติ!
    showPhone: true,
    showLine: true,
    heartsCount: 4,
    friendshipNotes: []
  }
];

export const INITIAL_ROOM_MESSAGES = [
  {
    id: 'rm-1',
    roomId: 1,
    authorId: 'p-102',
    authorName: 'เอ๋ (ตัวแทน ม.6.1)',
    type: 'line_invite',
    content: 'สวัสดีเพื่อน ม.6.1 ทุกคน! ใครเพิ่งเข้าเว็บ ฉ.ส. 35 อย่าลืมกดปุ่ม “เข้ากลุ่ม LINE ห้อง ม.6.1” ด้านบนนะคะ จะได้อัปเดตและนัดเจอกันก่อนวันงานจ้า',
    createdAt: 'วันนี้ 08:30 น.'
  },
  {
    id: 'rm-2',
    roomId: 1,
    authorId: 'p-103',
    authorName: 'ตุ๊กตา (ม.6.1)',
    type: 'intro',
    content: 'รายงานตัวค่ะ ตุ๊กตา กนกวรรณ เอง ตอนนี้อยู่ กทม. ทำร้านขนมไทยโฮมเมด ปีนี้กลับพิษณุโลกไปเจอกันแน่นอน ใครอยากกินขนมอะไรรีเควสได้เลยนะ!',
    createdAt: 'วันนี้ 09:15 น.'
  },
  {
    id: 'rm-3',
    roomId: 5,
    authorId: 'p-501',
    authorName: 'นก (ตัวแทน ม.6.5)',
    type: 'intro',
    content: 'เพื่อน 6/5 แวะมาแนะนำตัวกันตรงนี้ได้เลยนะ ใครยังหาเบอร์เพื่อนคนไหนไม่เจอพิมพ์ถามไว้ได้เลย นกกับอ้อช่วยตามให้จ้า',
    createdAt: 'เมื่อวาน 19:20 น.'
  },
  {
    id: 'rm-4',
    roomId: 12,
    authorId: 'p-1201',
    authorName: 'หมวย (ตัวแทน ม.6.12)',
    type: 'line_invite',
    content: 'รวมพล 6/12! กดเข้ากลุ่ม LINE ห้องเราข้างบนได้เลยนะ ปีนี้ตั้งเป้ามาให้ได้เกิน 25 คนจ้า',
    createdAt: '2 วันที่แล้ว'
  }
];

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'เปิดโหวตวัน-สถานที่ และลงทะเบียนโอนเงินล่วงหน้างานเลี้ยงรุ่น ฉ.ส. 35 ปี 2569 แล้ว!',
    body: 'ขอเชิญเพื่อนทั้ง 12 ห้อง (ม.6.1–ม.6.12) โหวตวัน-สถานที่ พร้อมโอนค่าลงทะเบียนล่วงหน้า (ท่านละ 1,200 บาท / ผู้ติดตาม 800 บาท) เพื่อล็อกจำนวนโต๊ะจัดเลี้ยงครับ โอนแล้วนำสลิปไปแนบในเมนู “ลงทะเบียน” ได้เลย',
    tag: 'ปักหมุดจากประธานรุ่น',
    isPinned: true,
    createdAt: 'วันนี้ • โดย ประธานรุ่น ฉ.ส. 35',
    paymentInfo: {
      bankName: 'ธนาคารกรุงไทย (KTB)',
      accountHolder: 'นางสาวประธานรุ่น เฉลิมขวัญฯ 35 (บัญชีกลางรุ่น)',
      accountNo: '601-0-88535-2',
      promptpayId: '0812345678',
      amount: 1200,
      qrImageUrl: ''
    },
    participants: ['p-president', 'p-102', 'p-501'],
    comments: [
      { id: 'ac-1', authorName: 'เอ๋ (ม.6.1)', text: 'ห้อง 6/1 เริ่มทยอยโอนกันแล้วค่ะ เดี๋ยวรวบรวมยอดให้ครบเลย', createdAt: 'วันนี้ 09:30 น.' }
    ]
  },
  {
    id: 'ann-school-1',
    title: '🏫 กิจกรรมโรงเรียนเฉลิมขวัญสตรี: ชวนเพื่อน ฉ.ส. 35 ร่วมงานวันสถาปนาโรงเรียน & มุทิตาจิตครูเก่า',
    body: 'โรงเรียนเฉลิมขวัญสตรีจัดงานวันสถาปนาโรงเรียนและพิธีมุทิตาจิตคุณครู ขอเชิญเพื่อนทั้ง 12 ห้องมาร่วมถ่ายภาพหมู่ในนามรุ่น ฉ.ส. 35 และพูดคุยตกลงเวลานัดรวมตัว/การร่วมสมทบทุนในช่องความเห็นด้านล่างได้เลยค่ะ (โพสต์โดยเพื่อนที่ประธานรุ่นมอบหมายประชาสัมพันธ์)',
    tag: '🏫 กิจกรรมโรงเรียน ฉ.ส.',
    isPinned: false,
    createdAt: 'วันนี้ • โดย นก (ม.6.5 • ฝ่ายประชาสัมพันธ์กิจกรรม)',
    participants: ['p-president', 'p-501', 'p-201', 'p-601'],
    comments: [
      { id: 'ac-2', authorName: 'เจี๊ยบ (ม.6.2)', text: 'เจอกันหน้าตึกอำนวยการ 08:30 น. ดีไหมคะ จะได้เดินเข้าไปพร้อมกันทั้งรุ่น!', createdAt: 'วันนี้ 09:50 น.' },
      { id: 'ac-3', authorName: 'นก (ม.6.5)', text: 'ดีเลยเจี๊ยบ! เดี๋ยวนกเตรียมพวงมาลัยกลางในนามรุ่น ฉ.ส. 35 ไว้ให้ด้วย ใครไปลงชื่อและออกความเห็นกันได้เลยจ้า', createdAt: 'วันนี้ 10:05 น.' }
    ]
  },
  {
    id: 'ann-2',
    title: 'แจ้งสิทธิ์ตัวแทนห้องทั้ง 12 ห้อง สามารถเพิ่มลิงก์กลุ่ม LINE ห้องเองได้แล้ว',
    body: 'ตัวแทนห้อง ม.6.1–ม.6.12 สามารถเข้าไปใส่ลิงก์กลุ่ม LINE ของห้องตัวเองในหน้า “หนังสือรุ่น & ห้องเรียน” เพื่อนๆ จะได้เห็น QR และกดเข้ากลุ่มห้องไปคุยกันได้ทันทีครับ',
    tag: 'ประชาสัมพันธ์กลาง',
    isPinned: false,
    createdAt: '2 วันที่แล้ว'
  },
  {
    id: 'ann-3',
    title: 'เปิดชมรม “เที่ยววัยเก๋า ฉ.ส. 35” รวมทริปเที่ยวหลังเกษียณข้ามห้อง!',
    body: 'นอกจากงานเลี้ยงรุ่นปีละครั้ง เรายังเปิดหน้า “ผูกพัน & เที่ยววัยเก๋า” ให้เพื่อนทุกห้องมาชวนกันจัดทริปเที่ยวสบายๆ หลังเกษียณ และแบ่งปันข่าวมงคล-ฝากร้านเพื่อนช่วยเพื่อนด้วยกันครับ',
    tag: 'กิจกรรมผูกพัน',
    isPinned: false,
    createdAt: '4 วันที่แล้ว'
  }
];

export const INITIAL_POLLS = [
  {
    id: 'poll-venue',
    category: 'สถานที่จัดงาน',
    question: 'อยากให้จัดงานเลี้ยงรุ่น ฉ.ส. 35 ปี 2570 ที่ร้าน/โรงแรมไหนดี? (กดดูรูปและรีวิวได้เลย)',
    opensAt: '2026-10-01T08:00',
    closesAt: '2027-01-31T23:59',
    manualClosed: false,
    allowSuggestions: true,
    options: [
      {
        id: 'v1',
        label: 'โรงแรมวังจันทน์ ริเวอร์วิว (ริมแม่น้ำน่าน)',
        detail: 'ดีอย่างไร: ห้องจัดเลี้ยงขนาดใหญ่รองรับ 12 ห้องสบายๆ แอร์เย็นฉ่ำ จอดรถได้กว่า 200 คัน อาหารโต๊ะจีนรสชาติดี และมีมุมถ่ายรูปวิวแม่น้ำน่านสวยมาก',
        photoUrl: './public/images/hero-chs35.jpg',
        videoUrl: 'https://www.youtube.com/results?search_query=โรงแรมวังจันทน์+ริเวอร์วิว+พิษณุโลก',
        proposedBy: 'ประธานรุ่น (ม.6.1)',
        votes: ['p-president', 'p-102', 'p-201', 'p-501', 'p-601', 'p-1001', 'p-1201']
      },
      {
        id: 'v2',
        label: 'โรงแรมท็อปแลนด์ พิษณุโลก (ห้องคอนเวนชั่น)',
        detail: 'ดีอย่างไร: อยู่ใจกลางเมือง เดินทางง่าย เพื่อนต่างจังหวัดจองห้องพักชั้นบนแล้วลงมางานได้เลย ไม่ต้องขับรถกลับดึก',
        photoUrl: './public/images/yearbook-scrapbook.jpg',
        videoUrl: 'https://www.youtube.com/results?search_query=โรงแรมท็อปแลนด์+พิษณุโลก',
        proposedBy: 'ตุ๊กตา (ม.6.1)',
        votes: ['p-103', 'p-401', 'p-701']
      },
      {
        id: 'v3',
        label: 'ร้านอาหารบรรยากาศสวนเปิดโล่ง ริมน้ำน่าน',
        detail: 'ดีอย่างไร: บรรยากาศอบอุ่นเป็นกันเอง รับลมหนาวปลายปี ถ่ายรูปแสงธรรมชาติสวย มีดนตรีสดโฟล์คซองยุค 90s',
        photoUrl: '',
        videoUrl: 'https://www.youtube.com/results?search_query=ร้านอาหารริมน้ำน่าน+พิษณุโลก',
        proposedBy: 'เปิ้ล (ม.6.3)',
        votes: ['p-301', 'p-502', 'p-801', 'p-901']
      }
    ]
  },
  {
    id: 'poll-date',
    category: 'เวลาเริ่มงาน (เสาร์ 13 มี.ค. 2570)',
    question: 'นัดเลี้ยงรุ่นวันเสาร์ที่ 13 มีนาคม 2570 เพื่อนๆ สะดวกช่วงเวลาไหนมากที่สุด?',
    opensAt: '2026-12-30T08:00',
    closesAt: '2027-01-31T23:59',
    manualClosed: false,
    allowSuggestions: true,
    options: [
      { id: 'd1', label: 'ช่วงเย็น 17:30 – 22:00 น. (งานเลี้ยงสังสรรค์ค่ำ)', detail: 'ดีอย่างไร: บรรยากาศอบอุ่น ถ่ายรูปแสงเย็นสวย ร้องเพลงสนุกยาวๆ', photoUrl: '', videoUrl: '', proposedBy: 'คณะกรรมการรุ่น', votes: ['p-president', 'p-102', 'p-201', 'p-501', 'p-601', 'p-901', 'p-1201'] },
      { id: 'd2', label: 'ช่วงกลางวัน 11:00 – 15:30 น. (ทานมื้อเที่ยง-บ่าย)', detail: 'ดีอย่างไร: เพื่อนต่างจังหวัดและวัย 50+ ไม่ต้องขับรถกลับดึก สบายตา', photoUrl: '', videoUrl: '', proposedBy: 'ตุ๊กตา (ม.6.1)', votes: ['p-103', 'p-301', 'p-701', 'p-1101'] },
      { id: 'd3', label: 'ช่วงบ่ายแก่ๆ 15:00 – 20:00 น. (กึ่งบ่ายกึ่งเย็น)', detail: 'ดีอย่างไร: เจอกันตั้งแต่บ่าย ถ่ายรูปแสงธรรมชาติ และกลับไม่ดึกเกินไป', photoUrl: '', videoUrl: '', proposedBy: 'อ้อย (ม.6.4)', votes: ['p-401', 'p-801', 'p-1001'] }
    ]
  },
  {
    id: 'poll-theme',
    category: 'ธีมแต่งกาย (ตัวอย่างโพลที่ปิดแล้ว)',
    question: 'ธีมชุดงานเลี้ยงรุ่นปีนี้ อยากแต่งสีอะไรให้ถ่ายรูปสวยทั้ง 12 ห้อง?',
    opensAt: '2026-10-01T08:00',
    closesAt: '2026-12-20T18:00',
    manualClosed: false,
    allowSuggestions: false,
    options: [
      { id: 't1', label: 'น้ำเงิน–ขาว–ไฮไลท์แดง (สีประจำรุ่น ฉ.ส. 35)', detail: 'ดีอย่างไร: ถ่ายรูปรวม 12 ห้องขึ้นกล้อง สดใสภูมิฐาน และหาชุดใส่ง่ายทุกคน', photoUrl: '', videoUrl: '', proposedBy: 'ประธานรุ่น', votes: ['p-president', 'p-102', 'p-103', 'p-201', 'p-601', 'p-701', 'p-901', 'p-1201'] },
      { id: 't2', label: 'ย้อนวัย 90s / สไตล์ยุค 2535 สดใส', detail: 'ดีอย่างไร: สนุกเฮฮา ใส่ยีนส์หรือพร็อพยุค 90s ย้อนความหลัง', photoUrl: '', videoUrl: '', proposedBy: 'นก (ม.6.5)', votes: ['p-301', 'p-501', 'p-502', 'p-1001'] },
      { id: 't3', label: 'ผ้าไทยร่วมสมัย สง่างามวัยเก๋า', detail: 'ดีอย่างไร: สวยสง่า ภูมิฐาน', photoUrl: '', videoUrl: '', proposedBy: 'น้อย (ม.6.8)', votes: ['p-401', 'p-801', 'p-1101'] }
    ]
  }
];

export const INITIAL_BROADCAST = {
  id: 'bc-1',
  headline: '📣 ประกาศด่วนถึงเพื่อน ฉ.ส. 35 ทั้ง 12 ห้อง: เปิดโหวตวัน-สถานที่เลี้ยงรุ่น และรับเพิ่มสมาชิกเข้าหนังสือรุ่นทุกห้องแล้ว!',
  detail: 'ขอเชิญตัวแทนห้อง ม.6.1–ม.6.12 ชวนเพื่อนเข้ามาลงชื่อในห้องตัวเอง กดเข้ากลุ่ม LINE ห้อง และโหวตวัน-สถานที่ก่อนปิดโหวตครับ',
  updatedAt: 'วันนี้ • โดย ประธานรุ่น ฉ.ส. 35',
  isActive: true
};

export const INITIAL_STORIES = [
  {
    id: 'st-1',
    roomId: 1,
    authorId: 'p-102',
    authorName: 'เอ๋ (ม.6.1)',
    tag: '#ครูที่คิดถึง',
    title: 'จำได้ไหมตอนแอบกินขนมหลังห้องเรียนวิชาคณิตฯ!',
    body: 'ทุกวันนี้ยังจำเสียงอาจารย์เรียกชื่อตอนพวกเราแอบส่งขนมกันใต้โต๊ะได้เลย เพื่อน 6/1 ใครจำชื่ออาจารย์ประจำชั้นปี 2535 ได้มาคอมเมนต์ต่อกันหน่อยนะ คิดถึงบรรยากาศใต้ต้นพญาสัตตบรรณมาก!',
    photoUrl: '',
    reactions: { heart: 19, laugh: 14, fire: 5, teacher: 11 },
    createdAt: 'วันนี้ 09:10 น.'
  },
  {
    id: 'st-2',
    roomId: 5,
    authorId: 'p-501',
    authorName: 'นก (ม.6.5)',
    tag: '#วีรกรรมหลังห้อง',
    title: 'วันกีฬาสีปี 35 ที่ซ้อมเชียร์จนเสียงหายทั้งห้อง 6/5',
    body: 'ตอนนั้นซ้อมแสตนด์เชียร์กันจนค่ำ กินน้ำแข็งไสหน้าโรงเรียนทุกเย็น เหนื่อยแต่มีความสุขมาก ใครยังเก็บรูปกีฬาสีปี 35 ไว้อย่าลืมเอามาอัปโหลดแชร์กันนะ!',
    photoUrl: '',
    reactions: { heart: 24, laugh: 9, fire: 12, teacher: 3 },
    createdAt: 'เมื่อวาน 20:15 น.'
  },
  {
    id: 'st-3',
    roomId: 0, // 0 = เรื่องเล่ารวมทั้งรุ่น
    authorId: 'p-301',
    authorName: 'เปิ้ล (ม.6.3)',
    tag: '#รูปเก่าเล่าใหม่',
    title: 'ก๋วยเตี๋ยวห้อยขาริมแม่น้ำน่าน หลังเลิกเรียนกับแก๊ง ฉ.ส. 35',
    body: 'ไม่ว่าจะอยู่ห้องไหน ม.6.1 ถึง ม.6.12 หลังเลิกเรียนต้องไปเจอกันที่ร้านประจำริมน้ำน่าน! งานเลี้ยงรุ่นปีนี้ขอเสนอให้ตื่นเช้ามารวมตัวกินก๋วยเตี๋ยวห้อยขาด้วยกันอีกสักรอบนะเพื่อนๆ',
    photoUrl: '',
    reactions: { heart: 31, laugh: 12, fire: 8, teacher: 2 },
    createdAt: '2 วันที่แล้ว'
  }
];

export const INITIAL_GLOBAL_CHAT = [
  {
    id: 'gc-1',
    authorId: 'p-president',
    authorName: 'ประธานรุ่น (ม.6.1)',
    topic: 'ทักทายทั้ง 12 ห้อง',
    content: 'สวัสดีเพื่อนๆ ฉ.ส. 35 ทั้ง 12 ห้องครับ! ยินดีต้อนรับสู่แชทรวมของรุ่นเรา ใครเพิ่งเข้ามาแวะทักทายและบอกชื่อห้องกันได้เลยนะ',
    createdAt: 'วันนี้ 08:15 น.'
  },
  {
    id: 'gc-2',
    authorId: 'p-901',
    authorName: 'แหม่ม (ม.6.9)',
    topic: 'ตามหาเพื่อนต่างจังหวัด',
    content: 'แหม่มอยู่ภูเก็ตจ้า! เพื่อนห้องไหนแวะมาเที่ยวใต้ทักมาเลยนะ ส่วนงานเลี้ยงรุ่นปีนี้จองตั๋วเครื่องบินกลับพิษณุโลกแน่นอน!',
    createdAt: 'วันนี้ 09:05 น.'
  },
  {
    id: 'gc-3',
    authorId: 'p-1201',
    authorName: 'หมวย (ม.6.12)',
    topic: 'ทักทายทั้ง 12 ห้อง',
    content: 'ห้อง 6/12 รายงานตัวจ้า! เข้ามาช่วยกันโหวตวัน-สถานที่และเพิ่มสมาชิกห้องตัวเองกันเยอะๆ นะ เดี๋ยวห้อง 6/12 จะแซงขึ้นอันดับ 1 แล้ว 😆',
    createdAt: 'วันนี้ 09:42 น.'
  }
];

export const INITIAL_REGISTRATIONS = [
  { id: 'reg-1', eventId: 'evt-2569', profileId: 'p-president', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '10 ต.ค. 69' },
  { id: 'reg-2', eventId: 'evt-2569', profileId: 'p-102', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '11 ต.ค. 69' },
  { id: 'reg-3', eventId: 'evt-2569', profileId: 'p-103', rsvpStatus: 'going', guestCount: 1, dietaryNote: 'ไม่ทานเผ็ด', totalAmount: 2000, paymentStatus: 'pending', slipDataUrl: '', slipKb: 142, slipHash: 'demo-hash-103', updatedAt: 'วันนี้ 09:20 น.' },
  { id: 'reg-4', eventId: 'evt-2569', profileId: 'p-201', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '12 ต.ค. 69' },
  { id: 'reg-5', eventId: 'evt-2569', profileId: 'p-301', rsvpStatus: 'going', guestCount: 1, dietaryNote: 'อาหารปกติ', totalAmount: 2000, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '14 ต.ค. 69' },
  { id: 'reg-6', eventId: 'evt-2569', profileId: 'p-501', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '14 ต.ค. 69' },
  { id: 'reg-7', eventId: 'evt-2569', profileId: 'p-502', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'มังสวิรัติ', totalAmount: 1200, paymentStatus: 'pending', slipDataUrl: '', slipKb: 118, slipHash: 'demo-hash-502', updatedAt: 'วันนี้ 08:45 น.' },
  { id: 'reg-8', eventId: 'evt-2569', profileId: 'p-601', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '15 ต.ค. 69' },
  { id: 'reg-9', eventId: 'evt-2569', profileId: 'p-701', rsvpStatus: 'maybe', guestCount: 0, dietaryNote: '', totalAmount: 1200, paymentStatus: 'unpaid', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '16 ต.ค. 69' },
  { id: 'reg-10', eventId: 'evt-2569', profileId: 'p-901', rsvpStatus: 'going', guestCount: 0, dietaryNote: 'อาหารปกติ', totalAmount: 1200, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '17 ต.ค. 69' },
  { id: 'reg-11', eventId: 'evt-2569', profileId: 'p-1201', rsvpStatus: 'going', guestCount: 1, dietaryNote: 'อาหารปกติ', totalAmount: 2000, paymentStatus: 'verified', slipDataUrl: '', slipKb: 0, slipHash: '', updatedAt: '18 ต.ค. 69' }
];

export const INITIAL_TRIPS = [
  {
    id: 'trip-1',
    title: 'ทริปวัยเก๋าชิลล์ๆ น่าน–เชียงใหม่–โฮมสเตย์เพื่อนเปิ้ล (3 วัน 2 คืน)',
    dateLabel: '16 – 18 มกราคม 2570',
    dateIso: '2027-01-16T08:00:00+07:00',
    budget: 'ประมาณ 4,500 บาท/ท่าน (รวมรถตู้ VIP + ที่พัก)',
    pace: 'เดินชิลล์วัยเก๋า 🌿 (เน้นนั่งรถชมวิว คาเฟ่ และไหว้พระ)',
    hostName: 'เปิ้ล (ม.6.3) & นก (ม.6.5)',
    maxSeats: 20,
    lineGroupUrl: 'https://line.me/R/ti/g/chs35-trip-chiangmai',
    description: 'ชวนเพื่อนทุกห้องไปสูดอากาศหนาวแม่ริม พักโฮมสเตย์เพื่อนเปิ้ล จิบกาแฟ คุยกันยันดึกแบบไม่ต้องรีบตื่นเช้า!',
    paymentInfo: {
      bankName: 'ธนาคารกสิกรไทย (KBANK)',
      accountHolder: 'นางปิยะพร เลิศวิไล (เปิ้ล ม.6.3)',
      accountNo: '045-3-77219-8',
      promptpayId: '0852218890',
      amount: 1500,
      qrImageUrl: ''
    },
    joinedProfileIds: ['p-president', 'p-102', 'p-103', 'p-301', 'p-501', 'p-601', 'p-901']
  },
  {
    id: 'trip-2',
    title: 'ทริปในฝันหลังเกษียณ: ญี่ปุ่นใบไม้เปลี่ยนสี เกียวโต–โอซาก้า (6 วัน 4 คืน)',
    dateLabel: 'พฤศจิกายน 2570 (กำลังโหวตช่วงวัน)',
    dateIso: '2027-11-12T22:00:00+07:00',
    budget: 'ประมาณ 39,900 บาท/ท่าน (บินตรง รถบัสส่วนตัวไม่เดินไกล)',
    pace: 'สบายๆ ไม่เร่งรีบ 🍁 (มีเพื่อนแหม่ม 6/9 ช่วยดูโปรแกรม)',
    hostName: 'แหม่ม (ม.6.9) & ปุ๊ก (ม.6.7)',
    maxSeats: 30,
    lineGroupUrl: 'https://line.me/R/ti/g/chs35-trip-japan',
    description: 'จัดกรุ๊ปเหมาเฉพาะเพื่อน ฉ.ส. 35 และครอบครัว แช่ออนเซ็น ชมใบไม้แดง ถ่ายรูปสวยๆ เก็บไว้เป็นความทรงจำวัยเกษียณ',
    joinedProfileIds: ['p-103', 'p-201', 'p-501', 'p-502', 'p-701', 'p-901', 'p-1201']
  },
  {
    id: 'trip-3',
    title: 'ทริปไหว้พระ-ชมผ้าทอ สุโขทัย–พิษณุโลก (1 วันไปเช้าเย็นกลับ)',
    dateLabel: 'วันอาทิตย์ที่ 22 พฤศจิกายน 2569 (วันรุ่งขึ้นหลังงานเลี้ยงรุ่น)',
    dateIso: '2026-11-22T09:00:00+07:00',
    budget: 'แชร์ค่ารถ/อาหาร ~650 บาท/ท่าน',
    pace: 'เดินสบาย แวะถ่ายรูปตลอดทาง 📸',
    hostName: 'น้อย (ม.6.8) & หมวย (ม.6.12)',
    maxSeats: 24,
    lineGroupUrl: 'https://line.me/R/ti/g/chs35-trip-sukhothai',
    description: 'ต่อเนื่องจากคืนวันเลี้ยงรุ่น! พาเพื่อนต่างจังหวัดแวะไหว้พระพุทธชินราชและไปเที่ยวสวนเกษตรอินทรีย์ของเพื่อนน้อย 6/8',
    joinedProfileIds: ['p-president', 'p-801', 'p-103', 'p-401', 'p-1201']
  }
];

export const INITIAL_CARE_POSTS = [
  {
    id: 'care-1',
    category: 'shop',
    categoryLabel: '🛍️ เพื่อนช่วยเพื่อน / ฝากร้าน',
    title: 'โฮมสเตย์บ้านสวนแม่ริม เชียงใหม่ — เพื่อน ฉ.ส. 35 ลด 20% + ฟรีอาหารเช้า!',
    content: 'เพื่อนคนไหนขึ้นมาเที่ยวเชียงใหม่หรืออยากมานอนพักผ่อนเงียบๆ หลังเกษียณ แวะมาพักที่โฮมสเตย์ของเปิ้ล 6/3 ได้เลยนะ มีวิวภูเขาและกาแฟดริปชงให้ดื่มฟรีจ้า',
    authorName: 'เปิ้ล (ม.6.3)',
    contactInfo: 'LINE: apple_603 • โทร 085-221-8890',
    createdAt: '2 วันที่แล้ว',
    hearts: 26
  },
  {
    id: 'shop-demo-1',
    category: 'shop',
    categoryLabel: '🛍️ เพื่อนช่วยเพื่อน / ฝากร้าน',
    title: 'ขนมไทยโฮมเมด “บ้านตุ๊กตา”',
    shopType: '🍜 อาหาร ขนม เครื่องดื่ม',
    content: 'ทองหยิบ ทองหยอด ขนมชั้น ทำสดทุกเช้า รับจัดชุดงานบุญและของฝากผู้ใหญ่ สั่งล่วงหน้า 2 วันนะจ๊ะ',
    friendDeal: 'ลด 10% แค่บอกว่าอยู่ห้องไหน',
    province: 'กรุงเทพมหานคร',
    phone: '081-775-9921',
    lineId: 'tukta_601',
    pageUrl: '',
    contactInfo: '',
    authorId: 'p-103',
    authorName: 'ตุ๊กตา (ม.6.1)',
    createdAt: 'เมื่อวานนี้',
    hearts: 18
  },
  {
    id: 'shop-demo-2',
    category: 'shop',
    categoryLabel: '🛍️ เพื่อนช่วยเพื่อน / ฝากร้าน',
    title: 'กาแฟริมน่าน by นก',
    shopType: '🍜 อาหาร ขนม เครื่องดื่ม',
    content: 'กาแฟดริปกับเค้กมะพร้าว นั่งชมแม่น้ำน่าน มีห้องแอร์ให้เพื่อนมานั่งคุยกันยาวๆ',
    friendDeal: 'เพื่อนรุ่น 35 เติมกาแฟฟรี 1 แก้ว',
    province: 'พิษณุโลก',
    phone: '089-851-7744',
    lineId: 'nok_chs605',
    pageUrl: '',
    contactInfo: '',
    authorId: 'p-501',
    authorName: 'นก (ม.6.5)',
    createdAt: '3 วันที่แล้ว',
    hearts: 31
  },
  {
    id: 'care-2',
    category: 'milestone',
    categoryLabel: '🎉 ข่าวมงคล / ยินดีกับเพื่อน',
    title: 'ขอแสดงความยินดีกับ “เอ๋ 6/1” ได้รับรางวัลพยาบาลดีเด่นประจำปี!',
    content: 'ขอร่วมยินดีและภูมิใจกับเพื่อนคนเก่งของรุ่น ฉ.ส. 35 ด้วยนะ ขอให้สุขภาพแข็งแรง มีความสุขกับการทำงานและเตรียมเกษียณอย่างสดใสจ้า',
    authorName: 'ประธานรุ่น (ม.6.1)',
    contactInfo: '',
    createdAt: '3 วันที่แล้ว',
    hearts: 41
  },
  {
    id: 'care-3',
    category: 'care',
    categoryLabel: '💐 ส่งกำลังใจ / ข่าวห่วงใย',
    title: 'ส่งกำลังใจให้ “อ้อย 6/4” พักฟื้นหลังผ่าตัดเข่า ขอให้หายไวๆ นะเพื่อน',
    content: 'เพื่อนๆ สามารถกดส่งหัวใจหรือฝากข้อความให้กำลังใจอ้อยได้นะ จะได้กลับมาเดินชิลล์ไปทริปน่าน-เชียงใหม่ด้วยกันต้นปีหน้า!',
    authorName: 'เก๋ (ม.6.6)',
    contactInfo: 'LINE: oi_604',
    createdAt: '5 วันที่แล้ว',
    hearts: 33
  }
];

export const INITIAL_RALLIES = [
  {
    id: 'rally-1',
    type: 'merit',
    typeLabel: '🙏 งานบุญ / ผ้าป่าการศึกษา',
    title: 'ระดมพล ฉ.ส. 35 ร่วมทอดผ้าป่าสามัคคีเพื่อทุนการศึกษาน้องๆ โรงเรียนเฉลิมขวัญสตรี',
    dateLabel: 'วันอาทิตย์ที่ 14 มีนาคม 2570 • 09:00 น.',
    location: 'หอประชุมโรงเรียนเฉลิมขวัญสตรี จ.พิษณุโลก',
    targetVolunteers: 24,
    organizer: 'ประธานรุ่น (ม.6.1) & เจี๊ยบ (ม.6.2)',
    contactLine: 'chs35_president',
    description: 'ขอเชิญเพื่อนทั้ง 12 ห้องร่วมเป็นเจ้าภาพโรงทานและร่วมสมทบทุนการศึกษาให้น้องๆ ฉ.ส. ใครสะดวกมาช่วยหน้างานลงชื่ออาสาได้เลย หรือร่วมทำบุญตามกำลังศรัทธาครับ',
    paymentInfo: {
      bankName: 'ธนาคารกรุงไทย (KTB)',
      accountHolder: 'กองทุนผ้าป่าการศึกษา ฉ.ส. 35',
      accountNo: '601-0-88535-2',
      promptpayId: '0812345678',
      amount: 0,
      qrImageUrl: ''
    },
    volunteerIds: ['p-president', 'p-102', 'p-201', 'p-501', 'p-601', 'p-1201']
  },
  {
    id: 'rally-2',
    type: 'volunteer',
    typeLabel: '🤝 งานอาสา / ช่วยเหลือชุมชน',
    title: 'จิตอาสาวัยเก๋า ฉ.ส. 35 แพ็กถุงยังชีพและตรวจสุขภาพเบื้องต้นช่วยผู้สูงอายุ',
    dateLabel: 'วันเสาร์ที่ 10 เมษายน 2570 • 08:30 น.',
    location: 'ศาลาประชาคม อ.เมือง จ.พิษณุโลก',
    targetVolunteers: 15,
    organizer: 'หมอต้อม (ม.6.2) & เอ๋ (ม.6.1)',
    contactLine: 'dr_tom_chs35',
    description: 'ชวนเพื่อนๆ มาร่วมแพ็กถุงยังชีพและช่วยทีมเพื่อนหมอ-พยาบาล-เภสัช วัดความดันและแจกยาสามัญประจำบ้านให้คุณตาคุณยายในชุมชนครับ',
    paymentInfo: null,
    volunteerIds: ['p-202', 'p-102', 'p-601', 'p-301']
  }
];

export const INITIAL_MEETINGS = [
  {
    id: 'meet-1',
    scope: 'reps', // 'reps' = กรรมการ & ตัวแทน 12 ห้อง | 'all' = เพื่อนทั้งรุ่น ฉ.ส. 35
    scopeLabel: '🤝 ประชุมประธานรุ่น & ตัวแทน 12 ห้อง',
    title: 'ประชุมเตรียมจัดงานเลี้ยงรุ่น ฉ.ส. 35 (นัดเสาร์ 13 มี.ค. 2570 • สรุปเวลาและสถานที่)',
    dateLabel: 'วันอาทิตย์ที่ 17 มกราคม 2570 • 20:00 – 20:30 น.',
    dateIso: '2027-01-17T20:00:00+07:00',
    meetUrl: 'https://meet.google.com/new',
    agenda: '1. สรุปผลโหวตเวลาและสถานที่สำหรับวันเสาร์ที่ 13 มีนาคม 2570\n2. แนวทางแจ้งโอนเงินล่วงหน้าและช่วยเพื่อนที่ไม่ถนัดมือถือ\n3. เตรียมกิจกรรมหน้างานและวิดีโอวันวานปี 2535',
    minutesNote: 'รอสรุปมติหลังจบการประชุม (ประธานรุ่นสามารถเข้ามาบันทึกมติย้อนหลังตรงนี้ได้)',
    hostName: 'ประธานรุ่น ฉ.ส. 35',
    attendeeIds: ['p-president', 'p-102', 'p-201', 'p-501', 'p-1201']
  },
  {
    id: 'meet-2',
    scope: 'all',
    scopeLabel: '🥂 ไลฟ์ทักทายทั้งรุ่น & เพื่อนต่างแดน',
    title: 'เปิดกล้องจิบกาแฟ & ชนแก้วทักทายเพื่อน ฉ.ส. 35 ต่างจังหวัด/ต่างประเทศ',
    dateLabel: 'วันเลี้ยงรุ่น • เสาร์ที่ 13 มีนาคม 2570',
    dateIso: '2027-03-13T19:00:00+07:00',
    meetUrl: 'https://meet.google.com/new',
    agenda: 'เปิดกล้องขึ้นจอใหญ่ในงานเลี้ยงรุ่น เพื่อให้เพื่อนที่อยู่ต่างจังหวัดและต่างประเทศมาร่วมชนแก้วและถ่ายรูปรวมกับเพื่อนทั้ง 12 ห้อง!',
    minutesNote: '',
    hostName: 'ทีมประชาสัมพันธ์ ฉ.ส. 35',
    attendeeIds: ['p-president', 'p-103', 'p-301', 'p-901']
  }
];

export const REMINDER_TIMELINE = [
  { stage: 'ล่วงหน้า 30 วัน', channel: 'Google Calendar + อีเมล + LINE 12 ห้อง', action: 'เปิดโหวตสรุปวัน-สถานที่ และชวนลงทะเบียน Early Bird เพื่อล็อกจำนวนโต๊ะ' },
  { stage: 'ล่วงหน้า 14 วัน', channel: 'LINE ตัวแทนห้อง 12 ห้อง', action: 'ตัวแทนห้องคัดลอกรายชื่อ “ยังไม่ตอบ/ยังไม่โอน” กระตุ้นเพื่อนในห้อง + ช่วยกรอกแทนคนไม่ถนัด' },
  { stage: 'ล่วงหน้า 7 วัน', channel: 'อีเมลเตือนนัด + แจ้งเตือน .ics อัตโนมัติ', action: 'ส่งอีเมลพร้อมแผนที่ Google Maps ธีมแต่งกาย และเชิญเซฟบัตร E-Ticket' },
  { stage: 'ล่วงหน้า 1 วัน', channel: 'แจ้งเตือนปฏิทินมือถือ + LINE กลุ่ม', action: 'เตือน “พรุ่งนี้เจอกันนะเพื่อน ฉ.ส. 35!” พร้อมเบอร์ติดต่อประสานงานหน้างาน' },
  { stage: 'เช้าวันงาน (ก่อน 3 ชม.)', channel: 'แจ้งเตือนปฏิทินมือถือ', action: 'แจ้งเวลาลงทะเบียน 17:30 น. และขอให้ทุกคนเดินทางปลอดภัย' }
];

export const INITIAL_HEALTH_QA = [
  {
    id: 'qa-1',
    category: '🦴 ข้อเข่า & การออกกำลังกายวัย 50+',
    question: 'เพื่อนหมอ-พยาบาลช่วยแนะนำหน่อยจ้า ช่วงนี้ขึ้นบันไดเริ่มมีเสียงก๊อกแก๊กที่เข่า ควรออกกำลังกายแบบไหนดีเพื่อเตรียมไปทริปญี่ปุ่นปีหน้า?',
    authorName: 'ตุ๊กตา (ม.6.1)',
    createdAt: 'เมื่อวาน 10:20 น.',
    answers: [
      {
        id: 'ans-1',
        authorName: 'หมอต้อม (ม.6.2)',
        expertBadge: '🩺 อายุรแพทย์',
        text: 'แนะนำเน้นบริหารกล้ามเนื้อต้นขาด้านหน้า (นั่งเหยียดขาตรงเกร็งค้าง 10 วิ วันละ 20 ครั้ง) เดินเร็วพื้นราบ หรือว่ายน้ำครับ เลี่ยงการนั่งพับเพียบ/คุกเข่านานๆ และคุมน้ำหนัก รับรองเดินเที่ยวญี่ปุ่นสบายเลย!',
        createdAt: 'เมื่อวาน 11:05 น.'
      },
      {
        id: 'ans-2',
        authorName: 'เอ๋ (ม.6.1)',
        expertBadge: '🩺 พยาบาลวิชาชีพ',
        text: 'เสริมหมอต้อมค่ะ เลือกรองเท้าผ้าใบพื้นนุ่มซัพพอร์ตส้นเท้าดีๆ ช่วยลดแรงกระแทกเข่าได้เยอะมากเลยนะตุ๊กตา!',
        createdAt: 'เมื่อวาน 12:30 น.'
      }
    ]
  },
  {
    id: 'qa-2',
    category: '😴 การนอนหลับ & วิตามินวัยเตรียมเกษียณ',
    question: 'วัย 52–53 ปี ตื่นกลางดึกบ่อยแล้วหลับต่อยาก ควรกินวิตามินเสริมอะไรไหม หรือมีวิธีปรับการนอนแบบไม่ต้องพึ่งยา?',
    authorName: 'นก (ม.6.5)',
    createdAt: '2 วันที่แล้ว',
    answers: [
      {
        id: 'ans-3',
        authorName: 'เก๋ (ม.6.6)',
        expertBadge: '💊 เภสัชกร',
        text: 'ลองงดชา/กาแฟหลังบ่าย 2 โมง และวางมือถือล่วงหน้า 45 นาทีก่อนนอนค่ะ ถ้ารับประทานเสริมอาจลองแมกนีเซียมไกลซิเนตช่วงเย็น (ปรึกษาแพทย์ก่อนหากมีโรคไต) จะช่วยให้หลับลึกขึ้นโดยไม่ติดยาจ้า',
        createdAt: '2 วันที่แล้ว'
      }
    ]
  },
  {
    id: 'qa-3',
    category: '💰 เตรียมความพร้อมก่อนเกษียณ (สนุกๆ)',
    question: 'เพื่อนๆ ที่กำลังจะเกษียณในอีกไม่กี่ปี มีไอเดียทำกิจกรรมอดิเรกอะไรกันบ้าง มาแชร์กันหน่อยจ้า!',
    authorName: 'เปิ้ล (ม.6.3)',
    createdAt: '3 วันที่แล้ว',
    answers: [
      {
        id: 'ans-4',
        authorName: 'อ้อ (ม.6.5)',
        expertBadge: '',
        text: 'อ้อตั้งเป้า 3 อย่างค่ะ: 1) จัดทริปเที่ยวกับเพื่อน ฉ.ส. 35 ปีละ 2 ครั้ง 2) ปลูกผักสวนครัว 3) เรียนถ่ายรูปด้วยมือถือให้สวยขึ้น!',
        createdAt: '3 วันที่แล้ว'
      }
    ]
  }
];

export const THAI_REGIONS = [
  {
    id: 'north',
    name: '⛰️ ภาคเหนือ',
    provinces: [
      'พิษณุโลก', 'เชียงใหม่', 'เชียงราย', 'ลำปาง', 'ลำพูน', 'แพร่', 'น่าน', 'พะเยา', 'แม่ฮ่องสอน',
      'สุโขทัย', 'ตาก', 'อุตรดิตถ์', 'กำแพงเพชร', 'พิจิตร', 'เพชรบูรณ์', 'นครสวรรค์', 'อุทัยธานี'
    ]
  },
  {
    id: 'central',
    name: '🏙️ กทม. ปริมณฑล & ภาคกลาง',
    provinces: [
      'กรุงเทพมหานคร', 'นนทบุรี', 'ปทุมธานี', 'สมุทรปราการ', 'สมุทรสาคร', 'นครปฐม',
      'พระนครศรีอยุธยา', 'อ่างทอง', 'ลพบุรี', 'สิงห์บุรี', 'ชัยนาท', 'สระบุรี', 'นครนายก', 'สุพรรณบุรี', 'สมุทรสงคราม'
    ]
  },
  {
    id: 'northeast',
    name: '🌾 ภาคตะวันออกเฉียงเหนือ (อีสาน)',
    provinces: [
      'ขอนแก่น', 'นครราชสีมา', 'อุดรธานี', 'อุบลราชธานี', 'เชียงคาน / เลย', 'เลย', 'หนองคาย', 'หนองบัวลำภู',
      'บึงกาฬ', 'สกลนคร', 'นครพนม', 'มุกดาหาร', 'กาฬสินธุ์', 'มหาสารคาม', 'ร้อยเอ็ด', 'ยโสธร', 'อำนาจเจริญ',
      'ชัยภูมิ', 'บุรีรัมย์', 'สุรินทร์', 'ศรีสะเกษ'
    ]
  },
  {
    id: 'east',
    name: '🏖️ ภาคตะวันออก',
    provinces: ['ชลบุรี', 'ระยอง', 'จันทบุรี', 'ตราด', 'ฉะเชิงเทรา', 'ปราจีนบุรี', 'สระแก้ว']
  },
  {
    id: 'west',
    name: '🌿 ภาคตะวันตก',
    provinces: ['กาญจนบุรี', 'ราชบุรี', 'เพชรบุรี', 'ประจวบคีรีขันธ์']
  },
  {
    id: 'south',
    name: '🌊 ภาคใต้',
    provinces: [
      'ภูเก็ต', 'สุราษฎร์ธานี', 'สงขลา', 'กระบี่', 'พังงา', 'นครศรีธรรมราช', 'ตรัง',
      'ชุมพร', 'ระนอง', 'พัทลุง', 'สตูล', 'ปัตตานี', 'ยะลา', 'นราธิวาส'
    ]
  },
  {
    id: 'abroad',
    name: '🌍 ต่างประเทศ',
    provinces: ['ต่างประเทศ (อเมริกา/ยุโรป/เอเชีย/ออสเตรเลีย)']
  }
];

export function getRegionForProvince(provinceName) {
  const clean = String(provinceName || '').trim();
  for (const reg of THAI_REGIONS) {
    if (reg.provinces.some((p) => p === clean || clean.includes(p))) {
      return reg;
    }
  }
  return THAI_REGIONS[0]; // Default ภาคเหนือ
}
