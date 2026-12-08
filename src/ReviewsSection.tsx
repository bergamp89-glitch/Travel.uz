import { FormEvent, useEffect, useRef, useState } from "react";
import { ItemReview, getReviewsForItem, saveItemReview } from "./reviewsData";
import { INITIAL_USER, Kind, UserProfile } from "./data";
import { StarIcon } from "./icons";
import { sanitizeProfileAvatar, UserAvatar } from "./UserAvatar";

interface ReviewsSectionProps {
  kind: Kind | "office";
  id: number;
  title: string;
  city: string;
  country: string;
  rating?: number;
  totalReviewsCount?: number;
}

export default function ReviewsSection({
  kind,
  id,
  title,
  city,
  country,
  rating = 4.9,
  totalReviewsCount = 142
}: ReviewsSectionProps) {
  const isOffice = kind === "office";
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Sharhlar ro'yxati
  const [reviews, setReviews] = useState<ItemReview[]>([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Yangi sharh qoldirish formasi
  const [showAddForm, setShowAddForm] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [commentText, setCommentText] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Layklar holati
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  // Mouse Drag to Scroll
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollStartLeft, setScrollStartLeft] = useState(0);

  useEffect(() => {
    const list = getReviewsForItem(kind, id, city, title);
    setReviews(list);
    setFormSubmitted(false);
  }, [kind, id, city, title]);

  // Scroll holatini kuzatish
  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener("scroll", checkScroll, { passive: true });
      window.addEventListener("resize", checkScroll);
      return () => {
        el.removeEventListener("scroll", checkScroll);
        window.removeEventListener("resize", checkScroll);
      };
    }
  }, [reviews]);

  // Chapga / O'ngga scroll qilish
  const scrollBy = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = Math.max(300, Math.floor(container.clientWidth * 0.75));
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth"
    });
  };

  // Drag bilan surish
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollStartLeft(scrollContainerRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1.3;
    scrollContainerRef.current.scrollLeft = scrollStartLeft - walk;
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  // Sichqoncha g'ildiragi orqali gorizontal scroll
  const handleWheel = (e: React.WheelEvent) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && Math.abs(e.deltaY) > 5) {
      if ((e.deltaY > 0 && canScrollRight) || (e.deltaY < 0 && canScrollLeft)) {
        el.scrollLeft += e.deltaY;
      }
    }
  };

  // Layk bosish
  const handleLike = (reviewId: string) => {
    if (likedMap[reviewId]) return;
    setLikedMap((prev) => ({ ...prev, [reviewId]: true }));
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, likes: r.likes + 1 } : r))
    );
  };

  // Yangi sharh yuborish
  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    // Profil ma'lumotlarini o'qish
    let user = INITIAL_USER;
    try {
      const savedUser = localStorage.getItem("stayscape_user_profile");
      if (savedUser) user = JSON.parse(savedUser) as UserProfile;
    } catch {
      // ignore
    }

    const saved = saveItemReview(kind, id, title, city, country, {
      author: user.fullName || "Azizbek Rahimov",
      avatar: sanitizeProfileAvatar(user.avatar),
      city: user.city || "Toshkent",
      country: user.country || "O'zbekiston",
      flag: "🇺🇿",
      rating: userRating,
      date: "Hozirgina",
      comment: commentText.trim(),
      verified: true
    });

    setReviews((prev) => [saved, ...prev]);
    setCommentText("");
    setShowAddForm(false);
    setFormSubmitted(true);

    // Scroll ni boshiga qaytaramiz
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }

    setTimeout(() => {
      setFormSubmitted(false);
    }, 4000);
  };

  return (
    <section className="detail-reviews-wrapper">
      {/* Sarlavha va Navigatsiya boshqaruvi */}
      <div className="dr-header">
        <div className="dr-title-group">
          <div className="dr-badge">
            <StarIcon size={14} style={{ color: "#f4c27a" }} />
            <span>Sharhlar va baholar</span>
          </div>
          <h3 className="dr-title">
            {isOffice ? "Mijozlarimiz va Mehmonlarimiz Fikrlari" : "Sayyohlar va Mehmonlar Sharhlari"}
          </h3>
          <div className="dr-rating-summary">
            <span className="dr-stars">
              {"★".repeat(Math.round(rating))}
              <strong className="dr-rating-num">{rating.toFixed(1)}</strong>
            </span>
            <span className="dr-dot">·</span>
            <span className="dr-count">{totalReviewsCount.toLocaleString()} ta fikr</span>
          </div>
        </div>

        <div className="dr-actions">
          <button
            type="button"
            className="dr-add-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? "✕ Bekor qilish" : "+ Fikr qoldirish"}
          </button>

          <div className="dr-nav-arrows">
            <button
              type="button"
              className={`dr-arrow ${!canScrollLeft ? "disabled" : ""}`}
              onClick={() => scrollBy("left")}
              aria-label="Oldingi sharhlar"
              disabled={!canScrollLeft}
              title="Oldingi sharhlar"
            >
              ‹
            </button>
            <button
              type="button"
              className={`dr-arrow ${!canScrollRight ? "disabled" : ""}`}
              onClick={() => scrollBy("right")}
              aria-label="Keyingi sharhlar"
              disabled={!canScrollRight}
              title="Keyingi sharhlar"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Muvaffaqiyat xabari */}
      {formSubmitted && (
        <div className="dr-success-alert">
          ✓ Rahmat! Sizning samimiy fikringiz qabul qilindi va ro'yxatga qo'shildi.
        </div>
      )}

      {/* Yangi sharh qoldirish formasi */}
      {showAddForm && (
        <form onSubmit={handleSubmitReview} className="dr-form-card glass">
          <div className="dr-form-head">
            <h4>{isOffice ? "Ofisimiz haqida fikringizni bildiring" : "O'z taassurotingiz bilan bo'lishing"}</h4>
            <p>Sizning samimiy bahongiz boshqa sayyohlar va mehmonlar uchun juda qimmatli.</p>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "0.8rem", marginBottom: "6px", opacity: 0.9 }}>
              Baholash (Yulduzchalar)
            </label>
            <div className="dr-star-selector" style={{ width: "fit-content", minWidth: "220px" }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`star-pick ${s <= userRating ? "active" : ""}`}
                  onClick={() => setUserRating(s)}
                >
                  ★
                </button>
              ))}
              <span className="star-val-txt">{userRating} / 5</span>
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "8px", color: "#fff" }}>
              Sharhingiz matni
            </label>
            <textarea
              required
              rows={4}
              placeholder="Xizmat ko'rsatish, qulayliklar va umumiy taassurotlaringiz haqida yozing..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="dr-textarea"
            />
          </div>

          <div className="dr-form-btns">
            <button type="submit" className="btn primary">
              Sharhni chop etish
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => setShowAddForm(false)}
            >
              Bekor qilish
            </button>
          </div>
        </form>
      )}

      {/* Gorizontal Scroll Sharhlar Ro'yxati */}
      <div className="dr-scroll-outer">
        <div
          className={`dr-scroll-track ${isDragging ? "dragging" : ""}`}
          ref={scrollContainerRef}
          role="region"
          aria-label="Sharhlar gorizontal ro'yxati"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          onWheel={handleWheel}
        >
          {reviews.map((rev) => (
            <article key={rev.id} className="dr-card glass">
              {/* Muallif */}
              <div className="dr-card-user">
                <UserAvatar
                  src={rev.avatar}
                  alt={rev.author}
                  className="dr-avatar"
                  loading="lazy"
                />
                <div className="dr-user-meta">
                  <div className="dr-user-name-row">
                    <span className="dr-author-name">{rev.author}</span>
                  </div>
                </div>
              </div>

              {/* Reyting */}
              <div className="dr-card-rating-row">
                <div className="dr-card-stars">
                  {"★".repeat(Math.round(rev.rating))}
                  <span className="dr-rating-digit">{rev.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Sharh matni */}
              <p className="dr-card-comment">"{rev.comment}"</p>

              {/* Pastki qism (Like va yordam) */}
              <div className="dr-card-footer">
                <button
                  type="button"
                  className={`dr-like-btn ${likedMap[rev.id] ? "liked" : ""}`}
                  onClick={() => handleLike(rev.id)}
                  title="Foydali deb topildi"
                >
                  <span className="dr-like-icon">👍</span>
                  <span>Foydali ({rev.likes})</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
