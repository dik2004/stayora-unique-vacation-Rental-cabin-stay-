"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Heart, Star, SlidersHorizontal, ChevronLeft, ChevronRight, X, 
  Flame, Tent, Waves, Trees, Building, Castle, Compass, Droplet, Palmtree, Sun, Map as MapIcon
} from "lucide-react";
import MapWrapper from "../components/MapWrapper";
import { API_BASE_URL } from "../utils/api";

interface Listing {
  id: number;
  title: string;
  description: string;
  price_per_night: number;
  location: string;
  country: string;
  image_urls: string[];
  amenities: string[];
  property_type: string;
  max_guests: number;
  bedroom_count: number;
  bathroom_count: number;
  rating: number;
}

const CATEGORIES = [
  { name: "Cabin", icon: Tent },
  { name: "Beachfront", icon: Waves },
  { name: "Treehouse", icon: Trees },
  { name: "Modern Loft", icon: Building },
  { name: "Mansion", icon: Castle },
  { name: "Countryside", icon: Compass },
  { name: "Lakefront", icon: Droplet },
  { name: "Tropical", icon: Palmtree },
  { name: "Desert", icon: Sun },
  { name: "Trending", icon: Flame }
];

const AMENITIES_OPTIONS = [
  "Wi-Fi", "Pool", "Infinity Pool", "Kitchen", "Hot Tub", "Sauna", "Waterfront", "Ocean View", 
  "Beach access", "Air Conditioning", "Washing Machine", "Dedicated workspace", "Free parking", 
  "Garden", "BBQ Grill", "Gym"
];

// Inner content component that uses useSearchParams
function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);

  // Category and Filter states
  const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get("category") || null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showMap, setShowMap] = useState(false);

  // Image Carousel active index mapping
  const [carouselIndex, setCarouselIndex] = useState<{ [key: number]: number }>({});

  // Sync favorites with localStorage
  useEffect(() => {
    const saved = localStorage.getItem("airbnb_favorites");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleFavorite = (e: React.MouseEvent, listingId: number) => {
    e.stopPropagation();
    e.preventDefault();
    let updated;
    if (favorites.includes(listingId)) {
      updated = favorites.filter((id) => id !== listingId);
    } else {
      updated = [...favorites, listingId];
    }
    setFavorites(updated);
    localStorage.setItem("airbnb_favorites", JSON.stringify(updated));
  };

  // Fetch Listings based on filters
  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      setError("");
      try {
        const queryParams = new URLSearchParams();

        // Add navbar search parameters
        const loc = searchParams.get("location");
        const cin = searchParams.get("checkIn");
        const cout = searchParams.get("checkOut");
        const gst = searchParams.get("guests");

        if (loc) queryParams.set("location", loc);
        if (cin) queryParams.set("check_in", cin);
        if (cout) queryParams.set("check_out", cout);
        if (gst) queryParams.set("guests", gst);

        // Add category filter
        if (selectedCategory) {
          queryParams.set("property_type", selectedCategory);
        }

        // Add pricing filters
        if (minPrice !== "") queryParams.set("min_price", minPrice.toString());
        if (maxPrice !== "") queryParams.set("max_price", maxPrice.toString());

        // Add amenities filters (comma-separated list for backend)
        if (selectedAmenities.length > 0) {
          queryParams.set("amenities", selectedAmenities.join(","));
        }

        const res = await fetch(`${API_BASE_URL}/api/listings?${queryParams.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch listings");
        const data = await res.json();
        setListings(data);
      } catch (err: any) {
        console.error("Listing fetch error:", err);
        setError("Could not load listings. Please make sure the backend server is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, [searchParams, selectedCategory, minPrice, maxPrice, selectedAmenities]);

  const selectCategory = (categoryName: string) => {
    if (selectedCategory === categoryName) {
      // Toggle off
      setSelectedCategory(null);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("category");
      router.push(`/?${params.toString()}`);
    } else {
      setSelectedCategory(categoryName);
      const params = new URLSearchParams(searchParams.toString());
      params.set("category", categoryName);
      router.push(`/?${params.toString()}`);
    }
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setShowFilterModal(false);
    // Fetching is automatically triggered by state dependencies
  };

  const handleResetFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedAmenities([]);
    setShowFilterModal(false);
  };

  const handleAmenityCheck = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  // Carousel navigation helpers
  const nextImage = (e: React.MouseEvent, listingId: number, max: number) => {
    e.stopPropagation();
    e.preventDefault();
    setCarouselIndex((prev) => ({
      ...prev,
      [listingId]: ((prev[listingId] || 0) + 1) % max
    }));
  };

  const prevImage = (e: React.MouseEvent, listingId: number, max: number) => {
    e.stopPropagation();
    e.preventDefault();
    setCarouselIndex((prev) => ({
      ...prev,
      [listingId]: ((prev[listingId] || 0) - 1 + max) % max
    }));
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Category Bar */}
      <div className="bg-white border-b border-neutral-border py-4 px-6 md:px-12 flex items-center justify-between gap-4 sticky top-[73px] z-40 shadow-sm">
        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar scroll-smooth pr-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => selectCategory(cat.name)}
                className={`flex flex-col items-center gap-2 border-b-2 py-1 px-1 transition text-xs font-semibold cursor-pointer shrink-0 ${
                  isSelected 
                    ? "border-neutral-dark text-neutral-dark" 
                    : "border-transparent text-neutral-light hover:text-neutral-dark hover:border-neutral-border"
                }`}
              >
                <Icon size={24} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Filters Trigger */}
        <button 
          onClick={() => setShowFilterModal(true)}
          className="flex items-center gap-2 border border-neutral-border rounded-xl py-3 px-4 font-semibold text-xs hover:border-neutral-dark hover:bg-neutral-bg transition cursor-pointer"
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
        {/* Search Breadcrumb / Summary */}
        {(searchParams.get("location") || searchParams.get("checkIn") || searchParams.get("guests")) && (
          <div className="mb-6 bg-neutral-bg border border-neutral-border p-4 rounded-2xl flex items-center justify-between text-sm">
            <div>
              <span className="font-semibold text-neutral-dark">Showing results for: </span>
              {searchParams.get("location") && <span className="bg-white border border-neutral-border px-2.5 py-1 rounded-lg mr-2 font-medium">{searchParams.get("location")}</span>}
              {searchParams.get("checkIn") && <span className="bg-white border border-neutral-border px-2.5 py-1 rounded-lg mr-2 font-medium">From {searchParams.get("checkIn")} to {searchParams.get("checkOut")}</span>}
              {searchParams.get("guests") && <span className="bg-white border border-neutral-border px-2.5 py-1 rounded-lg font-medium">{searchParams.get("guests")} guests</span>}
            </div>
            <button 
              onClick={() => router.push("/")}
              className="text-xs text-brand hover:underline font-bold cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        )}

        {loading ? (
          <div className={`grid gap-6 animate-pulse ${showMap ? 'grid-cols-1 md:grid-cols-2 lg:max-w-[58%]' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="bg-neutral-border aspect-square rounded-2xl w-full"></div>
                <div className="h-4 bg-neutral-border rounded w-3/4"></div>
                <div className="h-3 bg-neutral-border rounded w-1/2"></div>
                <div className="h-4 bg-neutral-border rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-brand font-semibold text-lg">{error}</p>
            <p className="text-neutral-light text-sm mt-1">Start uvicorn by running backend/main.py</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 max-w-md mx-auto">
            <h3 className="font-bold text-2xl mb-2">No exact matches</h3>
            <p className="text-neutral-light text-sm mb-6">Try changing or removing some of your filters or updating your search query.</p>
            <button 
              onClick={() => {
                setSelectedCategory(null);
                handleResetFilters();
                router.push("/");
              }}
              className="border border-neutral-dark bg-neutral-dark hover:bg-black text-white px-6 py-3 rounded-xl font-bold transition text-sm cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 mt-4 relative">
            {/* Left side: listings grid */}
            <div className={`w-full ${showMap ? 'hidden lg:block lg:w-[58%]' : 'block w-full'}`}>
              <div className={`grid gap-x-6 gap-y-10 ${showMap ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
                {listings.map((item) => {
                  const activeImgIdx = carouselIndex[item.id] || 0;
                  const hasImages = item.image_urls && item.image_urls.length > 0;
                  const isFav = favorites.includes(item.id);

                  return (
                    <div 
                      key={item.id} 
                      onClick={() => router.push(`/listings/${item.id}`)}
                      className="group flex flex-col gap-3 cursor-pointer"
                    >
                      {/* Photo Carousel Container */}
                      <div className="relative aspect-square rounded-2xl bg-neutral-bg overflow-hidden shadow-sm">
                        {hasImages ? (
                          <img 
                            src={item.image_urls[activeImgIdx]} 
                            alt={item.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-neutral-light">No image</div>
                        )}

                        {/* Guest Favorite Badge overlay */}
                        {item.rating >= 4.8 && (
                          <div className="absolute top-3 left-3 bg-white/95 dark:bg-neutral-bg/95 text-neutral-dark border border-neutral-border px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm z-10">
                            Guest favorite
                          </div>
                        )}

                        {/* Carousel Nav Controls */}
                        {hasImages && item.image_urls.length > 1 && (
                          <>
                            <button
                              onClick={(e) => prevImage(e, item.id, item.image_urls.length)}
                              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 text-neutral-dark hover:scale-105 p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition z-10"
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <button
                              onClick={(e) => nextImage(e, item.id, item.image_urls.length)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 text-neutral-dark hover:scale-105 p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition z-10"
                            >
                              <ChevronRight size={16} />
                            </button>

                            {/* Dot indicator indicators */}
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                              {item.image_urls.map((_, idx) => (
                                <span 
                                  key={idx}
                                  className={`w-1.5 h-1.5 rounded-full transition ${idx === activeImgIdx ? 'bg-white scale-125' : 'bg-white/50'}`}
                                />
                              ))}
                            </div>
                          </>
                        )}

                        {/* Favorite/Heart Overlay */}
                        <button
                          onClick={(e) => toggleFavorite(e, item.id)}
                          className="absolute right-3 top-3 bg-transparent border-0 cursor-pointer text-white hover:scale-110 active:scale-95 transition z-10"
                        >
                          <Heart 
                            size={24} 
                            fill={isFav ? "#FF385C" : "rgba(0, 0, 0, 0.5)"} 
                            stroke={isFav ? "#FF385C" : "white"} 
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>

                      {/* Listing details text */}
                      <div className="flex flex-col text-sm gap-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-neutral-dark truncate max-w-[85%]">{item.location}</h4>
                          <div className="flex items-center gap-1 shrink-0 font-medium text-neutral-dark">
                            <Star size={14} className="fill-neutral-dark" />
                            <span>{item.rating > 0 ? item.rating.toFixed(2) : "New"}</span>
                          </div>
                        </div>
                        <p className="text-neutral-light truncate">{item.title}</p>
                        <p className="text-neutral-light text-xs font-light">{item.property_type}</p>
                        <p className="mt-1 font-bold text-neutral-dark">
                          ${item.price_per_night} <span className="font-normal text-neutral-light">night</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right side: Map container */}
            {showMap && (
              <div className="w-full lg:w-[42%] h-[60vh] lg:h-[calc(100vh-210px)] sticky top-[170px] shrink-0 z-20">
                <MapWrapper listings={listings} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Map Toggle Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={() => setShowMap(!showMap)}
          className="bg-neutral-dark hover:bg-black text-white px-5 py-3 rounded-full font-bold text-xs shadow-lg transition flex items-center gap-2 cursor-pointer active:scale-95 border border-neutral-border"
        >
          <MapIcon size={16} />
          {showMap ? "Show list" : "Show map"}
        </button>
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-airbnb border border-neutral-border max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-border mb-4">
              <h3 className="font-bold text-lg">Filters</h3>
              <button 
                onClick={() => setShowFilterModal(false)}
                className="text-neutral-light hover:text-black font-semibold text-sm cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-6">
              {/* Price Range */}
              <div>
                <h4 className="font-bold text-base mb-3">Price range</h4>
                <p className="text-xs text-neutral-light mb-4">Nightly prices before fees and taxes</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-light mb-1 font-medium">Minimum price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-neutral-light">$</span>
                      <input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full border border-neutral-border rounded-xl p-3 pl-7 text-sm focus:outline-brand"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-light mb-1 font-medium">Maximum price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-neutral-light">$</span>
                      <input
                        type="number"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full border border-neutral-border rounded-xl p-3 pl-7 text-sm focus:outline-brand"
                        placeholder="1000"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <hr className="border-neutral-border" />

              {/* Amenities */}
              <div>
                <h4 className="font-bold text-base mb-3">Amenities</h4>
                <div className="grid grid-cols-2 gap-3">
                  {AMENITIES_OPTIONS.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-3 text-sm text-neutral-dark cursor-pointer font-medium">
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(amenity)}
                        onChange={() => handleAmenityCheck(amenity)}
                        className="rounded border-neutral-border text-brand focus:ring-brand w-4 h-4"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-neutral-border mt-6">
                <button 
                  type="button"
                  onClick={handleResetFilters}
                  className="text-neutral-light hover:text-black font-semibold text-sm hover:underline cursor-pointer"
                >
                  Clear all
                </button>

                <button 
                  type="submit"
                  className="bg-neutral-dark hover:bg-black text-white py-3 px-8 rounded-xl font-bold transition text-sm cursor-pointer"
                >
                  Show results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Main page component wrapped in Suspense for searchParams use in Client Component
export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh] text-neutral-light">
        Loading explore grid...
      </div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
