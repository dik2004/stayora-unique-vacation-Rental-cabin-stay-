from fastapi import FastAPI, Depends, HTTPException, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from backend import models, schemas, crud
from backend.database import engine, get_db

# Initialize database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Stayora API")

# Configure CORS so our Next.js frontend can make API calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all. In production, restrict this.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Users API ---

@app.get("/api/users", response_model=List[schemas.UserResponse])
def read_users(db: Session = Depends(get_db)):
    users = crud.get_users(db)
    return [crud.db_to_user_response(u) for u in users]

@app.get("/api/users/{user_id}", response_model=schemas.UserResponse)
def read_user(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return crud.db_to_user_response(user)


# --- Listings API ---

@app.get("/api/listings", response_model=List[schemas.ListingResponse])
def read_listings(
    location: Optional[str] = None,
    check_in: Optional[str] = None,
    check_out: Optional[str] = None,
    guests: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    property_type: Optional[str] = None,
    amenities: Optional[str] = None,  # Comma-separated list
    db: Session = Depends(get_db)
):
    amenities_list = None
    if amenities:
        amenities_list = [a.strip() for a in amenities.split(",") if a.strip()]

    listings = crud.get_listings(
        db,
        location=location,
        check_in=check_in,
        check_out=check_out,
        guests=guests,
        min_price=min_price,
        max_price=max_price,
        property_type=property_type,
        amenities=amenities_list
    )
    return [crud.db_to_listing_response(l) for l in listings]

@app.get("/api/listings/{listing_id}", response_model=schemas.ListingResponse)
def read_listing(listing_id: int, db: Session = Depends(get_db)):
    listing = crud.get_listing(db, listing_id)
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return crud.db_to_listing_response(listing)

@app.post("/api/listings", response_model=schemas.ListingResponse)
def create_listing(
    listing: schemas.ListingCreate,
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    # Verify host exists
    host_id = int(x_user_id) if x_user_id else listing.host_id
    host = crud.get_user(db, host_id)
    if not host or host.role not in ["host", "both"]:
        raise HTTPException(status_code=403, detail="Only hosts can create listings.")
    
    # Overwrite host_id if passed in header
    listing.host_id = host_id
    
    db_listing = crud.create_listing(db, listing)
    return crud.db_to_listing_response(db_listing)

@app.put("/api/listings/{listing_id}", response_model=schemas.ListingResponse)
def update_listing(
    listing_id: int,
    listing: schemas.ListingBase,
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    db_listing = crud.get_listing(db, listing_id)
    if not db_listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    # Validate authorization
    host_id = int(x_user_id) if x_user_id else db_listing.host_id
    if db_listing.host_id != host_id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this listing.")
    
    updated_listing = crud.update_listing(db, listing_id, listing)
    return crud.db_to_listing_response(updated_listing)

@app.delete("/api/listings/{listing_id}")
def delete_listing(
    listing_id: int,
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    db_listing = crud.get_listing(db, listing_id)
    if not db_listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    # Validate authorization
    host_id = int(x_user_id) if x_user_id else db_listing.host_id
    if db_listing.host_id != host_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this listing.")
    
    success = crud.delete_listing(db, listing_id)
    if not success:
         raise HTTPException(status_code=400, detail="Failed to delete listing")
    return {"message": "Listing deleted successfully"}


# --- Bookings API ---

@app.post("/api/bookings", response_model=schemas.BookingResponse)
def create_booking(
    booking: schemas.BookingCreate,
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    # Overwrite guest_id if header exists
    guest_id = int(x_user_id) if x_user_id else booking.guest_id
    guest = crud.get_user(db, guest_id)
    if not guest:
        raise HTTPException(status_code=400, detail="Guest user not found.")
        
    booking.guest_id = guest_id
    
    try:
        db_booking = crud.create_booking(db, booking)
        # Load relationships explicitly
        db.refresh(db_booking)
        
        # Serialize response explicitly to include listing details
        return schemas.BookingResponse(
            id=db_booking.id,
            listing_id=db_booking.listing_id,
            guest_id=db_booking.guest_id,
            start_date=db_booking.start_date,
            end_date=db_booking.end_date,
            total_price=db_booking.total_price,
            guest_count=db_booking.guest_count,
            status=db_booking.status,
            listing=crud.db_to_listing_summary(db_booking.listing)
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/bookings/my-trips", response_model=List[schemas.BookingResponse])
def get_my_trips(
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if not x_user_id:
        raise HTTPException(status_code=401, detail="User not authenticated. Please specify x-user-id header.")
    
    guest_id = int(x_user_id)
    bookings = crud.get_user_bookings(db, guest_id)
    
    results = []
    for b in bookings:
        results.append(schemas.BookingResponse(
            id=b.id,
            listing_id=b.listing_id,
            guest_id=b.guest_id,
            start_date=b.start_date,
            end_date=b.end_date,
            total_price=b.total_price,
            guest_count=b.guest_count,
            status=b.status,
            listing=crud.db_to_listing_summary(b.listing)
        ))
    return results


# --- Host Dashboard API ---

@app.get("/api/host/dashboard")
def get_host_dashboard(
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if not x_user_id:
        raise HTTPException(status_code=401, detail="Host user not authenticated. Please specify x-user-id header.")
    
    host_id = int(x_user_id)
    host = crud.get_user(db, host_id)
    if not host or host.role not in ["host", "both"]:
        raise HTTPException(status_code=403, detail="Only hosts can access host dashboards.")

    # Get all listings owned by host
    db_listings = db.query(models.Listing).filter(models.Listing.host_id == host_id).all()
    listings_list = [crud.db_to_listing_response(l) for l in db_listings]
    
    # Get all reservations on those listings
    db_bookings = crud.get_host_bookings(db, host_id)
    bookings_list = []
    for b in db_bookings:
        bookings_list.append({
            "id": b.id,
            "listing_id": b.listing_id,
            "listing_title": b.listing.title,
            "guest_name": b.guest.name,
            "guest_avatar": b.guest.avatar_url,
            "start_date": b.start_date,
            "end_date": b.end_date,
            "total_price": b.total_price,
            "guest_count": b.guest_count,
            "status": b.status
        })

    return {
        "listings": listings_list,
        "bookings": bookings_list
    }


# --- Reviews API ---

@app.post("/api/reviews", response_model=schemas.ReviewResponse)
def create_review(
    review: schemas.ReviewCreate,
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    guest_id = int(x_user_id) if x_user_id else review.guest_id
    review.guest_id = guest_id
    
    # Verify guest exists
    guest = crud.get_user(db, guest_id)
    if not guest:
        raise HTTPException(status_code=400, detail="Guest user not found.")
        
    db_review = crud.create_review(db, review)
    return crud.db_to_review_response(db_review)
