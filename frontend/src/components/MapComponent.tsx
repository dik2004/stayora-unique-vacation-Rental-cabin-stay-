"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import { Globe, Sparkles } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { LISTING_TRANSLATIONS, UI_TRANSLATIONS, SupportedLanguage } from "../utils/translations";

interface Listing {
  id: number;
  title: string;
  price_per_night: number;
  location: string;
  latitude?: number;
  longitude?: number;
  image_urls: string[];
  rating: number;
  property_type: string;
  country?: string;
}

interface MapComponentProps {
  listings: Listing[];
}

const langNames: Record<SupportedLanguage, string> = {
  en: "English",
  fr: "Français",
  ja: "日本語",
  fi: "Suomi"
};

const langFlags: Record<SupportedLanguage, string> = {
  en: "🇺🇸",
  fr: "🇫🇷",
  ja: "🇯🇵",
  fi: "🇫🇮"
};

// Formats price per night based on active language
const formatPrice = (price: number, language: SupportedLanguage) => {
  if (language === "ja") {
    const jpyPrice = Math.round(price * 150);
    return `¥${jpyPrice.toLocaleString()}`;
  }
  if (language === "fr" || language === "fi") {
    const eurPrice = Math.round(price * 0.92);
    return `${eurPrice.toLocaleString()} €`;
  }
  return `$${price}`;
};

// Custom pricing pin icon generator to mimic Airbnb map pins
const createPricingPin = (price: number, language: SupportedLanguage) => {
  const formattedPrice = formatPrice(price, language);
  return L.divIcon({
    className: "custom-price-pin",
    html: `
      <div class="bg-white dark:bg-neutral-bg text-neutral-dark dark:text-neutral-dark border border-neutral-border rounded-full px-2.5 py-1 font-bold text-[10px] shadow-md hover:scale-105 active:scale-95 transition-transform duration-100 whitespace-nowrap">
        ${formattedPrice}
      </div>
    `,
    iconSize: [54, 24],
    iconAnchor: [27, 12],
    popupAnchor: [0, -10]
  });
};

// Component to dynamically fit the map viewbounds to encapsulate all listing markers
const ChangeView: React.FC<{ listings: Listing[] }> = ({ listings }) => {
  const map = useMap();

  useEffect(() => {
    if (listings.length === 0) return;

    const validCoordinates = listings
      .filter((l) => l.latitude && l.longitude)
      .map((l) => [l.latitude!, l.longitude!] as L.LatLngExpression);

    if (validCoordinates.length === 1) {
      map.setView(validCoordinates[0], 12);
    } else if (validCoordinates.length > 1) {
      const bounds = L.latLngBounds(validCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [listings, map]);

  return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({ listings }) => {
  // Center default coordinates (Guerneville, California area)
  const defaultCenter: L.LatLngExpression = [37.7749, -122.4194]; 
  const defaultZoom = 8;

  const validListings = listings.filter((l) => l.latitude && l.longitude);

  const [lang, setLang] = useState<SupportedLanguage>("en");
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeCountry, setActiveCountry] = useState<string | null>(null);

  const ui = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS["en"];

  // Determine recommended language based on current active listing's country
  const getRecommendedLang = (countryName: string | null): SupportedLanguage | null => {
    if (!countryName) return null;
    const country = countryName.toLowerCase();
    if (country.includes("japan")) return "ja";
    if (country.includes("france") || country.includes("polynesia")) return "fr";
    if (country.includes("finland")) return "fi";
    return null;
  };

  const recommendedLang = getRecommendedLang(activeCountry);

  // Map Tile Layer URL based on Language
  // 1. English (en) -> CartoDB Voyager (clean labels in English)
  // 2. French (fr) -> OpenStreetMap France (renders labels in French)
  // 3. Local/Japanese/Finnish -> Standard OSM (natively renders Japanese/Finnish local labels)
  const getTileSettings = (currentLang: SupportedLanguage) => {
    switch (currentLang) {
      case "fr":
        return {
          url: "https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png",
          attribution: '&copy; OpenStreetMap France | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        };
      case "ja":
      case "fi":
        return {
          url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        };
      default:
        return {
          url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        };
    }
  };

  const tileSettings = getTileSettings(lang);

  return (
    <div className="w-full h-full min-h-[350px] md:min-h-0 relative rounded-3xl overflow-hidden border border-neutral-border shadow-inner z-10">
      
      {/* Floating Language Switcher Widget */}
      <div className="absolute top-4 right-4 z-30 flex flex-col items-end gap-2 select-none pointer-events-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDropdown(!showDropdown);
          }}
          className="flex items-center gap-2 bg-white/90 dark:bg-neutral-bg/90 backdrop-blur-md border border-neutral-border hover:border-neutral-dark text-neutral-dark px-3.5 py-2 rounded-full shadow-airbnb hover:shadow-airbnb-hover transition-all duration-200 cursor-pointer font-bold text-xs"
        >
          <Globe size={14} className="text-brand" />
          <span>{langNames[lang]} {langFlags[lang]}</span>
        </button>

        {showDropdown && (
          <div className="w-48 bg-white/95 dark:bg-neutral-bg/95 backdrop-blur-md rounded-2xl shadow-airbnb border border-neutral-border p-2 animate-in slide-in-from-top-2 duration-150 flex flex-col gap-1">
            <p className="px-2.5 py-1 text-[10px] text-neutral-light font-bold uppercase tracking-wider">{ui.map_language}</p>
            {Object.entries(langNames).map(([langKey, label]) => (
              <button
                key={langKey}
                onClick={(e) => {
                  e.stopPropagation();
                  setLang(langKey as SupportedLanguage);
                  setShowDropdown(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold hover:bg-neutral-bg transition flex items-center justify-between ${
                  lang === langKey ? "text-brand bg-brand/5" : "text-neutral-dark"
                }`}
              >
                <span>{label}</span>
                <span>{langFlags[langKey as SupportedLanguage]}</span>
              </button>
            ))}
          </div>
        )}

        {/* Location-based language suggestion recommendation bubble */}
        {recommendedLang && recommendedLang !== lang && (
          <div className="bg-white/95 dark:bg-neutral-bg/95 backdrop-blur-md rounded-2xl shadow-airbnb border border-neutral-border p-3 animate-in slide-in-from-right-4 duration-200 flex flex-col gap-2 max-w-[240px] text-[11px] font-semibold text-neutral-dark mt-1">
            <div className="flex items-center gap-1.5 text-brand">
              <Sparkles size={14} className="animate-pulse" />
              <span>{ui.suggest_lang}</span>
            </div>
            <p className="text-neutral-light font-medium text-[10px] leading-relaxed">
              {ui.suggest_text} <strong>{activeCountry}</strong>.
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLang(recommendedLang);
              }}
              className="bg-brand hover:bg-brand-hover text-white py-1.5 px-3 rounded-xl font-bold transition text-[10px] w-full text-center shadow-sm cursor-pointer"
            >
              Switch to {langNames[recommendedLang]} {langFlags[recommendedLang]}
            </button>
          </div>
        )}
      </div>

      <MapContainer 
        center={defaultCenter} 
        zoom={defaultZoom} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          key={lang}
          attribution={tileSettings.attribution}
          url={tileSettings.url}
        />
        
        {validListings.map((item) => {
          const translation = LISTING_TRANSLATIONS[lang]?.[item.id] || {
            title: item.title,
            location: item.location,
            property_type: item.property_type
          };

          return (
            <Marker 
              key={item.id} 
              position={[item.latitude!, item.longitude!]} 
              icon={createPricingPin(item.price_per_night, lang)}
              eventHandlers={{
                click: () => {
                  setActiveCountry(item.country || null);
                }
              }}
            >
              <Popup>
                <div className="w-48 text-xs font-semibold space-y-2">
                  <Link href={`/listings/${item.id}`} className="block overflow-hidden rounded-lg aspect-video bg-neutral-bg">
                    <img 
                      src={item.image_urls[0]} 
                      alt={translation.title} 
                      className="w-full h-full object-cover hover:scale-105 transition duration-200"
                    />
                  </Link>
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-neutral-dark">
                      <span className="font-bold truncate max-w-[80%]">{translation.location}</span>
                      <span className="flex items-center gap-0.5">★ {item.rating > 0 ? item.rating.toFixed(2) : ui.new}</span>
                    </div>
                    <p className="text-neutral-light font-medium truncate">{translation.title}</p>
                    <p className="text-neutral-dark font-bold pt-1">
                      {formatPrice(item.price_per_night, lang)} 
                      <span className="font-normal text-neutral-light"> / {ui.night}</span>
                    </p>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        <ChangeView listings={validListings} />
      </MapContainer>
    </div>
  );
};

export default MapComponent;
