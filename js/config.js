/* =========================================================
   청첩장 설정 파일
   ※ 이 파일만 고치면 대부분의 내용이 바뀝니다.
   ※ "【 】" 로 표시된 값은 꼭 실제 내용으로 바꿔 주세요.
   ========================================================= */
window.WEDDING = {
  /* ---------- 신랑 · 신부 ---------- */
  groom: {
    name: "손동환",
    first: "동환",              // 인사말에 쓰는 이름
    en: "DONGHWAN",
    father: "손형래",
    mother: "조명옥",
    relation: "아들",            // 장남/차남/아들 등
    photo: "images/groom.jpg?v=3",
    intro: "【신랑 한 줄 소개】"
  },
  bride: {
    name: "신연주",
    first: "연주",
    en: "YEONJOO",
    father: "신영민",
    mother: "이정연",
    relation: "딸",
    photo: "images/bride.jpg?v=2",
    intro: "【신부 한 줄 소개】"
  },

  /* ---------- 예식 일시 ---------- */
  // 한국 시간 기준. 시간은 24시간제로 적어 주세요.
  date: "2027-05-15T17:00:00+09:00",
  dateText: "2027년 5월 15일 토요일 오후 5시",

  /* ---------- 인사말 ---------- */
  greetingTitle: "초대합니다",
  // 인사말 본문. 빈 줄 "" 은 문단 간격.
  greeting: [
    "수 많은 별들을 품고 빛나던 두 은하가 만나면,",
    "어느 한쪽의 빛을 삼키지 않고",
    "서로가 가진 아름다움을 유지한 채",
    "하나의 은하가 된다고 합니다.",
    "",
    "동환이가 가진 섬세함과 연주가 가진 현명함,",
    "동환이가 가진 듬직함과 연주가 가진 따스함,",
    "",
    "저희 둘도 서로가 가진 빛으로 빛날 수 있도록",
    "서로의 다름과 아름다움을 지켜주며",
    "함께하기에 더욱 아름다운 우리가 되고자 합니다.",
    "",
    "동환이와 연주라는 두 은하가 만나",
    "새로운 은하가 되는 그 순간을 함께해주세요."
  ],
  // 인사말 마지막 강조 문단 (진하게 표시)
  greetingClosing: [
    "동환이와 연주를 빛나게 해주는",
    "아름다운 별 중 하나인 당신을",
    "우리가 하나되는 그 순간에 초대합니다."
  ],

  /* ---------- 사진 ---------- */
  mainPhoto: "images/main.jpg",
  // 폴라로이드 사진 덱 (caption은 사진 아래 타자기 글씨)
  polaroids: [
    { src: "images/polaroid-01.jpg", caption: "2021.04 · first day" },
    { src: "images/polaroid-02.jpg", caption: "2022.01 · winter" },
    { src: "images/polaroid-03.jpg", caption: "2023.07 · summer trip" },
    { src: "images/polaroid-04.jpg", caption: "2024.10 · autumn" },
    { src: "images/polaroid-05.jpg", caption: "2025.12 · proposal" },
    { src: "images/polaroid-06.jpg", caption: "2027.05 · wedding" }
  ],
  // 갤러리 (OUR MOMENTS 사진도 여기에 함께 담았어요)
  gallery: [
    "images/polaroid-01.jpg", "images/polaroid-02.jpg", "images/polaroid-03.jpg",
    "images/polaroid-04.jpg", "images/polaroid-05.jpg", "images/polaroid-06.jpg",
    "images/gallery-01.jpg", "images/gallery-02.jpg", "images/gallery-03.jpg",
    "images/gallery-04.jpg", "images/gallery-05.jpg", "images/gallery-06.jpg",
    "images/gallery-07.jpg", "images/gallery-08.jpg", "images/gallery-09.jpg"
  ],
  galleryInterval: 3500,        // 자동 넘김 간격(ms)

  /* ---------- 오시는 길 ---------- */
  venue: {
    name: "더베일리하우스 삼성점",
    nameEn: "THE BAILEY HOUSE",
    hall: "",                    // 홀 이름/층 (비워 두면 안 보임)
    address: "서울 강남구 영동대로 506 (삼성동 168-3)",
    tel: "【예식장 전화번호】",
    lat: 37.5078,                // 지도 핀 위치 (대략값, 필요하면 카카오맵 좌표로 교체)
    lng: 127.0634,
  },
  transport: [
    { label: "주차",   text: "건물 내 주차가 불가하며,\n자차 이용 시 더베일리하우스에서 안내 받으시길 바랍니다.\n편안한 발걸음을 위해 대중교통 이용을 추천드립니다." },
    { label: "지하철", text: "2호선 삼성역 8번 출구" },
    { label: "버스",   text: "삼성역 7번 출구 정류장 하차" },
    { label: "자가용", text: "내비게이션에 '더베일리하우스 삼성점' 검색\n(건물 내 주차 불가)" }
  ],

  /* ---------- 마음 전하실 곳 ---------- */
  accounts: {
    groom: [
      { role: "신랑", name: "손동환",         bank: "【은행】", number: "【계좌번호】" },
      { role: "아버지", name: "손형래", bank: "【은행】", number: "【계좌번호】" },
      { role: "어머니", name: "조명옥", bank: "【은행】", number: "【계좌번호】" }
    ],
    bride: [
      { role: "신부", name: "신연주",         bank: "【은행】", number: "【계좌번호】" },
      { role: "아버지", name: "신영민", bank: "【은행】", number: "【계좌번호】" },
      { role: "어머니", name: "이정연", bank: "【은행】", number: "【계좌번호】" }
    ]
  },

  /* ---------- GUEST SNAP ---------- */
  guestSnapUrl: "【드롭박스 파일 요청 링크】",

  /* ---------- 외부 서비스 키 ---------- */
  // Supabase: 프로젝트 Settings → API 에서 복사
  supabaseUrl: "",              // 예) https://abcdxyz.supabase.co
  supabaseKey: "",              // anon(공개) 키 또는 publishable 키
  // 카카오: developers.kakao.com → 내 애플리케이션 → 앱 키 → JavaScript 키
  kakaoJsKey: "630365500290933d1f40f18ffcd98004"
};
