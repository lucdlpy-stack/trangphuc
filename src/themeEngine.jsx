import React from 'react';

// ============================================================================
// BỘ TÍNH LỊCH ÂM VIỆT NAM CHUẨN XÁC (MÚI GIỜ UTC+7) & HỆ THỐNG CHỦ ĐỀ 4 MÙA + SỰ KIỆN
// Không phụ thuộc API ngoài, không thay đổi dữ liệu Firebase
// ============================================================================

const PI = Math.PI;

function INT(d) {
  return Math.floor(d);
}

function jdFromDate(dd, mm, yy) {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k, timeZone) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  const JdNew = Jd1 + C1 - deltat;
  return INT(JdNew + 0.5 + timeZone / 24);
}

function getSunLongitude(jdn, timeZone) {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const dr = PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T * T - 0.00000048 * T * T * T;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T * T;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T * T) * Math.sin(dr * M);
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L * dr;
  L = L - PI * 2 * INT(L / (PI * 2));
  return INT((L / PI) * 6);
}

function getLunarMonth11(yy, timeZone) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11, timeZone) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function solarToLunarVN(dd, mm, yy) {
  const timeZone = 7;
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let lunarLeap = 0;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = 1;
      }
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap === 1 };
}

// ============================================================================
// DANH SÁCH CHỦ ĐỀ THEO 4 MÙA & CÁC NGÀY LỄ / SỰ KIỆN VIỆT NAM
// ============================================================================

export const THEME_CATALOG = {
  // --- 4 MÙA (TÔNG SÁNG HƠN, MÁT MẺ & TƯƠI MỚI) ---
  spring: {
    id: 'spring',
    kind: 'season',
    name: 'Mùa Xuân Tươi Mới',
    shortName: 'Xuân',
    emoji: '🌸',
    badgeLabel: 'Mùa Xuân',
    greeting: 'Xuân sang rực rỡ — Trang phục khai xuân, áo dài du xuân sẵn sàng phục vụ!',
    particleType: 'blossom',
    accentColor: '#f472b6',
    accentSecondary: '#34d399',
    accentHex: '#ec4899',
    pageBg: 'linear-gradient(150deg, #1b3b4b 0%, #1d4d58 46%, #2b3a63 100%)',
    pinBg: 'linear-gradient(150deg, #193645 0%, #1a4550 48%, #263459 100%)',
    headerBg: 'rgba(24, 54, 68, 0.86)',
    headerBorder: 'rgba(110, 231, 183, 0.38)',
    bannerGradient: 'linear-gradient(120deg, rgba(244, 114, 182, 0.34) 0%, rgba(251, 191, 36, 0.22) 50%, rgba(52, 211, 153, 0.34) 100%)',
    bannerBorder: 'rgba(110, 231, 183, 0.5)',
    titleGradient: 'linear-gradient(90deg, #fbcfe8 0%, #fde68a 50%, #6ee7b7 100%)',
    ctaGradient: 'linear-gradient(90deg, #ec4899 0%, #10b981 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(21, 47, 60, 0.92)',
    navActiveColor: '#6ee7b7',
    cardGlow: 'rgba(52, 211, 153, 0.2)',
    swatchColors: ['#f472b6', '#6ee7b7', '#fde047']
  },
  summer: {
    id: 'summer',
    kind: 'season',
    name: 'Mùa Hạ Rực Nắng',
    shortName: 'Hạ',
    emoji: '☀️',
    badgeLabel: 'Mùa Hạ',
    greeting: 'Nắng hạ rạng ngời — Sẵn sàng trang phục múa hát, văn nghệ tổng kết & du lịch!',
    particleType: 'sunbeams',
    accentColor: '#38bdf8',
    accentSecondary: '#22d3ee',
    accentHex: '#0ea5e9',
    pageBg: 'linear-gradient(150deg, #0c4a6e 0%, #0f5e82 48%, #15667a 100%)',
    pinBg: 'linear-gradient(150deg, #0a4263 0%, #0d5373 48%, #12586b 100%)',
    headerBg: 'rgba(12, 64, 96, 0.86)',
    headerBorder: 'rgba(56, 189, 248, 0.42)',
    bannerGradient: 'linear-gradient(120deg, rgba(56, 189, 248, 0.36) 0%, rgba(250, 204, 21, 0.24) 52%, rgba(34, 211, 238, 0.34) 100%)',
    bannerBorder: 'rgba(125, 211, 252, 0.52)',
    titleGradient: 'linear-gradient(90deg, #bae6fd 0%, #fde047 52%, #67e8f9 100%)',
    ctaGradient: 'linear-gradient(90deg, #0284c7 0%, #06b6d4 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(10, 54, 82, 0.92)',
    navActiveColor: '#7dd3fc',
    cardGlow: 'rgba(56, 189, 248, 0.22)',
    swatchColors: ['#38bdf8', '#22d3ee', '#facc15']
  },
  autumn: {
    id: 'autumn',
    kind: 'season',
    name: 'Mùa Thu Vàng Lá',
    shortName: 'Thu',
    emoji: '🍁',
    badgeLabel: 'Mùa Thu',
    greeting: 'Thu sang dịu dàng — Áo dài mùa thu, cổ phục & đạo cụ biểu diễn đậm sắc thu!',
    particleType: 'leaves',
    accentColor: '#fb923c',
    accentSecondary: '#38bdf8',
    accentHex: '#f97316',
    pageBg: 'linear-gradient(150deg, #253659 0%, #2f4369 46%, #4a3a35 100%)',
    pinBg: 'linear-gradient(150deg, #20304f 0%, #293b5e 46%, #40322e 100%)',
    headerBg: 'rgba(34, 49, 78, 0.86)',
    headerBorder: 'rgba(251, 146, 60, 0.42)',
    bannerGradient: 'linear-gradient(120deg, rgba(249, 115, 22, 0.34) 0%, rgba(250, 204, 21, 0.26) 50%, rgba(56, 189, 248, 0.28) 100%)',
    bannerBorder: 'rgba(253, 186, 116, 0.52)',
    titleGradient: 'linear-gradient(90deg, #fed7aa 0%, #fde047 52%, #bae6fd 100%)',
    ctaGradient: 'linear-gradient(90deg, #f97316 0%, #eab308 100%)',
    ctaTextColor: '#0f172a',
    navBg: 'rgba(30, 43, 69, 0.92)',
    navActiveColor: '#fdba74',
    cardGlow: 'rgba(251, 146, 60, 0.2)',
    swatchColors: ['#fb923c', '#fbbf24', '#38bdf8']
  },
  winter: {
    id: 'winter',
    kind: 'season',
    name: 'Mùa Đông Lung Linh',
    shortName: 'Đông',
    emoji: '❄️',
    badgeLabel: 'Mùa Đông',
    greeting: 'Đông về mát lành — Đón mùa lễ hội cuối năm rực rỡ cùng Dương Khiêm!',
    particleType: 'snow',
    accentColor: '#7dd3fc',
    accentSecondary: '#c4b5fd',
    accentHex: '#0ea5e9',
    pageBg: 'linear-gradient(150deg, #163e6e 0%, #1c4d82 48%, #2b3c78 100%)',
    pinBg: 'linear-gradient(150deg, #133661 0%, #194473 48%, #253469 100%)',
    headerBg: 'rgba(21, 56, 98, 0.86)',
    headerBorder: 'rgba(125, 211, 252, 0.42)',
    bannerGradient: 'linear-gradient(120deg, rgba(56, 189, 248, 0.34) 0%, rgba(167, 139, 250, 0.28) 52%, rgba(34, 211, 238, 0.3) 100%)',
    bannerBorder: 'rgba(125, 211, 252, 0.52)',
    titleGradient: 'linear-gradient(90deg, #e0f2fe 0%, #bae6fd 50%, #ddd6fe 100%)',
    ctaGradient: 'linear-gradient(90deg, #0ea5e9 0%, #6366f1 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(19, 49, 87, 0.92)',
    navActiveColor: '#7dd3fc',
    cardGlow: 'rgba(125, 211, 252, 0.22)',
    swatchColors: ['#7dd3fc', '#c4b5fd', '#22d3ee']
  },

  // --- CÁC SỰ KIỆN / LỄ HỘI VIỆT NAM (SÁNG & MÁT MẺ) ---
  tet_nguyen_dan: {
    id: 'tet_nguyen_dan',
    kind: 'event',
    name: 'Tết Nguyên Đán (Âm Lịch)',
    shortName: 'Tết Âm Lịch',
    emoji: '🏮',
    badgeLabel: 'Chúc Mừng Năm Mới',
    greeting: 'An Khang Thịnh Vượng — Vạn Sự Như Ý! Rực rỡ sắc mai đào & áo dài du xuân!',
    particleType: 'tet',
    accentColor: '#fde047',
    accentSecondary: '#fb7185',
    accentHex: '#ef4444',
    pageBg: 'linear-gradient(150deg, #591c30 0%, #3d274d 48%, #543718 100%)',
    pinBg: 'linear-gradient(150deg, #4f182a 0%, #352142 48%, #472e14 100%)',
    headerBg: 'rgba(72, 24, 42, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.48)',
    bannerGradient: 'linear-gradient(120deg, rgba(244, 63, 94, 0.38) 0%, rgba(250, 204, 21, 0.32) 55%, rgba(251, 146, 60, 0.3) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.6)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #fde047 45%, #fecdd3 100%)',
    ctaGradient: 'linear-gradient(90deg, #e11d48 0%, #f59e0b 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(61, 21, 36, 0.93)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(253, 224, 71, 0.24)',
    swatchColors: ['#fb7185', '#fde047', '#fb923c']
  },
  new_year: {
    id: 'new_year',
    kind: 'event',
    name: 'Tết Dương Lịch (1/1)',
    shortName: 'Năm Mới 1/1',
    emoji: '🎆',
    badgeLabel: 'Happy New Year',
    greeting: 'Chào Năm Mới rực rỡ pháo hoa — Khởi đầu bùng nổ cùng Dương Khiêm!',
    particleType: 'fireworks',
    accentColor: '#fde047',
    accentSecondary: '#38bdf8',
    accentHex: '#eab308',
    pageBg: 'linear-gradient(150deg, #21376b 0%, #264878 50%, #422b69 100%)',
    pinBg: 'linear-gradient(150deg, #1c2f5c 0%, #203d66 50%, #382459 100%)',
    headerBg: 'rgba(30, 51, 94, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.45)',
    bannerGradient: 'linear-gradient(120deg, rgba(56, 189, 248, 0.34) 0%, rgba(250, 204, 21, 0.3) 50%, rgba(244, 114, 182, 0.32) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.56)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #f9a8d4 50%, #7dd3fc 100%)',
    ctaGradient: 'linear-gradient(90deg, #0ea5e9 0%, #ec4899 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(25, 43, 80, 0.92)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(253, 224, 71, 0.22)',
    swatchColors: ['#fde047', '#38bdf8', '#f472b6']
  },
  giai_phong_30_4: {
    id: 'giai_phong_30_4',
    kind: 'event',
    name: 'Giải Phóng 30/4 - 1/5',
    shortName: '30/4 - 1/5',
    emoji: '🇻🇳',
    badgeLabel: 'Đại Lễ 30/4 - 1/5',
    greeting: 'Chào mừng Ngày Giải phóng Miền Nam 30/4 & Quốc tế Lao động 1/5 — Cờ hoa rực rỡ!',
    particleType: 'patriotic',
    accentColor: '#fde047',
    accentSecondary: '#38bdf8',
    accentHex: '#dc2626',
    pageBg: 'linear-gradient(150deg, #541d29 0%, #273b66 50%, #4d3917 100%)',
    pinBg: 'linear-gradient(150deg, #471822 0%, #213257 50%, #402f13 100%)',
    headerBg: 'rgba(54, 30, 56, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.48)',
    bannerGradient: 'linear-gradient(120deg, rgba(220, 38, 38, 0.38) 0%, rgba(250, 204, 21, 0.3) 55%, rgba(56, 189, 248, 0.28) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.6)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #fde047 50%, #fecaca 100%)',
    ctaGradient: 'linear-gradient(90deg, #dc2626 0%, #f59e0b 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(44, 26, 48, 0.93)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(253, 224, 71, 0.22)',
    swatchColors: ['#ef4444', '#fde047', '#38bdf8']
  },
  thieu_nhi_1_6: {
    id: 'thieu_nhi_1_6',
    kind: 'event',
    name: 'Quốc Tế Thiếu Nhi 1/6',
    shortName: 'Thiếu Nhi 1/6',
    emoji: '🎈',
    badgeLabel: 'Ngày 1/6 Vui Nhộn',
    greeting: 'Vui Tết Thiếu Nhi 1/6 — Ngập tràn sắc màu tuổi thơ, trang phục múa hát đáng yêu!',
    particleType: 'kids',
    accentColor: '#7dd3fc',
    accentSecondary: '#f472b6',
    accentHex: '#0ea5e9',
    pageBg: 'linear-gradient(150deg, #0e4a70 0%, #244880 50%, #442866 100%)',
    pinBg: 'linear-gradient(150deg, #0c3f61 0%, #1e3d6e 50%, #392157 100%)',
    headerBg: 'rgba(18, 56, 94, 0.88)',
    headerBorder: 'rgba(125, 211, 252, 0.48)',
    bannerGradient: 'linear-gradient(120deg, rgba(56, 189, 248, 0.36) 0%, rgba(244, 114, 182, 0.32) 50%, rgba(250, 204, 21, 0.28) 100%)',
    bannerBorder: 'rgba(125, 211, 252, 0.56)',
    titleGradient: 'linear-gradient(90deg, #bae6fd 0%, #fbcfe8 48%, #fef08a 100%)',
    ctaGradient: 'linear-gradient(90deg, #0ea5e9 0%, #ec4899 50%, #f59e0b 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(15, 47, 80, 0.93)',
    navActiveColor: '#7dd3fc',
    cardGlow: 'rgba(56, 189, 248, 0.22)',
    swatchColors: ['#38bdf8', '#f472b6', '#facc15', '#4ade80']
  },
  quoc_khanh_2_9: {
    id: 'quoc_khanh_2_9',
    kind: 'event',
    name: 'Quốc Khánh Việt Nam 2/9',
    shortName: 'Quốc Khánh 2/9',
    emoji: '⭐',
    badgeLabel: 'Mừng Quốc Khánh 2/9',
    greeting: 'Tự hào Quốc Khánh 2/9 — Sắc đỏ sao vàng rực sáng muôn nơi!',
    particleType: 'patriotic',
    accentColor: '#fde047',
    accentSecondary: '#fb7185',
    accentHex: '#dc2626',
    pageBg: 'linear-gradient(150deg, #591b26 0%, #2d325c 52%, #523916 100%)',
    pinBg: 'linear-gradient(150deg, #4d1721 0%, #262a4f 52%, #453012 100%)',
    headerBg: 'rgba(60, 28, 48, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.5)',
    bannerGradient: 'linear-gradient(120deg, rgba(220, 38, 38, 0.42) 0%, rgba(250, 204, 21, 0.34) 55%, rgba(249, 115, 22, 0.3) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.62)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #fde047 50%, #fecdd3 100%)',
    ctaGradient: 'linear-gradient(90deg, #dc2626 0%, #eab308 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(48, 23, 40, 0.93)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(253, 224, 71, 0.24)',
    swatchColors: ['#ef4444', '#fde047', '#f59e0b']
  },
  trung_thu: {
    id: 'trung_thu',
    kind: 'event',
    name: 'Tết Trung Thu (Rằm Tháng 8)',
    shortName: 'Trung Thu',
    emoji: '🏮',
    badgeLabel: 'Đêm Hội Trăng Rằm',
    greeting: 'Vui Tết Trung Thu — Đèn lồng rực sáng, múa lân & trang phục chú Cuội - chị Hằng!',
    particleType: 'lanterns',
    accentColor: '#fde047',
    accentSecondary: '#38bdf8',
    accentHex: '#f59e0b',
    pageBg: 'linear-gradient(150deg, #1f3366 0%, #2a3e78 50%, #4d3523 100%)',
    pinBg: 'linear-gradient(150deg, #1a2b57 0%, #233566 50%, #402c1d 100%)',
    headerBg: 'rgba(30, 44, 86, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.48)',
    bannerGradient: 'linear-gradient(120deg, rgba(56, 189, 248, 0.3) 0%, rgba(245, 158, 11, 0.34) 55%, rgba(168, 85, 247, 0.3) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.56)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #fdba74 50%, #bae6fd 100%)',
    ctaGradient: 'linear-gradient(90deg, #f59e0b 0%, #6366f1 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(25, 37, 74, 0.93)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(251, 191, 36, 0.22)',
    swatchColors: ['#fbbf24', '#38bdf8', '#c084fc']
  },
  nha_giao_20_11: {
    id: 'nha_giao_20_11',
    kind: 'event',
    name: 'Ngày Nhà Giáo VN 20/11',
    shortName: 'Nhà Giáo 20/11',
    emoji: '💐',
    badgeLabel: 'Tri Ân Thầy Cô 20/11',
    greeting: 'Chúc mừng Ngày Nhà Giáo Việt Nam 20/11 — Áo dài văn nghệ tri ân rực rỡ sắc hoa!',
    particleType: 'floral',
    accentColor: '#f9a8d4',
    accentSecondary: '#7dd3fc',
    accentHex: '#db2777',
    pageBg: 'linear-gradient(150deg, #3b285c 0%, #27416e 50%, #4f2c4b 100%)',
    pinBg: 'linear-gradient(150deg, #31214d 0%, #21375e 50%, #42243f 100%)',
    headerBg: 'rgba(42, 36, 79, 0.88)',
    headerBorder: 'rgba(249, 168, 212, 0.45)',
    bannerGradient: 'linear-gradient(120deg, rgba(236, 72, 153, 0.34) 0%, rgba(167, 139, 250, 0.3) 50%, rgba(56, 189, 248, 0.28) 100%)',
    bannerBorder: 'rgba(249, 168, 212, 0.56)',
    titleGradient: 'linear-gradient(90deg, #fbcfe8 0%, #e9d5ff 50%, #bae6fd 100%)',
    ctaGradient: 'linear-gradient(90deg, #db2777 0%, #6366f1 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(35, 30, 66, 0.93)',
    navActiveColor: '#f9a8d4',
    cardGlow: 'rgba(244, 114, 182, 0.22)',
    swatchColors: ['#f472b6', '#c084fc', '#7dd3fc']
  },
  quan_doi_22_12: {
    id: 'quan_doi_22_12',
    kind: 'event',
    name: 'Ngày QĐND Việt Nam 22/12',
    shortName: 'QĐND 22/12',
    emoji: '🎖️',
    badgeLabel: 'Kỷ Niệm 22/12',
    greeting: 'Chào mừng Ngày thành lập Quân đội Nhân dân Việt Nam 22/12 — Hào khí bộ đội Cụ Hồ!',
    particleType: 'patriotic',
    accentColor: '#6ee7b7',
    accentSecondary: '#fde047',
    accentHex: '#16a34a',
    pageBg: 'linear-gradient(150deg, #134a3a 0%, #164f63 50%, #3b4522 100%)',
    pinBg: 'linear-gradient(150deg, #103d30 0%, #124254 50%, #313a1c 100%)',
    headerBg: 'rgba(18, 61, 56, 0.88)',
    headerBorder: 'rgba(110, 231, 183, 0.45)',
    bannerGradient: 'linear-gradient(120deg, rgba(16, 185, 129, 0.36) 0%, rgba(250, 204, 21, 0.3) 55%, rgba(56, 189, 248, 0.28) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.56)',
    titleGradient: 'linear-gradient(90deg, #a7f3d0 0%, #fef08a 52%, #bae6fd 100%)',
    ctaGradient: 'linear-gradient(90deg, #10b981 0%, #eab308 100%)',
    ctaTextColor: '#0f172a',
    navBg: 'rgba(15, 51, 47, 0.93)',
    navActiveColor: '#6ee7b7',
    cardGlow: 'rgba(110, 231, 183, 0.22)',
    swatchColors: ['#34d399', '#fde047', '#ef4444']
  },
  giang_sinh: {
    id: 'giang_sinh',
    kind: 'event',
    name: 'Giáng Sinh An Lành',
    shortName: 'Giáng Sinh',
    emoji: '🎄',
    badgeLabel: 'Merry Christmas',
    greeting: 'Giáng Sinh rực rỡ sắc màu — Trang phục Noel, công chúa tuyết lung linh sẵn sàng!',
    particleType: 'snow',
    accentColor: '#6ee7b7',
    accentSecondary: '#7dd3fc',
    accentHex: '#10b981',
    pageBg: 'linear-gradient(150deg, #124d43 0%, #164a6b 50%, #4a2034 100%)',
    pinBg: 'linear-gradient(150deg, #0f4038 0%, #123e59 50%, #3d1a2b 100%)',
    headerBg: 'rgba(18, 60, 62, 0.88)',
    headerBorder: 'rgba(110, 231, 183, 0.45)',
    bannerGradient: 'linear-gradient(120deg, rgba(16, 185, 129, 0.34) 0%, rgba(244, 63, 94, 0.3) 55%, rgba(56, 189, 248, 0.28) 100%)',
    bannerBorder: 'rgba(110, 231, 183, 0.56)',
    titleGradient: 'linear-gradient(90deg, #a7f3d0 0%, #fef08a 50%, #fecdd3 100%)',
    ctaGradient: 'linear-gradient(90deg, #10b981 0%, #e11d48 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(15, 51, 52, 0.93)',
    navActiveColor: '#6ee7b7',
    cardGlow: 'rgba(110, 231, 183, 0.22)',
    swatchColors: ['#34d399', '#fb7185', '#7dd3fc']
  },
  gio_to_hung_vuong: {
    id: 'gio_to_hung_vuong',
    kind: 'event',
    name: 'Giỗ Tổ Hùng Vương (10/3 ÂL)',
    shortName: 'Giỗ Tổ 10/3',
    emoji: '🥁',
    badgeLabel: 'Quốc Giỗ 10/3 ÂL',
    greeting: 'Hướng về Đất Tổ Hùng Vương — Cổ phục Lạc Việt, áo dài truyền thống trang nghiêm!',
    particleType: 'patriotic',
    accentColor: '#fde047',
    accentSecondary: '#38bdf8',
    accentHex: '#d97706',
    pageBg: 'linear-gradient(150deg, #4a311c 0%, #263861 50%, #4d1e25 100%)',
    pinBg: 'linear-gradient(150deg, #3d2817 0%, #202f52 50%, #40191f 100%)',
    headerBg: 'rgba(54, 41, 48, 0.88)',
    headerBorder: 'rgba(253, 224, 71, 0.45)',
    bannerGradient: 'linear-gradient(120deg, rgba(217, 119, 6, 0.36) 0%, rgba(220, 38, 38, 0.3) 55%, rgba(56, 189, 248, 0.24) 100%)',
    bannerBorder: 'rgba(253, 224, 71, 0.56)',
    titleGradient: 'linear-gradient(90deg, #fef08a 0%, #fde047 50%, #bae6fd 100%)',
    ctaGradient: 'linear-gradient(90deg, #d97706 0%, #dc2626 100%)',
    ctaTextColor: '#ffffff',
    navBg: 'rgba(45, 34, 41, 0.93)',
    navActiveColor: '#fde047',
    cardGlow: 'rgba(251, 191, 36, 0.22)',
    swatchColors: ['#fde047', '#ef4444', '#38bdf8']
  }
};

// Danh sách sự kiện cố định dương lịch để tính đếm ngược sắp tới
const UPCOMING_SOLAR_MILESTONES = [
  { month: 1, day: 1, name: 'Tết Dương Lịch 1/1', themeId: 'new_year', emoji: '🎆' },
  { month: 4, day: 30, name: 'Giải phóng 30/4 - 1/5', themeId: 'giai_phong_30_4', emoji: '🇻🇳' },
  { month: 6, day: 1, name: 'Quốc tế Thiếu nhi 1/6', themeId: 'thieu_nhi_1_6', emoji: '🎈' },
  { month: 9, day: 2, name: 'Quốc Khánh 2/9', themeId: 'quoc_khanh_2_9', emoji: '⭐' },
  { month: 11, day: 20, name: 'Ngày Nhà giáo VN 20/11', themeId: 'nha_giao_20_11', emoji: '💐' },
  { month: 12, day: 22, name: 'Ngày QĐND Việt Nam 22/12', themeId: 'quan_doi_22_12', emoji: '🎖️' },
  { month: 12, day: 25, name: 'Lễ Giáng Sinh 25/12', themeId: 'giang_sinh', emoji: '🎄' }
];

// Xác định chủ đề tự động theo ngày thực tế (Âm lịch + Dương lịch + 4 mùa)
export function resolveRealtimeTheme(dateStr, manualThemeId = 'auto') {
  const parts = (dateStr || '').split('-').map(Number);
  const now = new Date();
  const yy = parts[0] || now.getFullYear();
  const mm = parts[1] || now.getMonth() + 1;
  const dd = parts[2] || now.getDate();

  const lunar = solarToLunarVN(dd, mm, yy);

  const currentDayUtc = Date.UTC(yy, mm - 1, dd);

  // Kiểm tra ngày hiện tại có nằm trong khoảng [trước 6 ngày .. sau ngày lễ] của một ngày Dương lịch cố định không
  const isWithinSolarWindow = (targetMonth, targetDay, daysBefore = 6, daysAfter = 1) => {
    for (const yearOffset of [-1, 0, 1]) {
      const targetUtc = Date.UTC(yy + yearOffset, targetMonth - 1, targetDay);
      const diffFromTarget = Math.round((currentDayUtc - targetUtc) / 86400000);
      if (diffFromTarget >= -daysBefore && diffFromTarget <= daysAfter) {
        return true;
      }
    }
    return false;
  };

  // Tính số ngày còn lại tới các mốc Âm lịch trong vòng 7 ngày tới để kích hoạt trước 6 ngày chính xác cả tháng thiếu 29 ngày
  let daysToTet = Infinity;
  let daysToHungVuong = Infinity;
  let daysToTrungThu = Infinity;
  for (let offset = 0; offset <= 7; offset++) {
    const probe = new Date(currentDayUtc + offset * 86400000);
    const l = solarToLunarVN(probe.getUTCDate(), probe.getUTCMonth() + 1, probe.getUTCFullYear());
    if (!l.leap) {
      if (l.month === 1 && l.day === 1 && offset < daysToTet) daysToTet = offset;
      if (l.month === 3 && l.day === 10 && offset < daysToHungVuong) daysToHungVuong = offset;
      if (l.month === 8 && l.day === 15 && offset < daysToTrungThu) daysToTrungThu = offset;
    }
  }

  let detectedEventId = null;

  // 1. Tết Nguyên Đán (tự động bật trước 6 ngày — từ 23/24 tháng Chạp đến hết Mùng 7 Tết)
  if (daysToTet <= 6 || (lunar.month === 12 && lunar.day >= 23) || (lunar.month === 1 && lunar.day <= 7)) {
    detectedEventId = 'tet_nguyen_dan';
  }
  // 2. Giỗ Tổ Hùng Vương 10/3 ÂL (tự động bật trước 6 ngày: 4/3 - 10/3 ÂL)
  else if (daysToHungVuong <= 6 || (lunar.month === 3 && lunar.day === 10 && !lunar.leap)) {
    detectedEventId = 'gio_to_hung_vuong';
  }
  // 3. Giải phóng miền Nam 30/4 & Quốc tế Lao động 1/5 (tự động bật trước 6 ngày: 24/4 - 2/5)
  else if (isWithinSolarWindow(4, 30, 6, 2)) {
    detectedEventId = 'giai_phong_30_4';
  }
  // 4. Quốc tế Thiếu nhi 1/6 (tự động bật trước 6 ngày: 26/5 - 2/6)
  else if (isWithinSolarWindow(6, 1, 6, 1)) {
    detectedEventId = 'thieu_nhi_1_6';
  }
  // 5. Quốc Khánh 2/9 (tự động bật trước 6 ngày: 27/8 - 3/9)
  else if (isWithinSolarWindow(9, 2, 6, 1)) {
    detectedEventId = 'quoc_khanh_2_9';
  }
  // 6. Tết Trung Thu 15/8 ÂL (tự động bật trước 6 ngày: 9/8 - 16/8 ÂL)
  else if (daysToTrungThu <= 6 || (lunar.month === 8 && lunar.day === 16 && !lunar.leap)) {
    detectedEventId = 'trung_thu';
  }
  // 7. Ngày Nhà giáo Việt Nam 20/11 (tự động bật trước 6 ngày: 14/11 - 21/11)
  else if (isWithinSolarWindow(11, 20, 6, 1)) {
    detectedEventId = 'nha_giao_20_11';
  }
  // 8. Ngày thành lập Quân đội Nhân dân Việt Nam 22/12 (tự động bật trước 6 ngày: 16/12 - 22/12)
  else if (isWithinSolarWindow(12, 22, 6, 0)) {
    detectedEventId = 'quan_doi_22_12';
  }
  // 9. Giáng Sinh 25/12 (23/12 - 25/12)
  else if (isWithinSolarWindow(12, 25, 2, 0)) {
    detectedEventId = 'giang_sinh';
  }
  // 10. Tết Dương Lịch 1/1 (tự động bật trước 6 ngày: 26/12 - 2/1)
  else if (isWithinSolarWindow(1, 1, 6, 1)) {
    detectedEventId = 'new_year';
  }

  let naturalSeasonId = 'spring';
  if (mm >= 1 && mm <= 3) naturalSeasonId = 'spring';
  else if (mm >= 4 && mm <= 6) naturalSeasonId = 'summer';
  else if (mm >= 7 && mm <= 9) naturalSeasonId = 'autumn';
  else naturalSeasonId = 'winter';

  const autoThemeId = detectedEventId || naturalSeasonId;
  const activeId = manualThemeId && manualThemeId !== 'auto' && THEME_CATALOG[manualThemeId]
    ? manualThemeId
    : autoThemeId;

  const theme = THEME_CATALOG[activeId] || THEME_CATALOG.winter;
  const naturalSeason = THEME_CATALOG[naturalSeasonId];

  let nextEvent = null;
  for (const m of UPCOMING_SOLAR_MILESTONES) {
    let targetUtc = Date.UTC(yy, m.month - 1, m.day);
    let diffDays = Math.round((targetUtc - currentDayUtc) / 86400000);
    if (diffDays < 0) {
      targetUtc = Date.UTC(yy + 1, m.month - 1, m.day);
      diffDays = Math.round((targetUtc - currentDayUtc) / 86400000);
    }
    if (!nextEvent || diffDays < nextEvent.daysLeft) {
      nextEvent = { ...m, daysLeft: diffDays };
    }
  }

  // Kiểm tra thêm các sự kiện Âm lịch sắp tới trong 90 ngày (Tết Nguyên Đán, Giỗ Tổ 10/3, Trung Thu)
  for (let offset = 0; offset <= 90; offset++) {
    const probe = new Date(Date.UTC(yy, mm - 1, dd + offset));
    const l = solarToLunarVN(probe.getUTCDate(), probe.getUTCMonth() + 1, probe.getUTCFullYear());
    if (!l.leap) {
      if (l.month === 1 && l.day === 1) {
        if (!nextEvent || offset < nextEvent.daysLeft) {
          nextEvent = { name: 'Tết Nguyên Đán (Mùng 1 Tết)', themeId: 'tet_nguyen_dan', emoji: '🏮', daysLeft: offset };
        }
        break;
      }
      if (l.month === 3 && l.day === 10 && (!nextEvent || offset < nextEvent.daysLeft)) {
        nextEvent = { name: 'Giỗ Tổ Hùng Vương 10/3 ÂL', themeId: 'gio_to_hung_vuong', emoji: '🥁', daysLeft: offset };
      }
      if (l.month === 8 && l.day === 15 && (!nextEvent || offset < nextEvent.daysLeft)) {
        nextEvent = { name: 'Tết Trung Thu (15/8 ÂL)', themeId: 'trung_thu', emoji: '🏮', daysLeft: offset };
      }
    }
  }

  return {
    theme,
    autoThemeId,
    isManualPreview: activeId !== autoThemeId && manualThemeId !== 'auto',
    naturalSeason,
    lunar,
    lunarStr: `${String(lunar.day).padStart(2, '0')}/${String(lunar.month).padStart(2, '0')}${lunar.leap ? ' (Nhuận)' : ''} Âm lịch`,
    nextEvent
  };
}

// ============================================================================
// LỚP HIỆU ỨNG ĐỘNG NỀN THEO MÙA & SỰ KIỆN (GPU COMPOSITOR ONLY - KHÔNG CHẶN BẤM)
// ============================================================================

const PARTICLE_SLOTS = [
  { left: '4%', delay: '0s', duration: '11s', size: 15, drift: '22px' },
  { left: '12%', delay: '2.2s', duration: '13.5s', size: 18, drift: '-24px' },
  { left: '21%', delay: '4.1s', duration: '10.5s', size: 13, drift: '18px' },
  { left: '30%', delay: '1.1s', duration: '14s', size: 17, drift: '-16px' },
  { left: '40%', delay: '5.3s', duration: '12s', size: 14, drift: '26px' },
  { left: '51%', delay: '0.6s', duration: '13s', size: 19, drift: '-22px' },
  { left: '62%', delay: '3.4s', duration: '11.5s', size: 15, drift: '20px' },
  { left: '72%', delay: '6.2s', duration: '14.5s', size: 16, drift: '-26px' },
  { left: '83%', delay: '1.8s', duration: '12.5s', size: 18, drift: '16px' },
  { left: '92%', delay: '4.7s', duration: '10.8s', size: 14, drift: '-18px' }
];

const renderParticleGlyph = (particleType, idx, size) => {
  switch (particleType) {
    case 'blossom': {
      const colors = ['#f9a8d4', '#fbcfe8', '#fde047', '#f472b6'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="6" r="4" fill={color} opacity="0.85" />
          <circle cx="18" cy="11" r="4" fill={color} opacity="0.8" />
          <circle cx="15.5" cy="17.5" r="4" fill={color} opacity="0.85" />
          <circle cx="8.5" cy="17.5" r="4" fill={color} opacity="0.8" />
          <circle cx="6" cy="11" r="4" fill={color} opacity="0.85" />
          <circle cx="12" cy="12" r="2.3" fill="#fef08a" />
        </svg>
      );
    }
    case 'leaves': {
      const colors = ['#fb923c', '#f59e0b', '#ef4444', '#fcd34d'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2C15 7 20 9 19 15C18 19 13 21 12 22C11 21 6 19 5 15C4 9 9 7 12 2Z" fill={color} opacity="0.82" />
          <path d="M12 5V22" stroke="#7c2d12" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );
    }
    case 'snow': {
      const colors = ['#e0f2fe', '#bae6fd', '#ddd6fe', '#ffffff'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2V22M2 12H22M5 5L19 19M19 5L5 19" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.78" />
        </svg>
      );
    }
    case 'tet': {
      const isGoldCoin = idx % 3 === 0;
      if (isGoldCoin) {
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8" fill="#fbbf24" opacity="0.85" />
            <rect x="9.5" y="9.5" width="5" height="5" fill="#7f1d1d" />
          </svg>
        );
      }
      const color = idx % 2 === 0 ? '#fde047' : '#fda4af';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="6" r="4" fill={color} opacity="0.88" />
          <circle cx="17.5" cy="11" r="4" fill={color} opacity="0.82" />
          <circle cx="15" cy="17.5" r="4" fill={color} opacity="0.88" />
          <circle cx="9" cy="17.5" r="4" fill={color} opacity="0.82" />
          <circle cx="6.5" cy="11" r="4" fill={color} opacity="0.88" />
          <circle cx="12" cy="12" r="2.2" fill="#dc2626" />
        </svg>
      );
    }
    case 'patriotic': {
      const color = idx % 2 === 0 ? '#fde047' : '#ef4444';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6L12 2Z"
            fill={color}
            opacity="0.86"
          />
        </svg>
      );
    }
    case 'kids': {
      const colors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#c084fc'];
      const color = colors[idx % colors.length];
      if (idx % 2 === 0) {
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <ellipse cx="12" cy="10" rx="6.5" ry="8" fill={color} opacity="0.82" />
            <path d="M12 18V23" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.7" />
          </svg>
        );
      }
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6L12 2Z" fill={color} opacity="0.85" />
        </svg>
      );
    }
    case 'lanterns': {
      const color = idx % 2 === 0 ? '#fbbf24' : '#f97316';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="7" y="5" width="10" height="12" rx="5" fill={color} opacity="0.85" />
          <line x1="12" y1="2" x2="12" y2="5" stroke="#fde047" strokeWidth="1.5" />
          <line x1="12" y1="17" x2="12" y2="22" stroke="#ef4444" strokeWidth="1.5" />
        </svg>
      );
    }
    case 'floral': {
      const colors = ['#f472b6', '#e879f9', '#fbbf24', '#fb7185'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <ellipse cx="12" cy="12" rx="4.5" ry="8" transform="rotate(25 12 12)" fill={color} opacity="0.82" />
        </svg>
      );
    }
    case 'fireworks': {
      const colors = ['#facc15', '#ec4899', '#38bdf8', '#a855f7'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    }
    case 'sunbeams':
    default: {
      const colors = ['#7dd3fc', '#fde047', '#fdba74'];
      const color = colors[idx % colors.length];
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="5" fill={color} opacity="0.7" />
        </svg>
      );
    }
  }
};

export function SeasonalAmbientLayer({ theme }) {
  if (!theme) return null;
  const isRising = theme.particleType === 'kids' || theme.particleType === 'sunbeams' || theme.particleType === 'lanterns';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print seasonal-ambient-layer"
    >
      <div
        className="absolute -top-28 -left-24 w-96 h-96 rounded-full blur-3xl opacity-40 seasonal-orb-a"
        style={{ background: theme.accentColor }}
      />
      <div
        className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-35 seasonal-orb-b"
        style={{ background: theme.accentSecondary }}
      />
      <div
        className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-30 seasonal-orb-a"
        style={{ background: theme.accentColor }}
      />

      {PARTICLE_SLOTS.map((slot, idx) => (
        <span
          key={idx}
          className={isRising ? 'seasonal-particle-rise' : 'seasonal-particle-fall'}
          style={{
            left: slot.left,
            animationDelay: slot.delay,
            animationDuration: slot.duration,
            '--drift': slot.drift
          }}
        >
          {renderParticleGlyph(theme.particleType, idx, slot.size)}
        </span>
      ))}
    </div>
  );
}
