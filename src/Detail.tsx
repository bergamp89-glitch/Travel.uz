import { CSSProperties, FormEvent, useEffect, useRef, useState } from "react";
import {
  ALL,
  BookingRecord,
  INITIAL_BOOKINGS,
  Kind,
  OFFICES,
  getHotelTypeMeta,
  iso,
  nightsBetween,
  uzs
} from "./data";
import { GuestStepper } from "./CustomControls";
import ReviewsSection from "./ReviewsSection";
import {
  ClockIcon,
  ExternalLinkIcon,
  HotelIcon,
  HotelTypeIcon,
  MailIcon,
  MapPinIcon,
  OfficeIcon,
  PhoneIcon,
  TourIcon
} from "./icons";

export default function Detail({ kind, id }: { kind: Kind | "office"; id: number }) {
  const isOffice = kind === "office";
  const office = isOffice ? OFFICES.find((o) => o.id === id) : null;
  const item = !isOffice ? ALL.find((x) => x.id === id && x.kind === kind) : null;

  const [checkIn, setIn] = useState(iso(7));
  const [checkOut, setOut] = useState(iso(10));
  const [guests, setGuests] = useState(2);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [visitDate, setVisitDate] = useState(iso(1));
  const [visitTime, setVisitTime] = useState("10:00 - 12:00");
  const [serviceType, setServiceType] = useState("Bepul sayohat konsultatsiyasi");
  const [done, setDone] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id, kind]);

  const close = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      location.hash = "#/map";
    }
  };

  if (!item && !office) {
    return (
      <div className="detail">
        <button className="btn" onClick={close}>
          ← Orqaga
        </button>
        <p>Ma'lumot topilmadi.</p>
      </div>
    );
  }

  // Rasmlar ro'yxati
  const images = isOffice && office
    ? [
      office.img,
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=80"
    ]
    : item?.images && item.images.length > 0
      ? item.images
      : item ? [item.img] : [];

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    if (clientWidth > 0) {
      const idx = Math.round(scrollLeft / clientWidth);
      setCurrentSlide(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    if (!scrollRef.current) return;
    const clientWidth = scrollRef.current.clientWidth;
    scrollRef.current.scrollTo({
      left: idx * clientWidth,
      behavior: "smooth"
    });
  };

  const prevSlide = () => {
    scrollToSlide(Math.max(0, currentSlide - 1));
  };

  const nextSlide = () => {
    scrollToSlide(Math.min(images.length - 1, currentSlide + 1));
  };

  // Mehmonxona / Tur narxi hisoblash
  const hotel = kind === "hotel";
  const hotelTierMeta = hotel && item?.hotelType ? getHotelTypeMeta(item.hotelType) : undefined;
  const nights = nightsBetween(checkIn, checkOut);
  const sub = item ? item.price * (hotel ? nights : guests) : 0;

  // Listing bron qilish
  const submitBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const newBooking: BookingRecord = {
      id: `BK-${Math.floor(10000 + Math.random() * 90000)}`,
      listingId: item.id,
      listingKind: item.kind,
      name: item.name,
      city: item.city,
      country: item.country,
      img: item.img,
      customerName: `${firstName} ${lastName}`.trim(),
      phone,
      email: email.trim(),
      checkIn: hotel ? checkIn : undefined,
      checkOut: hotel ? checkOut : undefined,
      guests: hotel ? undefined : guests,
      totalPrice: sub,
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

    setDone(true);
  };

  // Ofis uchrashuvi / konsultatsiya yuborish
  const submitAppointment = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  const coords = isOffice && office ? office.coords : item ? item.coords : { lat: 41.311, lng: 69.279 };
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  const googleNavUrl = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}&travelmode=driving`;

  const officeFeatures = [
    "Individual va oilaviy sayohatlar konsultatsiyasi",
    "Viza, sug'urta va aviachiptalar rasmiylashtirish",
    "VIP va korporativ mijozlar uchun maxsus xizmat",
    "Naqd, bank kartalari va o'tkazma orqali to'lovlar",
    "Shinam kutish zali, muzokaralar xonasi va bepul Wi-Fi",
    "24/7 shaxsiy sayohat kuratori ko'magi"
  ];

  const officeInfo: [string, string][] = office
    ? [
      ["Tashkilot", "Stayscape Travel & Tourism"],
      ["Filial maqomi", office.isHeadquarters ? "Bosh Koordinatsiya Markazi (HQ)" : "Rasmiy Mintaqaviy Filial"],
      ["Ish vaqti", office.hours],
      ["Telefon raqami", office.phone],
      ["Elektron pochta", office.email],
      ["Muloqot tillari", "O'zbek, Rus, Ingliz"],
      ["Shahar va Davlat", `${office.city}, ${office.country}`],
      ["GPS koordinatalari", `${office.coords.lat.toFixed(4)}, ${office.coords.lng.toFixed(4)}`]
    ]
    : [];

  return (
    <div className="detail">
      {/* Yuqori navigatsiya paneli */}
      <div className="dtop">
        <a
          href="#"
          className="logo"
          onClick={(e) => {
            e.preventDefault();
            close();
          }}
        >
          Stay<em>scape</em>
        </a>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              location.hash = "#/map";
            }}
            title="Xaritada ko'rish"
          >
            <MapPinIcon size={12} /> Xaritada
          </button>
          <button className="btn back-btn" onClick={close} title="Orqaga qaytish">
            ✕ Yopish
          </button>
        </div>
      </div>

      {/* Hero Rasm Galereyasi */}
      <div className="dhero glass">
        <div className="dhero-scroll" ref={scrollRef} onScroll={handleScroll}>
          {images.map((url, i) => (
            <div key={i} className="dhero-slide">
              <img
                src={url}
                alt={isOffice && office ? `${office.name} - ${i + 1}` : item ? `${item.name} - ${i + 1}` : "Rasm"}
                loading={i === 0 ? "eager" : "lazy"}
                onError={(e) => (e.currentTarget.style.visibility = "hidden")}
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              className="dhero-arrow left"
              onClick={prevSlide}
              aria-label="Oldingi rasm"
            >
              ‹
            </button>
            <button
              type="button"
              className="dhero-arrow right"
              onClick={nextSlide}
              aria-label="Keyingi rasm"
            >
              ›
            </button>

            <div className="dhero-counter">
              <span>
                {currentSlide + 1} / {images.length}
              </span>
            </div>
          </>
        )}

        <span className="badge">
          {isOffice ? (
            <OfficeIcon size={14} style={{ color: "#f4c27a" }} />
          ) : hotel ? (
            <HotelIcon size={14} style={{ color: "#f4c27a" }} />
          ) : (
            <TourIcon size={14} style={{ color: "#f4c27a" }} />
          )}
          <span>
            {isOffice
              ? office?.isHeadquarters
                ? "Bosh Ofis"
                : "Rasmiy Ofis"
              : hotel
                ? "Mehmonxona"
                : "Tur"}
          </span>
        </span>

        {hotelTierMeta && (
          <span
            className="badge hotel-tier detail-tier"
            style={
              {
                "--tier-color": hotelTierMeta.color,
                "--tier-bg": hotelTierMeta.bg,
                "--tier-border": hotelTierMeta.border
              } as CSSProperties
            }
          >
            <HotelTypeIcon type={hotelTierMeta.id} size={13} />
            <span>{hotelTierMeta.label}</span>
          </span>
        )}
      </div>

      {/* Kontent va Yon Forma Paneli */}
      <div className="dgrid">
        {isOffice && office ? (
          /* OFISNING TO'LIQ MA'LUMOTLARI */
          <section className="glass dmain">
            <h1>{office.name}</h1>
            <p className="loc">
              📍 {office.city}, {office.country} · ★ 5.0 (
              {office.isHeadquarters ? "Bosh Koordinatsiya Markazi" : "Rasmiy Mintaqaviy Filial"})
            </p>

            {/* Aniq manzil kartochkasi */}
            <div
              className="loc-card glass"
              style={{
                margin: "14px 0 18px",
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                borderRadius: "14px"
              }}
            >
              <div>
                <small
                  style={{
                    color: "#f4c27a",
                    textTransform: "uppercase",
                    fontSize: "0.75rem",
                    letterSpacing: "0.06em",
                    fontWeight: 700
                  }}
                >
                  Aniq manzil
                </small>
                <p style={{ margin: "4px 0 0", fontSize: "0.95rem" }}>{office.address}</p>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <a
                  href={googleNavUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn primary sm"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  🧭 Navigator
                </a>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn secondary sm"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <ExternalLinkIcon size={13} /> Google Maps
                </a>
              </div>
            </div>

            {/* Tezkor aloqa bloklari */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "12px",
                margin: "16px 0 22px"
              }}
            >
              <a
                href={`tel:${office.phone.replace(/\s+/g, "")}`}
                className="glass"
                style={{
                  padding: "12px 14px",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  textDecoration: "none",
                  color: "#fff"
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "rgba(34, 197, 94, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4ade80",
                    flexShrink: 0
                  }}
                >
                  <PhoneIcon size={18} />
                </div>
                <div>
                  <small style={{ display: "block", opacity: 0.7, fontSize: "0.75rem" }}>
                    Telefon
                  </small>
                  <strong style={{ fontSize: "0.9rem" }}>{office.phone}</strong>
                </div>
              </a>

              <a
                href={`mailto:${office.email}`}
                className="glass"
                style={{
                  padding: "12px 14px",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  textDecoration: "none",
                  color: "#fff"
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "rgba(56, 189, 248, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#38bdf8",
                    flexShrink: 0
                  }}
                >
                  <MailIcon size={18} />
                </div>
                <div>
                  <small style={{ display: "block", opacity: 0.7, fontSize: "0.75rem" }}>
                    Elektron pochta
                  </small>
                  <strong style={{ fontSize: "0.9rem" }}>{office.email}</strong>
                </div>
              </a>

              <div
                className="glass"
                style={{
                  padding: "12px 14px",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "rgba(244, 194, 122, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#f4c27a",
                    flexShrink: 0
                  }}
                >
                  <ClockIcon size={18} />
                </div>
                <div>
                  <small style={{ display: "block", opacity: 0.7, fontSize: "0.75rem" }}>
                    Ish tartibi
                  </small>
                  <strong style={{ fontSize: "0.85rem" }}>{office.hours}</strong>
                </div>
              </div>
            </div>

            <div className="tags">
              <span>Rasmiy Ofis</span>
              <span>{office.city}</span>
              {office.isHeadquarters && <span>Headquarters</span>}
              <span>Konsultatsiya</span>
              <span>Viza Yordami</span>
              <span>VIP Xizmat</span>
            </div>

            <h3>Ofis haqida</h3>
            <p>{office.desc}</p>
            <p style={{ opacity: 0.85, fontSize: "0.95rem", lineHeight: 1.6 }}>
              Bizning malakali sayohat mutaxassislarimiz sizga eng unutilmas va qulay ta'tilni
              tashkil etishda amaliy yordam beradi. Ofisimizda individual turlar tuzish,
              mehmonxonalarni maxsus narxlarda band qilish hamda barcha kerakli hujjatlarni
              rasmiylashtirish mumkin.
            </p>

            <h3>Ofis xizmatlari va imkoniyatlari</h3>
            <ul className="feat">
              {officeFeatures.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>

            <h3>Batafsil ma'lumotlar</h3>
            <div className="info">
              {officeInfo.map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>

            {/* Ofis bo'yicha mijozlar sharhlari (gorizontal scroll) */}
            <ReviewsSection
              kind="office"
              id={office.id}
              title={office.name}
              city={office.city}
              country={office.country}
              rating={5.0}
              totalReviewsCount={284}
            />
          </section>
        ) : item ? (
          /* MEHMONXONA / TURPAKET TO'LIQ MA'LUMOTLARI */
          <section className="glass dmain">
            <h1>{item.name}</h1>
            <p className="loc">
              📍 {item.city}, {item.country} · ★ {item.rating} ({item.reviews.toLocaleString()} ta sharh)
            </p>

            <div
              className="loc-card glass"
              style={{
                margin: "12px 0 18px",
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px"
              }}
            >
              <div>
                <small
                  style={{
                    color: "#f4c27a",
                    textTransform: "uppercase",
                    fontSize: "0.75rem",
                    letterSpacing: "0.05em"
                  }}
                >
                  Aniq manzil
                </small>
                <p style={{ margin: 0, fontSize: "0.95rem" }}>{item.address}</p>
              </div>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn secondary sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <ExternalLinkIcon size={13} /> Google Maps'da ochish
              </a>
            </div>

            <div className="tags">
              {item.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>

            <h3>Haqida</h3>
            <p>{item.desc}</p>

            <h3>{hotel ? "Qulayliklar" : "Asosiy jihatlar"}</h3>
            <ul className="feat">
              {item.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>

            <h3>Batafsil ma'lumotlar</h3>
            <div className="info">
              {hotelTierMeta && (
                <div>
                  <small>Mehmonxona turi</small>
                  <b style={{ color: hotelTierMeta.color }}>{hotelTierMeta.label}</b>
                </div>
              )}
              {item.info.map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>

            {/* Mehmonxona / Tur bo'yicha mehmonlar sharhlari (gorizontal scroll) */}
            <ReviewsSection
              kind={item.kind}
              id={item.id}
              title={item.name}
              city={item.city}
              country={item.country}
              rating={item.rating}
              totalReviewsCount={item.reviews}
            />
          </section>
        ) : null}

        {/* O'ng Yon Panel (Bron yoki Uchrashuv Formasi) */}
        <aside className="glass panel">
          {done ? (
            <div className="done">
              <div className="check">✓</div>
              <h2>{isOffice ? "Uchrashuv qabul qilindi!" : "Bron yuborildi!"}</h2>
              <p>
                {isOffice && office ? (
                  <>
                    Rahmat, <strong>{firstName} {lastName}</strong>! Sizning <strong>{office.name}</strong>ga
                    tashrif so'rovingiz muvaffaqiyatli qabul qilindi. Menejerimiz tez orada{" "}
                    <strong>{phone}</strong> raqamiga qo'ng'iroq qilib, uchrashuv vaqtini tasdiqlaydi.
                  </>
                ) : (
                  <>
                    Rahmat, <strong>{firstName} {lastName}</strong>!{" "}
                    {email.trim() ? (
                      <>
                        Tafsilotlar <strong>{email.trim()}</strong> pochtasiga yuborildi hamda{" "}
                      </>
                    ) : (
                      <>Bron tafsilotlari </>
                    )}
                    profilingizdagi <em>Mening Bronlarim</em> bo'limiga qo'shildi.
                  </>
                )}
              </p>
              <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
                <button
                  className="btn secondary"
                  onClick={() => {
                    location.hash = "#/map";
                  }}
                >
                  <MapPinIcon size={12} /> Xaritaga qaytish
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    if (isOffice) close();
                    else location.hash = "#/profile";
                  }}
                >
                  {isOffice ? "Yopish" : "Profilga o'tish →"}
                </button>
              </div>
            </div>
          ) : isOffice && office ? (
            /* OFIS UCHRASHUV / KONSULTATSIYA FORMASI */
            <form onSubmit={submitAppointment}>
              <div style={{ marginBottom: "6px" }}>
                <span
                  style={{
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    color: "#f4c27a",
                    letterSpacing: "0.06em",
                    fontWeight: 700
                  }}
                >
                  Bepul xizmat
                </span>
                <h3 style={{ margin: "4px 0 6px", fontSize: "1.25rem", color: "#fff" }}>
                  Ofisga Tashrif Buyurish
                </h3>
                <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.85, lineHeight: 1.4 }}>
                  Mutaxassisimiz bilan yuzma-yuz uchrashuv yoki sayohat bo'yicha maslahat vaqtini belgilang.
                </p>
              </div>

              <label>
                Tashrif sanasi
                <input
                  type="date"
                  required
                  value={visitDate}
                  min={iso(0)}
                  onChange={(e) => setVisitDate(e.target.value)}
                />
              </label>

              <label>
                Qulay vaqt oralig'i
                <select
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="custom-select-trigger"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "rgba(255,255,255,0.08)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)"
                  }}
                >
                  <option value="10:00 - 12:00">10:00 - 12:00 (Ertalab)</option>
                  <option value="12:00 - 14:00">12:00 - 14:00 (Tushlik)</option>
                  <option value="14:00 - 17:00">14:00 - 17:00 (Kunduzi)</option>
                  <option value="17:00 - 19:30">17:00 - 19:30 (Kechki payt)</option>
                </select>
              </label>

              <label>
                Qiziqtirgan xizmat
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="custom-select-trigger"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "rgba(255,255,255,0.08)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)"
                  }}
                >
                  <option value="Bepul sayohat konsultatsiyasi">Bepul sayohat konsultatsiyasi</option>
                  <option value="Mehmonxona tanlash va bron qilish">Mehmonxona tanlash va bron qilish</option>
                  <option value="Turpaketlar va ekskursiyalar">Turpaketlar va ekskursiyalar</option>
                  <option value="Viza va hujjatlar rasmiylashtirish">Viza va hujjatlar rasmiylashtirish</option>
                  <option value="VIP va korporativ xizmat">VIP va korporativ xizmat</option>
                </select>
              </label>

              <input
                required
                placeholder="Ismingiz"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                required
                placeholder="Familiyangiz"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <input
                required
                type="tel"
                placeholder="Telefon raqamingiz (+998 ...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                type="email"
                placeholder="Elektron pochta manzilingiz (ixtiyoriy)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  margin: "4px 0",
                  fontSize: "0.85rem",
                  opacity: 0.9
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Konsultatsiya narxi:</span>
                  <b style={{ color: "#4ade80" }}>Mutlaqo Bepul</b>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tanlangan filial:</span>
                  <span>{office.city}</span>
                </div>
              </div>

              <button className="btn full primary" type="submit">
                Uchrashuvni Belgilash
              </button>

              <div style={{ textAlign: "center", marginTop: "8px" }}>
                <a
                  href={`tel:${office.phone.replace(/\s+/g, "")}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "#f4c27a",
                    fontSize: "0.84rem",
                    textDecoration: "underline"
                  }}
                >
                  <PhoneIcon size={13} /> {office.phone}
                </a>
              </div>
            </form>
          ) : item ? (
            /* LISTING BRON FORMASI */
            <form onSubmit={submitBooking}>
              <p className="from">
                <strong>{uzs(item.price)}</strong> <small>/ {hotel ? "kecha" : "kishi"}</small>
              </p>
              {hotel ? (
                <>
                  <label>
                    Kelish sanasi (Check-in)
                    <input
                      required
                      type="date"
                      value={checkIn}
                      min={iso(0)}
                      onChange={(e) => {
                        const nextIn = e.target.value;
                        setIn(nextIn);
                        if (nextIn && checkOut <= nextIn) {
                          const nextDay = new Date(new Date(nextIn).getTime() + 864e5).toISOString().slice(0, 10);
                          setOut(nextDay);
                        }
                      }}
                    />
                  </label>
                  <label>
                    Ketish sanasi (Check-out)
                    <input
                      required
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      onChange={(e) => setOut(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <label>
                  Sayohat sanasi
                  <input
                    required
                    type="date"
                    value={checkIn}
                    min={iso(0)}
                    onChange={(e) => setIn(e.target.value)}
                  />
                </label>
              )}
              {!hotel && (
                <label>
                  Kishilar soni
                  <GuestStepper
                    value={guests}
                    min={1}
                    max={10}
                    suffix="kishi"
                    onChange={setGuests}
                  />
                </label>
              )}
              <input
                required
                placeholder="Ism"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                required
                placeholder="Familiya"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <input
                required
                type="tel"
                placeholder="Telefon raqami"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                type="email"
                placeholder="Elektron pochta (ixtiyoriy)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="price">
                <span>
                  {uzs(item.price)} × {hotel ? `${nights} kecha` : `${guests} kishi`}
                </span>
                <span>{uzs(sub)}</span>
              </div>
              <div className="price total">
                <span>Jami</span>
                <span>{uzs(sub)}</span>
              </div>
              <button className="btn full" type="submit">
                Bron qilish
              </button>
            </form>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
