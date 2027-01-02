/**
 * ฉ.ส. 35 — 🔮 หมอดูเซียมซีรุ่น 35 • 🏆 สุ่มฉายาเพื่อนเชิงบวก • 💌 AI ช่วยแต่งคำพูด
 * ทำงานฝั่งผู้ใช้ 100% ฟรี ไม่เสียค่า API รายเดือน และไม่แตะข้อมูลจริงของเพื่อน
 * ฉายาเพื่อนทุกอันออกแบบเป็นเชิงบวกน่ารัก ไม่เปรียบเทียบหรือทำให้ใครน้อยใจ
 */

const FORTUNES = [
  { num: 1, level: 'เฮงสุดๆ! ✨', color: 'เขียวมะนาว', hex: '#C6F135', topic: 'โชคลาภ & ข่าวดี', text: 'วันนี้ดวงเปิดรับข่าวดีเรื่องเงินและเรื่องเพื่อน อาจมีคนเก่าที่ไม่ได้คุยนานทักมาให้ยิ้มแก้มปริ อย่าลืมแวะดูแชทรวมนะ!', tip: 'ทักเพื่อนเก่าสัก 1 คน เสริมพลังบวกทั้งวัน' },
  { num: 2, level: 'ปังเกินต้าน! 💖', color: 'ชมพูสด', hex: '#FF70A6', topic: 'ความรัก & มิตรภาพ', text: 'เสน่ห์วัยเก๋ากำลังมาแรง! พูดอะไรก็มีแต่คนเอ็นดู ชวนเพื่อนคุยเรื่องสมัยเรียน ฉ.ส. จะได้หัวเราะจนลืมเวลา', tip: 'ส่งสติกเกอร์หรือหัวใจให้เพื่อนที่กำลังออนอยู่' },
  { num: 3, level: 'สบายใจทั้งวัน 🍀', color: 'ฟ้าใส', hex: '#70D6FF', topic: 'สุขภาพ & พลังใจ', text: 'ร่างกายเตือนให้พักสายตาจากมือถือบ้าง ดื่มน้ำอุ่นเยอะๆ ยืดเหยียดไหล่สัก 5 นาที แล้วความสดใสยุค 90 จะกลับมาเต็มร้อย', tip: 'เข้านอนไวขึ้น 30 นาที พรุ่งนี้หน้าเด็กขึ้นแน่นอน' },
  { num: 4, level: 'ดีมากกก! 🔥', color: 'เหลืองทอง', hex: '#FFD670', topic: 'การงาน & โอกาส', text: 'เรื่องที่ค้างคามานานกำลังจะคลี่คลายแบบคาดไม่ถึง มีผู้ใหญ่หรือเพื่อนรุ่นเดียวกันคอยช่วยเปิดทางให้สบายๆ', tip: 'ลุยงานสำคัญก่อนเที่ยง ดวงกำลังขึ้น' },
  { num: 5, level: 'โชคใหญ่ใกล้มา ✨', color: 'ส้มพีช', hex: '#FFB38A', topic: 'การเดินทาง & ท่องเที่ยว', text: 'ชีพจรลงเท้าแล้วจ้า! มีเกณฑ์ได้กินของอร่อยหรือนัดเจอเพื่อนสายเที่ยว เตรียมกล้องมือถือให้พร้อม รูปสวยรออยู่เพียบ', tip: 'ถ่ายรูปมุมสวยๆ มาฝากในมุมอวดภาพด้วยนะ' },
  { num: 6, level: 'ละมุนใจสุดๆ 🌸', color: 'ม่วงพาสเทล', hex: '#D8B4FE', topic: 'ความทรงจำดีๆ', text: 'วันนี้จะนึกถึงเพลงยุค 90 หรือเรื่องขำๆ ในห้องเรียนขึ้นมาเอง เปิดฟังเพลงเก่าๆ สักเพลงแล้วใจจะเบาเหมือนอายุ 18', tip: 'แวะไปโหวตเพลงประจำรุ่นในหน้าโหวต' },
  { num: 7, level: 'รวยน้ำใจ รวยสุข 💛', color: 'ครีมทอง', hex: '#FDE68A', topic: 'ครอบครัว & บ้าน', text: 'บรรยากาศรอบตัวอบอุ่นเป็นพิเศษ คำพูดดีๆ ที่ให้คนใกล้ตัวจะสะท้อนกลับมาเป็นข่าวดีใหญ่ในไม่ช้า', tip: 'ยิ้มให้ตัวเองหน้ากระจก 1 ครั้งก่อนออกจากบ้าน' },
  { num: 8, level: 'ดวงเด่นมาก! 🌟', color: 'แดงมงคล', hex: '#FF8FA3', topic: 'งานเลี้ยงรุ่น & สังคม', text: 'ดาวสังคมส่องสว่าง! ไม่ว่าจะไปห้องแชทไหนก็มีแต่คนทัก ระวังจะโดนเพื่อนชวนเม้าท์จนวางมือถือไม่ลง', tip: 'แวะไปแซวเพื่อนในห้องเรียนเก่าสักหน่อย' },
  { num: 9, level: 'เฮงแบบเงียบๆ 💎', color: 'เขียวมิ้นต์', hex: '#86EFAC', topic: 'การเงิน & แผนการ', text: 'คิดเรื่องเก็บออมหรือลงทุนเล็กๆ จะลงตัวดีมาก ไม่ต้องรีบร้อน ค่อยๆ ไปตามจังหวะของตัวเองแล้วจะคุ้มสุดๆ', tip: 'ตรวจเช็กของที่อยากได้ก่อนกดซื้อ 1 คืน' },
  { num: 10, level: 'ฟีลกู้ด 100% 🌈', color: 'ฟ้าทะเล', hex: '#67E8F9', topic: 'มิตรภาพ & เสียงหัวเราะ', text: 'วันนี้เหมาะมากกับการปล่อยวางเรื่องเล็กๆ น้อยๆ คุยกับเพื่อนสายฮาในรุ่นสัก 5 นาที รับรองความเครียดหายวับ', tip: 'กดสุ่มฉายาเพื่อนส่งไปแซวในกลุ่มห้อง' },
  { num: 11, level: 'ปังทั้งกายทั้งใจ 🦋', color: 'เขียวอ่อน', hex: '#BEF264', topic: 'สุขภาพ & ความสุข', text: 'พลังงานบวกกำลังล้นเหลือ ลองทำเมนูโปรดหรือเดินรับลมช่วงเย็น จะได้ไอเดียดีๆ เรื่องงานหรือทริปต่อไป', tip: 'ลดหวานนิดนึงวันนี้ เพื่อสุขภาพยาวๆ วัยเก๋า' },
  { num: 12, level: 'ข่าวดีมาเคาะประตู 🎁', color: 'ทองอร่าม', hex: '#FACC15', topic: 'เรื่องเซอร์ไพรส์', text: 'มีโอกาสได้รับข้อความหรือของฝากน่ารักๆ จากคนที่ไม่คิดว่าจะนึกถึงกัน เปิดใจรับความสุขเล็กๆ รอบตัวได้เลย', tip: 'เช็กกล่องจดหมายส่วนตัวในบัญชีของฉันด้วยนะ' },
  { num: 13, level: 'ใจเย็นแล้วจะปัง 🌿', color: 'เขียวหยก', hex: '#6EE7B7', topic: 'สติ & การตัดสินใจ', text: 'หากมีเรื่องให้ต้องเลือก อย่าเพิ่งรีบตอบทันที ให้เวลาตัวเองจิบชากาแฟสักพัก แล้วคำตอบที่ดีที่สุดจะผุดขึ้นมาเอง', tip: 'ปรึกษาเพื่อนสนิทในรุ่นได้เสมอ ไม่ต้องแบกคนเดียว' },
  { num: 14, level: 'ดาวรุ่งตลอดกาล 🎬', color: 'ชมพูพีช', hex: '#F9A8D4', topic: 'ความมั่นใจ & เสน่ห์', text: 'วันนี้ถ่ายรูปมุมไหนก็ขึ้นกล้อง! ถ้ามีรูปสวยๆ หรือรูปสมัยเรียนในมือถือ อย่าเก็บไว้ดูคนเดียว เอามาอวดเพื่อนๆ กัน', tip: 'ลงภาพสัก 1 ใบในมุมอวดภาพ เรียกเสียงกรี๊ดแน่นอน' }
];

const AWARDS = [
  { title: 'สวยตลอดกาล ดาวเด่นย้อนวัย', emoji: '✨', desc: 'กาลเวลาทำอะไรไม่ได้จริงๆ เจอทีไรสดใสเหมือนสมัยเรียน ฉ.ส.!' },
  { title: 'รอยยิ้มประจำรุ่น เห็นแล้วใจฟู', emoji: '💖', desc: 'แค่เห็นชื่อหรือรูปก็รู้สึกอารมณ์ดีขึ้นมาเลย พลังบวกเต็มร้อย!' },
  { title: 'สายฮาตัวแม่ คุยทีไรขำไม่หยุด', emoji: '😂', desc: 'วงสนทนาไหนมีเพื่อนคนนี้ รับรองบรรยากาศคึกคักไม่มีกร่อย!' },
  { title: 'เจ้าแม่จัดทริป นัดที่ไหนไปที่นั่น', emoji: '✈️', desc: 'พลังเที่ยวไม่เคยแผ่ว ชวนเพื่อนรวมตัวทีไรสำเร็จทุกที!' },
  { title: 'ความจำเทพ จำชื่อครูและเพื่อนแม่นสุดๆ', emoji: '🧠', desc: 'คลังข้อมูลมีชีวิตของรุ่น 35 ใครจำห้องไม่ได้ต้องมาถามคนนี้!' },
  { title: 'เสียงหวานประจำรุ่น ไมค์ทองคำรออยู่', emoji: '🎤', desc: 'วันเลี้ยงรุ่นต้องได้ขึ้นเวทีร้องเพลงยุค 90 ให้เพื่อนกรี๊ด!' },
  { title: 'สายบุญพลังบวก แจกความสุขทั่วห้อง', emoji: '🙏', desc: 'จิตใจอ่อนโยนและส่งต่อแต่คำพูดดีๆ ให้เพื่อนเสมอ' },
  { title: 'เพื่อนแท้ไม่ทิ้งกัน กาลเวลาเปลี่ยนแต่ใจเหมือนเดิม', emoji: '🌟', desc: 'ห่างกันกี่ปี พอกลับมาคุยก็ยังต่อกันติดเหมือนเพิ่งเจอกันเมื่อวาน!' },
  { title: 'แฟชั่นนิสต้าตัวจริง แต่งตัวมุมไหนก็ปัง', emoji: '🕶️', desc: 'คุมโทนสวยเท่ไม่เคยตกเทรนด์ ยิ่งรุ่นใหญ่ยิ่งดูดีมีสไตล์!' },
  { title: 'เจ้าแห่งของอร่อย แนะนำร้านไหนก็เด็ด', emoji: '🍜', desc: 'คู่มือชี้เป้าร้านเด็ดของรุ่น หิวเมื่อไหร่ทักถามได้เลย!' },
  { title: 'นักเล่าเรื่องในตำนาน เม้าท์ได้ยันเช้า', emoji: '📖', desc: 'เก็บวีรกรรมสมัยเรียนไว้ครบ เล่าทีไรเพื่อนขำจนน้ำตาไหล!' },
  { title: 'พลังใจเกินร้อย เป็นที่ปรึกษาที่อบอุ่น', emoji: '🌈', desc: 'คุยด้วยแล้วสบายใจ ให้กำลังใจเพื่อนได้เก่งสุดๆ!' },
  { title: 'ดาวเต้นหน้าเวที เพลงขึ้นเมื่อไหร่ต้องลุก', emoji: '💃', desc: 'เตรียมเพลงยุค 90 ไว้ให้พร้อม คนนี้แหละที่จะเปิดฟลอร์!' },
  { title: 'สายช้อปสายเปย์ แค่เห็นโปรก็ใจอ่อน', emoji: '🛍️', desc: 'แต่ที่ชอบที่สุดคือเลี้ยงขนมและแชร์ความสุขให้เพื่อนๆ!' }
];

const CAPTIONS = {
  photo: {
    warm: [
      'คิดถึงเพื่อน ฉ.ส. 35 ทุกคนเลยค่ะ เห็นภาพนี้แล้วใจฟูมาก ดีใจที่ได้กลับมาเจอกันอีกนะ 💕',
      'กี่ปีผ่านไป รอยยิ้มและมิตรภาพของพวกเราก็ยังอบอุ่นเหมือนเดิมเสมอ 🌟',
      'เก็บภาพความทรงจำดีๆ ไว้ดูด้วยกัน ใครเห็นรูปนี้แวะมาทักทายกันหน่อยนะคะ 💖'
    ],
    funny: [
      'ขอลงรูปนี้ก่อนเลยค่ะ ใครจำได้ว่าวันนั้นเกิดอะไรขึ้น แวะมารายงานตัวใต้ภาพด่วน! 😂',
      'อายุเป็นเพียงตัวเลข ส่วนความสวยความซ่ายังเท่าเดิมตอน ม.6 เลยจ้า ✨',
      'ห้ามซูมดูริ้วรอยนะคะ ให้ดูแค่มิตรภาพและความหน้าเด็กของรุ่น 35 พอ! 🤪'
    ],
    retro: [
      'ย้อนวัยกลับไปปี 2535 อีกครั้ง คิดถึงเสียงกริ่งโรงเรียนกับเพื่อนข้างโต๊ะที่สุดเลย 🕰️',
      'เห็นรูปนี้แล้วเพลงยุค 90 ลอยมาในหัวเลย ใครจำเพลงประจำแก๊งเราได้บ้าง 🎵',
      'ความทรงจำสมัยเฉลิมขวัญฯ ยังชัดเหมือนเพิ่งเกิดขึ้นเมื่อวานเลยนะเพื่อนๆ 💙'
    ]
  },
  birthday: {
    warm: [
      'สุขสันต์วันเกิดนะคะเพื่อนรัก ขอให้สุขภาพแข็งแรง ใจสบาย มีความสุขล้นๆ ตลอดปีเลยค่ะ 🎂💖',
      'ขอให้ปีนี้เป็นปีที่ดีที่สุด มีแต่เรื่องให้ยิ้ม และได้เจอกันในงานเลี้ยงรุ่นนะเพื่อน! ✨',
      'โตไปด้วยกัน ดูแลสุขภาพไปด้วยกันนะคะ สุขสันต์วันเกิดจ้า เพื่อน ฉ.ส. 35 🎁'
    ],
    funny: [
      'HBD จ้า! ขอให้รวยกว่าเมื่อวาน สวยกว่าเมื่อกี้ และเข่าดีตลอดปีไม่มีเสียงก๊อบแก๊บนะ! 😂🎂',
      'สุขสันต์วันเกิดเพื่อนรุ่น 35 ปีนี้ไม่ต้องนับอายุแล้ว นับแค่ความสุขกับของอร่อยพอนะ! 🎉',
      'ขอให้กินอะไรก็ไม่อ้วน นอนหลับสบาย ตื่นมาสวยปิ๊งเหมือนตอนสอบเสร็จ ม.6 เลยจ้า! ✨'
    ],
    retro: [
      'สุขสันต์วันเกิดนะเพื่อน! คิดถึงวันที่เคยแซวกันในห้องเรียนเลย ปีนี้ขอให้ปังเหมือนสมัยเรียนนะ 🎀',
      'HBD ย้อนวัย 2535 ขอให้มิตรภาพของพวกเราอยู่ด้วยกันไปนานๆ จนผมขาวเลยนะเพื่อน 💕',
      'ขอให้ชีวิตสดใสเหมือนยุคเทปคาสเซ็ตและวันกีฬาสี ฉ.ส. เลยจ้า สุขสันต์วันเกิดนะ! 🎶'
    ]
  },
  invite: {
    warm: [
      'เพื่อนๆ ฉ.ส. 35 แวะเข้ามาทักทายกันในแอพหน่อยนะ คิดถึงทุกคนมากเลย เข้ามาแล้วเก็บภาพเก่าๆ มาฝากกันได้ค่ะ 💕',
      'บ้านกลาง ฉ.ส. 35 เปิดแล้วจ้า เข้ามาอัปเดตข่าวคราว ดูรูปเพื่อนทั้ง 12 ห้อง และคุยกันให้หายคิดถึงนะคะ ✨'
    ],
    funny: [
      'รวมพล ฉ.ส. 35 ด่วน! ใครยังไม่เข้าแอพ เดี๋ยวเพื่อนห้องอื่นแซงยอดนะ แวะมาเม้าท์มาเล่นบิงโกกันจ้า 😂',
      'เข้าแอพมาเช็กชื่อกันหน่อยเพื่อน อยากรู้ว่าใครยังจำชื่อเล่นกันได้แม่นบ้าง! เข้ามาแล้วทักในแชทรวมเลยนะ 🔥'
    ],
    retro: [
      'สบายดีหรือเปล่า? เพื่อนๆ รุ่น 2535 มารวมตัวกันที่บ้านกลาง ฉ.ส. 35 แล้วนะ แวะมาย้อนวัยกันค่ะ 🕰️',
      'คิดถึงบรรยากาศใต้ร่มพญาสัตบรรณจัง แวะเข้ามาพูดคุยและทายชื่อเล่นเพื่อนในแอพด้วยกันนะคะ 💖'
    ]
  },
  chat: {
    warm: [
      'สวัสดีทุกคนค่ะ วันนี้อากาศดี ขอให้เพื่อน ฉ.ส. 35 ทุกคนทำงานราบรื่น สุขภาพแข็งแรงนะคะ 🌸',
      'แวะมาส่งกำลังใจให้เพื่อนๆ ทุกห้องค่ะ วันไหนเหนื่อยก็แวะมาคุยกันตรงนี้นะ 💖'
    ],
    funny: [
      'สวัสดีจ้า! มื้อเที่ยงนี้กินอะไรดี ใครมีร้านเด็ดมาป้ายยาในแชทรวมหน่อยเร็ว 😂',
      'รายงานตัวค่ะ! ใครแอบส่องแชทอยู่โผล่มาทักกันสัก 1 ประโยคเร็ว จะได้ไม่เหงา 😜'
    ],
    retro: [
      'สบายดีหรือเปล่าเพื่อนๆ วันนี้ใครฟังเพลงเก่าๆ ยุค 90 อยู่บ้าง แชร์ชื่อเพลงกันหน่อย 🎵',
      'อยู่ๆ ก็นึกถึงร้านก๋วยเตี๋ยวกับขนมหน้าโรงเรียนเลย ใครจำร้านโปรดตอน ม.6 ได้บ้างคะ 🍜'
    ]
  }
};

const CSS = `
.fo-card{position:relative;margin-top:16px;padding:15px 15px 14px;border:2.5px solid #111;border-radius:24px;background:linear-gradient(135deg,#F3E8FF 0%,#FFFDF5 52%,#FEF08A 100%);box-shadow:5px 5px 0 #111;color:#111;min-width:0;max-width:100%;box-sizing:border-box}
.fo-ribbon{position:absolute;top:-11px;right:14px;background:#111;color:#C6F135;border:2px solid #111;border-radius:999px;padding:2px 11px;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.73rem;font-weight:800;transform:rotate(-2deg);box-shadow:2px 2px 0 #FF70A6}
.fo-head h2{margin:0;font-family:'Sriracha','Mitr',cursive !important;font-size:clamp(1.2rem,4.5vw,1.48rem);color:#111 !important;line-height:1.2}
.fo-head p{margin:3px 0 11px;font-size:.86rem;font-weight:600;color:#333 !important;line-height:1.35}
.fo-grid{display:grid;grid-template-columns:1fr;gap:8px}
@media (min-width:560px){.fo-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.fo-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:46px;padding:8px 10px;border:2px solid #111;border-radius:16px;font-family:'Mitr','Anuphan',sans-serif;font-size:.9rem;font-weight:700;color:#111;cursor:pointer;box-shadow:3px 3px 0 #111;transition:transform .1s ease,box-shadow .1s ease}
.fo-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.fo-b1{background:#FFD670}.fo-b2{background:#FF9EC5}.fo-b3{background:#70D6FF}
@keyframes foShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-10deg)}40%{transform:rotate(10deg)}60%{transform:rotate(-7deg)}80%{transform:rotate(7deg)}}
.fo-shaking{display:inline-block;animation:foShake .55s ease}
`;
function ensureCss() {
  if (!document.getElementById('funOracleCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="funOracleCss">${CSS}</style>`);
  }
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const dailyIndex = (seedStr, len) => {
  const day = new Date().toISOString().slice(0, 10);
  let h = 2166136261;
  for (const ch of `${day}:${seedStr}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return Math.abs(h) % len;
};

export function renderFunOracleCard() {
  ensureCss();
  return `
    <section id="funOracleCard" class="fo-card" aria-label="หมอดูและเกม AI รุ่น 35">
      <span class="fo-ribbon">AI FUN • FREE</span>
      <div class="fo-head">
        <h2>✨ หมอดู &amp; เกม AI รุ่น 35</h2>
        <p>เล่นสนุกๆ ย้อนวัยสายฮา เซียมซีรายวัน สุ่มฉายาเชิงบวก และช่วยคิดแคปชันฟรี!</p>
      </div>
      <div class="fo-grid">
        <button type="button" class="fo-btn fo-b1" id="foSiamBtn">🎋 เขย่าเซียมซีวันนี้</button>
        <button type="button" class="fo-btn fo-b2" id="foAwardBtn">🏆 สุ่มฉายาเพื่อน</button>
        <button type="button" class="fo-btn fo-b3" id="foCapBtn">💌 AI ช่วยแต่งคำพูด</button>
      </div>
    </section>`;
}

export function openSiamSiModal(ctx, forceRandom = false) {
  ensureCss();
  const me = ctx.me || { id: 'guest', nickname: 'เพื่อน ฉ.ส. 35' };
  const f = forceRandom ? pick(FORTUNES) : FORTUNES[dailyIndex(me.id || me.nickname || 'chs35', FORTUNES.length)];
  const shareText = `🔮 ใบเซียมซี ฉ.ส. 35 หมายเลข ${f.num} (${f.level})\nเรื่องเด่น: ${f.topic}\n"${f.text}"\nสีมงคล: ${f.color} ✨\nลองมาเขย่าเซียมซีกันในแอพ ฉ.ส. 35 นะ!\n${location.origin}${location.pathname}?openExternalBrowser=1`;
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">🔮 เซียมซีรุ่น 35</h3>
      <button type="button" class="icon-circle-btn" id="foClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <div style="text-align:center;padding:16px 14px;border-radius:18px;background:#FFFDF5;background-image:linear-gradient(155deg,#FFF3B0 0%,#FFE4EE 100%);border:2.5px solid #111;color:#111;box-shadow:4px 4px 0 #111;">
      <div class="fo-shaking" style="font-size:2.4rem;line-height:1;">🎋</div>
      <div style="margin-top:6px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:1.15rem;">ใบที่ ${f.num} • ${ctx.esc(f.level)}</div>
      <div style="margin-top:4px;display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:#fff;border:1.5px solid #111;font-size:.8rem;font-weight:700;">
        <span style="width:12px;height:12px;border-radius:50%;background:${f.hex};border:1px solid #111;display:inline-block;"></span>
        สีมงคล: ${ctx.esc(f.color)} • ${ctx.esc(f.topic)}
      </div>
      <p style="margin:12px 0 8px;font-size:1rem;font-weight:600;line-height:1.55;color:#111;">${ctx.esc(f.text)}</p>
      <div style="padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.78);font-size:.86rem;font-weight:700;color:#111;">💡 ทริคเสริมเฮง: ${ctx.esc(f.tip)}</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
      <button type="button" class="btn btn-primary" id="foSiamAgain" style="flex:1 1 140px;">🎲 เขย่าถามอีกครั้ง</button>
      <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 140px;">💬 แชร์เข้า LINE</a>
    </div>
    <p style="margin:10px 0 0;font-size:.76rem;color:var(--ink-muted);text-align:center;">*ทำนายเพื่อความบันเทิงและรอยยิ้มในรุ่น ฉ.ส. 35 ค่ะ</p>
  `);
  document.getElementById('foClose').onclick = ctx.closeModal;
  document.getElementById('foSiamAgain').onclick = () => openSiamSiModal(ctx, true);
}

export function openFriendAwardModal(ctx, prevId = '') {
  ensureCss();
  const pool = (ctx.profiles || []).filter((p) => p && p.id !== 'guest' && p.nickname);
  const candidates = pool.length > 1 ? pool.filter((p) => p.id !== prevId) : pool;
  const friend = candidates.length ? pick(candidates) : { id: 'demo', nickname: 'เพื่อน ฉ.ส. 35', roomId: 0 };
  const award = pick(AWARDS);
  const roomLabel = Number(friend.roomId) ? ctx.roomCode(friend.roomId) : 'ฉ.ส. 35';
  const shareText = `🏆 รางวัลสุ่มความน่ารัก ฉ.ส. 35 ประจำวันนี้!\n${award.emoji} “${award.title}”\nขอมอบให้: ${friend.nickname} (${roomLabel})\n${award.desc}\nมาสุ่มฉายาแซวเพื่อนในแอพกันนะ!\n${location.origin}${location.pathname}?openExternalBrowser=1`;
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">🏆 สุ่มฉายาเพื่อนเชิงบวก</h3>
      <button type="button" class="icon-circle-btn" id="foClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <div style="text-align:center;padding:18px 14px;border-radius:18px;background:linear-gradient(155deg,#E0F2FE 0%,#FCE7F3 100%);border:2.5px solid #111;color:#111;box-shadow:4px 4px 0 #111;">
      <div class="fo-shaking" style="font-size:2.6rem;line-height:1;">${award.emoji}</div>
      <div style="margin-top:8px;font-size:.82rem;font-weight:800;letter-spacing:.03em;text-transform:uppercase;color:#444;">รางวัลประจำวันนี้</div>
      <div style="margin-top:2px;font-family:'Sriracha','Mitr',cursive;font-size:1.35rem;line-height:1.25;color:#111;">“${ctx.esc(award.title)}”</div>
      <div style="margin:12px auto 6px;display:inline-block;padding:6px 16px;border-radius:999px;background:#C6F135;border:2px solid #111;font-weight:800;font-size:1.05rem;color:#111;">${ctx.esc(friend.nickname)} • ${ctx.esc(roomLabel)}</div>
      <p style="margin:8px 0 0;font-size:.94rem;font-weight:600;line-height:1.5;color:#111;">${ctx.esc(award.desc)}</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
      <button type="button" class="btn btn-primary" id="foAwardAgain" style="flex:1 1 140px;">🎲 สุ่มเพื่อนคนต่อไป</button>
      <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 140px;">💬 แชร์ไปแซวใน LINE</a>
    </div>
    <p style="margin:10px 0 0;font-size:.76rem;color:var(--ink-muted);text-align:center;">*ทุกฉายาเป็นคำชมเชิงบวก สุ่มสนุกๆ ให้เพื่อนทั้งรุ่นยิ้มไปด้วยกันค่ะ</p>
  `);
  document.getElementById('foClose').onclick = ctx.closeModal;
  document.getElementById('foAwardAgain').onclick = () => openFriendAwardModal(ctx, friend.id);
}

export function openCaptionAiModal(ctx) {
  ensureCss();
  let kind = 'photo';
  let tone = 'warm';
  let current = pick(CAPTIONS[kind][tone]);
  const renderBody = () => {
    const out = document.getElementById('foCapOut');
    if (out) out.value = current;
  };
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">💌 AI ช่วยแต่งคำพูด</h3>
      <button type="button" class="icon-circle-btn" id="foClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <label style="font-weight:700;font-size:.9rem;">โอกาสที่อยากโพสต์
        <select class="input" id="foCapKind" style="margin-top:4px;">
          <option value="photo">📸 แคปชันอวดภาพ</option>
          <option value="birthday">🎂 อวยพรวันเกิดเพื่อน</option>
          <option value="invite">📣 ชวนเพื่อนเข้าแอพ</option>
          <option value="chat">💬 ทักทายเปิดวงแชทรวม</option>
        </select>
      </label>
      <label style="font-weight:700;font-size:.9rem;">โทนภาษา
        <select class="input" id="foCapTone" style="margin-top:4px;">
          <option value="warm">💕 อบอุ่น ซึ้งกินใจ</option>
          <option value="funny">😂 สายฮา ขี้เล่น</option>
          <option value="retro">🕰️ ย้อนวัยปี 2535</option>
        </select>
      </label>
      <textarea id="foCapOut" class="input" rows="4" aria-label="ข้อความที่ AI แต่งให้"></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-outline" id="foCapGen" style="flex:1 1 130px;">🔄 คิดประโยคใหม่</button>
        <button type="button" class="btn btn-primary" id="foCapCopy" style="flex:1 1 130px;">📋 คัดลอกคำพูด</button>
      </div>
    </div>
  `);
  renderBody();
  document.getElementById('foClose').onclick = ctx.closeModal;
  const regen = () => {
    const list = CAPTIONS[kind][tone];
    const others = list.length > 1 ? list.filter((x) => x !== current) : list;
    current = pick(others);
    renderBody();
  };
  document.getElementById('foCapKind').onchange = (e) => { kind = e.target.value; regen(); };
  document.getElementById('foCapTone').onchange = (e) => { tone = e.target.value; regen(); };
  document.getElementById('foCapGen').onclick = regen;
  document.getElementById('foCapCopy').onclick = async () => {
    const txt = document.getElementById('foCapOut').value;
    try {
      await navigator.clipboard.writeText(txt);
      ctx.toast('คัดลอกแล้ว! นำไปวางโพสต์ได้เลยค่ะ ✨');
    } catch {
      document.getElementById('foCapOut').select();
      ctx.toast('กดค้างที่ข้อความแล้วเลือก “คัดลอก” ได้เลยค่ะ');
    }
  };
}

export function bindFunOracleCard(ctx) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('foSiamBtn', () => openSiamSiModal(ctx, false));
  on('foAwardBtn', () => openFriendAwardModal(ctx));
  on('foCapBtn', () => openCaptionAiModal(ctx));
}
