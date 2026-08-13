"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Users, DollarSign, Star, CheckCircle, MessageSquare, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../utils/api";

interface ListingSummary {
  id: number;
  title: string;
  location: string;
  country: string;
  price_per_night: number;
  image_urls: string[];
}

interface BookingResponse {
  id: number;
  listing_id: number;
  guest_id: number;
  start_date: string;
  end_date: string;
  total_price: number;
  guest_count: number;
  status: string;
  listing: ListingSummary;
}

export default function MyTripsPage() {
  const router = useRouter();
  const { currentUser, activeRole } = useAuth();
  
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Review states
  const [expandedReviewId, setExpandedReviewId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<{ [key: number]: string }>({});

  const fetchTrips = async () => {
    if (!currentUser) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/my-trips`, {
        headers: {
          "x-user-id": currentUser.id.toString()
        }
      });
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const data = await res.json();
      setBookings(data);
    } catch (err: any) {
      console.error(err);
      setError("Could not load your trips. Please check if the backend API is online.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchTrips();
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <AlertCircle className="mx-auto text-neutral-light mb-4" size={48} />
        <h3 className="font-bold text-2xl mb-2">Simulated profile required</h3>
        <p className="text-neutral-light text-sm mb-6">Please select a simulated profile using the profile menu in the upper-right corner of the navigation bar.</p>
      </div>
    );
  }

  const handleReviewSubmit = async (e: React.FormEvent, bookingId: number, listingId: number) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setReviewSubmitting(true);
    try {
      const payload = {
        listing_id: listingId,
        guest_id: currentUser.id,
        rating: reviewRating,
        comment: reviewComment
      };

      const res = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser.id.toString()
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to submit review");

      setReviewSuccessMsg((prev) => ({
        ...prev,
        [bookingId]: "Review submitted successfully! Thank you."
      }));
      setReviewComment("");
      setReviewRating(5);
      
      // Close review box after a short delay
      setTimeout(() => {
        setExpandedReviewId(null);
      }, 2000);

    } catch (err) {
      console.error(err);
      alert("Error submitting review. Please try again.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-6 md:px-12 py-8 flex flex-col gap-6">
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
        <h1 className="text-3xl font-bold text-neutral-dark mb-1">Trips</h1>
        <p className="text-sm text-neutral-light font-medium">Manage and review your booked vacations</p>
      </div>

      {activeRole !== "guest" && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs font-semibold">
          You are currently in <strong>Host View</strong>. Switch to <strong>Traveling</strong> view in the user menu to mock bookings or test guest flows properly.
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 bg-neutral-bg border border-neutral-border rounded-3xl w-full"></div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-brand font-semibold text-lg">{error}</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-neutral-border rounded-3xl max-w-md mx-auto w-full">
          <h3 className="font-bold text-xl mb-1 text-neutral-dark">No trips booked... yet!</h3>
          <p className="text-neutral-light text-sm mb-6 px-4">Time to dust off your bags and start planning your next getaway stay.</p>
          <Link 
            href="/"
            className="inline-block bg-brand hover:bg-brand-hover text-white py-3.5 px-7 rounded-xl font-bold text-sm transition"
          >
            Start Exploring
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const hasThumbnail = booking.listing?.image_urls && booking.listing.image_urls.length > 0;
            const isReviewOpen = expandedReviewId === booking.id;
            const isCompleted = new Date(booking.end_date) < new Date();

            return (
              <div 
                key={booking.id}
                className="bg-white border border-neutral-border rounded-3xl overflow-hidden shadow-sm hover:shadow-airbnb transition flex flex-col md:flex-row gap-6 p-5"
              >
                {/* Image Thumbnail */}
                <div className="w-full md:w-52 h-40 shrink-0 bg-neutral-bg rounded-2xl overflow-hidden relative">
                  {hasThumbnail ? (
                    <img 
                      src={booking.listing.image_urls[0]} 
                      alt={booking.listing.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-neutral-light">No image</div>
                  )}
                </div>

                {/* Details layout */}
                <div className="flex-grow flex flex-col justify-between py-1 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase py-1 px-2.5 rounded-full border border-emerald-100 flex items-center gap-1">
                        <CheckCircle size={10} /> Confirmed
                      </span>
                      {isCompleted && (
                        <span className="bg-neutral-bg text-neutral-light text-[10px] font-semibold py-1 px-2.5 rounded-full border border-neutral-border">
                          Past Stay
                        </span>
                      )}
                    </div>
                    
                    <Link 
                      href={`/listings/${booking.listing_id}`}
                      className="text-lg font-bold text-neutral-dark hover:underline block"
                    >
                      {booking.listing?.title || "Stay Booking"}
                    </Link>
                    <p className="text-sm font-semibold text-neutral-light">{booking.listing?.location}, {booking.listing?.country}</p>
                  </div>

                  {/* Booking details parameters */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-6 text-xs text-neutral-light font-medium pt-1">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-neutral-dark" />
                      <span>{booking.start_date} to {booking.end_date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-neutral-dark" />
                      <span>{booking.guest_count} guest{booking.guest_count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                      <DollarSign size={16} className="text-neutral-dark" />
                      <span className="font-bold text-neutral-dark">Total: ${booking.total_price}</span>
                    </div>
                  </div>

                  {/* Actions (Leave a Review button) */}
                  <div className="pt-2 border-t border-neutral-border flex flex-col gap-4 mt-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-neutral-light">Need help? Contact host or customer service.</p>
                      
                      <button
                        onClick={() => setExpandedReviewId(isReviewOpen ? null : booking.id)}
                        className="text-xs font-bold text-brand hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare size={14} /> Leave a Review
                      </button>
                    </div>

                    {/* Review Form Accordion */}
                    {isReviewOpen && (
                      <div className="bg-neutral-bg border border-neutral-border rounded-2xl p-4 mt-2 animate-in slide-in-from-top-2 duration-200">
                        <h4 className="font-bold text-sm mb-3">Review your stay at {booking.listing.location}</h4>
                        
                        {reviewSuccessMsg[booking.id] ? (
                          <div className="text-emerald-700 font-semibold text-sm py-2">
                            {reviewSuccessMsg[booking.id]}
                          </div>
                        ) : (
                          <form onSubmit={(e) => handleReviewSubmit(e, booking.id, booking.listing_id)} className="space-y-4">
                            {/* Stars input */}
                            <div>
                              <label className="block text-xs font-bold text-neutral-dark mb-1">Rating</label>
                              <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((stars) => (
                                  <button
                                    key={stars}
                                    type="button"
                                    onClick={() => setReviewRating(stars)}
                                    className="cursor-pointer hover:scale-110 transition"
                                  >
                                    <Star 
                                      size={20} 
                                      className={stars <= reviewRating ? "fill-neutral-dark text-neutral-dark" : "text-neutral-border"} 
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Comment */}
                            <div>
                              <label className="block text-xs font-bold text-neutral-dark mb-1">Your experience</label>
                              <textarea
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                rows={3}
                                required
                                placeholder="What was great? How was the host? What could be improved?"
                                className="w-full border border-neutral-border rounded-xl p-3 text-xs bg-white focus:outline-brand"
                              />
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 text-xs">
                              <button
                                type="button"
                                onClick={() => setExpandedReviewId(null)}
                                className="px-4 py-2 hover:bg-neutral-border rounded-lg font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={reviewSubmitting}
                                className="bg-brand text-white px-5 py-2 rounded-lg font-bold hover:bg-brand-hover cursor-pointer"
                              >
                                {reviewSubmitting ? "Submitting..." : "Submit Review"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
