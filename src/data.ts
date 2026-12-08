export type Kind = "hotel" | "tour";

export type HotelType = "ekonom" | "standart" | "komfort" | "lyuks" | "vip";

export type HotelTypeMeta = {
  id: HotelType;
  label: string;
  desc: string;
  color: string;
  bg: string;
  border: string;
};

export const HOTEL_TYPES: HotelTypeMeta[] = [
  {
    id: "ekonom",
    label: "Ekonom",
    desc: "Hamyonbop va qulay ekonom toifadagi mehmonxonalar",
    color: "#4ade80",
    bg: "rgba(34, 197, 94, 0.22)",
    border: "rgba(74, 222, 128, 0.48)"
  },
  {
    id: "standart",
    label: "Standart",
    desc: "Barcha zarur qulayliklarga ega standart mehmonxonalar",
    color: "#93c5fd",
    bg: "rgba(59, 130, 246, 0.22)",
    border: "rgba(147, 197, 253, 0.48)"
  },
  {
    id: "komfort",
    label: "Komfort",
    desc: "Keng xonalar va yuqori darajadagi komfort mehmonxonalar",
    color: "#38bdf8",
    bg: "rgba(14, 165, 233, 0.22)",
    border: "rgba(56, 189, 248, 0.48)"
  },
  {
    id: "lyuks",
    label: "Lyuks",
    desc: "Yuqori servis va 4–5 yulduzli lyuks mehmonxonalar",
    color: "#f4c27a",
    bg: "rgba(244, 194, 122, 0.22)",
    border: "rgba(244, 194, 122, 0.52)"
  },
  {
    id: "vip",
    label: "VIP",
    desc: "Eksklyuziv konsyerj va prezident darajasidagi VIP mehmonxonalar",
    color: "#e879f9",
    bg: "rgba(192, 38, 211, 0.24)",
    border: "rgba(232, 121, 249, 0.52)"
  }
];

export const getHotelTypeMeta = (type?: HotelType): HotelTypeMeta | undefined =>
  type ? HOTEL_TYPES.find((t) => t.id === type) : undefined;

type Coordinates = {
  lat: number;
  lng: number;
};

export type Listing = {
  id: number;
  kind: Kind;
  hotelType?: HotelType;
  name: string;
  city: string;
  country: string;
  address: string;
  coords: Coordinates;
  price: number;
  rating: number;
  reviews: number;
  img: string;
  images: string[];
  tags: string[];
  desc: string;
  features: string[];
  info: [string, string][];
};

export type Office = {
  id: number;
  name: string;
  city: string;
  country: string;
  address: string;
  coords: Coordinates;
  phone: string;
  email: string;
  hours: string;
  img: string;
  isHeadquarters?: boolean;
  desc: string;
};

export type BookingRecord = {
  id: string;
  listingId: number;
  listingKind: Kind;
  name: string;
  city: string;
  country: string;
  img: string;
  customerName: string;
  phone: string;
  email: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  totalPrice: number;
  date: string;
  status: "Kutilmoqda" | "Tasdiqlangan" | "Bekor qilingan";
};

export type UserProfile = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  bio: string;
  avatar: string;
  memberSince: string;
  loyaltyTier: string;
};

const photo = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const hotelInfo = (rooms: string): [string, string][] => [
  ["Ro'yxatdan o'tish (Check-in)", "14:00"],
  ["Chiqish (Check-out)", "12:00"],
  ["Xonalar soni", rooms],
  ["Bekor qilish", "48 soatgacha bepul"]
];
  
const tourInfo = (dur: string, grp: string, inc: string): [string, string][] => [
  ["Davomiyligi", dur],
  ["Guruh hajmi", grp],
  ["O'z ichiga oladi", inc],
  ["Muloqot tili", "O'zbek, Rus, Ingliz"]
];

export const ALL: Listing[] = [
  {
    id: 4,
    kind: "hotel",
    hotelType: "lyuks",
    name: "Registan Heritage Hotel",
    city: "Samarqand",
    country: "O'zbekiston",
    address: "Registon ko'chasi 14, Samarqand shahri, O'zbekiston",
    coords: { lat: 39.6542, lng: 66.976 },
    price: 1200000,
    rating: 4.8,
    reviews: 612,
    img: photo("photo-1542815905-7b9c2195e13a"),
    images: [
      photo("photo-1542815905-7b9c2195e13a"),
      photo("photo-1654424861093-1f0486b7f420"),
      photo("photo-1590490360182-c33d57733427"),
      photo("photo-1582719478250-c89cae4dc85b")
    ],
    tags: ["Registon yaqini", "Nonushta kiritilgan"],
    desc: "Registon maydoniga yurish masofasida joylashgan, Temuriylar davri girih naqshlari va zamonaviy qulayliklarni uyg'unlashtirgan butik mehmonxona. Ichki hovli bog'i va lyuks xonalari bilan sayyohlarning sevimli manzili.",
    features: ["Ichki hovli bog'i", "O'zbek milliy nonushtasi", "Bepul Wi‑Fi", "Ekskursiya xizmati", "Aeroportdan kutib olish", "Konditsioner", "Registon manzarasi"],
    info: hotelInfo("32 ta xona")
  },
  {
    id: 6,
    kind: "hotel",
    hotelType: "komfort",
    name: "Silk Road Palace",
    city: "Buxoro",
    country: "O'zbekiston",
    address: "Bahouddin Naqshband ko'chasi 45, Buxoro shahri, O'zbekiston",
    coords: { lat: 39.7745, lng: 64.417 },
    price: 1050000,
    rating: 4.6,
    reviews: 388,
    img: photo("photo-1725794551460-16af0f37cc56"),
    images: [
      photo("photo-1725794551460-16af0f37cc56"),
      photo("photo-1791601033955-9d2ddf28cb3c"),
      photo("photo-1791436105480-3bc697393a8d"),
      photo("photo-1578683010236-d716f9a3f461")
    ],
    tags: ["Tarixiy bino", "Ichki hovli"],
    desc: "Buxoroning eski shahrida qayta tiklangan XVI asr savdogar saroyida joylashgan mehmonxona. O'ymakor yog'och shiftlar, hammom va tinch ichki hovlida choy iching.",
    features: ["Tarixiy bino (XVI asr)", "Hovli qahvaxonasi", "Bepul Wi‑Fi", "An'anaviy hammom", "Nonushta kiritilgan", "Gid hamrohligida eski shahar sayrida"],
    info: hotelInfo("18 ta xona")
  },
  {
    id: 7,
    kind: "tour",
    name: "Samarqand Ipak Yo'li Sayohati",
    city: "Samarqand",
    country: "O'zbekiston",
    address: "Registon maydoni, Samarqand, O'zbekiston",
    coords: { lat: 39.6547, lng: 66.9758 },
    price: 3100000,
    rating: 4.9,
    reviews: 534,
    img: photo("photo-1792201672459-4a850ab608b9"),
    images: [
      photo("photo-1792201672459-4a850ab608b9"),
      photo("photo-1542815905-7b9c2195e13a"),
      photo("photo-1654424861093-1f0486b7f420"),
      photo("photo-1725794551460-16af0f37cc56")
    ],
    tags: ["3 kun", "Madaniyat"],
    desc: "Registon maydoni, Shohi Zinda va Go'ri Amirni tarixchi gid bilan birga o'rganing. Sharq bozoridagi ko'p rangli ziravor rastalaridan o'tib, ustaxonalarda ipak gilam to'qilishini kuzating.",
    features: ["Registon maydoni (3 ta madrasa)", "Shohi Zinda majmuasi", "Bibi Xonim masjidi", "Siob bozorida tushlik", "Ipak to'qish ustaxonasiga tashrif", "Shaxsiy haydovchi va konditsionerli avto"],
    info: tourInfo("3 kun", "Maksimal 10 kishi", "Gid, tushlik, transport, kirish chiptalari")
  },

  // ==========================================
  // 1. FARG'ONA VILOYATI (4 ta mock data)
  // ==========================================
  {
    id: 11,
    kind: "hotel",
    hotelType: "standart",
    name: "Grand Fergana Hotel & Spa",
    city: "Farg'ona",
    country: "O'zbekiston",
    address: "Al-Farg'oniy ko'chasi 28, Farg'ona shahri",
    coords: { lat: 40.3842, lng: 71.7843 },
    price: 850000,
    rating: 4.8,
    reviews: 340,
    img: photo("photo-1566073771259-6a8506099945"),
    images: [
      photo("photo-1566073771259-6a8506099945"),
      photo("photo-1618773928121-c32242e63f39"),
      photo("photo-1540555700478-4be289fbecef"),
      photo("photo-1582719508461-905c673771fd")
    ],
    tags: ["Shahar markazi", "Spa & Sauna"],
    desc: "Farg'ona shahrining qoq markazida joylashgan zamonaviy 4 yulduzli mehmonxona. Sharqona mehmondo'stlik an'analari va to'liq spa majmuasi bilan taniqli, biznes va turistlar orasida mashhur.",
    features: ["Yopiq basseyn", "Turk hammomi va sauna", "Bepul Wi‑Fi", "Milliy va evropa taomlari restorani", "Konferens zal (150 kishi sig'imi)", "Avtoturargoh"],
    info: hotelInfo("85 ta xona")
  },
  {
    id: 12,
    kind: "hotel",
    hotelType: "ekonom",
    name: "Rishton Kulolchilik Eko-Villalari",
    city: "Farg'ona",
    country: "O'zbekiston",
    address: "Usta Ibrohimov ko'chasi 15, Rishton tumani, Farg'ona viloyati",
    coords: { lat: 40.3586, lng: 71.2828 },
    price: 580000,
    rating: 4.9,
    reviews: 412,
    img: photo("photo-1790788369198-2e564a3c6c68"),
    images: [
      photo("photo-1790788369198-2e564a3c6c68"),
      photo("photo-1781389004754-01804abbad0c"),
      photo("photo-1781389005305-90f2f3f63bfc"),
      photo("photo-1590490360182-c33d57733427")
    ],
    tags: ["Kulolchilik", "Milliy Eko"],
    desc: "Dunyoga mashhur Rishton ko'k koshinli kulolchilik markazida joylashgan eko-villalar. Har bir villa qo'l bilan ishlangan sopol idishlar va ko'k-oq naqshlar bilan bezatilgan — haqiqiy O'zbek san'at uyasi.",
    features: ["Shaxsiy kulolchilik master-klassi", "An'anaviy tandir non va palov", "Bog' va choyxona", "Mahalliy usta bilan uchrashuvlar", "Bepul Wi‑Fi", "Aeroportga transfer (Farg'ona)"],
    info: hotelInfo("16 ta villa")
  },
  {
    id: 13,
    kind: "hotel",
    hotelType: "komfort",
    name: "Shohimardon Tog' Resort",
    city: "Farg'ona",
    country: "O'zbekiston",
    address: "Shohimardon daryo bo'yi, Farg'ona viloyati",
    coords: { lat: 39.9833, lng: 71.8 },
    price: 950000,
    rating: 4.8,
    reviews: 520,
    img: photo("photo-1506744038136-46273834b3fb"),
    images: [
      photo("photo-1506744038136-46273834b3fb"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1464822759023-fed622ff2c3b"),
      photo("photo-1510312305653-8ed496efae75")
    ],
    tags: ["Tog' havosi", "Qurbonko'l"],
    desc: "Tyan-Shan tog'lari bag'ridagi Shohimardon anklavida joylashgan resort. Dengiz sathidan 1500 metr balandlikdagi toza havo, Qurbonko'lning firuza suvlari va zilol tog' daryolari bilan o'ralgan xilvat oromgoh.",
    features: ["Tog' va ko'l panoramasi", "Kabel yo'li (kanatka)", "Otda tog' sayr marshrutlari", "Baliq ovlash (trout)", "Yopiq isitilgan hovuz", "Tog' taomlar restorani"],
    info: hotelInfo("22 ta yog'och kottej")
  },
  {
    id: 14,
    kind: "tour",
    name: "Qo'qon Xonligi Tarixiy Sayohati",
    city: "Farg'ona",
    country: "O'zbekiston",
    address: "Xudoyorxon o'rdasi, Istiqlol ko'chasi, Qo'qon shahri",
    coords: { lat: 40.5333, lng: 70.9333 },
    price: 700000,
    rating: 4.9,
    reviews: 680,
    img: photo("photo-1654424861093-1f0486b7f420"),
    images: [
      photo("photo-1654424861093-1f0486b7f420"),
      photo("photo-1542815905-7b9c2195e13a"),
      photo("photo-1792201672459-4a850ab608b9"),
      photo("photo-1725794551460-16af0f37cc56")
    ],
    tags: ["Xon o'rdasi", "1 kun"],
    desc: "Qo'qon xonligining so'nggi poytaxtida 1871 yilda qurilgan Xudoyorxon o'rdasi (113 xona, 7 darvoza), Jome masjidi va Norbuto'y madrasasini tarixchi gid bilan chuqur o'rganish. Qo'qon xalvasi va yog'li qiymasini tatib ko'ring.",
    features: ["Xudoyorxon o'rdasi (muzey)", "Jome masjidi (XVIII asr)", "Norbuto'y madrasasi", "Qo'qon holvasi va konfet zavodiga tashrif", "Hunarmandlar ko'chasi (zardo'zlik)", "Konditsionerli avto va gid"],
    info: tourInfo("8 soat", "Maksimal 15 kishi", "Gid, tushlik (Qo'qon osh), kirish chiptalari, transport")
  },

  // ==========================================
  // 2. NAMANGAN VILOYATI (4 ta mock data)
  // ==========================================
  {
    id: 15,
    kind: "hotel",
    hotelType: "komfort",
    name: "Namangan Grand Park Hotel",
    city: "Namangan",
    country: "O'zbekiston",
    address: "Mustaqillik ko'chasi 47, Namangan shahri",
    coords: { lat: 40.9983, lng: 71.6726 },
    price: 1000000,
    rating: 4.8,
    reviews: 890,
    img: photo("photo-1566665797739-1674de7a421a"),
    images: [
      photo("photo-1566665797739-1674de7a421a"),
      photo("photo-1618773928121-c32242e63f39"),
      photo("photo-1582719508461-905c673771fd"),
      photo("photo-1578683010236-d716f9a3f461")
    ],
    tags: ["Shahar markazi", "Oila uchun"],
    desc: "Namangan shahrining markaziy bog'i yonida joylashgan zamonaviy 4 yulduzli mehmonxona. Keng oilaviy xonalar, bolalar havzasi va Namanganning mashhur limon choy xizmatiga ega.",
    features: ["Bolalar va kattalar hovuzi", "Namangan limon choyi va noni", "Bepul Wi‑Fi", "Konferens zal", "Fitnes markazi", "Avtoturargoh"],
    info: hotelInfo("120 ta xona")
  },
  {
    id: 16,
    kind: "tour",
    name: "Chortoq Mineral Spa & Sanatoriy",
    city: "Namangan",
    country: "O'zbekiston",
    address: "Chortoq dam olish zonasi, Chortoq tumani, Namangan viloyati",
    coords: { lat: 41.0667, lng: 71.8167 },
    price: 900000,
    rating: 4.9,
    reviews: 630,
    img: photo("photo-1540555700478-4be289fbecef"),
    images: [
      photo("photo-1540555700478-4be289fbecef"),
      photo("photo-1571896349842-33c89424de2d"),
      photo("photo-1571003123894-1f0594d2b5d9"),
      photo("photo-1582719478250-c89cae4dc85b")
    ],
    tags: ["Sanatoriy", "Mineral suv"],
    desc: "Chortoq suv ombori sohilida joylashgan balneologik kurort-sanatoriy. Tabiiy mineral suv havzalari, zamonaviy fizioterapiya kabineti va tog' havosining shifo beruvchi kombinatsiyasi bilan taniqli.",
    features: ["Tabiiy mineral suv havzalari", "Tibbiy ko'rik va fizioterapiya", "To'liq 3 mahal taomnoma", "Suv bo'yida dam olish", "Sokin bog' va chang'i yo'laklari"],
    info: tourInfo("7 kun", "Individual / Oilaviy", "Mineral suv havzalari, fizioterapiya, 3 mahal taomnoma")
  },
  {
    id: 17,
    kind: "hotel",
    hotelType: "ekonom",
    name: "Kosonsoy Riverside Chalets",
    city: "Namangan",
    country: "O'zbekiston",
    address: "Kosonsoy daryosi sohili, Kosonsoy tumani, Namangan viloyati",
    coords: { lat: 41.25, lng: 71.55 },
    price: 650000,
    rating: 4.7,
    reviews: 290,
    img: photo("photo-1510312305653-8ed496efae75"),
    images: [
      photo("photo-1510312305653-8ed496efae75"),
      photo("photo-1506744038136-46273834b3fb"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1584132967334-10e028bd69f7")
    ],
    tags: ["Daryo bo'yi", "Tog' tabiati"],
    desc: "Kosonsoy daryosining shaffof suvlari bo'yidagi yog'och chalet-kottejlar. Tog' manzarasi, soy shovulli uyqu va mangal atrofida oilaviy kechalar uchun ajoyib tanlov.",
    features: ["Shaxsiy veranda (daryo manzarasi)", "Daryo bo'yida so'ri va mangal", "Baliq ovlash (mahalliy forel)", "Kvadrotsikl va veloprokat", "Bepul avtoturargoh"],
    info: hotelInfo("18 ta yog'och kottej")
  },
  {
    id: 18,
    kind: "tour",
    name: "Namangan Gullar Shahri & Axsikent Arxeologiyasi",
    city: "Namangan",
    country: "O'zbekiston",
    address: "Axsikent arxeologik yodgorligi, To'raqo'rg'on tumani, Namangan",
    coords: { lat: 40.8875, lng: 71.5583 },
    price: 520000,
    rating: 4.8,
    reviews: 310,
    img: photo("photo-1490750967868-88aa4486c946"),
    images: [
      photo("photo-1490750967868-88aa4486c946"),
      photo("photo-1725794551460-16af0f37cc56"),
      photo("photo-1791601033955-9d2ddf28cb3c"),
      photo("photo-1654424861093-1f0486b7f420")
    ],
    tags: ["Axsikent", "Gullar bog'i"],
    desc: "Qadimiy Farg'ona vodiysi poytaxti Axsikent xarobalari (VIII–XII asr), Namanganning mashhur gullar festivali va meva bog'lari hamda taniqli nonvoyxonalarda tandir non yopish sayohati.",
    features: ["Axsikent qazilmasi va arxeologiya muzeyi", "Yerosti yo'llari va qal'a qoldiqlari", "Namangan palovi va non nonushtasi", "Gullar bog'i sayri", "Gid ekskursiyasi", "Konditsionerli transport"],
    info: tourInfo("7 soat", "Maksimal 14 kishi", "Gid, tushlik, transport, kirish chiptalari")
  },

  // ==========================================
  // 3. ANDIJON VILOYATI (4 ta mock data)
  // ==========================================
  {
    id: 19,
    kind: "hotel",
    hotelType: "standart",
    name: "Bog'i Bobur Eko-Resort",
    city: "Andijon",
    country: "O'zbekiston",
    address: "Bobur ko'chasi 112, Andijon shahri",
    coords: { lat: 40.758, lng: 72.383 },
    price: 780000,
    rating: 4.9,
    reviews: 540,
    img: photo("photo-1584132967334-10e028bd69f7"),
    images: [
      photo("photo-1584132967334-10e028bd69f7"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1571003123894-1f0594d2b5d9"),
      photo("photo-1590490360182-c33d57733427")
    ],
    tags: ["Bobur bog'i", "Eko-resort"],
    desc: "Buyuk shoir va davlat arbobi Bobur Mirzo sharafiga qurilgan milliy bog' yaqinida joylashgan eko-resort. Andijonning baland qismidan shahar panoramasi va Farg'ona vodiysi manzarasi ko'rinadi.",
    features: ["Panoramik terasalar", "Bobur adabiyot muzeyiga yaqin", "O'zbek milliy oshxonasi (Andijon oshi)", "Ochiq ayvonlar va gul bog'", "Bepul Wi‑Fi", "Bolalar maydonchasi"],
    info: hotelInfo("35 ta xona va kottej")
  },
  {
    id: 20,
    kind: "tour",
    name: "Xonobod Tog' Kurorti & Sanatoriy",
    city: "Andijon",
    country: "O'zbekiston",
    address: "O'zbekiston ko'chasi 8, Xonobod shahri, Andijon viloyati",
    coords: { lat: 40.8033, lng: 72.985 },
    price: 1100000,
    rating: 4.9,
    reviews: 720,
    img: photo("photo-1464822759023-fed622ff2c3b"),
    images: [
      photo("photo-1464822759023-fed622ff2c3b"),
      photo("photo-1506744038136-46273834b3fb"),
      photo("photo-1540555700478-4be289fbecef"),
      photo("photo-1571896349842-33c89424de2d")
    ],
    tags: ["Sanatoriy", "Tog' havosi"],
    desc: "Dengiz sathidan 900 metr balandlikdagi Xonobod shahrida joylashgan kurort. Tog' toza havosi, 2 basseyn (yopiq va ochiq), piyoda yurish marshrutlari va to'liq tibbiy parvarish bilan o'ziga jalb qiladi.",
    features: ["Toza tog' havosi (900 m balandlik)", "Yopiq va ochiq isitilgan basseyn", "Tog' piyoda sayr yo'laklari", "Tibbiy fizioterapiya va massaj", "To'liq 3 mahal taomnoma"],
    info: tourInfo("7 kun", "Individual / Oilaviy", "Basseyn, fizioterapiya, massaj, 3 mahal taomnoma")
  },
  {
    id: 21,
    kind: "hotel",
    hotelType: "lyuks",
    name: "Andijon Plaza Luxury Hotel",
    city: "Andijon",
    country: "O'zbekiston",
    address: "Bobur shoh ko'chasi 45, Andijon shahri",
    coords: { lat: 40.7821, lng: 72.3442 },
    price: 950000,
    rating: 4.7,
    reviews: 430,
    img: photo("photo-1618773928121-c32242e63f39"),
    images: [
      photo("photo-1618773928121-c32242e63f39"),
      photo("photo-1566665797739-1674de7a421a"),
      photo("photo-1582719508461-905c673771fd"),
      photo("photo-1566073771259-6a8506099945")
    ],
    tags: ["Biznes", "Shahar markazi"],
    desc: "Andijon shahar markazida xalqaro standartlarga mos biznes va dam olish kompleksi. Keng konferens zallari, fitnes va 24/7 xona xizmati biznes sayohatchilar uchun ideal tanlov.",
    features: ["Zamonaviy fitnes markazi", "24/7 xona xizmati", "Biznes markaz (printer, proyektor)", "Lobby bar va kafe", "Yerosti avtoturargoh", "Bepul Wi‑Fi"],
    info: hotelInfo("72 ta xona")
  },
  {
    id: 22,
    kind: "tour",
    name: "Andijon Dengizi & Kanyonlar Ekspeditsiyasi",
    city: "Andijon",
    country: "O'zbekiston",
    address: "Andijon suv ombori, Xonobod tumani, Andijon viloyati",
    coords: { lat: 40.812, lng: 73.01 },
    price: 650000,
    rating: 4.8,
    reviews: 380,
    img: photo("photo-1501785888041-af3ef285b470"),
    images: [
      photo("photo-1501785888041-af3ef285b470"),
      photo("photo-1506744038136-46273834b3fb"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1464822759023-fed622ff2c3b")
    ],
    tags: ["Suv sarguzashti", "Tabiat"],
    desc: "Andijon suv omborining (mahalliylar 'Andijon dengizi' deydi) firuza suvlarida motorli qayiqda sayr, atrofdagi tog' daralari va yashil qirg'oq bo'ylab qiziqarli ekskursiya.",
    features: ["Motorli qayiqda suv ombori sayri", "Tog' darasi piyoda marshrutlari", "Baliqchilik va suv bo'yida piknik", "Tog' qishloqiga tashrif va milliy taomlar", "Shaxsiy transfer (Andijon — Xonobod)"],
    info: tourInfo("6 soat", "Maksimal 12 kishi", "Qayiq ijarasi, tushlik, gid, transport")
  },

  // ==========================================
  // 4. TOSHKENT VILOYATI (4 ta mock data)
  // ==========================================
  {
    id: 23,
    kind: "hotel",
    hotelType: "vip",
    name: "Amirsoy Mountain Resort & Alpine Chalet",
    city: "Toshkent viloyati",
    country: "O'zbekiston",
    address: "Amirsoy dam olish zonasi, Bo'stonliq tumani, Toshkent viloyati",
    coords: { lat: 41.5361, lng: 70.0211 },
    price: 2100000,
    rating: 4.9,
    reviews: 1420,
    img: photo("photo-1705104708451-f4fecf094cd4"),
    images: [
      photo("photo-1705104708451-f4fecf094cd4"),
      photo("photo-1769947393322-92c9a361b9c7"),
      photo("photo-1741537361987-3f77b24817b1"),
      photo("photo-1519681393784-d120267933ba")
    ],
    tags: ["Chang'i kurorti", "Alp shalesi"],
    desc: "Toshkentdan 80 km uzoqlikdagi Amirsoy — O'zbekistonning birinchi zamonaviy tog'-chang'i kurorti. 8 ta gondola va kresloli dor yo'llari, 10+ km chang'i trassalari va Yevropa uslubidagi alp shalelar.",
    features: ["Gondola dor yo'li (8 ta kabin)", "Qor qoplangan 10+ km trassa", "Isitiladigan alp hovuzi", "Spa va sauna majmuasi", "Alp restorani (tog' manzarasi)", "Chang'i ijarasi va instructor"],
    info: hotelInfo("48 ta alp shalesi")
  },
  {
    id: 24,
    kind: "hotel",
    hotelType: "lyuks",
    name: "Chorvoq Oromgohi Luxury Resort",
    city: "Toshkent viloyati",
    country: "O'zbekiston",
    address: "Chorvoq suv ombori sohili, Yusufxona qishlog'i, Bo'stonliq tumani",
    coords: { lat: 41.6315, lng: 70.0468 },
    price: 1450000,
    rating: 4.8,
    reviews: 980,
    img: photo("photo-1501785888041-af3ef285b470"),
    images: [
      photo("photo-1501785888041-af3ef285b470"),
      photo("photo-1571003123894-1f0594d2b5d9"),
      photo("photo-1506744038136-46273834b3fb"),
      photo("photo-1571896349842-33c89424de2d")
    ],
    tags: ["Chorvoq", "Suv bo'yi"],
    desc: "Chorvoq suv omborining moviy sohilida joylashgan mashhur kurort. Xususiy qumli plyaj, suv attraksionlari, 3 ta ochiq hovuz va tog' manzarasi — yozgi ta'tilning ideal manzili.",
    features: ["Xususiy qumli plyaj (500 m)", "3 ta ochiq hovuz", "Gidrotsikl, katamaran, wakeboard", "Bilyard va bouling zali", "Milliy va xalqaro restoran", "Bolalar mini-aquapark"],
    info: hotelInfo("210 ta xona")
  },
  {
    id: 25,
    kind: "hotel",
    hotelType: "lyuks",
    name: "Chimgan Eco Village & Spa Resort",
    city: "Toshkent viloyati",
    country: "O'zbekiston",
    address: "Katta Chimyon etagi, Bo'stonliq tumani, Toshkent viloyati",
    coords: { lat: 41.5167, lng: 69.9833 },
    price: 1200000,
    rating: 4.8,
    reviews: 670,
    img: photo("photo-1510312305653-8ed496efae75"),
    images: [
      photo("photo-1510312305653-8ed496efae75"),
      photo("photo-1464822759023-fed622ff2c3b"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1584132967334-10e028bd69f7")
    ],
    tags: ["Chimyon", "Archa o'rmoni"],
    desc: "Chimyon archazori qurshovida joylashgan zamonaviy eko-qishloq. Dengiz sathidan 1500 metr balandlikdagi toza havo, kvadrotsikl yo'llari va o'choq boshi kechalari uchun ideal joy.",
    features: ["Ot minish va treking marshrutlari", "Rus hammomi (banya)", "Tog' yo'llari bo'ylab kvadrotsikl", "O'choq boshi oshxonasi (qovurma)", "Chang'i va snowboard (qishda)", "Bepul Wi‑Fi va avtoturargoh"],
    info: hotelInfo("26 ta eko-kottej")
  },
  {
    id: 26,
    kind: "tour",
    name: "Parkent Quyosh Instituti & Uzumzorlar Agrotury",
    city: "Toshkent viloyati",
    country: "O'zbekiston",
    address: "Katta Quyosh pechi, Parkent tumani, Toshkent viloyati",
    coords: { lat: 41.2958, lng: 69.6781 },
    price: 580000,
    rating: 4.9,
    reviews: 490,
    img: photo("photo-1506377247377-2a5b3b417ebb"),
    images: [
      photo("photo-1506377247377-2a5b3b417ebb"),
      photo("photo-1506905925346-21bda4d32df4"),
      photo("photo-1470071459604-3b5ec3a7fe05"),
      photo("photo-1490750967868-88aa4486c946")
    ],
    tags: ["Quyosh Instituti", "Agrosayohat"],
    desc: "Dunyoda yagona bo'lgan Katta Quyosh pechi (62 m balandlikdagi parabolik reflektor) majmuasiga ilmiy ekskursiya, so'ngra Parkentning mashhur uzum bog'larida hosil yig'imi va degustatsiya.",
    features: ["Fizika-Quyosh instituti ko'rigi va ilmiy sharh", "Parkent uzumzorida uzum terish va tatib ko'rish", "Mahalliy non-somsa nonushtasi", "Tog' buloqlari va picnik", "Konditsionerli avto va gid", "Suvenir magazini"],
    info: tourInfo("6 soat", "Maksimal 16 kishi", "Gid, tushlik, kirish chiptalari, transport")
  },

  // ==========================================
  // 5. STANDART, LYUKS VA VIP MEHMONXONALAR
  // ==========================================
  {
    id: 27,
    kind: "hotel",
    hotelType: "vip",
    name: "Tashkent Imperial VIP Suites",
    city: "Toshkent",
    country: "O'zbekiston",
    address: "Amir Temur shoh ko'chasi 88, Yunusobod tumani, Toshkent",
    coords: { lat: 41.3264, lng: 69.2849 },
    price: 2650000,
    rating: 4.9,
    reviews: 840,
    img: photo("photo-1582719478250-c89cae4dc85b"),
    images: [
      photo("photo-1582719478250-c89cae4dc85b"),
      photo("photo-1578683010236-d716f9a3f461"),
      photo("photo-1571896349842-33c89424de2d"),
      photo("photo-1566073771259-6a8506099945")
    ],
    tags: ["5 yulduzli", "Shaxsiy konsyerj"],
    desc: "Toshkent markazida joylashgan prezident darajasidagi eksklyuziv VIP mehmonxona. Keng panoramik lyuks-svitlar, 24/7 shaxsiy konsyerj, premium spa va aeroportdan VIP-limuzin transferi.",
    features: ["24/7 shaxsiy butler va konsyerj", "Panoramik tom usti restorani", "Yopiq isitilgan hovuz va VIP spa", "Aeroportdan biznes-klass transfer", "Xususiy muzokaralar zali", "Shaxsiy fitnes murabbiy"],
    info: hotelInfo("42 ta VIP svit")
  },
  {
    id: 28,
    kind: "hotel",
    hotelType: "vip",
    name: "Samarkand Royal VIP Residence",
    city: "Samarqand",
    country: "O'zbekiston",
    address: "Ipak Yo'li turistik markazi, Samarqand",
    coords: { lat: 39.6712, lng: 67.0394 },
    price: 2350000,
    rating: 5.0,
    reviews: 615,
    img: photo("photo-1571896349842-33c89424de2d"),
    images: [
      photo("photo-1571896349842-33c89424de2d"),
      photo("photo-1582719508461-905c673771fd"),
      photo("photo-1540555700478-4be289fbecef"),
      photo("photo-1590490360182-c33d57733427")
    ],
    tags: ["VIP Rezidensiya", "Xususiy hovuz"],
    desc: "Samarqand xalqaro turistik markazi sohilida joylashgan hashamatli VIP rezidensiya. Xususiy villalar, eshkak eshish kanali manzarasi va jahon darajasidagi oshpazlar xizmati.",
    features: ["Xususiy isitiladigan basseyn", "Shaxsiy oshpaz va xona servisi", "Hammom, sauna va premium massaj", "Boqiy Shahar sayriga VIP kirish", "Vertolyot va avtomobil transferi", "Bepul yuqori tezlikli Wi‑Fi"],
    info: hotelInfo("28 ta VIP rezidensiya")
  },
  {
    id: 29,
    kind: "hotel",
    hotelType: "standart",
    name: "Toshkent City Comfort Hotel",
    city: "Toshkent",
    country: "O'zbekiston",
    address: "Navoiy shoh ko'chasi 32, Shayxontohur tumani, Toshkent",
    coords: { lat: 41.3208, lng: 69.2528 },
    price: 620000,
    rating: 4.7,
    reviews: 510,
    img: photo("photo-1590490360182-c33d57733427"),
    images: [
      photo("photo-1590490360182-c33d57733427"),
      photo("photo-1566665797739-1674de7a421a"),
      photo("photo-1618773928121-c32242e63f39"),
      photo("photo-1578683010236-d716f9a3f461")
    ],
    tags: ["Metro yaqini", "Nonushta kiritilgan"],
    desc: "Toshkent shahrining qulay nuqtasida joylashgan zamonaviy va hamyonbop standart mehmonxona. Xizmat safari hamda sayyohlar uchun barcha zarur sharoitlar, toza xonalar va mazali nonushta.",
    features: ["Shved stoli nonushta", "Bepul tezkor Wi‑Fi", "Metro va markazga piyoda 5 daqiqa", "24/7 qabulxona", "Konditsioner va smart-TV", "Bepul avtoturargoh"],
    info: hotelInfo("64 ta standart xona")
  },
  {
    id: 30,
    kind: "hotel",
    hotelType: "lyuks",
    name: "Buxoro Grand Lyuks Hotel",
    city: "Buxoro",
    country: "O'zbekiston",
    address: "Mustaqillik ko'chasi 19, Buxoro shahri",
    coords: { lat: 39.7681, lng: 64.4219 },
    price: 1550000,
    rating: 4.9,
    reviews: 475,
    img: photo("photo-1578683010236-d716f9a3f461"),
    images: [
      photo("photo-1578683010236-d716f9a3f461"),
      photo("photo-1582719478250-c89cae4dc85b"),
      photo("photo-1566073771259-6a8506099945"),
      photo("photo-1540555700478-4be289fbecef")
    ],
    tags: ["Lyuks xonalar", "Panoramik terassa"],
    desc: "Buxoro markazida zamonaviy hashamat va sharqona nafosatni birlashtirgan 5 yulduzli lyuks mehmonxona. Keng lyuks xonalar, terassali restoran va to'liq spa markaziga ega.",
    features: ["Keng lyuks va junior-svit xonalar", "Sharqona hammom va spa markazi", "Ochiq basseyn va quyosh terassasi", "Milliy va yevropa oshxonasi", "Aeroport va vokzaldan transfer", "24/7 xona xizmati"],
    info: hotelInfo("56 ta lyuks xona")
  }
];

export const OFFICES: Office[] = [
  {
    id: 101,
    name: "Stayscape Toshkent Bosh Ofisi",
    city: "Toshkent",
    country: "O'zbekiston",
    address: "Amir Temur shoh ko'chasi, 107-A, Mirzo Ulug'bek tumani, Toshkent",
    coords: { lat: 41.3385, lng: 69.2842 },
    phone: "+998 71 200 45 45",
    email: "tashkent@stayscape.uz",
    hours: "Dushanba - Shanba: 09:00 - 20:00",
    img: photo("photo-1486406146926-c627a92ad1ab"),
    isHeadquarters: true,
    desc: "Stayscape bosh ofisi: individual va korporativ sayohatlar, viza konsultatsiyasi hamda VIP bronlash markazi."
  },
  {
    id: 102,
    name: "Stayscape Samarqand Filiali",
    city: "Samarqand",
    country: "O'zbekiston",
    address: "Registon ko'chasi 24, Samarqand shahri",
    coords: { lat: 39.6547, lng: 66.9758 },
    phone: "+998 66 233 11 22",
    email: "samarkand@stayscape.uz",
    hours: "Har kuni: 09:00 - 19:00",
    img: photo("photo-1497366216548-37526070297c"),
    desc: "Qadimiy shahar sayyohlik markazi: tarixiy ekskursiyalar, gidlar va mahalliy turpaketlar departamenti."
  },
  {
    id: 103,
    name: "Stayscape Buxoro Filiali",
    city: "Buxoro",
    country: "O'zbekiston",
    address: "Bahouddin Naqshband ko'chasi 18, Buxoro shahri",
    coords: { lat: 39.7747, lng: 64.4286 },
    phone: "+998 65 224 88 99",
    email: "bukhara@stayscape.uz",
    hours: "Har kuni: 09:00 - 19:00",
    img: photo("photo-1497215728101-856f4ea42174"),
    desc: "Ipak yo'li bo'ylab sayohatlar va Buxoro madaniy merosiga oid maxsus turlar bo'limi."
  },
  {
    id: 104,
    name: "Stayscape Farg'ona Vodiysi Markazi",
    city: "Farg'ona",
    country: "O'zbekiston",
    address: "Al-Farg'oniy shoh ko'chasi 12, Farg'ona shahri",
    coords: { lat: 40.386, lng: 71.786 },
    phone: "+998 73 229 00 11",
    email: "fergana@stayscape.uz",
    hours: "Dushanba - Shanba: 09:00 - 19:00",
    img: photo("photo-1497366216548-37526070297c"),
    desc: "Farg'ona vodiysi (Farg'ona, Andijon, Namangan) bo'yicha mintaqaviy turizm koordinatsiya ofisi."
  },
  {
    id: 105,
    name: "Stayscape Dubay Xalqaro Ofisi",
    city: "Dubay",
    country: "BAA",
    address: "Level 14, Boulevard Plaza Tower 1, Downtown Dubai, UAE",
    coords: { lat: 25.2048, lng: 55.2708 },
    phone: "+971 4 362 7500",
    email: "dubai@stayscape.com",
    hours: "Har kuni: 10:00 - 22:00",
    img: photo("photo-1486406146926-c627a92ad1ab"),
    desc: "Yaqin Sharq mintaqasi bo'yicha bosh koordinatsiya markazi va xalqaro hamkorlik ofisi."
  }
];

export const INITIAL_USER: UserProfile = {
  fullName: "Azizbek Rahimov",
  email: "azizbek.travel@example.com",
  phone: "+998 90 123 45 67",
  city: "Toshkent",
  country: "O'zbekiston",
  bio: "Dunyo bo'ylab yangi madaniyatlar va ajoyib tabiat manzalarini kashf qilishni yaxshi ko'raman.",
  avatar: "",
  memberSince: "Mart, 2024",
  loyaltyTier: "Gold Explorer"
};

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: "BK-82914",
    listingId: 4,
    listingKind: "hotel",
    name: "Registan Heritage Hotel",
    city: "Samarqand",
    country: "O'zbekiston",
    img: photo("photo-1542815905-7b9c2195e13a", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    checkIn: "2026-12-10",
    checkOut: "2026-12-14",
    totalPrice: 5280000,
    date: "2026-11-12",
    status: "Tasdiqlangan"
  },
  {
    id: "BK-75103",
    listingId: 11,
    listingKind: "hotel",
    name: "Grand Fergana Hotel & Spa",
    city: "Farg'ona",
    country: "O'zbekiston",
    img: photo("photo-1566073771259-6a8506099945", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    checkIn: "2026-12-18",
    checkOut: "2026-12-21",
    totalPrice: 2550000,
    date: "2026-11-18",
    status: "Tasdiqlangan"
  },
  {
    id: "BK-64210",
    listingId: 7,
    listingKind: "tour",
    name: "Samarqand Ipak Yo'li Sayohati",
    city: "Samarqand",
    country: "O'zbekiston",
    img: photo("photo-1792201672459-4a850ab608b9", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    guests: 2,
    totalPrice: 6200000,
    date: "2026-10-20",
    status: "Kutilmoqda"
  },
  {
    id: "BK-91345",
    listingId: 6,
    listingKind: "hotel",
    name: "Silk Road Palace",
    city: "Buxoro",
    country: "O'zbekiston",
    img: photo("photo-1725794551460-16af0f37cc56", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    checkIn: "2026-12-05",
    checkOut: "2026-12-07",
    totalPrice: 2100000,
    date: "2026-11-22",
    status: "Kutilmoqda"
  },
  {
    id: "BK-53820",
    listingId: 13,
    listingKind: "hotel",
    name: "Shohimardon Tog' Resort",
    city: "Farg'ona",
    country: "O'zbekiston",
    img: photo("photo-1506744038136-46273834b3fb", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    checkIn: "2026-11-28",
    checkOut: "2026-11-30",
    totalPrice: 1900000,
    date: "2026-11-05",
    status: "Bekor qilingan"
  },
  {
    id: "BK-40761",
    listingId: 14,
    listingKind: "tour",
    name: "Qo'qon Xonligi Tarixiy Sayohati",
    city: "Farg'ona",
    country: "O'zbekiston",
    img: photo("photo-1654424861093-1f0486b7f420", 600),
    customerName: "Azizbek Rahimov",
    phone: "+998 90 123 45 67",
    email: "azizbek.travel@example.com",
    guests: 3,
    totalPrice: 2100000,
    date: "2026-10-14",
    status: "Bekor qilingan"
  }
];

export const uzs = (n: number) =>
  new Intl.NumberFormat("uz-UZ").format(Math.round(n)) + " so'm";
export const iso = (o: number) => new Date(Date.now() + o * 864e5).toISOString().slice(0, 10);
export const nightsBetween = (a: string, b: string) => Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 864e5));

export type UserReview = {
  id: string;
  listingId: number;
  listingName: string;
  listingKind: Kind;
  city: string;
  country: string;
  rating: number;
  date: string;
  comment: string;
};

export const INITIAL_REVIEWS: UserReview[] = [
  {
    id: "rev-1",
    listingId: 7,
    listingName: "Samarqand Ipak Yo'li Sayohati",
    listingKind: "tour",
    city: "Samarqand",
    country: "O'zbekiston",
    rating: 5,
    date: "2026-10-22",
    comment: "Ajoyib sayohat bo'ldi! Tarixiy obidalar, gidning chuqur bilimi va Samarqand oshining ta'mi unutilmas taassurot qoldirdi. Hamma do'stlarimga tavsiya qilaman!"
  },
  {
    id: "rev-2",
    listingId: 4,
    listingName: "Registan Heritage Hotel",
    listingKind: "hotel",
    city: "Samarqand",
    country: "O'zbekiston",
    rating: 5,
    date: "2026-09-15",
    comment: "Eski shahar markazida, Registonga juda yaqin. Xonalar toza, milliy uslubda bezatilgan va nonushta nihoyatda mazali!"
  }
];

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  date: string;
  type: "booking" | "promo" | "security" | "system";
  read: boolean;
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Buyurtmangiz tasdiqlandi (#BK-82914)",
    message: "Samarqand Registan Heritage Hotel mehmonxonasidagi broningiz muvaffaqiyatli qabul qilindi. Kelish sanasi: 10-dekabr, 2026.",
    date: "2026-11-12 14:30",
    type: "booking",
    read: false
  },
  {
    id: "notif-2",
    title: "Yangi VIP keshbek taqdim etildi! 🎁",
    message: "Sizning 'Gold Explorer' darajangiz uchun 150,000 so'm bonusli sayohat keshbeki hisobingizga o'tkazildi.",
    date: "2026-11-10 09:15",
    type: "promo",
    read: false
  },
  {
    id: "notif-3",
    title: "Xavfsizlik: yangi qurilmadan kirish",
    message: "Chrome brauzeri orqali Toshkent shahridan tizimga kirish qayd etildi. Agar bu siz bo'lmasangiz, parolni yangilang.",
    date: "2026-11-05 18:22",
    type: "security",
    read: true
  }
];

