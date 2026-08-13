"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Star, Shield, Flag, Calendar, Users, MapPin, Sparkles, MessageSquare, Award, ArrowLeft, X, Grid, ChevronDown, Compass } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import MapWrapper from "../../../components/MapWrapper";
import { API_BASE_URL } from "../../../utils/api";

interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url: string;
}

interface BookingBase {
  start_date: string;
  end_date: string;
  guest_count: number;
}

interface ReviewResponse {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  guest: UserResponse;
}

interface ListingResponse {
  id: number;
  title: string;
  description: string;
  price_per_night: number;
  location: string;
  country: string;
  latitude?: number;
  longitude?: number;
  image_urls: string[];
  amenities: string[];
  property_type: string;
  max_guests: number;
  bedroom_count: number;
  bathroom_count: number;
  host_id: number;
  rating: number;
  host: UserResponse;
  reviews: ReviewResponse[];
  bookings: BookingBase[];
}

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  
  const listingId = params?.id;

  const [listing, setListing] = useState<ListingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking Card states
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Simulated Payment Checkout states
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  // High-fidelity Airbnb UX Enhancements
  const [showAllPhotosModal, setShowAllPhotosModal] = useState(false);
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [adults, setAdults] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);

  useEffect(() => {
    if (!listingId) return;

    async function fetchListingDetails() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/listings/${listingId}`);
        if (!res.ok) throw new Error("Listing not found");
        const data = await res.json();
        setListing(data);
      } catch (err: any) {
        console.error(err);
        setError("Failed to load listing details.");
      } finally {
        setLoading(false);
      }
    }
    fetchListingDetails();
  }, [listingId]);

  if (loading) {
    return (
      <div className="flex flex-col max-w-7xl mx-auto w-full px-6 md:px-12 py-8 animate-pulse space-y-6">
        <div className="h-6 bg-neutral-border rounded w-1/3"></div>
        <div className="h-4 bg-neutral-border rounded w-1/4"></div>
        <div className="grid grid-cols-4 gap-4 h-[350px]">
          <div className="col-span-2 bg-neutral-border rounded-l-3xl h-full"></div>
          <div className="col-span-1 bg-neutral-border h-full"></div>
          <div className="col-span-1 bg-neutral-border rounded-r-3xl h-full"></div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="text-center py-20 max-w-md mx-auto">
        <h3 className="font-bold text-2xl mb-2 text-brand">Error</h3>
        <p className="text-neutral-light text-sm mb-6">{error || "Listing not found."}</p>
        <button 
          onClick={() => router.push("/")}
          className="border border-neutral-dark bg-neutral-dark text-white px-6 py-3 rounded-xl font-bold transition text-sm cursor-pointer"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  // Price Calculation helpers
  let nights = 0;
  if (checkIn && checkOut) {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = d2.getTime() - d1.getTime();
    nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  const basePrice = listing.price_per_night * (nights > 0 ? nights : 0);
  const cleaningFee = nights > 0 ? 50 : 0;
  const serviceFee = nights > 0 ? Math.round(basePrice * 0.12) : 0;
  const totalAmount = basePrice + cleaningFee + serviceFee;

  // Validation function: Check if date selection overlaps existing bookings
  const isDateRangeBlocked = (start: string, end: string) => {
    if (!start || !end) return false;
    const sDate = new Date(start);
    const eDate = new Date(end);
    if (sDate >= eDate) return true; // check-out must be after check-in

    return listing.bookings.some((b) => {
      const bStart = new Date(b.start_date);
      const bEnd = new Date(b.end_date);
      // Overlap formula: start1 < end2 AND end1 > start2
      return sDate < bEnd && eDate > bStart;
    });
  };

  const isBlocked = isDateRangeBlocked(checkIn, checkOut);
  const isFormValid = checkIn && checkOut && guestCount > 0 && !isBlocked && nights > 0;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setBookingError("Please select a simulated user profile from the top right menu.");
      return;
    }
    if (!isFormValid) return;

    setIsSubmitting(true);
    setBookingError("");

    try {
      const payload = {
        listing_id: listing.id,
        guest_id: currentUser.id,
        start_date: checkIn,
        end_date: checkOut,
        guest_count: guestCount
      };

      const res = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser.id.toString()
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Booking failed.");
      }

      setBookingSuccess(true);
      
      // Update listing details local bookings state to instantly show the calendar block
      const newBooking: BookingBase = {
        start_date: checkIn,
        end_date: checkOut,
        guest_count: guestCount
      };
      setListing(prev => {
        if (!prev) return null;
        return {
          ...prev,
          bookings: [...prev.bookings, newBooking]
        };
      });

      setTimeout(() => {
        router.push("/trips");
      }, 2500);

    } catch (err: any) {
      console.error(err);
      setBookingError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-7xl mx-auto w-full px-6 md:px-12 py-8 flex flex-col gap-6">
      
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

      {/* Header section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-neutral-dark mb-2">{listing.title}</h1>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
          <div className="flex items-center gap-4 text-neutral-dark">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-neutral-dark" />
              <span>{listing.rating > 0 ? listing.rating.toFixed(2) : "New"}</span>
              {listing.reviews.length > 0 && (
                <>
                  <span className="text-neutral-light font-normal">·</span>
                  <a href="#reviews" className="underline font-semibold hover:text-black">{listing.reviews.length} reviews</a>
                </>
              )}
            </div>
            <span className="text-neutral-light font-normal">·</span>
            <div className="flex items-center gap-1 hover:underline cursor-pointer">
              <MapPin size={14} />
              <span>{listing.location}, {listing.country}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Photos Grid Collage */}
      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 rounded-3xl overflow-hidden aspect-[4/3] md:aspect-[21/9] bg-neutral-bg">
          {/* Main image */}
          <div className="col-span-1 md:col-span-2 relative h-full">
            <img 
              src={listing.image_urls[0] || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"} 
              alt={listing.title} 
              className="w-full h-full object-cover hover:brightness-90 transition duration-200 cursor-pointer"
              onClick={() => setShowAllPhotosModal(true)}
            />
          </div>
          
          {/* Right side collage (only on desktop/tablets) */}
          <div className="hidden md:flex flex-col gap-2.5 col-span-1 h-full">
            <div className="h-1/2 relative">
              <img 
                src={listing.image_urls[1] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750"} 
                alt={listing.title} 
                className="w-full h-full object-cover hover:brightness-90 transition duration-200 cursor-pointer"
                onClick={() => setShowAllPhotosModal(true)}
              />
            </div>
            <div className="h-1/2 relative">
              <img 
                src={listing.image_urls[2] || "https://images.unsplash.com/photo-1484154218962-a197022b5858"} 
                alt={listing.title} 
                className="w-full h-full object-cover hover:brightness-90 transition duration-200 cursor-pointer"
                onClick={() => setShowAllPhotosModal(true)}
              />
            </div>
          </div>
          
          <div className="hidden md:flex flex-col gap-2.5 col-span-1 h-full">
            <div className="h-1/2 relative">
              <img 
                src={listing.image_urls[3] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"} 
                alt={listing.title} 
                className="w-full h-full object-cover hover:brightness-90 transition duration-200 cursor-pointer"
                onClick={() => setShowAllPhotosModal(true)}
              />
            </div>
            <div className="h-1/2 relative">
              <img 
                src={listing.image_urls[4] || listing.image_urls[0]} 
                alt={listing.title} 
                className="w-full h-full object-cover hover:brightness-90 transition duration-200 cursor-pointer"
                onClick={() => setShowAllPhotosModal(true)}
              />
            </div>
          </div>
        </div>
        
        <button 
          onClick={() => setShowAllPhotosModal(true)}
          className="absolute bottom-4 right-4 bg-white dark:bg-neutral-bg text-neutral-dark border border-neutral-border px-4 py-2.5 rounded-xl text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition cursor-pointer flex items-center gap-1.5 z-10"
        >
          <Grid size={14} /> Show all photos
        </button>
      </div>

      {/* Main Details and Sticky Booking Card grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-6">
        
        {/* Left column details */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Host Info and Spaces overview */}
          <div className="flex items-center justify-between pb-6 border-b border-neutral-border">
            <div>
              <h2 className="text-xl font-bold mb-1">
                {listing.property_type} hosted by {listing.host?.name || "Host"}
              </h2>
              <div className="text-neutral-light text-sm font-medium flex flex-wrap gap-1.5">
                <span>{listing.max_guests} guests</span>
                <span>·</span>
                <span>{listing.bedroom_count} bedrooms</span>
                <span>·</span>
                <span>{listing.bedroom_count} beds</span>
                <span>·</span>
                <span>{listing.bathroom_count} bathrooms</span>
              </div>
            </div>
            {listing.host?.avatar_url && (
              <img 
                src={listing.host.avatar_url} 
                alt={listing.host.name} 
                className="w-14 h-14 rounded-full object-cover"
              />
            )}
          </div>

          {/* Highlights section */}
          <div className="flex flex-col gap-5 pb-6 border-b border-neutral-border">
            <div className="flex items-start gap-4">
              <Award className="text-brand shrink-0 mt-0.5" size={24} />
              <div>
                <h4 className="font-bold text-sm text-neutral-dark">{listing.host?.name} is a Superhost</h4>
                <p className="text-xs text-neutral-light mt-0.5">Superhosts are experienced, highly rated hosts who are committed to providing great stays.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Sparkles className="text-brand shrink-0 mt-0.5" size={24} />
              <div>
                <h4 className="font-bold text-sm text-neutral-dark">Exceptional clean space</h4>
                <p className="text-xs text-neutral-light mt-0.5">Recent guests said this place was sparkling clean and beautifully organized.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Calendar className="text-brand shrink-0 mt-0.5" size={24} />
              <div>
                <h4 className="font-bold text-sm text-neutral-dark">Free cancellation for 48 hours</h4>
                <p className="text-xs text-neutral-light mt-0.5">Get a full refund if you change your mind within 48 hours of booking.</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="pb-6 border-b border-neutral-border">
            <h3 className="font-bold text-lg mb-3">About this space</h3>
            <p className="text-sm text-neutral-light leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Amenities list */}
          <div className="pb-6 border-b border-neutral-border">
            <h3 className="font-bold text-lg mb-4">What this place offers</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listing.amenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-3.5 text-sm text-neutral-dark font-medium">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Blocked Dates list for transparency */}
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Calendar size={18} className="text-brand" /> Reserved Dates
            </h3>
            <p className="text-xs text-neutral-light mb-3">These dates are already booked and blocked out by other guests:</p>
            {listing.bookings.length === 0 ? (
              <p className="text-sm text-neutral-light italic bg-neutral-bg p-3.5 rounded-xl border border-neutral-border">No current reservations. All dates available!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {listing.bookings.map((b, idx) => (
                  <span key={idx} className="bg-neutral-bg border border-neutral-border px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-dark">
                    {b.start_date} to {b.end_date}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Sticky Booking Calculation Card Widget */}
        <div className="lg:col-span-1">
          <div className="sticky-widget bg-white border border-neutral-border rounded-3xl p-6 shadow-airbnb">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <span className="text-2xl font-bold">${listing.price_per_night}</span>
                <span className="text-neutral-light text-sm font-normal"> night</span>
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold">
                <Star size={14} className="fill-neutral-dark" />
                <span>{listing.rating > 0 ? listing.rating.toFixed(2) : "New"}</span>
                {listing.reviews.length > 0 && (
                  <span className="text-neutral-light font-normal text-xs">({listing.reviews.length})</span>
                )}
              </div>
            </div>

            <form 
              onSubmit={(e) => { 
                e.preventDefault(); 
                if (!currentUser) {
                  setBookingError("Please select a simulated user profile from the top right menu.");
                  return;
                }
                if (isFormValid) setShowCheckoutModal(true); 
              }} 
              className="space-y-4"
            >
              {/* Inputs */}
              <div className="border border-neutral-border rounded-2xl overflow-hidden">
                <div className="grid grid-cols-2 border-b border-neutral-border">
                  <div className="p-3 border-r border-neutral-border">
                    <label className="block text-[10px] font-bold uppercase text-neutral-dark">Check-in</label>
                    <input 
                      type="date" 
                      min={todayStr}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      required
                      className="w-full text-xs font-semibold focus:outline-none pt-0.5"
                    />
                  </div>
                  <div className="p-3">
                    <label className="block text-[10px] font-bold uppercase text-neutral-dark">Check-out</label>
                    <input 
                      type="date" 
                      min={checkIn || todayStr}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                      className="w-full text-xs font-semibold focus:outline-none pt-0.5"
                    />
                  </div>
                </div>
                 <div className="p-3 relative">
                  <label className="block text-[10px] font-bold uppercase text-neutral-dark">Guests</label>
                  <button
                    type="button"
                    onClick={() => setShowGuestDropdown(!showGuestDropdown)}
                    className="w-full text-left text-xs font-semibold bg-transparent focus:outline-none pt-0.5 flex justify-between items-center cursor-pointer"
                  >
                    <span>
                      {adults + childrenCount} guest{adults + childrenCount > 1 ? 's' : ''}
                      {childrenCount > 0 ? `, ${childrenCount} child${childrenCount > 1 ? 'ren' : ''}` : ''}
                    </span>
                    <ChevronDown size={14} />
                  </button>
                  
                  {showGuestDropdown && (
                    <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-neutral-bg border border-neutral-border rounded-2xl p-4 shadow-airbnb z-30 space-y-4 text-xs font-semibold">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-neutral-dark">Adults</p>
                          <p className="text-[10px] text-neutral-light font-normal">Age 13 or above</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={adults <= 1}
                            onClick={() => { setAdults(adults - 1); setGuestCount(adults - 1 + childrenCount); }}
                            className="w-7 h-7 border border-neutral-border rounded-full flex items-center justify-center font-bold text-base hover:border-neutral-dark disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-neutral-dark w-4 text-center">{adults}</span>
                          <button
                            type="button"
                            disabled={adults + childrenCount >= listing.max_guests}
                            onClick={() => { setAdults(adults + 1); setGuestCount(adults + 1 + childrenCount); }}
                            className="w-7 h-7 border border-neutral-border rounded-full flex items-center justify-center font-bold text-base hover:border-neutral-dark disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-neutral-dark">Children</p>
                          <p className="text-[10px] text-neutral-light font-normal">Ages 2–12</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={childrenCount <= 0}
                            onClick={() => { setChildrenCount(childrenCount - 1); setGuestCount(adults + childrenCount - 1); }}
                            className="w-7 h-7 border border-neutral-border rounded-full flex items-center justify-center font-bold text-base hover:border-neutral-dark disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-neutral-dark w-4 text-center">{childrenCount}</span>
                          <button
                            type="button"
                            disabled={adults + childrenCount >= listing.max_guests}
                            onClick={() => { setChildrenCount(childrenCount + 1); setGuestCount(adults + childrenCount + 1); }}
                            className="w-7 h-7 border border-neutral-border rounded-full flex items-center justify-center font-bold text-base hover:border-neutral-dark disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-[10px] text-neutral-light font-normal leading-tight">
                        This home fits a maximum of {listing.max_guests} guests.
                      </p>
                      
                      <button
                        type="button"
                        onClick={() => setShowGuestDropdown(false)}
                        className="w-full bg-neutral-dark hover:bg-black text-white text-center py-2 rounded-xl font-bold cursor-pointer transition text-xs mt-2"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Validation errors */}
              {isBlocked && (
                <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-xl text-xs font-semibold">
                  These dates overlap with an existing booking. Please pick another date range.
                </div>
              )}

              {bookingError && (
                <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-xl text-xs font-semibold">
                  {bookingError}
                </div>
              )}

              {bookingSuccess && (
                <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 p-3 rounded-xl text-xs font-semibold">
                  Booking Confirmed! Directing you to your trips...
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={!isFormValid || isSubmitting || bookingSuccess}
                className={`w-full py-3.5 rounded-xl text-white font-bold text-sm transition cursor-pointer ${
                  isFormValid && !isSubmitting && !bookingSuccess
                    ? "bg-brand hover:bg-brand-hover shadow" 
                    : "bg-neutral-border text-neutral-light cursor-not-allowed"
                }`}
              >
                {isSubmitting ? "Processing checkout..." : bookingSuccess ? "Stay Booked!" : "Reserve Stay"}
              </button>
            </form>

            <p className="text-center text-xs text-neutral-light mt-3">You won't be charged yet</p>

            {/* Price breakdown */}
            {nights > 0 && (
              <div className="mt-6 space-y-3.5 border-t border-neutral-border pt-4 text-sm">
                <div className="flex justify-between text-neutral-light font-medium">
                  <span className="underline">${listing.price_per_night} x {nights} nights</span>
                  <span className="text-neutral-dark font-semibold">${basePrice}</span>
                </div>
                <div className="flex justify-between text-neutral-light font-medium">
                  <span className="underline">Cleaning fee</span>
                  <span className="text-neutral-dark font-semibold">${cleaningFee}</span>
                </div>
                <div className="flex justify-between text-neutral-light font-medium">
                  <span className="underline">Stayora service fee</span>
                  <span className="text-neutral-dark font-semibold">${serviceFee}</span>
                </div>
                <hr className="border-neutral-border" />
                <div className="flex justify-between text-base font-bold text-neutral-dark">
                  <span>Total before taxes</span>
                  <span>${totalAmount}</span>
                </div>
              </div>
            )}

            {/* Guarantees */}
            <div className="mt-6 border-t border-neutral-border pt-4 text-[11px] text-neutral-light flex gap-2.5 items-start">
              <Shield className="text-brand shrink-0 mt-0.5" size={16} />
              <div>
                <span className="font-bold text-neutral-dark block mb-0.5">Stayora Cover Guarantee</span>
                Every booking includes free protection from Host cancellations, listing inaccuracies, and other check-in issues.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Where you'll be Map Section */}
      <div className="border-t border-neutral-border pt-8 mt-6">
        <h3 className="font-bold text-xl mb-1">Where you'll be</h3>
        <p className="text-sm text-neutral-light font-medium mb-4">{listing.location}, {listing.country}</p>
        
        <div className="w-full h-[350px] md:h-[420px] rounded-3xl overflow-hidden mb-4 border border-neutral-border shadow-sm">
          <MapWrapper listings={[listing]} />
        </div>
        
        {listing.latitude && listing.longitude && (
          <a 
            href={`https://www.google.com/maps/dir/?api=1&destination=${listing.latitude},${listing.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-neutral-border hover:border-neutral-dark text-neutral-dark px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:scale-[1.01] active:scale-95 transition cursor-pointer"
          >
            <Compass size={14} className="text-brand" /> Get directions
          </a>
        )}
      </div>

      {/* Reviews section */}
      <div id="reviews" className="border-t border-neutral-border pt-8 mt-6">
        <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
          <Star className="fill-neutral-dark" size={20} />
          <span>{listing.rating > 0 ? listing.rating.toFixed(2) : "New"}</span>
          {listing.reviews.length > 0 && (
            <>
              <span>·</span>
              <span>{listing.reviews.length} reviews</span>
            </>
          )}
        </h3>

        {listing.reviews.length === 0 ? (
          <p className="text-sm text-neutral-light italic bg-neutral-bg p-6 rounded-2xl border border-neutral-border text-center">No reviews yet for this property. Be the first to leave a review after your stay!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {listing.reviews.map((rev) => (
              <div key={rev.id} className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  {rev.guest?.avatar_url ? (
                    <img 
                      src={rev.guest.avatar_url} 
                      alt={rev.guest.name} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-neutral-border flex items-center justify-center font-bold text-xs uppercase">
                      {rev.guest?.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h5 className="font-bold text-sm text-neutral-dark">{rev.guest?.name || "Guest"}</h5>
                    <p className="text-[10px] text-neutral-light">{rev.created_at.split(" ")[0]}</p>
                  </div>
                </div>
                
                {/* Rating score stars */}
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={12} 
                      className={i < rev.rating ? "fill-neutral-dark text-neutral-dark" : "text-neutral-border"} 
                    />
                  ))}
                </div>

                <p className="text-sm text-neutral-light leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout Payment Modal */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-airbnb border border-neutral-border max-h-[90vh] overflow-y-auto flex flex-col md:flex-row gap-6 relative">
            <button 
              onClick={() => setShowCheckoutModal(false)} 
              className="absolute right-4 top-4 text-neutral-light hover:text-black cursor-pointer"
            >
              <X size={20} />
            </button>
            
            {/* Left side: payment form */}
            <div className="flex-1 space-y-4">
              <h3 className="text-xl font-bold text-neutral-dark mb-1">Confirm and pay</h3>
              
              {bookingSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl animate-bounce">
                    ✓
                  </div>
                  <h4 className="font-bold text-lg text-emerald-800">Payment Successful!</h4>
                  <p className="text-xs text-neutral-light">Your stay has been confirmed and reserved. Redirecting to your trips...</p>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  {/* Cards logos */}
                  <div className="flex gap-2">
                    <span className="bg-neutral-bg px-2.5 py-1.5 rounded-lg border border-neutral-border text-[10px] font-bold">Visa</span>
                    <span className="bg-neutral-bg px-2.5 py-1.5 rounded-lg border border-neutral-border text-[10px] font-bold">Mastercard</span>
                    <span className="bg-neutral-bg px-2.5 py-1.5 rounded-lg border border-neutral-border text-[10px] font-bold">Amex</span>
                  </div>

                  {/* Inputs */}
                  <div className="space-y-3.5 text-xs font-semibold">
                    <div>
                      <label className="block text-neutral-dark mb-1 font-bold">Cardholder Name</label>
                      <input 
                        type="text" 
                        required 
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="John Doe" 
                        className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-dark mb-1 font-bold">Card Number</label>
                      <input 
                        type="text" 
                        required 
                        maxLength={16}
                        pattern="\d{16}"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="1234567812345678" 
                        className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-dark mb-1 font-bold">Expiration Date</label>
                        <input 
                          type="text" 
                          required 
                          maxLength={5}
                          placeholder="MM/YY" 
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand"
                        />
                      </div>
                      <div>
                        <label className="block text-neutral-dark mb-1 font-bold">CVV</label>
                        <input 
                          type="password" 
                          required 
                          maxLength={3}
                          pattern="\d{3}"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123" 
                          className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand"
                        />
                      </div>
                    </div>
                  </div>

                  {bookingError && (
                    <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-xl text-xs font-semibold">
                      {bookingError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-brand hover:bg-brand-hover text-white py-3 px-6 rounded-xl font-bold text-sm transition cursor-pointer shadow mt-4 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? "Authorizing transaction..." : `Pay $${totalAmount}`}
                  </button>
                  <p className="text-[10px] text-neutral-light text-center">This is a simulated payment. No real charges will be made.</p>
                </form>
              )}
            </div>

            {/* Right side: trip/price summary */}
            <div className="w-full md:w-60 border-t md:border-t-0 md:border-l border-neutral-border pt-4 md:pt-0 md:pl-6 space-y-4 shrink-0">
              <h4 className="font-bold text-sm text-neutral-dark">Trip Summary</h4>
              <div className="flex gap-3">
                <img 
                  src={listing.image_urls[0]} 
                  alt={listing.title} 
                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-neutral-bg"
                />
                <div className="min-w-0">
                  <p className="font-bold text-xs text-neutral-dark truncate">{listing.title}</p>
                  <p className="text-[10px] text-neutral-light font-semibold">{listing.location}</p>
                  <p className="text-[10px] text-neutral-light">{listing.property_type}</p>
                </div>
              </div>

              <hr className="border-neutral-border" />
              
              <div className="text-xs space-y-2 text-neutral-light">
                <div className="flex justify-between">
                  <span>Dates</span>
                  <span className="font-bold text-neutral-dark">{checkIn} to {checkOut}</span>
                </div>
                <div className="flex justify-between">
                  <span>Guests</span>
                  <span className="font-bold text-neutral-dark">{guestCount} guest{guestCount > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nights</span>
                  <span className="font-bold text-neutral-dark">{nights} night{nights > 1 ? 's' : ''}</span>
                </div>
              </div>

              <hr className="border-neutral-border" />

              <div className="text-xs space-y-2">
                <div className="flex justify-between text-neutral-light">
                  <span>Stay cost</span>
                  <span className="font-bold text-neutral-dark">${basePrice}</span>
                </div>
                <div className="flex justify-between text-neutral-light">
                  <span>Cleaning fee</span>
                  <span className="font-bold text-neutral-dark">${cleaningFee}</span>
                </div>
                <div className="flex justify-between text-neutral-light">
                  <span>Service fee</span>
                  <span className="font-bold text-neutral-dark">${serviceFee}</span>
                </div>
                <hr className="border-neutral-border" />
                <div className="flex justify-between text-sm font-bold text-neutral-dark">
                  <span>Total (USD)</span>
                  <span>${totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Full-screen Photo Gallery Modal */}
      {showAllPhotosModal && (
        <div className="fixed inset-0 bg-white dark:bg-neutral-bg z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="max-w-3xl mx-auto px-6 py-10 relative">
            {/* Sticky Header Close button */}
            <div className="sticky top-0 bg-white/90 dark:bg-neutral-bg/95 backdrop-blur-md py-4 flex justify-between items-center z-30 border-b border-neutral-border mb-8">
              <button
                onClick={() => setShowAllPhotosModal(false)}
                className="flex items-center gap-1.5 text-neutral-dark hover:text-black font-bold text-sm cursor-pointer transition"
              >
                <ArrowLeft size={18} /> Close Gallery
              </button>
              <span className="text-xs text-neutral-light font-bold">1 / {listing.image_urls.length} photos</span>
            </div>

            {/* Photos Stack */}
            <div className="space-y-6">
              {listing.image_urls.map((url, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="overflow-hidden rounded-2xl bg-neutral-bg aspect-video md:aspect-[16/10] border border-neutral-border">
                    <img 
                      src={url} 
                      alt={`${listing.title} - View ${idx + 1}`} 
                      className="w-full h-full object-cover hover:scale-[1.01] transition duration-300"
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs text-neutral-light px-1 font-semibold">
                    <span>Photo {idx + 1}</span>
                    <span>{listing.location}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
