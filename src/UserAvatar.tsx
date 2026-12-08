import { ImgHTMLAttributes, useEffect, useState } from "react";

const LEGACY_PRESET_AVATAR_IDS = [
  "photo-1534528741775-53994a69daeb",
  "photo-1507003211169-0a1dd7228f2d",
  "photo-1517841905240-472988babdf9",
  "photo-1539571696357-5a69c17a67c6"
];

const DEFAULT_PROFILE_FACE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <radialGradient id="bg" cx="50%" cy="28%" r="76%">
      <stop offset="0%" stop-color="#223e5e"/>
      <stop offset="58%" stop-color="#12253b"/>
      <stop offset="100%" stop-color="#091524"/>
    </radialGradient>
    <radialGradient id="halo" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#f4c27a" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#f4c27a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="head" cx="38%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#fff2da"/>
      <stop offset="48%" stop-color="#f4c27a"/>
      <stop offset="100%" stop-color="#b88444"/>
    </radialGradient>
    <linearGradient id="body" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f5d199"/>
      <stop offset="52%" stop-color="#d49e5a"/>
      <stop offset="100%" stop-color="#875f30"/>
    </linearGradient>
    <clipPath id="circleClip">
      <circle cx="80" cy="80" r="80"/>
    </clipPath>
  </defs>
  <g clip-path="url(#circleClip)">
    <rect width="160" height="160" fill="url(#bg)"/>
    <circle cx="80" cy="62" r="64" fill="url(#halo)"/>
    <circle cx="80" cy="80" r="75" fill="none" stroke="#f4c27a" stroke-opacity="0.14" stroke-width="1.5"/>
    <path d="M 24 162 C 27 120 50 100 80 100 C 110 100 133 120 136 162 Z" fill="url(#body)"/>
    <path d="M 35 147 C 41 120 58 104 80 104 C 102 104 119 120 125 147" fill="none" stroke="#fff4e0" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="80" cy="102" rx="16" ry="5.5" fill="#091524" fill-opacity="0.22"/>
    <ellipse cx="80" cy="61" rx="25" ry="27" fill="url(#head)"/>
    <ellipse cx="72" cy="48" rx="10" ry="6" transform="rotate(-22 72 48)" fill="#ffffff" fill-opacity="0.22"/>
  </g>
</svg>`;

export const DEFAULT_PROFILE_FACE = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  DEFAULT_PROFILE_FACE_SVG
)}`;

/**
 * Avvalgi standart Unsplash avatarlarni tozalab, faqat foydalanuvchi yuklagan rasmni saqlaydi.
 */
export function sanitizeProfileAvatar(avatar?: string | null): string {
  const trimmed = (avatar || "").trim();
  if (!trimmed) return "";
  if (LEGACY_PRESET_AVATAR_IDS.some((id) => trimmed.includes(id))) {
    return "";
  }
  return trimmed;
}

/**
 * Foydalanuvchi rasmi mavjud bo'lmasa, standart profil yuzini qaytaradi.
 */
export function getAvatarSrc(avatar?: string | null): string {
  const trimmed = (avatar || "").trim();
  return trimmed ? trimmed : DEFAULT_PROFILE_FACE;
}

interface UserAvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  alt: string;
}

export function UserAvatar({ src, alt, onError, ...rest }: UserAvatarProps) {
  const resolved = getAvatarSrc(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  return (
    <img
      {...rest}
      src={failed ? DEFAULT_PROFILE_FACE : resolved}
      alt={alt}
      onError={(e) => {
        if (!failed) {
          setFailed(true);
        }
        onError?.(e);
      }}
    />
  );
}
