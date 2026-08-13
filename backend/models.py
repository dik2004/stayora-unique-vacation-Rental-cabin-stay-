from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, default="guest")  # "guest", "host", or "both"
    avatar_url = Column(String, nullable=True)

    # Relationships
    listings = relationship("Listing", back_populates="host", cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="guest", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="guest", cascade="all, delete-orphan")

class Listing(Base):
    __tablename__ = "listings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    price_per_night = Column(Float, nullable=False)
    location = Column(String, nullable=False)
    country = Column(String, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # Store lists as JSON strings
    image_urls = Column(String, nullable=False)  # JSON list of image URLs
    amenities = Column(String, nullable=False)   # JSON list of amenities (e.g. ["Wi-Fi", "Pool"])
    
    property_type = Column(String, nullable=False)  # "Cabin", "Beachfront", "Treehouse", etc.
    max_guests = Column(Integer, nullable=False)
    bedroom_count = Column(Integer, nullable=False)
    bathroom_count = Column(Float, nullable=False)
    
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Float, default=0.0)

    # Relationships
    host = relationship("User", back_populates="listings")
    bookings = relationship("Booking", back_populates="listing", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="listing", cascade="all, delete-orphan")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=False)
    guest_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    start_date = Column(String, nullable=False)  # Format: "YYYY-MM-DD"
    end_date = Column(String, nullable=False)    # Format: "YYYY-MM-DD"
    total_price = Column(Float, nullable=False)
    guest_count = Column(Integer, nullable=False)
    status = Column(String, default="confirmed")  # "confirmed", "cancelled"

    # Relationships
    listing = relationship("Listing", back_populates="bookings")
    guest = relationship("User", back_populates="bookings")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=False)
    guest_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1 to 5
    comment = Column(String, nullable=False)
    created_at = Column(String, nullable=False)  # Format: "YYYY-MM-DD HH:MM:SS"

    # Relationships
    listing = relationship("Listing", back_populates="reviews")
    guest = relationship("User", back_populates="reviews")
