import { CSSProperties, FormEvent, useEffect, useMemo, useState } from "react";
import {
  ALL,
  BookingRecord,
  HOTEL_TYPES,
  INITIAL_BOOKINGS,
  HotelType,
  Kind,
  Listing,
  OFFICES,
  getHotelTypeMeta,
  iso,
  nightsBetween,
  uzs
} from "./data";
import { GuestStepper } from "./CustomControls";
import Detail from "./Detail";
import MapView from "./MapView";
import ProfileView from "./ProfileView";
import {
  HomeIcon,
  HotelIcon,
  HotelTypeIcon,
  MapPinIcon,
  OfficeIcon,
  SparkleIcon,
  TourIcon,
  UserIcon
} from "./icons";

type Cat = "all" | Kind;
const CATS: { id: Cat; label: string; icon: (props: { size?: number }) => JSX.Element }[] = [
  { id: "all", label: "Barchasi", icon: SparkleIcon },
  { id: "hotel", label: "Mehmonxonalar", icon: HotelIcon },
  { id: "tour", label: "Turlar", icon: TourIcon }
];

export default function App() {
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    const f = () => setHash(location.hash);
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

  const detailMatch = hash.match(/^#\/(hotel|tour|office)\/(\d+)/);
  const isMap = hash === "#/map";
  const isProfile = hash === "#/profile";

  const navigateTo = (newHash: string) => {
    location.hash = newHash;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="bg" />

      {/* Global Navigation Header (Detail sahifasida o'zining headeri bor) */}
      {!detailMatch && (
        <Navbar
          activeHash={hash}
          onNavigate={navigateTo}
        />
      )}

      {detailMatch ? (
        <Detail kind={detailMatch[1] as Kind | "office"} id={+detailMatch[2]} />
      ) : isMap ? (
        <MapView onBack={() => navigateTo("")} />
      ) : isProfile ? (
        <ProfileView
          onBack={() => navigateTo("")}
          onNavigateListing={(kind, id) => navigateTo(`/${kind}/${id}`)}
        />
      ) : (
        <Home onNavigate={navigateTo} />
      )}
    </>
  );
}

function Navbar({
  activeHash,
  onNavigate
}: {
  activeHash: string;
  onNavigate: (hash: string) => void;
}) {
  const isHome = activeHash === "" || activeHash === "#stays";
  const isMap = activeHash === "#/map";
  const isProfile = activeHash === "#/profile";

  return (
    <>
      <header className="nav">
        <a
          href="#"
          className="logo"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("");
          }}
        >
          Stay<em>scape</em>
        </a>

        {/* Desktop Nav Links */}
        <nav className="nav-links desktop-nav">
          <a
            href="#stays"
            className={isHome ? "active" : ""}
            onClick={() => onNavigate("")}
          >
            Bosh sahifa
          </a>
          <a
            href="#/map"
            className={isMap ? "active nav-pill-link" : "nav-pill-link"}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/map");
            }}
          >
            <MapPinIcon size={12} style={{ color: "#f4c27a" }} />
            <span>Xarita</span>
          </a>
          <a
            href="#/profile"
            className={isProfile ? "active nav-pill-link" : "nav-pill-link"}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/profile");
            }}
          >
            <UserIcon size={12} style={{ color: "#f4c27a" }} />
            <span>Profil</span>
          </a>
        </nav>
      </header>

      {/* Mobile Bottom Navigation Bar (Pastki tugmalar) */}
      <nav className="mobile-bottom-nav glass" aria-label="Mobil pastki navigatsiya">
        <button
          type="button"
          className={`bottom-nav-btn ${isHome ? "active" : ""}`}
          onClick={() => onNavigate("")}
        >
          <HomeIcon size={15} className="bottom-nav-icon" />
          <span className="bottom-nav-label">Bosh sahifa</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${isMap ? "active" : ""}`}
          onClick={() => onNavigate("/map")}
        >
          <MapPinIcon size={15} className="bottom-nav-icon" />
          <span className="bottom-nav-label">Xarita</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${isProfile ? "active" : ""}`}
          onClick={() => onNavigate("/profile")}
        >
          <UserIcon size={15} className="bottom-nav-icon" />
          <span className="bottom-nav-label">Profil</span>
        </button>
      </nav>
    </>
  );
}

function Home({ onNavigate }: { onNavigate: (h: string) => void }) {
  const [cat, setCat] = useState<Cat>("all");
  const [hotelType, setHotelType] = useState<"all" | HotelType>("all");
  const [checkIn, setCheckIn] = useState(iso(7));
  const [checkOut, setCheckOut] = useState(iso(10));
  const [guests, setGuests] = useState(2);
  const nights = nightsBetween(checkIn, checkOut);

  const [bookingTarget, setBookingTarget] = useState<Listing | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [bookingDone, setBookingDone] = useState(false);

  const openBooking = (item: Listing) => {
    setBookingTarget(item);
    setFirstName("");
    setLastName("");
    setPhone("");
    setEmail("");
    setBookingDone(false);
  };

  const closeBooking = () => {
    setBookingTarget(null);
    setBookingDone(false);
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;

    // Profil uchun bronni saqlash
    const newBooking: BookingRecord = {
      id: `BK-${Math.floor(10000 + Math.random() * 90000)}`,
      listingId: bookingTarget.id,
      listingKind: bookingTarget.kind,
      name: bookingTarget.name,
      city: bookingTarget.city,
      country: bookingTarget.country,
      img: bookingTarget.img,
      customerName: `${firstName} ${lastName}`.trim(),
      phone,
      email: email.trim(),
      checkIn: bookingTarget.kind === "hotel" ? checkIn : undefined,
      checkOut: bookingTarget.kind === "hotel" ? checkOut : undefined,
      guests: bookingTarget.kind === "hotel" ? undefined : guests,
      totalPrice: bookingTarget.price * (bookingTarget.kind === "hotel" ? nights : guests),
      date: new Date().toISOString().slice(0, 10),
      status: "Kutilmoqda"
    };

    try {
      const existing = localStorage.getItem("stayscape_bookings");
      const list: BookingRecord[] = existing ? JSON.parse(existing) : [...INITIAL_BOOKINGS];
      list.unshift(newBooking);
      localStorage.setItem("stayscape_bookings", JSON.stringify(list));
    } catch {
      // ignore
    }

    setBookingDone(true);
  };

  useEffect(() => {
    if (!bookingTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBooking();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [bookingTarget]);

  const catCounts = useMemo(
    () => ({
      all: ALL.length,
      hotel: ALL.filter((x) => x.kind === "hotel").length,
      tour: ALL.filter((x) => x.kind === "tour").length
    }),
    []
  );

  const hotelTypeCounts = useMemo(() => {
    const counts = {} as Record<HotelType, number>;
    HOTEL_TYPES.forEach((t) => {
      counts[t.id] = ALL.filter((x) => x.kind === "hotel" && x.hotelType === t.id).length;
    });
    return counts;
  }, []);

  const sortList = (list: Listing[]) =>
    [...list].sort((a, b) => b.rating - a.rating);

  const results = useMemo(() => {
    const list = ALL.filter((x) => {
      if (cat !== "all" && x.kind !== cat) return false;
      if (cat === "hotel" && hotelType !== "all" && x.hotelType !== hotelType) return false;
      return true;
    });
    return sortList(list);
  }, [cat, hotelType]);

  const hotelGroups = useMemo(() => {
    return HOTEL_TYPES.map((meta) => ({
      meta,
      items: sortList(ALL.filter((x) => x.kind === "hotel" && x.hotelType === meta.id))
    })).filter((g) => g.items.length > 0);
  }, []);

  const activeHotelTypeMeta = hotelType !== "all" ? getHotelTypeMeta(hotelType) : undefined;
  const showGroupedView = cat === "hotel" && hotelType === "all";

  const handleSelectCat = (nextCat: Cat) => {
    setCat(nextCat);
    if (nextCat !== "hotel") {
      setHotelType("all");
    }
  };

  const handleSelectHotelType = (nextType: "all" | HotelType) => {
    if (nextType === "all") {
      setCat("hotel");
      setHotelType("all");
      return;
    }
    if (cat === "hotel" && hotelType === nextType) {
      setHotelType("all");
    } else {
      setCat("hotel");
      setHotelType(nextType);
    }
  };

  const renderCard = (x: Listing) => {
    const hotel = x.kind === "hotel";
    const tierMeta = hotel ? getHotelTypeMeta(x.hotelType) : undefined;

    return (
      <a
        key={x.kind + x.id}
        className="card glass"
        href={`#/${x.kind}/${x.id}`}
      >
        <div className="thumb">
          <img
            src={x.img}
            alt={x.name}
            loading="lazy"
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
          />
          <span className="badge">★ {x.rating}</span>
          <span className="badge kind">
            {hotel ? (
              <HotelIcon size={14} style={{ color: "#f4c27a" }} />
            ) : (
              <TourIcon size={14} style={{ color: "#f4c27a" }} />
            )}
            <span>{hotel ? "Mehmonxona" : "Tur"}</span>
          </span>
          {tierMeta && (
            <span
              className="badge hotel-tier"
              style={
                {
                  "--tier-color": tierMeta.color,
                  "--tier-bg": tierMeta.bg,
                  "--tier-border": tierMeta.border
                } as CSSProperties
              }
            >
              <HotelTypeIcon type={tierMeta.id} size={12} />
              <span>{tierMeta.label}</span>
            </span>
          )}
        </div>

        <div className="body">
          <h3>{x.name}</h3>
          <p className="loc">
            {x.city}, {x.country}
          </p>
          <div className="tags">
            {x.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="foot">
            <div>
              <strong>{uzs(x.price)}</strong>
              <small> / {hotel ? "kecha" : "1 kishi"}</small>
            </div>
            <button
              type="button"
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openBooking(x);
              }}
            >
              Bron qilish
            </button>
          </div>
        </div>
      </a>
    );
  };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Mehmonxonalar · Turlar · Qiziqarli Sayohatlar</p>
        <h1>
          O'zingiz orzu qilgan
          <br />
          <em>dam olish maskanini</em> toping
        </h1>
        <p className="sub">
          Dunyoning eng go'zal go'shalarida saralangan mehmonxonalar va unutilmas sayohatlar.
        </p>

        <div className="search glass">
          <label>
            <span>Kelish sanasi</span>
            <input
              type="date"
              value={checkIn}
              min={iso(0)}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (nextIn && checkOut <= nextIn) {
                  const nextDay = new Date(new Date(nextIn).getTime() + 864e5).toISOString().slice(0, 10);
                  setCheckOut(nextDay);
                }
              }}
            />
          </label>
          <label>
            <span>Ketish sanasi</span>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>
          <label className="search-guests">
            <span>Mehmonlar soni</span>
            <GuestStepper
              value={guests}
              onChange={setGuests}
              min={1}
              max={10}
              suffix="mehmon"
            />
          </label>
          <a className="btn" href="#stays">
            Qidirish
          </a>
        </div>
      </section>

      <main id="stays" className="stays">
        <div className="tabs">
          {CATS.map(({ id: k, label, icon: Icon }) => (
            <button
              key={k}
              type="button"
              className={cat === k ? "tab on" : "tab"}
              onClick={() => handleSelectCat(k)}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Mehmonxona turlari (Ekonom, Standart, Komfort, Lyuks, VIP) */}
        {cat === "hotel" && (
          <div className="hotel-type-bar glass" aria-label="Mehmonxona turlari bo'yicha filtr">
            <span className="hotel-type-label">Mehmonxona turi:</span>
            <div className="hotel-type-pills">
              <button
                type="button"
                className={`hotel-type-pill ${cat === "hotel" && hotelType === "all" ? "on" : ""}`}
                onClick={() => handleSelectHotelType("all")}
              >
                <SparkleIcon size={12} />
                <span>Barchasi</span>
                <small>{catCounts.hotel}</small>
              </button>

              {HOTEL_TYPES.map((t) => {
                const isActive = cat === "hotel" && hotelType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`hotel-type-pill ${isActive ? "on" : ""}`}
                    style={
                      {
                        "--tier-color": t.color,
                        "--tier-bg": t.bg,
                        "--tier-border": t.border
                      } as CSSProperties
                    }
                    onClick={() => handleSelectHotelType(t.id)}
                  >
                    <HotelTypeIcon type={t.id} size={13} />
                    <span>{t.label}</span>
                    <small>{hotelTypeCounts[t.id]}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="bar">
          <div className="bar-title">
            <h2>
              {cat === "tour"
                ? "Turlar"
                : activeHotelTypeMeta
                  ? `${activeHotelTypeMeta.label} mehmonxonalar`
                  : cat === "hotel"
                    ? "Mehmonxonalar"
                    : "Barcha takliflar"}
            </h2>
            {activeHotelTypeMeta && (
              <p className="bar-subtitle">{activeHotelTypeMeta.desc}</p>
            )}
          </div>
        </div>

        {showGroupedView ? (
          <div className="hotel-groups">
            {hotelGroups.map(({ meta, items }) => (
              <section key={meta.id} className="hotel-group">
                <div className="hotel-group-head">
                  <div className="hotel-group-title-wrap">
                    <span
                      className="hotel-group-icon"
                      style={
                        {
                          "--tier-color": meta.color,
                          "--tier-bg": meta.bg,
                          "--tier-border": meta.border
                        } as CSSProperties
                      }
                    >
                      <HotelTypeIcon type={meta.id} size={17} />
                    </span>
                    <div>
                      <div className="hotel-group-name-row">
                        <h3>{meta.label}</h3>
                        <span className="hotel-group-count">{items.length} ta</span>
                      </div>
                      <p className="hotel-group-desc">{meta.desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="hotel-group-more"
                    onClick={() => setHotelType(meta.id)}
                  >
                    Faqat {meta.label} →
                  </button>
                </div>

                <div className="grid">{items.map(renderCard)}</div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid">{results.map(renderCard)}</div>
        )}

        {/* Interactive Map & Office Promo Banner */}
        <section className="map-banner glass">
          <div className="map-banner-content">
            <span className="eyebrow">Google Xarita & Mijozlarga Xizmat Ko'rsatish</span>
            <h2>Mehmonxonalar, turlar va <em>ofislarimiz manzillari</em></h2>
            <p>
              Toshkent, Samarqand, Buxoro va Dubaydagi ofislarimiz, shuningdek barcha
              turistik ob'yektlarimizni Google xaritasida ko'ring va qulay yo'nalish oling.
            </p>
            <div className="map-banner-actions">
              <button
                type="button"
                className="btn primary"
                onClick={() => onNavigate("/map")}
              >
                <MapPinIcon size={13} /> Xaritani ochish
              </button>
              <div className="office-badges">
                {OFFICES.map((o) => (
                  <span key={o.id} className="office-mini-badge">
                    <OfficeIcon size={12} /> {o.city}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="map-banner-map-preview" onClick={() => onNavigate("/map")}>
            <div className="preview-overlay">
              <MapPinIcon size={24} style={{ color: "#f4c27a" }} />
              <span>Interaktiv xaritani ishga tushirish</span>
            </div>
            <img
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80"
              alt="Map Preview"
            />
          </div>
        </section>
      </main>

      <footer>© {new Date().getFullYear()} Stayscape. Sayohatlaringiz maroqli o'tsin.</footer>

      {/* Booking Modal */}
      {bookingTarget && (
        <div className="overlay" onClick={closeBooking}>
          <div className="modal glass" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="x"
              onClick={closeBooking}
              aria-label="Yopish"
            >
              ✕
            </button>
            {bookingDone ? (
              <div className="done">
                <div className="check">✓</div>
                <h2>Bron qilindi!</h2>
                <p>
                  Rahmat, <strong>{firstName} {lastName}</strong>!{" "}
                  {email.trim() ? (
                    <>
                      Tafsilotlar <strong>{email.trim()}</strong> pochtasiga yuborildi hamda{" "}
                    </>
                  ) : (
                    <>Bron tafsilotlari </>
                  )}
                  <strong>Profil</strong> sahifangizdagi <em>Mening Bronlarim</em> ro'yxatiga
                  qo'shildi.
                </p>
                <div style={{ display: "flex", gap: "10px", marginTop: "16px", justifyContent: "center" }}>
                  <button type="button" className="btn secondary" onClick={closeBooking}>
                    Yopish
                  </button>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => {
                      closeBooking();
                      onNavigate("/profile");
                    }}
                  >
                    Profilga o'tish →
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit}>
                <h2>Bron qilish</h2>
                <p className="loc" style={{ margin: "2px 0 8px" }}>
                  📍 {bookingTarget.name} · {bookingTarget.city}, {bookingTarget.country}
                </p>
                <div className="sum">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    {bookingTarget.kind === "hotel" ? (
                      <>
                        <HotelIcon size={15} style={{ color: "#f4c27a" }} /> Mehmonxona
                        {bookingTarget.hotelType && (
                          <> · {getHotelTypeMeta(bookingTarget.hotelType)?.label}</>
                        )}
                      </>
                    ) : (
                      <>
                        <TourIcon size={15} style={{ color: "#f4c27a" }} /> Tur
                      </>
                    )}{" "}
                    ({bookingTarget.kind === "hotel" ? `${nights} kecha` : `${guests} kishi`})
                  </span>
                  <span>
                    {uzs(bookingTarget.price)} /{" "}
                    {bookingTarget.kind === "hotel" ? "kecha" : "kishi"}
                  </span>
                </div>
                <input
                  required
                  type="text"
                  placeholder="Ism"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoFocus
                />
                <input
                  required
                  type="text"
                  placeholder="Familiya"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
                <input
                  required
                  type="tel"
                  placeholder="Telefon raqami (masalan: +998 90 123 45 67)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Elektron pochta (ixtiyoriy)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="price total">
                  <span>Jami</span>
                  <span>
                    {uzs(
                      bookingTarget.price *
                      (bookingTarget.kind === "hotel" ? nights : guests)
                    )}
                  </span>
                </div>
                <button className="btn full" type="submit">
                  Bron qilish
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
