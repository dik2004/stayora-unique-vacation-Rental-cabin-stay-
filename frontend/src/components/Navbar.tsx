"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Globe, Menu, User as UserIcon, Calendar, Users, MapPin, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Navbar: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, usersList, activeRole, loginAsUser, toggleRole } = useAuth();
  
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Search form state
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(searchParams.get("guests") || "");

  // Dark mode theme state
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    
    setShowSearchModal(false);
    router.push(`/?${params.toString()}`);
  };

  const clearSearch = () => {
    setLocation("");
    setCheckIn("");
    setCheckOut("");
    setGuests("");
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-neutral-border py-4 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 text-brand font-bold text-2xl tracking-tight group">
        <div className="relative flex items-center justify-center w-10 h-10 bg-brand/5 dark:bg-brand/10 rounded-xl group-hover:scale-105 transition-all duration-200 border border-brand/10">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6.5 h-6.5 text-brand"
          >
            {/* Elegant outer location pin */}
            <path d="M16 2C10.5 2 6 6.5 6 12C6 19.5 16 30 16 30C16 30 26 19.5 26 12C26 6.5 21.5 2 16 2Z" />
            {/* Styled inner S-curve / infinity loop representing "Stayora" */}
            <path d="M12.5 11C12.5 9.5 13.5 8.5 16 8.5C18.5 8.5 19.5 9.5 19.5 11C19.5 12.8 17.5 13.5 16 14.5C14.5 15.5 12.5 16.2 12.5 18C12.5 19.5 13.5 20.5 16 20.5C18.5 20.5 19.5 19.5 19.5 18" />
          </svg>
        </div>
        <span className="hidden sm:inline font-extrabold bg-gradient-to-r from-brand to-[#ff5a5f] bg-clip-text text-transparent tracking-tight">Stayora</span>
      </Link>

      {/* Persistent / Modal Search Bar */}
      <div 
        onClick={() => setShowSearchModal(true)}
        className="flex items-center gap-3 border border-neutral-border rounded-full py-2 px-4 shadow-sm hover:shadow-airbnb transition cursor-pointer text-sm font-semibold"
      >
        <span className="truncate max-w-[120px]">{location || "Anywhere"}</span>
        <span className="border-l border-neutral-border h-4"></span>
        <span className="truncate max-w-[120px]">{checkIn ? `${checkIn} to ${checkOut}` : "Any week"}</span>
        <span className="border-l border-neutral-border h-4"></span>
        <span className="text-neutral-light font-normal">{guests ? `${guests} guests` : "Add guests"}</span>
        <div className="bg-brand text-white p-2 rounded-full">
          <Search size={14} />
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        {mounted && currentUser && (
          <button 
            onClick={toggleRole}
            className="hidden lg:block hover:bg-neutral-bg font-semibold text-sm py-2.5 px-4 rounded-full transition cursor-pointer"
          >
            {activeRole === "guest" ? "Switch to hosting" : "Switch to traveling"}
          </button>
        )}

        {mounted && (
          <button
            onClick={toggleTheme}
            className="hover:bg-neutral-bg p-2.5 rounded-full transition cursor-pointer text-neutral-dark flex items-center justify-center"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        )}

        <div className="flex items-center gap-2">
          {mounted && activeRole === "guest" ? (
            <Link 
              href="/trips"
              className="hidden md:block hover:bg-neutral-bg text-sm py-2 px-3 rounded-full transition"
            >
              My Trips
            </Link>
          ) : mounted && activeRole === "host" ? (
            <Link 
              href="/host"
              className="hidden md:block hover:bg-neutral-bg text-sm py-2 px-3 rounded-full transition"
            >
              Host Dashboard
            </Link>
          ) : null}
        </div>

        {/* User Profile Selector Menu */}
        <div className="relative">
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 border border-neutral-border rounded-full p-2 hover:shadow-sm transition cursor-pointer"
          >
            <Menu size={18} className="text-neutral-light" />
            {mounted && currentUser?.avatar_url ? (
              <img 
                src={currentUser.avatar_url} 
                alt={currentUser.name} 
                className="w-7 h-7 rounded-full object-cover"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-neutral-light text-white flex items-center justify-center">
                <UserIcon size={16} />
              </div>
            )}
          </button>

          {showDropdown && mounted && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-airbnb border border-neutral-border py-2 text-sm z-50">
              <div className="px-4 py-2 border-b border-neutral-border">
                <p className="font-semibold">Simulated Account</p>
                <p className="text-xs text-neutral-light truncate">{currentUser?.name} ({activeRole})</p>
              </div>

              {/* Swapping user account list */}
              <div className="py-1">
                <p className="px-4 py-1 text-xs text-neutral-light font-semibold uppercase">Switch User Profile:</p>
                {usersList.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      loginAsUser(user.id);
                      setShowDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 hover:bg-neutral-bg flex items-center gap-3.5 transition ${currentUser?.id === user.id ? 'bg-neutral-bg font-semibold' : ''}`}
                  >
                    <img src={user.avatar_url} alt={user.name} className="w-6 h-6 rounded-full object-cover" />
                    <div className="truncate">
                      <p className="text-xs font-semibold">{user.name}</p>
                      <p className="text-[10px] text-neutral-light capitalize">{user.role} role</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="border-t border-neutral-border mt-1 py-1">
                <Link
                  href="/wishlists"
                  onClick={() => setShowDropdown(false)}
                  className="block px-4 py-2 hover:bg-neutral-bg font-semibold text-neutral-dark transition"
                >
                  My Wishlists
                </Link>
              </div>
              
              <div className="border-t border-neutral-border mt-1 py-1">
                <button
                  onClick={() => {
                    toggleRole();
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-neutral-bg text-brand font-semibold transition"
                >
                  Toggle active role: {activeRole === "guest" ? "Host View" : "Guest View"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20 px-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-airbnb border border-neutral-border">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-border mb-4">
              <h3 className="font-bold text-lg">Search for stays</h3>
              <button 
                onClick={() => setShowSearchModal(false)}
                className="text-neutral-light hover:text-black font-semibold text-sm cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="space-y-4">
              {/* Location */}
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-dark mb-1 flex items-center gap-1.5">
                  <MapPin size={14} className="text-brand" /> Location
                </label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Where are you going? (e.g. California, France)"
                  className="w-full border border-neutral-border rounded-xl p-3 text-sm focus:outline-brand"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-dark mb-1 flex items-center gap-1.5">
                    <Calendar size={14} className="text-brand" /> Check-in
                  </label>
                  <input 
                    type="date" 
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full border border-neutral-border rounded-xl p-3 text-sm focus:outline-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-dark mb-1 flex items-center gap-1.5">
                    <Calendar size={14} className="text-brand" /> Check-out
                  </label>
                  <input 
                    type="date" 
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full border border-neutral-border rounded-xl p-3 text-sm focus:outline-brand"
                  />
                </div>
              </div>

              {/* Guest count */}
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-dark mb-1 flex items-center gap-1.5">
                  <Users size={14} className="text-brand" /> Guests
                </label>
                <input 
                  type="number" 
                  min="1"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="How many guests?"
                  className="w-full border border-neutral-border rounded-xl p-3 text-sm focus:outline-brand"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-neutral-border mt-6">
                <button 
                  type="button"
                  onClick={clearSearch}
                  className="text-neutral-light hover:underline font-semibold text-sm cursor-pointer"
                >
                  Clear all
                </button>

                <button 
                  type="submit"
                  className="bg-brand hover:bg-brand-hover text-white py-3 px-8 rounded-full font-bold flex items-center gap-2 transition cursor-pointer"
                >
                  <Search size={18} /> Search Stays
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
