"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart, Star, ChevronLeft, ChevronRight, AlertCircle, ArrowLeft } from "lucide-react";
import { API_BASE_URL } from "../../utils/api";

interface Listing {
  id: number;
  title: string;
  price_per_night: number;
  location: string;
  country: string;
  image_urls: string[];
  property_type: string;
  rating: number;
}

export default function WishlistsPage() {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [carouselIndex, setCarouselIndex] = useState<{ [key: number]: number }>({});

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

  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE_URL}/api/listings`);
        if (!res.ok) throw new Error("Failed to load wishlists");
        const data = await res.json();
        setListings(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load listings. Please make sure the backend is running.");
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, []);

  const toggleFavorite = (e: React.MouseEvent, listingId: number) => {
    e.stopPropagation();
    e.preventDefault();
    const updated = favorites.filter((id) => id !== listingId);
    setFavorites(updated);
    localStorage.setItem("airbnb_favorites", JSON.stringify(updated));
  };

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

  // Filter listings down to favorited ones
  const favoritedListings = listings.filter((l) => favorites.includes(l.id));

  return (
    <div className="max-w-7xl mx-auto w-full px-6 md:px-12 py-8 flex flex-col gap-6 min-h-screen">
      
      {/* Navigation Breadcrumb Controls */}
      <div className="flex items-center justify-between w-full border-b border-neutral-border pb-4 mb-2 text-xs font-bold text-neutral-light">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-1 hover:text-neutral-dark cursor-pointer transition"
        >
          <ArrowLeft size={14} /> Back to previous page
        </button>
        <button 
          onClick={() => router.push("/")}
          className="flex items-center gap-1 hover:text-neutral-dark cursor-pointer transition"
        >
          Go to Home Feed
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-neutral-dark mb-1">Wishlists</h1>
        <p className="text-sm text-neutral-light font-medium">Your saved favorite properties</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="bg-neutral-border aspect-square rounded-2xl w-full"></div>
              <div className="h-4 bg-neutral-border rounded w-3/4"></div>
              <div className="h-3 bg-neutral-border rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-brand font-semibold text-lg">{error}</p>
        </div>
      ) : favoritedListings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-border rounded-3xl max-w-md mx-auto w-full">
          <Heart size={32} className="mx-auto text-neutral-light mb-4" />
          <h3 className="font-bold text-xl mb-1 text-neutral-dark">Create your first wishlist</h3>
          <p className="text-neutral-light text-sm mb-6 px-6 leading-relaxed">
            As you search, click the heart icon on properties you like to save them here for later reviews.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-brand hover:bg-brand-hover text-white py-3.5 px-6 rounded-xl font-bold text-sm transition cursor-pointer"
          >
            Find Stays
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
          {favoritedListings.map((item) => {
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

                  {/* Carousel Controls */}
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

                  {/* Favorite/Heart Toggle Overlay */}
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

                {/* Details */}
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
      )}
    </div>
  );
}
