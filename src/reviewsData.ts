import { Kind, UserReview } from "./data";

export interface ItemReview {
  id: string;
  author: string;
  avatar: string;
  city: string;
  country: string;
  flag: string;
  rating: number;
  date: string;
  comment: string;
  likes: number;
  verified: boolean;
}

// Chiroyli real avatarlar
const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80"
];

// Turli shaharlar va turlar bo'yicha tabiiy sharhlar bazasi
export const BASE_REVIEWS_BY_LOCATION: Record<string, ItemReview[]> = {
  Samarqand: [
    {
      id: "rev-sam-1",
      author: "Jasur Rahimov",
      avatar: AVATARS[1],
      city: "Toshkent",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "Kecha, 18:40",
      comment: "Ajoyib maskan! Tarixiy Registon maydoniga piyoda 5 daqiqalik yo'l. Xonalar keng va toza, xodimlar nihoyatda xushmuomala. Ayniqsa ertalabki milliy somsa va qaymoqli nonushta unutilmas bo'ldi!",
      likes: 24,
      verified: true
    },
    {
      id: "rev-sam-2",
      author: "Elena Müller",
      avatar: AVATARS[2],
      city: "Myunxen",
      country: "Germaniya",
      flag: "🇩🇪",
      rating: 5,
      date: "3 kun oldin",
      comment: "Amazing architecture and genuine Uzbek hospitality! The courtyard in the evening with traditional lights is magical. Everything was organized on the highest level.",
      likes: 19,
      verified: true
    },
    {
      id: "rev-sam-3",
      author: "Farrux Qodirov",
      avatar: AVATARS[3],
      city: "Farg'ona",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 4.9,
      date: "O'tgan hafta",
      comment: "Xizmat ko'rsatish sifati juda yuqori. WiFi tezligi a'lo darajada ishladi, avtoturargoh qulay. Samarqandga yana kelsak albatta shu joyni tanlaymiz.",
      likes: 15,
      verified: true
    },
    {
      id: "rev-sam-4",
      author: "Anastasiya Petrova",
      avatar: AVATARS[4],
      city: "Sankt-Peterburg",
      country: "Rossiya",
      flag: "🇷🇺",
      rating: 5,
      date: "2 hafta oldin",
      comment: "Прекрасный сервис, очень чисто и уютно! Экскурсовод помог составить отличный маршрут по старинным улочкам. Огромное спасибо всей команде Stayscape!",
      likes: 31,
      verified: true
    },
    {
      id: "rev-sam-5",
      author: "Dilnoza Saidova",
      avatar: AVATARS[0],
      city: "Buxoro",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 4.8,
      date: "1 oy oldin",
      comment: "Sharqona muhit va zamonaviy qulayliklarning ajoyib uyg'unligi. Hammom jihozlari toza, to'shaklar juda qulay. Barchaga samimiy tavsiya qilaman.",
      likes: 11,
      verified: true
    }
  ],
  Buxoro: [
    {
      id: "rev-bux-1",
      author: "Kamola Umarova",
      avatar: AVATARS[0],
      city: "Toshkent",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "2 kun oldin",
      comment: "Eski Buxoroning sehrli havosi aynan shu yerda seziladi. Labi Hovuzga juda yaqin. Xonalar milliy naqshlar bilan bezatilgan, kechki chiroqlar ostida choy ichish o'zgacha zavq bag'ishlaydi.",
      likes: 28,
      verified: true
    },
    {
      id: "rev-bux-2",
      author: "Jean-Pierre Dupont",
      avatar: AVATARS[5],
      city: "Lion",
      country: "Fransiya",
      flag: "🇫🇷",
      rating: 5,
      date: "5 kun oldin",
      comment: "Superbe expérience au cœur de Boukhara ! Le personnel est attentionné et parle plusieurs langues. Le thé aux épices offert à l'arrivée était délicieux.",
      likes: 17,
      verified: true
    },
    {
      id: "rev-bux-3",
      author: "Bobur Mirzayev",
      avatar: AVATARS[1],
      city: "Samarqand",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 4.8,
      date: "O'tgan hafta",
      comment: "Shahar markazida joylashganiga qaramay ichkarida sokin va tinch muhit. Nonushtadagi milliy pishiriqlar va shirinliklar juda yoqdi. 5 yulduz!",
      likes: 12,
      verified: true
    },
    {
      id: "rev-bux-4",
      author: "Gulchehra Karimova",
      avatar: AVATARS[6],
      city: "Navoiy",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "2 hafta oldin",
      comment: "Bolalarimiz bilan keldik, oilaviy xona juda keng va qulay bo'ldi. Ma'muriyat barcha iltimoslarimizni tezda bajardi. Rahmat!",
      likes: 21,
      verified: true
    }
  ],
  Tog: [
    {
      id: "rev-mtn-1",
      author: "Shaxzod Bekmurodov",
      avatar: AVATARS[1],
      city: "Toshkent",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "Kechagina",
      comment: "Toza tog' havosi, archazorlar va sokinlik! Shahar shovqinidan qochib dam olish uchun ideal maskan. Isitish tizimi, basseyn va saunasi juda a'lo ishladi.",
      likes: 38,
      verified: true
    },
    {
      id: "rev-mtn-2",
      author: "Zilola Alimova",
      avatar: AVATARS[2],
      city: "Samarqand",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 4.9,
      date: "4 kun oldin",
      comment: "Tog' manzarasi shunchaki hayratlanarli! Bolalar uchun o'yingoh bor, taomlar yangi go'sht va tabiiy mahsulotlardan tayyorlanadi. Qaytib kelish niyatidamiz.",
      likes: 25,
      verified: true
    },
    {
      id: "rev-mtn-3",
      author: "Dmitriy Smirnov",
      avatar: AVATARS[5],
      city: "Olmaota",
      country: "Qozog'iston",
      flag: "🇰🇿",
      rating: 5,
      date: "1 hafta oldin",
      comment: "Отличный сервис, треккинг-гид показал самые красивые водопады и панорамные точки. После прогулки горячий чай из горных трав в беседке — это нечто!",
      likes: 22,
      verified: true
    }
  ],
  Ofis: [
    {
      id: "rev-off-1",
      author: "Akmal Saidov",
      avatar: AVATARS[1],
      city: "Toshkent",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "2 kun oldin",
      comment: "Ofis xodimlari juda tez va aniq ma'lumot berishdi. Oilamiz uchun qulay tur va vizalarni 2 kunda rasmiylashtirib berishdi. Shinam zal, bepul qahva va a'lo kayfiyat!",
      likes: 19,
      verified: true
    },
    {
      id: "rev-off-2",
      author: "Nargiza Jo'rayeva",
      avatar: AVATARS[0],
      city: "Samarqand",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "5 kun oldin",
      comment: "Menejerlar har bir tafsilotni mayda-chuyidasigacha tushuntirib, byudjetimizga eng mos taklifni tanlashga yordam berishdi. Rahmat!",
      likes: 14,
      verified: true
    },
    {
      id: "rev-off-3",
      author: "Temur Mahmudov",
      avatar: AVATARS[3],
      city: "Buxoro",
      country: "O'zbekiston",
      flag: "🇺🇿",
      rating: 5,
      date: "1 hafta oldin",
      comment: "Stayscape jamoasi bilan uzoq yillardan beri hamkorlik qilamiz. Hujjatlar rasmiylashtiruvi va bronlash hech qachon kechikmagan. 100% tavsiya qilaman.",
      likes: 27,
      verified: true
    }
  ]
};

// Umumiy zaxira sharhlar (har qanday joy uchun)
export const GENERIC_REVIEWS: ItemReview[] = [
  {
    id: "rev-gen-1",
    author: "Alisher Vohidov",
    avatar: AVATARS[1],
    city: "Toshkent",
    country: "O'zbekiston",
    flag: "🇺🇿",
    rating: 5,
    date: "3 kun oldin",
    comment: "Barcha kutganlarimizdan ham a'lo bo'ldi! Tozalik, tartib va mehmondo'stlik darajasi yuqori. Stayscape orqali band qilish ham juda qulay va tez o'tdi.",
    likes: 16,
    verified: true
  },
  {
    id: "rev-gen-2",
    author: "Sophie Martin",
    avatar: AVATARS[2],
    city: "Parij",
    country: "Fransiya",
    flag: "🇫🇷",
    rating: 5,
    date: "1 hafta oldin",
    comment: "Everything exceeded our expectations. The communication was flawless and the location is simply unmatched. We fell in love with this journey!",
    likes: 23,
    verified: true
  },
  {
    id: "rev-gen-3",
    author: "Bekzod To'rayev",
    avatar: AVATARS[5],
    city: "Qarshi",
    country: "O'zbekiston",
    flag: "🇺🇿",
    rating: 4.9,
    date: "10 kun oldin",
    comment: "Narx va sifat nisbati nihoyatda maqbul. Mehmonlar uchun barcha sharoitlar yaratilgan. Keyingi ta'tilda yana albatta shu yerni tanlaymiz.",
    likes: 11,
    verified: true
  },
  {
    id: "rev-gen-4",
    author: "Shahnoza Karimova",
    avatar: AVATARS[4],
    city: "Farg'ona",
    country: "O'zbekiston",
    flag: "🇺🇿",
    rating: 5,
    date: "2 hafta oldin",
    comment: "Juda qulay va xushbichim joy. Oila a'zolarimiz bilan mazza qilib hordiq chiqardik. Xodimlar har doim ochiq chehra bilan yordam berishdi.",
    likes: 19,
    verified: true
  }
];

/**
 * Berilgan listing yoki ofis uchun sharhlarni oladi (localStorage dagi yangi qo'shilgan sharhlar bilan birlashtirib).
 */
export function getReviewsForItem(
  kind: Kind | "office",
  id: number,
  city?: string,
  name?: string
): ItemReview[] {
  const isOffice = kind === "office";
  let baseList: ItemReview[] = [];

  if (isOffice) {
    baseList = [...BASE_REVIEWS_BY_LOCATION.Ofis];
  } else if (city && BASE_REVIEWS_BY_LOCATION[city]) {
    baseList = [...BASE_REVIEWS_BY_LOCATION[city]];
  } else if (
    name &&
    /chimgan|amirsoy|shohimardon|tog'/i.test(name)
  ) {
    baseList = [...BASE_REVIEWS_BY_LOCATION.Tog];
  } else {
    baseList = [...GENERIC_REVIEWS];
  }

  // Agar sharhlar 4 tadan kam bo'lsa, zaxiradan to'ldiramiz
  if (baseList.length < 5) {
    const extra = GENERIC_REVIEWS.filter((g) => !baseList.some((b) => b.id === g.id));
    baseList = [...baseList, ...extra.slice(0, 5 - baseList.length)];
  }

  // LocalStorage dan foydalanuvchi qo'shgan sharhlarni o'qib, boshiga qo'shamiz
  try {
    const localKey = `stayscape_reviews_item_${kind}_${id}`;
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const customReviews: ItemReview[] = JSON.parse(raw);
      if (Array.isArray(customReviews) && customReviews.length > 0) {
        baseList = [...customReviews, ...baseList];
      }
    }
  } catch {
    // ignore
  }

  return baseList;
}

/**
 * Yangi sharhni saqlash
 */
export function saveItemReview(
  kind: Kind | "office",
  id: number,
  itemName: string,
  city: string,
  country: string,
  newReview: Omit<ItemReview, "id" | "likes">
): ItemReview {
  const reviewId = `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const fullReview: ItemReview = {
    ...newReview,
    id: reviewId,
    likes: 1
  };

  try {
    const localKey = `stayscape_reviews_item_${kind}_${id}`;
    const raw = localStorage.getItem(localKey);
    const list: ItemReview[] = raw ? JSON.parse(raw) : [];
    list.unshift(fullReview);
    localStorage.setItem(localKey, JSON.stringify(list));

    // Shuningdek, profil bo'limidagi stayscape_reviews bilan ham sinxronlashtiramiz (agar listing bo'lsa)
    if (kind !== "office") {
      const userRevKey = "stayscape_reviews";
      const userRaw = localStorage.getItem(userRevKey);
      const userList: UserReview[] = userRaw ? JSON.parse(userRaw) : [];
      const userRevItem: UserReview = {
        id: reviewId,
        listingId: id,
        listingName: itemName,
        listingKind: kind,
        city,
        country,
        rating: Math.round(fullReview.rating),
        date: new Date().toISOString().slice(0, 10),
        comment: fullReview.comment
      };
      userList.unshift(userRevItem);
      localStorage.setItem(userRevKey, JSON.stringify(userList));
    }
  } catch {
    // ignore
  }

  return fullReview;
}
