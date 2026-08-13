from pydantic import BaseModel, EmailStr
from typing import List, Optional

# --- User Schemas ---
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str  # "guest", "host", or "both"
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True


# --- Review Schemas ---
class ReviewBase(BaseModel):
    rating: int
    comment: str

class ReviewCreate(ReviewBase):
    listing_id: int
    guest_id: int

class ReviewResponse(ReviewBase):
    id: int
    listing_id: int
    guest_id: int
    created_at: str
    guest: Optional[UserResponse] = None

    class Config:
        from_attributes = True


# --- Booking Schemas ---
class BookingBase(BaseModel):
    start_date: str  # YYYY-MM-DD
    end_date: str    # YYYY-MM-DD
    guest_count: int

class BookingCreate(BookingBase):
    listing_id: int
    guest_id: int

# Forward declarations for Listing response summary in Booking
class ListingSummary(BaseModel):
    id: int
    title: str
    location: str
    country: str
    price_per_night: float
    image_urls: List[str]

    class Config:
        from_attributes = True

class BookingResponse(BaseModel):
    id: int
    listing_id: int
    guest_id: int
    start_date: str
    end_date: str
    total_price: float
    guest_count: int
    status: str
    listing: Optional[ListingSummary] = None

    class Config:
        from_attributes = True


# --- Listing Schemas ---
class ListingBase(BaseModel):
    title: str
    description: str
    price_per_night: float
    location: str
    country: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_urls: List[str]
    amenities: List[str]
    property_type: str
    max_guests: int
    bedroom_count: int
    bathroom_count: float

class ListingCreate(ListingBase):
    host_id: int

class ListingResponse(ListingBase):
    id: int
    host_id: int
    rating: float
    host: Optional[UserResponse] = None
    reviews: List[ReviewResponse] = []
    bookings: List[BookingBase] = []  # Returns basic booking dates to block out calendar

    class Config:
        from_attributes = True
