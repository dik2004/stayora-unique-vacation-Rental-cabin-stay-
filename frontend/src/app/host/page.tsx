"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, Calendar, Users, DollarSign, Home, CheckCircle, Image as ImageIcon, MapPin, X, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../utils/api";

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

interface Reservation {
  id: number;
  listing_id: number;
  listing_title: string;
  guest_name: string;
  guest_avatar: string;
  start_date: string;
  end_date: string;
  total_price: number;
  guest_count: number;
  status: string;
}

const PROPERTY_TYPES = ["Cabin", "Beachfront", "Treehouse", "Modern Loft", "Mansion", "Countryside", "Lakefront", "Tropical", "Desert", "Trending"];

const AMENITIES_OPTIONS = [
  "Wi-Fi", "Pool", "Infinity Pool", "Kitchen", "Hot Tub", "Sauna", "Waterfront", "Ocean View", 
  "Beach access", "Air Conditioning", "Washing Machine", "Dedicated workspace", "Free parking", 
  "Garden", "BBQ Grill", "Gym"
];

// Fallback high quality home image urls from Unsplash if host doesn't provide any
const FALLBACK_HOUSES = [
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&fit=crop",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&fit=crop",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&fit=crop",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&fit=crop"
];

export default function HostDashboardPage() {
  const { currentUser, activeRole } = useAuth();
  const router = useRouter();
  
  const [listings, setListings] = useState<Listing[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"listings" | "reservations">("listings");

  // Form Modals states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Form Fields State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [propType, setPropType] = useState("Cabin");
  const [maxGuests, setMaxGuests] = useState(2);
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [imageUrlsStr, setImageUrlsStr] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    if (!currentUser) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/host/dashboard`, {
        headers: {
          "x-user-id": currentUser.id.toString()
        }
      });
      if (res.status === 403 || res.status === 401) {
        setError("access_denied");
        return;
      }
      if (!res.ok) throw new Error("Failed to load dashboard data");
      const data = await res.json();
      setListings(data.listings || []);
      setReservations(data.bookings || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch host dashboard data from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchDashboardData();
    }
  }, [currentUser]);

  // Open Create Form
  const openCreate = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setLocation("");
    setCountry("");
    setPropType("Cabin");
    setMaxGuests(2);
    setBedrooms(1);
    setBathrooms(1);
    setImageUrlsStr("");
    setAmenities([]);
    setShowCreateModal(true);
  };

  // Open Edit Form
  const openEdit = (listing: Listing) => {
    setSelectedListing(listing);
    setTitle(listing.title);
    setDescription(listing.description);
    setPrice(listing.price_per_night);
    setLocation(listing.location);
    setCountry(listing.country);
    setPropType(listing.property_type);
    setMaxGuests(listing.max_guests);
    setBedrooms(listing.bedroom_count);
    setBathrooms(listing.bathroom_count);
    setImageUrlsStr(listing.image_urls.join(", "));
    setAmenities(listing.amenities);
    setShowEditModal(true);
  };

  const handleAmenityCheck = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  // Create Submit handler
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Parse image urls or use fallbacks
      let imgs = imageUrlsStr
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      
      if (imgs.length === 0) {
        imgs = FALLBACK_HOUSES;
      }

      const payload = {
        title,
        description,
        price_per_night: Number(price),
        location,
        country,
        image_urls: imgs,
        amenities,
        property_type: propType,
        max_guests: maxGuests,
        bedroom_count: bedrooms,
        bathroom_count: bathrooms,
        host_id: currentUser.id
      };

      const res = await fetch(`${API_BASE_URL}/api/listings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser.id.toString()
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to create listing");
      
      setShowCreateModal(false);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      alert("Error creating listing. Please check inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Submit handler
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedListing || isSubmitting) return;

    setIsSubmitting(true);
    try {
      let imgs = imageUrlsStr
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      
      if (imgs.length === 0) {
        imgs = selectedListing.image_urls;
      }

      const payload = {
        title,
        description,
        price_per_night: Number(price),
        location,
        country,
        image_urls: imgs,
        amenities,
        property_type: propType,
        max_guests: maxGuests,
        bedroom_count: bedrooms,
        bathroom_count: bathrooms
      };

      const res = await fetch(`${API_BASE_URL}/api/listings/${selectedListing.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser.id.toString()
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to edit listing");
      
      setShowEditModal(false);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      alert("Error editing listing. Please check inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Listing handler
  const handleDeleteListing = async (listingId: number) => {
    if (!currentUser) return;
    const confirmDelete = window.confirm("Are you sure you want to delete this listing permanently? This will remove all associated bookings and reviews.");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/listings/${listingId}`, {
        method: "DELETE",
        headers: {
          "x-user-id": currentUser.id.toString()
        }
      });

      if (!res.ok) throw new Error("Failed to delete listing");
      
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      alert("Error deleting listing.");
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <Home className="mx-auto text-neutral-light mb-4" size={48} />
        <h3 className="font-bold text-2xl mb-2">Simulated profile required</h3>
        <p className="text-neutral-light text-sm mb-6">Please select a simulated profile (e.g., Sarah Jenkins) using the menu in the upper-right corner to access host tools.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-6 md:px-12 py-8 flex flex-col gap-6">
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-dark mb-1">Host Dashboard</h1>
          <p className="text-sm text-neutral-light font-medium">Manage properties and guest reservations</p>
        </div>
        
        {activeRole === "host" && (
          <button
            onClick={openCreate}
            className="bg-brand hover:bg-brand-hover text-white py-3 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer shadow self-start sm:self-auto"
          >
            <Plus size={16} /> Create Listing
          </button>
        )}
      </div>

      {activeRole !== "host" && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs font-semibold">
          You are currently in <strong>Guest View</strong>. Switch to <strong>Hosting</strong> view in the user menu to unlock CRUD listing operations and booking dashboards.
        </div>
      )}

      {/* Tabs selector */}
      <div className="flex border-b border-neutral-border text-sm font-bold">
        <button
          onClick={() => setActiveTab("listings")}
          className={`pb-4 px-6 border-b-2 transition cursor-pointer ${
            activeTab === "listings"
              ? "border-neutral-dark text-neutral-dark"
              : "border-transparent text-neutral-light hover:text-neutral-dark"
          }`}
        >
          My Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab("reservations")}
          className={`pb-4 px-6 border-b-2 transition cursor-pointer ${
            activeTab === "reservations"
              ? "border-neutral-dark text-neutral-dark"
              : "border-transparent text-neutral-light hover:text-neutral-dark"
          }`}
        >
          Reservations ({reservations.length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 bg-neutral-bg border border-neutral-border rounded-3xl w-full"></div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12 bg-neutral-bg border border-neutral-border rounded-3xl p-8 max-w-lg mx-auto w-full">
          {error === "access_denied" ? (
            <>
              <p className="font-bold text-lg mb-2 text-neutral-dark">Host Permissions Required</p>
              <p className="text-neutral-light text-sm mb-6">
                The active profile (<strong>{currentUser?.name}</strong>) is configured as a <strong>Guest</strong>.
              </p>
              <p className="text-xs text-neutral-light leading-relaxed">
                Please switch to a simulated host profile (e.g., <strong>Sarah Jenkins</strong> or <strong>David Chen</strong>) using the profile menu in the upper-right corner of the navigation bar to unlock hosting dashboard functions.
              </p>
            </>
          ) : (
            <p className="text-brand font-semibold text-lg">{error}</p>
          )}
        </div>
      ) : activeTab === "listings" ? (
        listings.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-neutral-border rounded-3xl max-w-md mx-auto w-full">
            <Home className="mx-auto text-neutral-light mb-4" size={32} />
            <h3 className="font-bold text-xl mb-1 text-neutral-dark">No properties hosted</h3>
            <p className="text-neutral-light text-sm mb-6 px-4">Start earning extra income by listing a cozy cabin, apartment, or beach house stay.</p>
            {activeRole === "host" && (
              <button 
                onClick={openCreate}
                className="bg-brand hover:bg-brand-hover text-white py-3.5 px-6 rounded-xl font-bold text-sm transition cursor-pointer"
              >
                Create First Listing
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {listings.map((item) => (
              <div 
                key={item.id}
                className="bg-white border border-neutral-border rounded-3xl overflow-hidden shadow-sm flex gap-4 p-4 items-center justify-between"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img 
                    src={item.image_urls[0] || FALLBACK_HOUSES[0]} 
                    alt={item.title} 
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-neutral-bg"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-neutral-dark truncate">{item.title}</h4>
                    <p className="text-xs text-neutral-light font-semibold mb-1">{item.location}</p>
                    <p className="text-xs font-bold text-brand">${item.price_per_night} <span className="font-normal text-neutral-light">/ night</span></p>
                  </div>
                </div>

                {activeRole === "host" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 border border-neutral-border rounded-lg text-neutral-light hover:text-neutral-dark hover:border-neutral-dark transition cursor-pointer"
                      title="Edit property details"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteListing(item.id)}
                      className="p-2 border border-neutral-border rounded-lg text-neutral-light hover:text-brand hover:border-brand-hover transition cursor-pointer"
                      title="Delete property"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : reservations.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-neutral-border rounded-3xl max-w-md mx-auto w-full">
          <Calendar className="mx-auto text-neutral-light mb-4" size={32} />
          <h3 className="font-bold text-xl mb-1 text-neutral-dark">No bookings yet</h3>
          <p className="text-neutral-light text-sm px-4">When guests book your stays, their dates and stay details will appear right here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((res) => (
            <div 
              key={res.id}
              className="bg-white border border-neutral-border rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase py-0.5 px-2 rounded-full border border-emerald-100 flex items-center gap-1">
                    <CheckCircle size={10} /> Confirmed Stay
                  </span>
                  <span className="text-xs text-neutral-light font-bold">Listing: {res.listing_title}</span>
                </div>
                
                {/* Guest profile detail */}
                <div className="flex items-center gap-3">
                  {res.guest_avatar ? (
                    <img src={res.guest_avatar} alt={res.guest_name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-neutral-border flex items-center justify-center font-bold text-xs">{res.guest_name.charAt(0)}</div>
                  )}
                  <div>
                    <h5 className="font-bold text-sm text-neutral-dark">Guest: {res.guest_name}</h5>
                    <p className="text-xs text-neutral-light">Dates: {res.start_date} to {res.end_date}</p>
                  </div>
                </div>
              </div>

              {/* Reservation parameters */}
              <div className="flex flex-wrap md:flex-nowrap items-center gap-6 text-xs text-neutral-light font-medium shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-neutral-border">
                <div className="flex items-center gap-1.5">
                  <Users size={15} />
                  <span>{res.guest_count} guest{res.guest_count > 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign size={15} />
                  <span className="font-bold text-neutral-dark">Payout: ${res.total_price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-airbnb border border-neutral-border max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-border mb-4">
              <h3 className="font-bold text-lg">Create a new listing</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-neutral-light hover:text-black cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Title</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Cozy cabin in Redwood" className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Property Type</label>
                  <select value={propType} onChange={(e) => setPropType(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand bg-white">
                    {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-dark mb-1">Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Describe the uniqueness, views, and details of this stay..." className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Price per Night ($)</label>
                  <input type="number" required min="1" value={price} onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))} placeholder="150" className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">City / Location</label>
                  <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Guerneville, CA" className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-neutral-dark mb-1">Country</label>
                  <input type="text" required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. United States" className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Max Guests</label>
                  <input type="number" required min="1" value={maxGuests} onChange={(e) => setMaxGuests(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Bedrooms</label>
                  <input type="number" required min="1" value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Bathrooms</label>
                  <input type="number" required min="1" value={bathrooms} onChange={(e) => setBathrooms(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
              </div>

              <div>
                <label className="block text-neutral-dark mb-1">Image URLs (comma-separated, optional)</label>
                <input type="text" value={imageUrlsStr} onChange={(e) => setImageUrlsStr(e.target.value)} placeholder="https://unsplash.com/url1, https://unsplash.com/url2" className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                <p className="text-[10px] text-neutral-light mt-0.5">Leave blank to use pre-selected high quality fallback photo gallery.</p>
              </div>

              <div>
                <label className="block text-neutral-dark mb-2">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMENITIES_OPTIONS.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 text-xs text-neutral-light font-medium cursor-pointer">
                      <input type="checkbox" checked={amenities.includes(amenity)} onChange={() => handleAmenityCheck(amenity)} className="rounded border-neutral-border text-brand focus:ring-brand" />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-border mt-4 text-xs">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 hover:bg-neutral-bg border border-neutral-border rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-hover cursor-pointer">
                  {isSubmitting ? "Creating..." : "Create Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedListing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-airbnb border border-neutral-border max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-border mb-4">
              <h3 className="font-bold text-lg">Edit listing details</h3>
              <button onClick={() => setShowEditModal(false)} className="text-neutral-light hover:text-black cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Title</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Property Type</label>
                  <select value={propType} onChange={(e) => setPropType(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand bg-white">
                    {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-dark mb-1">Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Price per Night ($)</label>
                  <input type="number" required min="1" value={price} onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">City / Location</label>
                  <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-neutral-dark mb-1">Country</label>
                  <input type="text" required value={country} onChange={(e) => setCountry(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-dark mb-1">Max Guests</label>
                  <input type="number" required min="1" value={maxGuests} onChange={(e) => setMaxGuests(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Bedrooms</label>
                  <input type="number" required min="1" value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
                <div>
                  <label className="block text-neutral-dark mb-1">Bathrooms</label>
                  <input type="number" required min="1" value={bathrooms} onChange={(e) => setBathrooms(Number(e.target.value))} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
                </div>
              </div>

              <div>
                <label className="block text-neutral-dark mb-1">Image URLs (comma-separated)</label>
                <input type="text" value={imageUrlsStr} onChange={(e) => setImageUrlsStr(e.target.value)} className="w-full border border-neutral-border rounded-xl p-2.5 font-medium focus:outline-brand" />
              </div>

              <div>
                <label className="block text-neutral-dark mb-2">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMENITIES_OPTIONS.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 text-xs text-neutral-light font-medium cursor-pointer">
                      <input type="checkbox" checked={amenities.includes(amenity)} onChange={() => handleAmenityCheck(amenity)} className="rounded border-neutral-border text-brand focus:ring-brand" />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-border mt-4 text-xs">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2.5 hover:bg-neutral-bg border border-neutral-border rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-hover cursor-pointer">
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
