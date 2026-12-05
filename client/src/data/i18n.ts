// Bilingual (VI default / EN) UI copy, topics, spreads and helpers.
// Every user-facing string in the app comes from here.

export type Lang = "vi" | "en";
export type TopicId = "love" | "work" | "money" | "self" | "decisions" | "daily";
export type SpreadId =
  | "one"
  | "past-present-future"
  | "situation-action-outcome"
  | "love"
  | "celtic-cross";

export interface Topic {
  id: TopicId;
  vi: string;
  en: string;
  hintVi: string;
  hintEn: string;
  frameVi: string;
  frameEn: string;
}

export const TOPICS: Topic[] = [
  {
    id: "love",
    vi: "Tình yêu",
    en: "Love",
    hintVi: "Chuyện trái tim và người thương",
    hintEn: "Matters of the heart",
    frameVi: "Trong chuyện tình cảm này",
    frameEn: "In this matter of the heart",
  },
  {
    id: "work",
    vi: "Công việc",
    en: "Work & Career",
    hintVi: "Sự nghiệp, dự án, đồng nghiệp",
    hintEn: "Career, projects, colleagues",
    frameVi: "Trên con đường sự nghiệp",
    frameEn: "On your career path",
  },
  {
    id: "money",
    vi: "Tiền bạc",
    en: "Money",
    hintVi: "Tài chính, đầu tư, chi tiêu",
    hintEn: "Finances, investment, spending",
    frameVi: "Trong dòng chảy tài chính của bạn",
    frameEn: "In your financial flow",
  },
  {
    id: "self",
    vi: "Bản thân",
    en: "Self",
    hintVi: "Hiểu mình, chữa lành, trưởng thành",
    hintEn: "Self-knowledge, healing, growth",
    frameVi: "Trên hành trình hiểu chính mình",
    frameEn: "On your journey of self-discovery",
  },
  {
    id: "decisions",
    vi: "Quyết định",
    en: "Decisions",
    hintVi: "Đang phân vân giữa các lựa chọn",
    hintEn: "Weighing a choice",
    frameVi: "Trước quyết định đang chờ bạn",
    frameEn: "Before the decision awaiting you",
  },
  {
    id: "daily",
    vi: "Vận ngày",
    en: "Daily Fortune",
    hintVi: "Năng lượng và lời nhắn cho hôm nay",
    hintEn: "Today's energy and message",
    frameVi: "Trong vận trình hôm nay",
    frameEn: "In today's fortune",
  },
];

export interface Spread {
  id: SpreadId;
  vi: string;
  en: string;
  descVi: string;
  descEn: string;
  positions: { vi: string; en: string }[];
}

export const SPREADS: Spread[] = [
  {
    id: "one",
    vi: "1 lá — Lời nhắn trọng tâm",
    en: "1 card — Core message",
    descVi: "Một lá duy nhất, một lời nhắn rõ ràng.",
    descEn: "A single card, one clear message.",
    positions: [{ vi: "Lời nhắn trọng tâm", en: "Core message" }],
  },
  {
    id: "past-present-future",
    vi: "3 lá — Quá khứ · Hiện tại · Tương lai",
    en: "3 cards — Past · Present · Future",
    descVi: "Nhìn dòng chảy thời gian của vấn đề.",
    descEn: "See the flow of time through your question.",
    positions: [
      { vi: "Quá khứ", en: "Past" },
      { vi: "Hiện tại", en: "Present" },
      { vi: "Tương lai", en: "Future" },
    ],
  },
  {
    id: "situation-action-outcome",
    vi: "3 lá — Tình huống · Hành động · Kết quả",
    en: "3 cards — Situation · Action · Outcome",
    descVi: "Thực trạng, điều nên làm, và điều sẽ đến.",
    descEn: "Where things stand, what to do, what follows.",
    positions: [
      { vi: "Tình huống", en: "Situation" },
      { vi: "Hành động", en: "Action" },
      { vi: "Kết quả", en: "Outcome" },
    ],
  },
  {
    id: "love",
    vi: "Trải bài tình yêu — 4 lá",
    en: "Love spread — 4 cards",
    descVi: "Bạn, người ấy, sợi dây giữa hai người, và lời khuyên.",
    descEn: "You, them, the bond between you, and advice.",
    positions: [
      { vi: "Bạn", en: "You" },
      { vi: "Người ấy", en: "Them" },
      { vi: "Mối liên kết", en: "The connection" },
      { vi: "Lời khuyên", en: "Advice" },
    ],
  },
  {
    id: "celtic-cross",
    vi: "Celtic Cross — 10 lá",
    en: "Celtic Cross — 10 cards",
    descVi: "Trải bài kinh điển, nhìn sâu toàn cảnh vấn đề.",
    descEn: "The classic deep-dive into the whole situation.",
    positions: [
      { vi: "Hiện tại", en: "The present" },
      { vi: "Thử thách", en: "The challenge" },
      { vi: "Nền tảng", en: "The foundation" },
      { vi: "Quá khứ gần", en: "Recent past" },
      { vi: "Mong muốn", en: "What you hope for" },
      { vi: "Tương lai gần", en: "Near future" },
      { vi: "Thái độ của bạn", en: "Your attitude" },
      { vi: "Ảnh hưởng bên ngoài", en: "Outside influences" },
      { vi: "Hy vọng & nỗi sợ", en: "Hopes & fears" },
      { vi: "Kết quả", en: "Outcome" },
    ],
  },
];

export const STR = {
  greeting: { vi: "Chào mừng bạn đến với Serenitas Tarot", en: "Welcome to Serenitas Tarot" },
  tagline: {
    vi: "Huyền nguyệt khai tâm, bài khai vận mệnh.",
    en: "The mystic moon opens the heart, the cards reveal destiny.",
  },
  start: { vi: "Bắt đầu", en: "Begin" },
  cardOfDay: { vi: "Lá bài hôm nay", en: "Card of the Day" },
  tapToReveal: { vi: "Chạm để lật lá bài của hôm nay", en: "Tap to reveal today's card" },
  upright: { vi: "Xuôi", en: "Upright" },
  reversed: { vi: "Ngược", en: "Reversed" },
  adminLink: { vi: "Trang quản trị", en: "Admin" },
  muteLabel: { vi: "Tắt âm thanh", en: "Mute sound" },
  unmuteLabel: { vi: "Bật âm thanh", en: "Unmute sound" },
  soundOnLabel: { vi: "Đang bật tiếng", en: "Sound on" },
  soundOffLabel: { vi: "Đang tắt tiếng", en: "Sound off" },
  back: { vi: "Quay lại", en: "Back" },
  continue: { vi: "Tiếp tục", en: "Continue" },
  // Step 2 — profile
  profileTitle: { vi: "Giới thiệu một chút về bạn", en: "Tell us a little about you" },
  profileSub: {
    vi: "Để lời giải bài được dành riêng cho bạn.",
    en: "So the reading can be personal to you.",
  },
  fullName: { vi: "Họ và tên", en: "Full name" },
  namePlaceholder: { vi: "Tên của bạn", en: "Your name" },
  dob: { vi: "Ngày sinh", en: "Date of birth" },
  day: { vi: "Ngày", en: "Day" },
  month: { vi: "Tháng", en: "Month" },
  year: { vi: "Năm", en: "Year" },
  email: { vi: "Email", en: "Email" },
  emailPlaceholder: { vi: "email@example.com", en: "email@example.com" },
  emailHint: {
    vi: "Serenitas sẽ gửi bạn một lời cảm ơn sau buổi xem.",
    en: "Serenitas will send you a thank-you note after your reading.",
  },
  age: { vi: "Tuổi", en: "Age" },
  zodiac: { vi: "Cung hoàng đạo", en: "Zodiac sign" },
  nameRequired: { vi: "Bạn chưa nhập họ tên.", en: "Please enter your full name." },
  dobInvalid: {
    vi: "Ngày sinh chưa hợp lệ — kiểm tra lại ngày, tháng, năm nhé.",
    en: "That date doesn't look right — please check day, month and year.",
  },
  emailInvalid: {
    vi: "Email chưa đúng định dạng.",
    en: "That email doesn't look valid.",
  },
  // About — the meaning of the name and the logo (after profile)
  aboutTitle: { vi: "Ý nghĩa của Serenitas Tarot", en: "The meaning of Serenitas Tarot" },
  aboutSub: {
    vi: "Đằng sau cái tên và biểu tượng trăng sao là một lời hứa nhỏ: mỗi lần bạn ghé đến, tâm trí sẽ được lắng lại một chút.",
    en: "Behind the name and the moon-and-star emblem sits a small promise: every time you visit, your mind settles a little.",
  },
  aboutNameTitle: { vi: "Cái tên Serenitas — sự thanh thản", en: "The name Serenitas — serenity" },
  aboutNameBody: {
    vi: "“Serenitas” trong tiếng Latinh nghĩa là sự thanh thản, tĩnh lặng — và cũng là hình ảnh bầu trời quang đãng, trong trẻo sau cơn mưa. Cái tên này được chọn vì Serenitas Tarot không sinh ra để khiến bạn lo lắng về tương lai, mà để trao bạn một khoảng lặng: ngồi xuống, thở chậm lại, và lắng nghe chính mình qua những lá bài.",
    en: "“Serenitas” is Latin for serenity and stillness — and also for a clear, bright sky after the rain has passed. The name was chosen because Serenitas Tarot was not made to worry you about the future, but to offer you a pause: sit down, breathe more slowly, and listen to yourself through the cards.",
  },
  aboutNameBody2: {
    vi: "Khi tâm đã yên, câu trả lời thường đã ở đó từ lâu — các lá bài chỉ giúp bạn nhìn thấy nó rõ hơn.",
    en: "When the heart is calm, the answer has usually been there all along — the cards simply help you see it more clearly.",
  },
  aboutMoonTitle: { vi: "Vầng trăng lưỡi liềm — huyền nguyệt khai tâm", en: "The crescent moon — the heart opened" },
  aboutMoonBody: {
    vi: "Trăng lưỡi liềm là biểu tượng của trực giác và của những điều chưa thành hình: mọi khởi đầu đều bắt đầu từ một vệt sáng mỏng manh giữa đêm. Trong câu hát của Serenitas — “Huyền nguyệt khai tâm, bài khai vận mệnh” — vầng trăng huyền bí mở cửa trái tim trước, rồi các lá bài mới lên tiếng. Và trăng cũng nhắc ta rằng đời người có tròn có khuyết; giai đoạn nào cũng xứng đáng được lắng nghe.",
    en: "The crescent moon stands for intuition and for everything not yet fully formed: every beginning starts as a slender thread of light in the night. In Serenitas' own line — “The mystic moon opens the heart, the cards reveal destiny” — the moon opens the heart first, and only then do the cards speak. The moon also reminds us that life waxes and wanes; every phase deserves to be heard.",
  },
  aboutStarTitle: { vi: "Ngôi sao bốn cánh — ánh sáng dẫn đường", en: "The four-pointed star — a guiding light" },
  aboutStarBody: {
    vi: "Nép trong vòng tay của vầng trăng là ngôi sao bốn cánh. Trong tarot, The Star là lá bài của hy vọng và sự chữa lành sau những ngày giông bão. Bốn cánh sao vươn ra bốn phương như một lời nhắc dịu dàng: dù bạn đang đứng ở đâu, vẫn luôn có một điểm sáng cố định để hướng về — và con đường phía trước chưa bao giờ khép lại.",
    en: "Cradled in the moon's embrace is the four-pointed star. In tarot, The Star is the card of hope and of healing after stormy days. Its four points reach toward the four directions as a gentle reminder: wherever you stand, there is always one fixed point of light to turn toward — and the road ahead has never closed.",
  },
  aboutCircleTitle: {
    vi: "Vòng tròn & bản đồ thiên văn — vòng quay của vận mệnh",
    en: "The circle & the celestial chart — the turning of destiny",
  },
  aboutCircleBody: {
    vi: "Vòng tròn tia sáng ôm lấy trăng và sao là hình ảnh của sự trọn vẹn và của vòng quay không ngừng nghỉ của thời gian. Bao quanh nó là vành hoàng đạo của bản đồ thiên văn — cũng chính là họa tiết trên mặt sau của mỗi lá bài Serenitas: mười hai cung sao và những vạch độ tinh xảo, như tấm bản đồ bầu trời vào đúng khoảnh khắc bạn rút bài. Không điểm bắt đầu, không điểm kết thúc — chỉ có bạn, đang ở một vị trí rất riêng trên hành trình của mình.",
    en: "The rayed circle holding the moon and star is an image of wholeness and of time's unceasing turning. Around it runs the zodiac band of a celestial chart — the very pattern on the back of every Serenitas card: twelve signs and fine degree marks, like a map of the sky at the exact moment you draw. No beginning, no end — only you, at a place entirely your own on your journey.",
  },
  aboutColorsTitle: { vi: "Tím sâu & vàng kim — đêm và ánh sáng", en: "Deep purple & gold — night and light" },
  aboutColorsBody: {
    vi: "Tím sâu là màu của bầu trời đêm, của chiều sâu nội tâm và những điều huyền bí chưa gọi được tên. Vàng kim là ánh trăng, ánh sao — thứ ánh sáng không chói gắt mà dịu dàng soi đường. Hai sắc màu ấy gặp nhau trong từng lá bài, từng trang của Serenitas: bước vào bóng đêm của chính mình, rồi trở ra với một tia sáng mang theo.",
    en: "Deep purple is the colour of the night sky, of inner depth and of mysteries not yet named. Gold is moonlight and starlight — a light that does not glare, but gently shows the way. The two meet in every Serenitas card and every page: step into your own darkness, and come back carrying a ray of light.",
  },
  aboutCredit: {
    vi: "SERENITAS TAROT ĐƯỢC PHÁT TRIỂN BỞI THANH PHONG",
    en: "SERENITAS TAROT ĐƯỢC PHÁT TRIỂN BỞI THANH PHONG",
  },
  // Step 3 — topic
  topicTitle: { vi: "Hôm nay bạn muốn hỏi về điều gì?", en: "What would you like to ask about today?" },
  // Step 4 — question
  questionTitle: { vi: "Câu hỏi của bạn", en: "Your question" },
  questionSub: {
    vi: "Viết câu hỏi đang ở trong lòng bạn. Càng thật, bài càng rõ.",
    en: "Write the question on your heart. The truer it is, the clearer the cards.",
  },
  questionPlaceholder: {
    vi: "Ví dụ: Tôi nên làm gì với…",
    en: "For example: What should I do about…",
  },
  partnerName: { vi: "Tên người ấy", en: "Their name" },
  partnerPlaceholder: { vi: "Người bạn đang nghĩ đến", en: "The person on your mind" },
  questionOptional: {
    vi: "Bạn có thể để trống — các lá bài sẽ tự nói điều cần nói.",
    en: "You may leave this blank — the cards will speak for themselves.",
  },
  // Step 5 — spread
  spreadTitle: { vi: "Chọn kiểu trải bài", en: "Choose your spread" },
  cards: { vi: "lá", en: "cards" },
  // Step 6 — draw
  drawTitle: { vi: "Xào bài & rút bài", en: "Shuffle & draw" },
  drawSub: {
    vi: "Hít một hơi thật sâu, nghĩ về câu hỏi của bạn, rồi chạm vào bộ bài.",
    en: "Take a deep breath, hold your question in mind, then touch the deck.",
  },
  shuffling: { vi: "Đang xào bài…", en: "Shuffling…" },
  shuffleAgain: { vi: "Xào lại", en: "Shuffle again" },
  tapDeck: { vi: "Chạm để xào & rút", en: "Tap to shuffle & draw" },
  drawingFor: { vi: "Đang rút bài cho", en: "Drawing for" },
  // Step 7 — result
  resultTitle: { vi: "Kết quả trải bài", en: "Your reading" },
  flipHint: {
    vi: "Chạm vào từng lá để lật và đọc lời giải theo vị trí.",
    en: "Tap each card to flip it and read its meaning in position.",
  },
  position: { vi: "Vị trí", en: "Position" },
  keywords: { vi: "Từ khóa", en: "Keywords" },
  advice: { vi: "Lời khuyên từ lá bài", en: "The card's advice" },
  heartLabel: {
    vi: "Điều lá bài thấy trong bạn",
    en: "What this card sees in you",
  },
  deepening: {
    vi: "Serenitas đang lắng nghe kỹ hơn và viết lời giải sâu dành riêng cho bạn…",
    en: "Serenitas is listening more closely and writing a deeper reading just for you…",
  },
  pleaseWait: {
    vi: "Xin vui lòng đợi một lát — lời giải đang được viết, sẽ hiện ngay khi viết xong.",
    en: "Please wait a moment — your reading is being written and will appear as soon as it is ready.",
  },
  synthesisTitle: { vi: "Tổng hợp toàn trải", en: "The whole spread" },
  conclusionTitle: { vi: "Kết luận & lời khuyên", en: "Conclusion & advice" },
  share: { vi: "Chia sẻ kết quả", en: "Share this reading" },
  shared: { vi: "Đã sao chép nội dung chia sẻ!", en: "Share text copied!" },
  shareHint: {
    vi: "Chạm “Sao chép nội dung” rồi dán vào ứng dụng bạn muốn chia sẻ (Zalo, Messenger, Facebook…).",
    en: "Tap “Copy text”, then paste it into the app you want to share to (Messenger, Facebook…).",
  },
  shareTextLabel: { vi: "Nội dung chia sẻ", en: "Share text" },
  copyText: { vi: "Sao chép nội dung", en: "Copy text" },
  copiedText: { vi: "Đã sao chép!", en: "Copied!" },
  shareViaSystem: { vi: "Mở hộp chia sẻ của máy", en: "Open the system share sheet" },
  close: { vi: "Đóng", en: "Close" },
  newReading: { vi: "Xem trải bài mới", en: "New reading" },
  // Final page — thank-you & feedback (after the reading)
  toFeedback: { vi: "Tiếp tục", en: "Continue" },
  thanksTitle: {
    vi: "Cảm ơn bạn đã ghé Serenitas Tarot",
    en: "Thank you for visiting Serenitas Tarot",
  },
  thanksSub: {
    vi: "Cảm ơn bạn đã dành thời gian lắng nghe những gì các lá bài muốn nói hôm nay. Mong những lời nhắn ấy sẽ đồng hành cùng bạn trong những ngày tới.",
    en: "Thank you for taking the time to listen to what the cards wanted to say today. May their messages stay with you in the days ahead.",
  },
  feedbackPrompt: {
    vi: "Bạn cảm thấy trải bài này thế nào? Hãy để lại đánh giá và đôi lời cảm nhận cho Serenitas nhé.",
    en: "How did this reading feel to you? Leave a star rating and a few words for Serenitas.",
  },
  feedbackStarsLabel: { vi: "Đánh giá của bạn", en: "Your rating" },
  feedbackStarAria: { vi: "sao", en: "stars" },
  feedbackTextLabel: { vi: "Cảm nhận của bạn", en: "Your thoughts" },
  feedbackPlaceholder: {
    vi: "Viết vài dòng về trải bài vừa rồi…",
    en: "Write a few lines about your reading…",
  },
  feedbackNeedStars: {
    vi: "Bạn chạm vào các ngôi sao để chọn số sao trước nhé.",
    en: "Please tap the stars to choose a rating first.",
  },
  feedbackSend: { vi: "Gửi đánh giá", en: "Send feedback" },
  feedbackSending: { vi: "Đang gửi…", en: "Sending…" },
  feedbackSent: {
    vi: "Cảm ơn bạn! Đánh giá của bạn đã được gửi tới Serenitas.",
    en: "Thank you! Your feedback has been sent to Serenitas.",
  },
  tipTitle: { vi: "Mời một cốc trà đá", en: "Buy me a cup of iced tea" },
  tipText: {
    vi: "Nếu lời giải này hay và đúng với bạn, mời mình một cốc trà đá hay một ổ bánh mì nhé.",
    en: "If this reading felt right for you, treat me to a cup of iced tea or a banh mi.",
  },
  tipQrAlt: {
    vi: "Mã QR ngân hàng của Serenitas Tarot",
    en: "Serenitas Tarot bank QR code",
  },
  feedbackError: {
    vi: "Chưa gửi được đánh giá — bạn thử lại giúp Serenitas nhé.",
    en: "Your feedback couldn't be sent — please try again.",
  },
  feedbackSkip: { vi: "Bỏ qua", en: "Skip" },
  flipAll: { vi: "Lật tất cả", en: "Reveal all" },
  forReader: { vi: "Trải bài dành cho", en: "A reading for" },
  questionLabel: { vi: "Câu hỏi", en: "Question" },
  withPartner: { vi: "về", en: "about" },
  reversedShare: { vi: "ngược", en: "reversed" },
  // Admin
  adminTitle: { vi: "Trang quản trị", en: "Admin" },
  adminSub: {
    vi: "Chỉ chủ nhân của Serenitas Tarot mới xem được trang này.",
    en: "Only the owner of Serenitas Tarot can view this page.",
  },
  adminSetupTitle: { vi: "Thiết lập lần đầu", en: "First-time setup" },
  adminSetupSub: {
    vi: "Nhập Gmail của vua và đặt một mã quản trị bí mật. Từ lần sau, đăng nhập bằng đúng Gmail và mã này.",
    en: "Enter the owner's Gmail and set a secret admin code. Later visits sign in with that same Gmail and code.",
  },
  adminLoginTitle: { vi: "Đăng nhập quản trị", en: "Admin sign-in" },
  ownerEmail: { vi: "Gmail của vua", en: "Owner Gmail" },
  adminCode: { vi: "Mã quản trị", en: "Admin code" },
  adminCodeNew: { vi: "Đặt mã quản trị (ít nhất 6 ký tự)", en: "Set an admin code (at least 6 characters)" },
  setup: { vi: "Thiết lập", en: "Set up" },
  login: { vi: "Đăng nhập", en: "Sign in" },
  logout: { vi: "Khóa trang quản trị", en: "Lock admin" },
  adminError: {
    vi: "Gmail hoặc mã quản trị chưa đúng.",
    en: "That Gmail or admin code doesn't match.",
  },
  setupError: {
    vi: "Cần Gmail hợp lệ và mã quản trị ít nhất 6 ký tự.",
    en: "A valid Gmail and an admin code of at least 6 characters are required.",
  },
  historyTitle: { vi: "Lịch sử xem bài", en: "Reading history" },
  historyEmpty: {
    vi: "Chưa có lượt xem bài nào được ghi lại.",
    en: "No readings have been recorded yet.",
  },
  colReader: { vi: "Người xem", en: "Reader" },
  colTopic: { vi: "Chủ đề", en: "Topic" },
  colSpread: { vi: "Trải bài", en: "Spread" },
  colCards: { vi: "Các lá đã rút", en: "Cards drawn" },
  colTime: { vi: "Thời gian", en: "Time" },
  colThanks: { vi: "Email cảm ơn", en: "Thank-you email" },
  thanksSent: { vi: "Đã gửi", en: "Sent" },
  thanksPending: { vi: "Đang chờ gửi", en: "Pending" },
  thanksFailed: { vi: "Gửi lỗi", en: "Failed" },
  thanksNone: { vi: "Không có email", en: "No email" },
  colFeedback: { vi: "Đánh giá của khách", en: "Reader feedback" },
  home: { vi: "Về trang chủ", en: "Back to home" },
} as const;

export type StrKey = keyof typeof STR;
export function t(lang: Lang, key: StrKey): string {
  return STR[key][lang];
}

const ZODIAC: { from: [number, number]; vi: string; en: string }[] = [
  { from: [3, 21], vi: "Bạch Dương", en: "Aries" },
  { from: [4, 20], vi: "Kim Ngưu", en: "Taurus" },
  { from: [5, 21], vi: "Song Tử", en: "Gemini" },
  { from: [6, 21], vi: "Cự Giải", en: "Cancer" },
  { from: [7, 23], vi: "Sư Tử", en: "Leo" },
  { from: [8, 23], vi: "Xử Nữ", en: "Virgo" },
  { from: [9, 23], vi: "Thiên Bình", en: "Libra" },
  { from: [10, 23], vi: "Bọ Cạp", en: "Scorpio" },
  { from: [11, 22], vi: "Nhân Mã", en: "Sagittarius" },
  { from: [12, 22], vi: "Ma Kết", en: "Capricorn" },
  { from: [1, 20], vi: "Bảo Bình", en: "Aquarius" },
  { from: [2, 19], vi: "Song Ngư", en: "Pisces" },
];

export function zodiacFor(day: number, month: number): { vi: string; en: string } {
  // Walk the table backwards from December; Capricorn wraps the year.
  const sorted = [...ZODIAC].sort((a, b) => {
    const av = a.from[0] * 100 + a.from[1];
    const bv = b.from[0] * 100 + b.from[1];
    return bv - av;
  });
  const v = month * 100 + day;
  for (const z of sorted) {
    if (v >= z.from[0] * 100 + z.from[1]) return { vi: z.vi, en: z.en };
  }
  return { vi: "Ma Kết", en: "Capricorn" };
}

export function ageFor(dob: Date, now = new Date()): number {
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age -= 1;
  return age;
}

export function isValidDate(day: number, month: number, year: number): boolean {
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}

/** Deterministic daily card index from a yyyy-mm-dd string. */
export function dailySeed(dateStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function todayStr(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
