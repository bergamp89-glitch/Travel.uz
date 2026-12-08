import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  ALL,
  BookingRecord,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_USER,
  NotificationItem,
  UserProfile,
  UserReview,
  uzs
} from "./data";
import { CustomSelect } from "./CustomControls";
import {
  AwardIcon,
  BellIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  HotelIcon,
  InfoIcon,
  LuggageIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  StarIcon,
  TourIcon,
  TrashIcon,
  UserIcon
} from "./icons";
import { sanitizeProfileAvatar, UserAvatar } from "./UserAvatar";

function resizeAvatarFile(file: File, maxSize = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi"));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) {
        reject(new Error("Rasm ma'lumoti topilmadi"));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const target = Math.min(maxSize, side);
        const canvas = document.createElement("canvas");
        canvas.width = target;
        canvas.height = target;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export type ProfileTab =
  | "personal"
  | "bookings"
  | "reviews"
  | "notifications"
  | "support"
  | "settings";

type BookingFilter = "all" | "pending" | "confirmed" | "cancelled";

const PROFILE_SECTIONS: {
  id: ProfileTab;
  iconClass: string;
  icon: (props: { size?: number }) => JSX.Element;
  title: string;
  subtitle: string;
}[] = [
    {
      id: "personal",
      iconClass: "user",
      icon: UserIcon,
      title: "Shaxsiy ma'lumotlar",
      subtitle: "Profilingizni yangilang va shaxsiy ma'lumotlaringizni to'g'ri saqlang"
    },
    {
      id: "bookings",
      iconClass: "bookings",
      icon: LuggageIcon,
      title: "Mening bronlarim",
      subtitle: "Kutilmoqda, tasdiqlangan va bekor qilingan sayohat buyurtmalaringiz ro'yxati"
    },
    {
      id: "reviews",
      iconClass: "reviews",
      icon: StarIcon,
      title: "Mening sharhlarim & Baholarim",
      subtitle: "Siz qoldirgan sharhlar, yulduzchalar va samimiy tavsiyalar"
    },
    {
      id: "notifications",
      iconClass: "notifications",
      icon: BellIcon,
      title: "Bildirishnomalar markazi",
      subtitle: "Bron statusi, maxsus chegirmalar va tizim xabarnomalari"
    },
    {
      id: "support",
      iconClass: "support",
      icon: HelpCircleIcon,
      title: "Yordam & Qo'llab-quvvatlash",
      subtitle: "24/7 qo'llab-quvvatlash xizmati va tez-tez beriladigan savollar (FAQ)"
    },
    {
      id: "settings",
      iconClass: "settings",
      icon: ShieldIcon,
      title: "Sozlamalar & Xavfsizlik",
      subtitle: "Valyuta, til, SMS bildirishnomalar va hisob xavfsizligi parametrlari"
    }
  ];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved) as T;
  } catch {
    // ignore
  }
  return fallback;
}

export default function ProfileView({
  onBack,
  onNavigateListing
}: {
  onBack: () => void;
  onNavigateListing: (kind: "hotel" | "tour", id: number) => void;
}) {
  const [activeModal, setActiveModal] = useState<ProfileTab | null>(null);
  const [bookingFilter, setBookingFilter] = useState<BookingFilter>("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // 1. Shaxsiy ma'lumotlar
  const [user, setUser] = useState<UserProfile>(() => {
    const stored = readStorage("stayscape_user_profile", INITIAL_USER);
    const cleanedAvatar = sanitizeProfileAvatar(stored.avatar);
    if (cleanedAvatar !== stored.avatar) {
      const cleanedUser = { ...stored, avatar: cleanedAvatar };
      try {
        localStorage.setItem("stayscape_user_profile", JSON.stringify(cleanedUser));
      } catch {
        // ignore
      }
      return cleanedUser;
    }
    return stored;
  });
  const [editForm, setEditForm] = useState<UserProfile>(user);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // 2. Buyurtmalar (Bronlar)
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStorage("stayscape_bookings", INITIAL_BOOKINGS).map((b) => ({
      ...b,
      totalPrice: b.totalPrice < 100000 ? b.totalPrice * 13000 : b.totalPrice
    }))
  );

  // 3. Sharhlar
  const [reviews, setReviews] = useState<UserReview[]>(() =>
    readStorage("stayscape_reviews", INITIAL_REVIEWS)
  );

  // 4. Xabarnomalar
  const [notificationsList, setNotificationsList] = useState<NotificationItem[]>(() =>
    readStorage("stayscape_notifications", INITIAL_NOTIFICATIONS)
  );

  // 5. Sozlamalar (localStorage bilan sinxron)
  const [settings, setSettings] = useState(() =>
    readStorage("stayscape_settings", {
      currency: "UZS",
      language: "O'zbekcha",
      notificationsEnabled: true
    })
  );

  const updateSettings = (patch: Partial<typeof settings>) => {
    const updated = { ...settings, ...patch };
    setSettings(updated);
    localStorage.setItem("stayscape_settings", JSON.stringify(updated));
    showToast("Sozlamalar saqlandi.");
  };

  // Form State: Yangi sharh qoldirish
  const [showAddReview, setShowAddReview] = useState(false);
  const [revListingId, setRevListingId] = useState<number>(ALL[0].id);
  const [revRating, setRevRating] = useState<number>(5);
  const [revComment, setRevComment] = useState("");

  // Support / FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSuccess, setSupportSuccess] = useState(false);

  // Modal ochiq paytda body scroll-ni to'xtatish va Escape tugmasi
  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModal]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const normalizedForm = {
      ...editForm,
      avatar: sanitizeProfileAvatar(editForm.avatar)
    };
    setUser(normalizedForm);
    setEditForm(normalizedForm);
    localStorage.setItem("stayscape_user_profile", JSON.stringify(normalizedForm));
    showToast("Profil ma'lumotlari muvaffaqiyatli yangilandi!");
  };

  const handleResetForm = () => {
    setEditForm(user);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Iltimos, faqat rasm faylini tanlang (JPG, PNG, WEBP).");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("Rasm hajmi 10 MB dan oshmasligi kerak.");
      e.target.value = "";
      return;
    }
    try {
      const processed = await resizeAvatarFile(file);
      setEditForm((prev) => ({ ...prev, avatar: processed }));
    } catch {
      showToast("Rasmni yuklashda xatolik yuz berdi.");
    } finally {
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = () => {
    setEditForm((prev) => ({ ...prev, avatar: "" }));
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const handleCancelBooking = (id: string) => {
    if (!confirm("Haqiqatan ham ushbu bronni bekor qilmoqchimisiz?")) return;
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, status: "Bekor qilingan" as const } : b
    );
    setBookings(updated);
    localStorage.setItem("stayscape_bookings", JSON.stringify(updated));
    showToast("Bron bekor qilindi.");
  };

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) {
      alert("Iltimos, sharh matnini yozing.");
      return;
    }
    const targetListing = ALL.find((x) => x.id === revListingId);
    if (!targetListing) return;

    const newRev: UserReview = {
      id: `rev-${Date.now()}`,
      listingId: targetListing.id,
      listingName: targetListing.name,
      listingKind: targetListing.kind,
      city: targetListing.city,
      country: targetListing.country,
      rating: revRating,
      date: new Date().toISOString().slice(0, 10),
      comment: revComment.trim()
    };
    const updated = [newRev, ...reviews];
    setReviews(updated);
    localStorage.setItem("stayscape_reviews", JSON.stringify(updated));
    setShowAddReview(false);
    setRevComment("");
    showToast("Sharhingiz chop etildi. Rahmat!");
  };

  const handleDeleteReview = (id: string) => {
    if (!confirm("Haqiqatan ham ushbu sharhni o'chirmoqchimisiz?")) return;
    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    localStorage.setItem("stayscape_reviews", JSON.stringify(updated));
    showToast("Sharh o'chirildi.");
  };

  const handleMarkAllNotifsRead = () => {
    const updated = notificationsList.map((n) => ({ ...n, read: true }));
    setNotificationsList(updated);
    localStorage.setItem("stayscape_notifications", JSON.stringify(updated));
    showToast("Barcha xabarnomalar o'qilgan deb belgilandi.");
  };

  const handleDeleteNotification = (id: string) => {
    const updated = notificationsList.filter((n) => n.id !== id);
    setNotificationsList(updated);
    localStorage.setItem("stayscape_notifications", JSON.stringify(updated));
  };

  const handleSendSupport = (e: FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSuccess(true);
    setSupportSubject("");
    setSupportMessage("");
    setTimeout(() => setSupportSuccess(false), 4000);
    showToast("Murojaatingiz qabul qilindi! Konsyerjimiz tez orada javob beradi.");
  };

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === "pending") return b.status === "Kutilmoqda";
    if (bookingFilter === "confirmed") return b.status === "Tasdiqlangan";
    if (bookingFilter === "cancelled") return b.status === "Bekor qilingan";
    return true;
  });

  const unreadNotifsCount = notificationsList.filter((n) => !n.read).length;
  const activeSection = PROFILE_SECTIONS.find((s) => s.id === activeModal);

  return (
    <div className="profile-page">
      {toastMsg && (
        <div className="toast-notify glass">
          <CheckIcon size={18} /> {toastMsg}
        </div>
      )}

      {/* Breadcrumb & Navigation Header */}
      <div className="profile-breadcrumb-bar">
        <div className="profile-breadcrumb">
          <button type="button" className="breadcrumb-link" onClick={onBack}>
            Bosh sahifa
          </button>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">Mening profilim</span>
        </div>
        <button type="button" className="back-to-home-btn" onClick={onBack}>
          ← Bosh sahifaga qaytish
        </button>
      </div>

      {/* ================================================================
          HAMMASI 1 TA BORDERDA: YAGONA TARTIBLI PROFIL KARTASI
          ================================================================ */}
      <div className="profile-unified-card glass">
        {/* 1. Yuqori qism: Profil rasmi va ism-familiya */}
        <div className="puc-hero">
          <div className="puc-avatar-wrap">
            <UserAvatar src={user.avatar} alt={user.fullName} className="puc-avatar" />
          </div>

          <div className="puc-user-meta">
            <h2 className="puc-user-name">{user.fullName}</h2>
          </div>
        </div>

        {/* 2. Tartibli Bo'limlar Ro'yxati */}
        <div className="puc-menu-wrapper">
          <div className="puc-menu-header">
            <h3 className="puc-menu-title">Profil bo'limlari</h3>
          </div>

          <div className="puc-menu-list" role="list">
            {PROFILE_SECTIONS.map(({ id, iconClass, icon: Icon, title }) => (
              <div
                key={id}
                className="puc-menu-row"
                role="listitem"
                tabIndex={0}
                onClick={() => setActiveModal(id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setActiveModal(id);
                }}
              >
                <div className={`puc-icon-wrap ${iconClass}`}>
                  <Icon size={19} />
                </div>
                <div className="puc-row-content">
                  <h4 className="puc-row-title">{title}</h4>
                </div>
                <div className="puc-row-right">
                  <span className="puc-arrow">
                    <ChevronRightIcon size={16} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ALOHIDA OYNA (MODAL WINDOW DIALOG) */}
      {activeModal && activeSection && (
        <div
          className="profile-modal-overlay"
          onClick={() => setActiveModal(null)}
          role="presentation"
        >
          <div
            className="profile-modal-window glass"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
          >
            {/* Modal Header */}
            <div className="profile-modal-header">
              <div className="pm-header-info">
                <div className="pm-icon-wrap">
                  <activeSection.icon size={20} />
                </div>
                <div>
                  <h2 id="profile-modal-title" className="pm-title">
                    {activeSection.title}
                  </h2>
                  <p className="pm-subtitle">{activeSection.subtitle}</p>
                </div>
              </div>

              {/* Oynani yopish (✕) */}
              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setActiveModal(null)}
                aria-label="Oynani yopish"
                title="Yopish (Esc)"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="profile-modal-body">
              {/* BO'LIM 1: Shaxsiy ma'lumotlar formasi (Ro'yxat shaklida tartiblangan) */}
              {activeModal === "personal" && (
                <div className="content-tab-pane">
                  <form onSubmit={handleSaveProfile} className="standard-profile-form">
                    {/* 1. Profil surati bloki */}
                    <div className="form-card-block">
                      <div className="profile-field-row avatar-field-row">
                        <div className="profile-field-info">
                          <h4 className="form-block-title" style={{ marginBottom: 0 }}>Profil surati</h4>
                        </div>
                        <div className="profile-field-control">
                          <div className="avatar-selection-layout">
                            <UserAvatar
                              src={editForm.avatar}
                              alt={editForm.fullName}
                              className="current-avatar-preview"
                            />
                            <div className="avatar-pick-group">
                              <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarFileChange}
                                className="avatar-file-input"
                                aria-label="Profil rasmini yuklash"
                              />
                              <div className="avatar-upload-actions">
                                <button
                                  type="button"
                                  className="avatar-upload-btn"
                                  onClick={() => avatarInputRef.current?.click()}
                                >
                                  <CameraIcon size={15} />
                                  <span>
                                    {editForm.avatar ? "Rasmni almashtirish" : "Rasm yuklash"}
                                  </span>
                                </button>
                                {editForm.avatar && (
                                  <button
                                    type="button"
                                    className="avatar-remove-btn"
                                    onClick={handleRemoveAvatar}
                                  >
                                    <TrashIcon size={14} />
                                    <span>O'chirish</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2. Asosiy ma'lumotlar ro'yxati */}
                    <div className="form-card-block">
                      <h4 className="form-block-title">Asosiy ma'lumotlar</h4>

                      <div className="profile-form-list" role="list">
                        {/* 1. To'liq ism-familiya */}
                        <div className="profile-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <UserIcon size={15} className="row-title-icon" />
                              To'liq ism-familiya
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <div className="input-with-icon">
                              <UserIcon size={16} className="field-icon" />
                              <input
                                type="text"
                                required
                                value={editForm.fullName}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, fullName: e.target.value })
                                }
                                placeholder="Ismingiz va familiyangiz"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 2. Elektron pochta */}
                        <div className="profile-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <MailIcon size={15} className="row-title-icon" />
                              Elektron pochta
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <div className="input-with-icon">
                              <MailIcon size={16} className="field-icon" />
                              <input
                                type="email"
                                required
                                value={editForm.email}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, email: e.target.value })
                                }
                                placeholder="namuna@example.com"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3. Telefon raqam */}
                        <div className="profile-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <PhoneIcon size={15} className="row-title-icon" />
                              Telefon raqam
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <div className="input-with-icon">
                              <PhoneIcon size={16} className="field-icon" />
                              <input
                                type="tel"
                                required
                                value={editForm.phone}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, phone: e.target.value })
                                }
                                placeholder="+998 90 123 45 67"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4. Shahar */}
                        <div className="profile-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <MapPinIcon size={15} className="row-title-icon" />
                              Shahar
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <div className="input-with-icon">
                              <MapPinIcon size={16} className="field-icon" />
                              <input
                                type="text"
                                value={editForm.city}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, city: e.target.value })
                                }
                                placeholder="Toshkent"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 5. Mamlakat */}
                        <div className="profile-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <MapPinIcon size={15} className="row-title-icon" />
                              Mamlakat
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <div className="input-with-icon">
                              <MapPinIcon size={16} className="field-icon" />
                              <input
                                type="text"
                                value={editForm.country}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, country: e.target.value })
                                }
                                placeholder="O'zbekiston"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 6. Bio */}
                        <div className="profile-field-row bio-field-row" role="listitem">
                          <div className="profile-field-info">
                            <span className="field-label">
                              <InfoIcon size={15} className="row-title-icon" />
                              Qisqacha o'zingiz haqingizda (Bio)
                            </span>
                          </div>
                          <div className="profile-field-control">
                            <textarea
                              rows={3}
                              value={editForm.bio}
                              onChange={(e) =>
                                setEditForm({ ...editForm, bio: e.target.value })
                              }
                              placeholder="Sayohatga bo'lgan qiziqishlaringiz va o'zingiz haqingizda ma'lumot..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-actions-bar">
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={handleResetForm}
                      >
                        Asliga qaytarish
                      </button>
                      <button type="submit" className="btn primary">
                        O'zgarishlarni saqlash
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* BO'LIM 2: Mening bronlarim */}
              {activeModal === "bookings" && (
                <div className="content-tab-pane">
                  <div className="bookings-filter-bar" style={{ marginBottom: "20px" }}>
                    <button
                      type="button"
                      className={`filter-chip ${bookingFilter === "all" ? "active" : ""}`}
                      onClick={() => setBookingFilter("all")}
                    >
                      Barchasi
                    </button>
                    <button
                      type="button"
                      className={`filter-chip ${bookingFilter === "pending" ? "active" : ""}`}
                      onClick={() => setBookingFilter("pending")}
                    >
                      Kutilmoqda
                    </button>
                    <button
                      type="button"
                      className={`filter-chip ${bookingFilter === "confirmed" ? "active" : ""}`}
                      onClick={() => setBookingFilter("confirmed")}
                    >
                      Tasdiqlangan
                    </button>
                    <button
                      type="button"
                      className={`filter-chip ${bookingFilter === "cancelled" ? "active" : ""}`}
                      onClick={() => setBookingFilter("cancelled")}
                    >
                      Bekor qilingan
                    </button>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <div className="standard-empty-state">
                      <div className="empty-icon-wrap">
                        <LuggageIcon size={42} />
                      </div>
                      <h3>Buyurtmalar topilmadi</h3>
                      <p>
                        {bookingFilter === "pending"
                          ? "Hozirda kutilmoqda holatidagi bronlaringiz mavjud emas."
                          : bookingFilter === "confirmed"
                            ? "Tasdiqlangan bronlaringiz hozircha mavjud emas."
                            : bookingFilter === "cancelled"
                              ? "Bekor qilingan bronlaringiz mavjud emas."
                              : "Siz hali birorta ham bron amalga oshirmagansiz."}
                      </p>
                      <button
                        type="button"
                        className="btn primary sm"
                        onClick={() => {
                          setActiveModal(null);
                          onBack();
                        }}
                      >
                        Sayohatlarni ko'rish
                      </button>
                    </div>
                  ) : (
                    <div className="standard-bookings-list">
                      {filteredBookings.map((b) => (
                        <article key={b.id} className="standard-booking-card">
                          <div className="sb-thumb-wrap">
                            <img src={b.img} alt={b.name} className="sb-thumb" />
                            <span
                              className={`sb-badge ${b.status === "Tasdiqlangan"
                                  ? "confirmed"
                                  : b.status === "Kutilmoqda"
                                    ? "pending"
                                    : "cancelled"
                                }`}
                            >
                              {b.status}
                            </span>
                          </div>

                          <div className="sb-content">
                            <div className="sb-row-top">
                              <span className="sb-id">Buyurtma #{b.id}</span>
                              <span className="sb-type">
                                {b.listingKind === "hotel" ? (
                                  <>
                                    <HotelIcon size={14} /> Mehmonxona
                                  </>
                                ) : (
                                  <>
                                    <TourIcon size={14} /> Ekskursiya & Tur
                                  </>
                                )}
                              </span>
                            </div>

                            <h3 className="sb-title">{b.name}</h3>

                            <p className="sb-location">
                              <MapPinIcon size={14} /> {b.city}, {b.country}
                            </p>

                            <div className="sb-info-grid">
                              {b.checkIn && (
                                <div className="sb-info-cell">
                                  <span className="cell-label">Sanalar:</span>
                                  <span className="cell-val">
                                    {b.checkIn} — {b.checkOut}
                                  </span>
                                </div>
                              )}
                              {b.listingKind !== "hotel" && b.guests !== undefined && (
                                <div className="sb-info-cell">
                                  <span className="cell-label">Kishilar:</span>
                                  <span className="cell-val">{b.guests} nafar</span>
                                </div>
                              )}
                              <div className="sb-info-cell">
                                <span className="cell-label">Jami narx:</span>
                                <strong className="cell-val price">{uzs(b.totalPrice)}</strong>
                              </div>
                            </div>

                            <div className="sb-actions">
                              <button
                                type="button"
                                className="btn secondary sm"
                                onClick={() => {
                                  setActiveModal(null);
                                  onNavigateListing(b.listingKind, b.listingId);
                                }}
                              >
                                Batafsil ko'rish
                              </button>
                              {(b.status === "Kutilmoqda" || b.status === "Tasdiqlangan") && (
                                <button
                                  type="button"
                                  className="btn danger sm"
                                  onClick={() => handleCancelBooking(b.id)}
                                >
                                  Bekor qilish
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* BO'LIM 3: Mening sharhlarim */}
              {activeModal === "reviews" && (
                <div className="content-tab-pane">
                  <div className="section-subheading-bar">
                    <h3 className="sec-sub-title">
                      <StarIcon size={18} style={{ color: "#fbbf24" }} />
                      Mening sharhlarim ({reviews.length})
                    </h3>
                    <button
                      type="button"
                      className="btn primary sm"
                      onClick={() => setShowAddReview(!showAddReview)}
                    >
                      {showAddReview ? "Bekor qilish" : "+ Yangi sharh qoldirish"}
                    </button>
                  </div>

                  {showAddReview && (
                    <form onSubmit={handleAddReview} className="inline-add-card">
                      <div className="inline-form-header">
                        <h4 className="inline-form-title">Sayohat haqida fikringizni bildiring</h4>
                      </div>

                      <div className="form-grid-2">
                        <label className="form-field">
                          <span className="field-label">Maskan yoki turni tanlang</span>
                          <CustomSelect
                            value={String(revListingId)}
                            onChange={(v) => setRevListingId(Number(v))}
                            options={ALL.map((item) => ({
                              value: String(item.id),
                              label: `${item.name} (${item.city}, ${item.country})`
                            }))}
                          />
                        </label>

                        <div className="form-field">
                          <span className="field-label">Bahoingiz (Yulduzcha)</span>
                          <div className="star-rating-picker" style={{ height: "48px", alignItems: "center" }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                className={`star-picker-btn ${star <= revRating ? "filled" : ""}`}
                                onClick={() => setRevRating(star)}
                              >
                                ★
                              </button>
                            ))}
                            <span style={{ marginLeft: "10px", fontSize: "0.85rem", color: "#f4c27a" }}>
                              {revRating} / 5 yulduz
                            </span>
                          </div>
                        </div>
                      </div>

                      <label className="form-field full-width" style={{ marginTop: "10px" }}>
                        <span className="field-label">Sharhingiz matni</span>
                        <textarea
                          rows={3}
                          required
                          placeholder="Sizga nimalar yoqdi? Mehmonxona sharoiti, xizmat ko'rsatish va boshqa sayohatchilarga foydali tavsiyalaringiz..."
                          value={revComment}
                          onChange={(e) => setRevComment(e.target.value)}
                        />
                      </label>

                      <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                        <button type="submit" className="btn primary">
                          Sharhni chop etish
                        </button>
                        <button
                          type="button"
                          className="btn secondary"
                          onClick={() => setShowAddReview(false)}
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="reviews-list">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="review-card">
                        <div className="rc-top-row">
                          <div>
                            <h4 className="rc-target-title">{rev.listingName}</h4>
                            <p className="rc-target-loc">
                              <MapPinIcon size={12} /> {rev.city}, {rev.country}
                            </p>
                          </div>
                          <div className="rc-stars-row">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <span key={i}>★</span>
                            ))}
                          </div>
                        </div>

                        <p className="rc-comment">{rev.comment}</p>

                        <div className="rc-footer">
                          <span>Sana: {rev.date}</span>
                          <button
                            type="button"
                            className="btn danger sm"
                            onClick={() => handleDeleteReview(rev.id)}
                          >
                            O'chirish
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BO'LIM 4: Bildirishnomalar markazi */}
              {activeModal === "notifications" && (
                <div className="content-tab-pane">
                  <div className="section-subheading-bar">
                    <h3 className="sec-sub-title">
                      <BellIcon size={18} style={{ color: "#34d399" }} />
                      Xabarlar va Eslatmalar ({notificationsList.length})
                    </h3>
                    {unreadNotifsCount > 0 && (
                      <button
                        type="button"
                        className="btn secondary sm"
                        onClick={handleMarkAllNotifsRead}
                      >
                        Barchasini o'qilgan qilish
                      </button>
                    )}
                  </div>

                  <div className="notifications-list">
                    {notificationsList.map((notif) => (
                      <div
                        key={notif.id}
                        className={`notif-card ${!notif.read ? "unread" : ""}`}
                      >
                        <div className={`notif-icon-box ${notif.type}`}>
                          {notif.type === "booking" && <LuggageIcon size={18} />}
                          {notif.type === "promo" && <AwardIcon size={18} />}
                          {notif.type === "security" && <ShieldIcon size={18} />}
                          {notif.type === "system" && <BellIcon size={18} />}
                        </div>

                        <div className="notif-content">
                          <div className="notif-header-row">
                            <h4 className="notif-title">
                              {!notif.read && <span className="notif-dot" />}
                              {notif.title}
                            </h4>
                            <span className="notif-time">{notif.date}</span>
                          </div>
                          <p className="notif-message">{notif.message}</p>
                          <div className="notif-actions">
                            <button
                              type="button"
                              className="btn secondary sm"
                              onClick={() => handleDeleteNotification(notif.id)}
                            >
                              O'chirish
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BO'LIM 9: Yordam & Qo'llab-quvvatlash */}
              {activeModal === "support" && (
                <div className="content-tab-pane">
                  {/* 24/7 Aloqa kanallari - 1 ta umumiy border ichida ro'yxat */}
                  <div className="form-card-block" style={{ marginBottom: "24px" }}>
                    <h4 className="form-block-title">24/7 Tezkor aloqa kanallari</h4>
                    <div className="support-channels-list" role="list">
                      <a
                        href="https://t.me"
                        target="_blank"
                        rel="noreferrer"
                        className="support-channel-row"
                        role="listitem"
                      >
                        <div className="scc-icon-wrap">💬</div>
                        <div className="scc-row-body">
                          <h4 className="scc-title">Telegram Konsyerj</h4>
                          <p className="scc-desc">24/7 tezkor xabarlar va jonli yordam</p>
                        </div>
                        <div className="scc-row-action">
                          <span className="scc-contact-val">@stayscape_support</span>
                          <ChevronRightIcon size={16} className="scc-arrow" />
                        </div>
                      </a>

                      <a
                        href="tel:+998712004545"
                        className="support-channel-row"
                        role="listitem"
                      >
                        <div className="scc-icon-wrap">📞</div>
                        <div className="scc-row-body">
                          <h4 className="scc-title">Qaynoq liniya</h4>
                          <p className="scc-desc">Operatorlar bilan to'g'ridan-to'g'ri bog'lanish</p>
                        </div>
                        <div className="scc-row-action">
                          <span className="scc-contact-val">+998 71 200 45 45</span>
                          <ChevronRightIcon size={16} className="scc-arrow" />
                        </div>
                      </a>

                      <a
                        href="mailto:support@stayscape.uz"
                        className="support-channel-row"
                        role="listitem"
                      >
                        <div className="scc-icon-wrap">✉️</div>
                        <div className="scc-row-body">
                          <h4 className="scc-title">Elektron pochta</h4>
                          <p className="scc-desc">Rasmiy murojaat va hisob-kitoblar</p>
                        </div>
                        <div className="scc-row-action">
                          <span className="scc-contact-val">support@stayscape.uz</span>
                          <ChevronRightIcon size={16} className="scc-arrow" />
                        </div>
                      </a>
                    </div>
                  </div>

                  {/* Ko'p so'raladigan savollar (FAQ Accordion - Yagona borderda ro'yxat) */}
                  <div className="form-card-block" style={{ marginBottom: "24px" }}>
                    <h4 className="form-block-title">Ko'p so'raladigan savollar (FAQ)</h4>
                    <div className="faq-list" role="list">
                      {[
                        {
                          q: "Bronni bekor qilsam, to'lov qachon va qanday qaytariladi?",
                          a: "Hamkor mehmonxonalarimiz va turlarimiz bepul bekor qilish shartlariga muvofiq, kelish sanasidan 24-48 soat oldin bekor qilinsa, to'lov 100% miqdorda Stayscape hamyoningizga yoki kartangizga 1 ish kuni ichida to'liq qaytariladi."
                        },
                        {
                          q: "Stayscape ballari va VIP keshbek qanday ishlaydi?",
                          a: "Har bir muvaffaqiyatli broningiz uchun 3% dan 10% gacha keshbek hamda sadoqat ballari beriladi. Ballar to'planib borishi bilan sizning darajangiz (Gold Explorer, Platinum Voyager) oshadi va qo'shimcha imtiyozlarga ega bo'lasiz."
                        },
                        {
                          q: "Qanday qilib bir vaqtning o'zida oila yoki do'stlarim uchun bron qilsam bo'ladi?",
                          a: "'Hamroh sayohatchilar' bo'limiga oila a'zolaringiz yoki do'stlaringiz ma'lumotlarini bir marta kiritib qo'ysangiz, keyingi safar bron qilish jarayonida ularning hujjatlarini bir bosishda avtomatik tanlab buyurtmaga biriktirishingiz mumkin."
                        },
                        {
                          q: "To'lov kartam ma'lumotlari xavfsiz saqlanadimi?",
                          a: "Ha, barcha to'lov kartalari PCI-DSS xalqaro xavfsizlik talablariga muvofiq shifrlangan (tokenizatsiya) holda saqlanadi. Karta CVV kodi hech qachon saqlanmaydi."
                        }
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          role="listitem"
                          className={`faq-item ${openFaq === idx ? "open" : ""}`}
                        >
                          <button
                            type="button"
                            className="faq-question-btn"
                            onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                            aria-expanded={openFaq === idx}
                          >
                            <span>{item.q}</span>
                            <span className="faq-chevron">
                              <ChevronDownIcon size={16} />
                            </span>
                          </button>
                          {openFaq === idx && <div className="faq-answer">{item.a}</div>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* To'g'ridan-to'g'ri murojaat formasi */}
                  <form onSubmit={handleSendSupport} className="inline-add-card">
                    <h4 className="inline-form-title">Konsyerjga to'g'ridan-to'g'ri xabar yo'llash</h4>
                    <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.65)", marginBottom: "14px" }}>
                      Savol yoki maxsus istaklaringiz bo'lsa, quyidagi shaklni to'ldiring:
                    </p>

                    <label className="form-field" style={{ marginBottom: "12px" }}>
                      <span className="field-label">Mavzu</span>
                      <input
                        type="text"
                        required
                        placeholder="Masalan: Maxsus transfer buyurtma qilish"
                        value={supportSubject}
                        onChange={(e) => setSupportSubject(e.target.value)}
                      />
                    </label>

                    <label className="form-field full-width" style={{ marginBottom: "14px" }}>
                      <span className="field-label">Xabar matni</span>
                      <textarea
                        rows={3}
                        required
                        placeholder="Murojaatingiz tafsilotlari..."
                        value={supportMessage}
                        onChange={(e) => setSupportMessage(e.target.value)}
                      />
                    </label>

                    <button type="submit" className="btn primary">
                      Xabarni yuborish
                    </button>
                    {supportSuccess && (
                      <span style={{ marginLeft: "14px", color: "#4ade80", fontSize: "0.85rem" }}>
                        ✓ Xabaringiz yuborildi!
                      </span>
                    )}
                  </form>
                </div>
              )}

              {/* BO'LIM 6: Sozlamalar & Xavfsizlik */}
              {activeModal === "settings" && (
                <div className="content-tab-pane">
                  <div className="settings-section-card">
                    <h4 className="settings-block-heading">Interfeys va til parametrlari</h4>

                    <div className="standard-setting-row">
                      <div className="setting-info">
                        <strong>Asosiy Valyuta</strong>
                        <p>Narxlar va hisob-kitoblar qaysi valyutada aks etishi</p>
                      </div>
                      <div className="setting-control">
                        <CustomSelect
                          value={settings.currency}
                          onChange={(v) => updateSettings({ currency: v })}
                          options={[
                            { value: "UZS", label: "O'zbek so'mi (UZS so'm)" },
                            { value: "USD", label: "AQSH Dollari (USD $)" },
                            { value: "EUR", label: "Yevro (EUR €)" }
                          ]}
                        />
                      </div>
                    </div>

                    <div className="standard-setting-row">
                      <div className="setting-info">
                        <strong>Interfeys Tili</strong>
                        <p>Dastur menyulari, tugmalari va tavsiflari tili</p>
                      </div>
                      <div className="setting-control">
                        <CustomSelect
                          value={settings.language}
                          onChange={(v) => updateSettings({ language: v })}
                          options={[
                            { value: "O'zbekcha", label: "O'zbekcha" },
                            { value: "English", label: "English" },
                            { value: "Русский", label: "Русский" }
                          ]}
                        />
                      </div>
                    </div>

                    <div className="standard-setting-row">
                      <div className="setting-info">
                        <strong>SMS va Email Xabarnomalar</strong>
                        <p>Bron holati va maxsus chegirmalar haqida tezkor eslatmalar</p>
                      </div>
                      <div className="setting-control">
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={settings.notificationsEnabled}
                            onChange={(e) =>
                              updateSettings({ notificationsEnabled: e.target.checked })
                            }
                          />
                          <span className="slider round"></span>
                        </label>
                      </div>
                    </div>
                  </div>


                  <div className="settings-section-card danger-zone">
                    <h4 className="settings-block-heading danger">Xavfli hudud</h4>

                    <div className="standard-setting-row no-border">
                      <div className="setting-info">
                        <strong style={{ color: "#fca5a5" }}>Akkauntdan chiqish</strong>
                        <p>Ushbu qurilmadagi barcha faol sessiyalarni yakunlash</p>
                      </div>
                      <div className="setting-control">
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => {
                            if (confirm("Haqiqatan ham akkauntdan chiqmoqchimisiz?")) {
                              alert("Akkauntdan chiqildi.");
                            }
                          }}
                        >
                          Chiqish
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
