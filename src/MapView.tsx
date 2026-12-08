import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ALL,
  HOTEL_TYPES,
  HotelType,
  Listing,
  Office,
  OFFICES,
  getHotelTypeMeta
} from "./data";
import {
  CheckIcon,
  ChevronDownIcon,
  FilterIcon,
  HomeIcon,
  HotelIcon,
  HotelTypeIcon,
  ListIcon,
  MapIcon,
  MapPinIcon,
  MaximizeIcon,
  NavigationIcon,
  OfficeIcon,
  PhoneIcon,
  RouteIcon,
  SatelliteIcon,
  SearchIcon,
  SparkleIcon,
  TourIcon
} from "./icons";

type MapCategory = "all" | "hotel" | "tour" | "office";
type MapTheme = "google" | "satellite";

type MapItem =
  | { type: "listing"; item: Listing }
  | { type: "office"; item: Office };

interface RouteInfo {
  distanceKm: string;
  durationMin: string;
  isDriving: boolean;
  destinationName: string;
}

// Masofa hisoblash (Haversine formulasi)
function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function MapView({ onBack }: { onBack?: () => void }) {
  const handleGoHome = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.hash = "";
    }
  };

  const [category, setCategory] = useState<MapCategory>("all");
  const [hotelTypeFilter, setHotelTypeFilter] = useState<"all" | HotelType>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>("office-101"); // Toshkent ofisi
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<MapTheme>("google");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Ekran o'lchami: 860px dan katta bo'lsa PC (desktop)
  const [isMobileScreen, setIsMobileScreen] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth <= 860;
    }
    return false;
  });

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 860px)");
    const handleMediaChange = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileScreen(e.matches);
    };
    setIsMobileScreen(mql.matches);

    mql.addEventListener("change", handleMediaChange);
    return () => mql.removeEventListener("change", handleMediaChange);
  }, []);

  // PC'da qidiruv doimo ochiq turadi, mobil qurilmalarda esa bosilganda ochiladi
  const isSearchActive = !isMobileScreen || searchOpen;

  // User joylashuvi (Default: Toshkent markazi, keyin real GPS)
  const [userLocation, setUserLocation] = useState<[number, number]>([41.311081, 69.279737]);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isRouting, setIsRouting] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLayersRef = useRef<L.Layer[]>([]);

  // Barcha elementlar
  const allItems: MapItem[] = useMemo(() => {
    const list: MapItem[] = [];
    OFFICES.forEach((o) => list.push({ type: "office", item: o }));
    ALL.forEach((l) => list.push({ type: "listing", item: l }));
    return list;
  }, []);

  // Filtrlangan elementlar
  const filteredItems = useMemo(() => {
    return allItems.filter(({ type, item }) => {
      if (category === "hotel" && (type !== "listing" || item.kind !== "hotel")) return false;
      if (category === "tour" && (type !== "listing" || item.kind !== "tour")) return false;
      if (category === "office" && type !== "office") return false;
      if (
        hotelTypeFilter !== "all" &&
        (type !== "listing" || item.kind !== "hotel" || item.hotelType !== hotelTypeFilter)
      ) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const tierLabel =
          type === "listing" && item.kind === "hotel"
            ? getHotelTypeMeta(item.hotelType)?.label.toLowerCase() || ""
            : "";
        return (
          item.name.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q) ||
          tierLabel.includes(q)
        );
      }
      return true;
    });
  }, [allItems, category, hotelTypeFilter, search]);

  // Hozirgi tanlangan element
  const currentItem = useMemo(() => {
    const found = allItems.find(({ type, item }) => `${type}-${item.id}` === selectedId);
    return found || filteredItems[0] || allItems[0];
  }, [allItems, filteredItems, selectedId]);

  // 1. Foydalanuvchining real GPS joylashuvini so'rash
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setUserLocation(coords);
        },
        () => {
          // Default joylashuvda qoladi
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  // Maxsus fotosurat profil belgisi bilan DivIcon
  const createCustomMarkerIcon = (item: MapItem, isSelected: boolean) => {
    const isOffice = item.type === "office";
    const isHotel = !isOffice && (item.item as Listing).kind === "hotel";
    const badgeColor = isOffice ? "#818cf8" : isHotel ? "#f4c27a" : "#38bdf8";

    const html = `
      <div class="custom-map-pin ${isSelected ? "selected" : ""} ${item.type}">
        <div class="pin-bubble" style="border-color: ${badgeColor};">
          <div class="pin-avatar">
            <img src="${item.item.img}" alt="${item.item.name}" />
          </div>
        </div>
        <div class="pin-tip" style="border-top-color: ${badgeColor};"></div>
        <div class="pin-pulse"></div>
      </div>
    `;

    return L.divIcon({
      className: "custom-div-icon-wrapper",
      html,
      iconSize: [46, 54],
      iconAnchor: [23, 50],
      popupAnchor: [0, -48]
    });
  };

  // Foydalanuvchi joylashuv ikonkasi (Ko'k nurlanuvchi nuqta)
  const createUserLocationIcon = () => {
    const html = `
      <div class="user-location-pin">
        <div class="user-pulse-ring"></div>
        <div class="user-core-dot"></div>
      </div>
    `;
    return L.divIcon({
      className: "user-loc-div-icon",
      html,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  };

  // 2. Leaflet xaritasini boshlash
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialCoords = userLocation;

    const map = L.map(mapContainerRef.current, {
      center: initialCoords,
      zoom: 12,
      zoomControl: false
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 3. Xarita plitalari (Google Maps / Satellite)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const isSatellite = theme === "satellite";
    const tileUrl = isSatellite
      ? "https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
      : "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";

    const layer = L.tileLayer(tileUrl, {
      subdomains: ["0", "1", "2", "3"],
      attribution: isSatellite ? "&copy; Google Maps Satellite" : "&copy; Google Maps",
      maxZoom: 20
    }).addTo(map);

    tileLayerRef.current = layer;
  }, [theme]);

  // 4. User joylashuvi markerini chizish
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const marker = L.marker(userLocation, {
      icon: createUserLocationIcon(),
      zIndexOffset: 500
    }).addTo(map);

    marker.bindTooltip("Sizning joylashuvingiz", {
      direction: "top",
      offset: [0, -14],
      className: "user-tooltip"
    });

    userMarkerRef.current = marker;
  }, [userLocation]);

  // 5. Marshrutni tozalash funksiyasi
  const clearRoute = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    routeLayersRef.current.forEach((l) => l.remove());
    routeLayersRef.current = [];
    setRouteInfo(null);
  };

  // 6. Marshrut chizish funksiyasi (OSRM driving API + Fallback)
  const drawRouteToDestination = async (destCoords: [number, number], destName: string) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    clearRoute();
    setIsRouting(true);

    const [userLat, userLng] = userLocation;
    const [destLat, destLng] = destCoords;

    const straightDist = calculateHaversineDistance(userLat, userLng, destLat, destLng);

    try {
      // Agar masofa 1000 km dan kam bo'lsa, OSRM avtomobil yo'llari bo'ylab marshrut tortadi
      if (straightDist < 1200) {
        const url = `https://router.project-osrm.org/route/v1/driving/${userLng},${userLat};${destLng},${destLat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.code === "Ok" && data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const coords = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);

          // Glow tashqi chiziq
          const glowLine = L.polyline(coords, {
            color: "#2563eb",
            weight: 8,
            opacity: 0.45,
            lineCap: "round",
            lineJoin: "round"
          }).addTo(map);

          // Asosiy ichki yo'l chizig'i
          const mainLine = L.polyline(coords, {
            color: "#38bdf8",
            weight: 4,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round"
          }).addTo(map);

          routeLayersRef.current = [glowLine, mainLine];

          const distKm = (route.distance / 1000).toFixed(1);
          const durMin = Math.max(1, Math.round(route.duration / 60));
          const durationStr =
            durMin >= 60 ? `${Math.floor(durMin / 60)} soat ${durMin % 60} daq` : `${durMin} daqiqa`;

          setRouteInfo({
            distanceKm: `${distKm} km`,
            durationMin: durationStr,
            isDriving: true,
            destinationName: destName
          });

          map.fitBounds(L.latLngBounds([userLocation, destCoords]).pad(0.2), {
            animate: true,
            duration: 1.2
          });
          setIsRouting(false);
          return;
        }
      }
    } catch {
      // Fallback
    }

    // Uzoq masofa yoki to'g'ridan-to'g'ri sayohat marshruti (Dashed Flight / Travel path)
    const curvePoints: [number, number][] = [
      userLocation,
      [(userLat + destLat) / 2 + 1.5, (userLng + destLng) / 2],
      destCoords
    ];

    const travelLine = L.polyline(curvePoints, {
      color: "#f4c27a",
      weight: 3.5,
      dashArray: "8, 8",
      opacity: 0.85
    }).addTo(map);

    routeLayersRef.current = [travelLine];

    const distStr = `${Math.round(straightDist).toLocaleString()} km`;
    const flightHours = (straightDist / 750).toFixed(1);

    setRouteInfo({
      distanceKm: distStr,
      durationMin: `~${flightHours} soat parvoz`,
      isDriving: false,
      destinationName: destName
    });

    map.fitBounds(L.latLngBounds([userLocation, destCoords]).pad(0.2), {
      animate: true,
      duration: 1.2
    });
    setIsRouting(false);
  };

  // 7. Markerlarni xaritaga joylash va bosilganda MARSHRUT CHIZISH
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    filteredItems.forEach((mapItem) => {
      const idKey = `${mapItem.type}-${mapItem.item.id}`;
      const isSelected = idKey === selectedId;
      const coords: [number, number] = [mapItem.item.coords.lat, mapItem.item.coords.lng];

      const icon = createCustomMarkerIcon(mapItem, isSelected);

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isSelected ? 1000 : 10
      }).addTo(map);

      // MANZIL USTIGA BOSILGANDA: Faqat tanlash (avtomatik marshrut chizilmaydi)
      marker.on("click", () => {
        setSelectedId(idKey);
        clearRoute();
        map.panTo(coords, { animate: true, duration: 0.5 });
      });

      markersRef.current[idKey] = marker;
    });
  }, [filteredItems, selectedId]);

  // Ro'yxatdan tanlanganda (faqat tanlash va xaritani yo'naltirish)
  const handleSelectLocation = (idKey: string, lat: number, lng: number) => {
    setSelectedId(idKey);
    clearRoute();
    mapInstanceRef.current?.panTo([lat, lng], { animate: true, duration: 0.5 });
  };

  // Butun dunyo nuqtalarini ko'rish
  const handleFitBounds = () => {
    const map = mapInstanceRef.current;
    if (!map || filteredItems.length === 0) return;
    const group = L.featureGroup(Object.values(markersRef.current));
    map.fitBounds(group.getBounds().pad(0.15));
  };

  // Foydalanuvchi joylashuviga borish
  const handleGoToMyLocation = () => {
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo(userLocation, 14, { duration: 1 });
    }
  };

  const isOffice = currentItem.type === "office";
  const listingItem = !isOffice ? (currentItem.item as Listing) : null;
  const officeItem = isOffice ? (currentItem.item as Office) : null;
  const coords = currentItem.item.coords;
  const itemPhone = isOffice && officeItem
    ? officeItem.phone
    : (OFFICES.find((o) => o.city.toLowerCase() === currentItem.item.city.toLowerCase())?.phone || "+998 71 200 45 45");

  // Google Maps yo'nalishi (Turn-by-turn Navigation)
  const googleNavUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${coords.lat},${coords.lng}&travelmode=driving`;

  // To'liq ma'lumot (Full Information) sahifasiga o'tish
  const navigateToFullInfo = () => {
    if (isOffice && officeItem) {
      location.hash = `#/office/${officeItem.id}`;
    } else if (listingItem) {
      location.hash = `#/${listingItem.kind}/${listingItem.id}`;
    }
  };

  // Filtr menyusidan tashqariga bosilganda yoki Esc bosilganda yopish
  useEffect(() => {
    if (!filterMenuOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(e.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFilterMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filterMenuOpen]);

  // Qidiruv maydoni tashqarisiga bosilganda yoki Esc bosilganda yopish (faqat mobil ekranda)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      // PC responsiveda qidiruv maydoni hech qachon yopilmaydi
      if (!isMobileScreen || !searchOpen) return;

      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        if (!search.trim()) {
          setSearchOpen(false);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (search.trim()) {
          setSearch("");
        } else if (isMobileScreen) {
          setSearchOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileScreen, searchOpen, search]);

  // Faol filtr tafsilotlari (Dastlabki ixcham ko'rinish uchun)
  const activeFilterInfo = useMemo(() => {
    if (search.trim()) {
      return {
        label: `"${search.trim()}"`,
        icon: <FilterIcon size={14} style={{ color: "#f4c27a" }} />,
        isFiltered: true
      };
    }

    if (hotelTypeFilter !== "all") {
      const meta = getHotelTypeMeta(hotelTypeFilter);
      if (meta) {
        return {
          label: `${meta.label} mehmonxonalar`,
          icon: <HotelTypeIcon type={meta.id} size={14} style={{ color: meta.color }} />,
          isFiltered: true
        };
      }
    }

    if (category === "hotel") {
      return {
        label: "Mehmonxonalar",
        icon: <HotelIcon size={14} style={{ color: "#f4c27a" }} />,
        isFiltered: true
      };
    }

    if (category === "tour") {
      return {
        label: "Turpaketlar",
        icon: <TourIcon size={14} style={{ color: "#38bdf8" }} />,
        isFiltered: true
      };
    }

    if (category === "office") {
      return {
        label: "Ofislar",
        icon: <OfficeIcon size={14} style={{ color: "#818cf8" }} />,
        isFiltered: true
      };
    }

    return {
      label: "Barchasi",
      icon: <SparkleIcon size={14} />,
      isFiltered: false
    };
  }, [search, category, hotelTypeFilter]);

  return (
    <div className="fullscreen-map-wrapper">
      {/* 1. Xarita maydoni */}
      <div ref={mapContainerRef} className="fullscreen-map-canvas" />

      {/* 2. Yuqori Boshqaruv Konteyneri (Responsive Top Header) */}
      <div className="map-top-header">
        {/* Yuqori Suzuvchi Boshqaruv Paneli */}
        <div className="map-floating-top-bar glass">
        <div className="map-top-left">
          <button
            type="button"
            className="map-home-btn"
            onClick={handleGoHome}
            title="Bosh sahifaga qaytish"
            aria-label="Bosh sahifa"
          >
            <HomeIcon size={14} />
            <span className="map-home-btn-label">Bosh sahifa</span>
          </button>

          <div className="map-title-badge">
            <MapPinIcon size={13} style={{ color: "#f4c27a" }} />
            <span>Xarita</span>
          </div>
        </div>

        {/* Qidiruv: PC responsiveda doimo ochiq turadi, mobil qurilmalarda esa lupa bosilganda ochiladi */}
        <div
          ref={searchContainerRef}
          className={`map-top-search ${isSearchActive ? "expanded" : "collapsed"}`}
        >
          {!isSearchActive ? (
            <button
              type="button"
              className={`btn sm icon-btn search-trigger-btn ${search.trim() ? "has-query" : "secondary"}`}
              onClick={() => {
                setSearchOpen(true);
                setTimeout(() => searchInputRef.current?.focus(), 60);
              }}
              title={search.trim() ? `Qidirilmoqda: "${search}"` : "Qidirish..."}
              aria-label="Qidirish"
            >
              <SearchIcon size={14} />
              {search.trim() && <span className="search-active-dot" />}
            </button>
          ) : (
            <div className="search-input-wrapper">
              <span className="search-input-icon">
                <SearchIcon size={13} />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Qidirish..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus={isMobileScreen}
              />
              {(Boolean(search.trim()) || isMobileScreen) && (
                <button
                  type="button"
                  className="clear-btn"
                  onClick={() => {
                    setSearch("");
                    if (isMobileScreen) {
                      setSearchOpen(false);
                    } else {
                      searchInputRef.current?.focus();
                    }
                  }}
                  title={isMobileScreen && !search.trim() ? "Qidiruvni yopish" : "Qidiruvni tozalash"}
                  aria-label={isMobileScreen && !search.trim() ? "Yopish" : "Tozalash"}
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>

        {/* O'ng tomon: Rejim almashtirish, Fit bounds va Ro'yxat */}
        <div className="map-top-right">
          <div className="map-theme-toggle">
            <button
              type="button"
              className={`theme-btn ${theme === "google" ? "active" : ""}`}
              onClick={() => setTheme("google")}
              title="Google Standart Xarita"
              aria-label="Google Xarita"
            >
              <MapIcon size={14} />
              <span className="theme-btn-label">Xarita</span>
            </button>
            <button
              type="button"
              className={`theme-btn ${theme === "satellite" ? "active" : ""}`}
              onClick={() => setTheme("satellite")}
              title="Google Sun'iy yo'ldosh (Satellite)"
              aria-label="Yo'ldosh"
            >
              <SatelliteIcon size={14} />
              <span className="theme-btn-label">Yo'ldosh</span>
            </button>
          </div>

          <button
            type="button"
            className="map-control-btn"
            onClick={handleFitBounds}
            title="Barcha nuqtalarni ko'rish"
            aria-label="Barcha nuqtalar"
          >
            <MaximizeIcon size={14} />
          </button>

          <button
            type="button"
            className={`map-control-btn ${sidebarOpen ? "active" : ""}`}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={`Barcha manzillar ro'yxati (${filteredItems.length})`}
            aria-label="Ro'yxat"
          >
            <ListIcon size={15} />
          </button>
        </div>
      </div>

      {/* 3. Yuqori Filtr Boshqaruvi: Dastlab kichik ko'rinishda, bosilganda ro'yxat shaklida ochiladi */}
      <div className="map-filter-dropdown-container" ref={filterDropdownRef}>
        <div className="map-filter-trigger-row">
          <button
            type="button"
            className={`map-filter-trigger-btn ${filterMenuOpen ? "open" : ""} ${activeFilterInfo.isFiltered ? "filtered" : ""}`}
            onClick={() => setFilterMenuOpen((prev) => !prev)}
            title="Filtrlar ro'yxatini ochish"
            aria-expanded={filterMenuOpen}
          >
            <span className="trigger-icon-box">{activeFilterInfo.icon}</span>
            <span className="trigger-label">{activeFilterInfo.label}</span>
            <ChevronDownIcon
              size={13}
              className={`trigger-chevron ${filterMenuOpen ? "rotated" : ""}`}
            />
          </button>

          {activeFilterInfo.isFiltered && (
            <button
              type="button"
              className="map-filter-reset-pill"
              onClick={() => {
                setCategory("all");
                setHotelTypeFilter("all");
                setSearch("");
                setFilterMenuOpen(false);
              }}
              title="Filtrni tozalash"
              aria-label="Filtrni tozalash"
            >
              ✕
            </button>
          )}
        </div>

        {/* Ustiga bosilganda ochiladigan ro'yxat */}
        {filterMenuOpen && (
          <div className="map-filter-dropdown-menu glass">
            <div className="filter-dropdown-header">
              <div className="filter-dropdown-title">
                <FilterIcon size={13} style={{ color: "#f4c27a" }} />
                <span>Filtrlar</span>
              </div>
              {activeFilterInfo.isFiltered && (
                <button
                  type="button"
                  className="filter-clear-link"
                  onClick={() => {
                    setCategory("all");
                    setHotelTypeFilter("all");
                    setSearch("");
                    setFilterMenuOpen(false);
                  }}
                >
                  Tozalash ↺
                </button>
              )}
            </div>

            {/* Kategoriya bo'yicha ro'yxat */}
            <div className="filter-dropdown-group">
              <div className="filter-group-heading">Kategoriya</div>
              <div className="filter-dropdown-list">
                <button
                  type="button"
                  className={`filter-dropdown-item ${category === "all" && hotelTypeFilter === "all" && !search ? "active" : ""}`}
                  onClick={() => {
                    setCategory("all");
                    setHotelTypeFilter("all");
                    setSearch("");
                    setFilterMenuOpen(false);
                  }}
                >
                  <div className="filter-item-left">
                    <span className="filter-item-icon all">
                      <SparkleIcon size={13} />
                    </span>
                    <span className="filter-item-name">Barchasi</span>
                  </div>
                  {category === "all" && hotelTypeFilter === "all" && !search && (
                    <div className="filter-item-right">
                      <CheckIcon size={13} className="filter-item-check" />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={`filter-dropdown-item ${category === "hotel" && hotelTypeFilter === "all" && !search ? "active" : ""}`}
                  onClick={() => {
                    setCategory("hotel");
                    setHotelTypeFilter("all");
                    setSearch("");
                    setFilterMenuOpen(false);
                  }}
                >
                  <div className="filter-item-left">
                    <span className="filter-item-icon hotel">
                      <HotelIcon size={13} style={{ color: "#f4c27a" }} />
                    </span>
                    <span className="filter-item-name">Barcha mehmonxonalar</span>
                  </div>
                  {category === "hotel" && hotelTypeFilter === "all" && !search && (
                    <div className="filter-item-right">
                      <CheckIcon size={13} className="filter-item-check" />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={`filter-dropdown-item ${category === "tour" && !search ? "active" : ""}`}
                  onClick={() => {
                    setCategory("tour");
                    setHotelTypeFilter("all");
                    setSearch("");
                    setFilterMenuOpen(false);
                  }}
                >
                  <div className="filter-item-left">
                    <span className="filter-item-icon tour">
                      <TourIcon size={13} style={{ color: "#38bdf8" }} />
                    </span>
                    <span className="filter-item-name">Turpaketlar</span>
                  </div>
                  {category === "tour" && !search && (
                    <div className="filter-item-right">
                      <CheckIcon size={13} className="filter-item-check" />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={`filter-dropdown-item ${category === "office" && !search ? "active" : ""}`}
                  onClick={() => {
                    setCategory("office");
                    setHotelTypeFilter("all");
                    setSearch("");
                    setFilterMenuOpen(false);
                  }}
                >
                  <div className="filter-item-left">
                    <span className="filter-item-icon office">
                      <OfficeIcon size={13} style={{ color: "#818cf8" }} />
                    </span>
                    <span className="filter-item-name">Stayscape Ofislari</span>
                  </div>
                  {category === "office" && !search && (
                    <div className="filter-item-right">
                      <CheckIcon size={13} className="filter-item-check" />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Mehmonxona turlari bo'yicha ro'yxat */}
            <div className="filter-dropdown-group" style={{ marginTop: "10px" }}>
              <div className="filter-group-heading">Mehmonxona turi</div>
              <div className="filter-dropdown-list">
                {HOTEL_TYPES.map((t) => {
                  const isActive = hotelTypeFilter === t.id && !search;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`filter-dropdown-item ${isActive ? "active" : ""}`}
                      onClick={() => {
                        setCategory("hotel");
                        setHotelTypeFilter(t.id);
                        setSearch("");
                        setFilterMenuOpen(false);
                      }}
                    >
                      <div className="filter-item-left">
                        <span
                          className="filter-item-icon"
                          style={{ background: t.bg, color: t.color }}
                        >
                          <HotelTypeIcon type={t.id} size={13} />
                        </span>
                        <span className="filter-item-name">{t.label}</span>
                      </div>
                      {isActive && (
                        <div className="filter-item-right">
                          <CheckIcon size={13} className="filter-item-check" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. CHIZILGAN MARSHRUT MA'LUMOTI (Navigation Banner) */}
      {routeInfo && (
        <div className="map-route-banner glass">
          <div className="route-banner-left">
            <span className="route-pulse-icon">
              <RouteIcon size={20} style={{ color: "#38bdf8" }} />
            </span>
            <div>
              <div className="route-title-line">
                <strong>Marshrut chizildi:</strong> <span>{routeInfo.destinationName}</span>
              </div>
              <div className="route-stats-line">
                <span className="route-stat-item">
                  🚗 Masofa: <b>{routeInfo.distanceKm}</b>
                </span>
                <span className="route-stat-item">
                  ⏱️ Vaqt: <b>{routeInfo.durationMin}</b>
                </span>
                <span className="route-sub-badge">
                  {routeInfo.isDriving ? "Avtomobil yo'li" : "Parvoz yo'nalishi"}
                </span>
              </div>
            </div>
          </div>

          <div className="route-banner-actions">
            <a
              href={googleNavUrl}
              target="_blank"
              rel="noreferrer"
              className="btn primary sm icon-btn"
              title="Google Navigator'da ochish"
              aria-label="Navigator"
            >
              <NavigationIcon size={12} />
            </a>
            <button
              type="button"
              className="btn secondary sm icon-btn"
              onClick={clearRoute}
              title="Marshrutni tozalash"
              aria-label="Tozalash"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      </div>

      {/* 5. Yon Panel (Ochiladigan ro'yxat) */}
      {sidebarOpen && (
        <div className="map-sliding-sidebar glass">
          <div className="sidebar-head">
            <h3>Barcha Manzillar ({filteredItems.length})</h3>
            <button
              className="x-sm"
              onClick={() => setSidebarOpen(false)}
              aria-label="Yopish"
            >
              ✕
            </button>
          </div>
          <div className="sidebar-list">
            {filteredItems.map(({ type, item }) => {
              const idKey = `${type}-${item.id}`;
              const isSelected = idKey === selectedId;
              const itemIsOffice = type === "office";
              const isHotel = type === "listing" && (item as Listing).kind === "hotel";
              const tierLabel = isHotel
                ? getHotelTypeMeta((item as Listing).hotelType)?.label
                : undefined;

              return (
                <div
                  key={idKey}
                  className={`sidebar-card ${isSelected ? "selected" : ""}`}
                  onClick={() =>
                    handleSelectLocation(idKey, item.coords.lat, item.coords.lng)
                  }
                >
                  <img src={item.img} alt={item.name} className="sidebar-thumb" />
                  <div className="sidebar-body">
                    <span className={`mini-tag ${type}`}>
                      {itemIsOffice
                        ? "Ofis"
                        : isHotel
                        ? tierLabel
                          ? `Mehmonxona · ${tierLabel}`
                          : "Mehmonxona"
                        : "Tur"}
                    </span>
                    <h4>{item.name}</h4>
                    <p className="sidebar-loc">
                      {item.city}, {item.country}
                    </p>
                    <div className="sidebar-foot">
                      <span className="go-pin">Tanlash 📍</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Pastki Suzuvchi Tanlangan Kartochka (Rasm, Nomi, Tel Raqami va Faqat Icon Tugmalar) */}
      <div className="map-floating-card glass">
        {/* Kartochka ustiga bosilganda to'liq ma'lumotga o'tish */}
        <div
          className="floating-card-clickable"
          onClick={navigateToFullInfo}
          title="To'liq ma'lumotni ko'rish (Full Information)"
          role="button"
          tabIndex={0}
        >
          <div className="floating-card-thumb">
            <img src={currentItem.item.img} alt={currentItem.item.name} loading="lazy" />
          </div>

          <div className="floating-card-info">
            <div className="floating-title-row">
              <span className={`mini-card-badge ${currentItem.type}`}>
                {isOffice
                  ? "Ofis"
                  : listingItem?.kind === "hotel"
                  ? listingItem.hotelType
                    ? `Mehmonxona · ${getHotelTypeMeta(listingItem.hotelType)?.label}`
                    : "Mehmonxona"
                  : "Tur"}
              </span>
              <h3 title={currentItem.item.name}>{currentItem.item.name}</h3>
            </div>

            <div className="floating-phone-row">
              <PhoneIcon size={13} style={{ color: "#f4c27a" }} />
              <span className="phone-val">{itemPhone}</span>
            </div>
          </div>
        </div>

        <div className="floating-card-actions">
          {/* Marshrut Chizish (faqat icon) */}
          <button
            type="button"
            className="btn primary sm icon-btn"
            onClick={() =>
              drawRouteToDestination([coords.lat, coords.lng], currentItem.item.name)
            }
            title={isRouting ? "Marshrut chizilmoqda..." : "Marshrut chizish"}
            aria-label="Marshrut chizish"
          >
            <RouteIcon size={13} />
          </button>

          {/* Navigator (faqat icon) */}
          <a
            href={googleNavUrl}
            target="_blank"
            rel="noreferrer"
            className="btn secondary sm icon-btn"
            title="Google Xaritalar Navigatorida ochish"
            aria-label="Google Navigator"
          >
            <NavigationIcon size={13} />
          </a>
        </div>
      </div>

      {/* 7. Google Xaritalar uslubidagi O'ng pastki "Mening joylashuvim" tugmasi */}
      <button
        type="button"
        className="map-my-location-floating-btn glass"
        onClick={handleGoToMyLocation}
        title="Mening joylashuvimga o'tish"
        aria-label="Mening joylashuvim"
      >
        <span className="location-btn-pin">📍</span>
      </button>
    </div>
  );
}
