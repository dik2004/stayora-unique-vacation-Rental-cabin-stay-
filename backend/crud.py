import json
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from backend import models, schemas

# --- Helper Functions for Serialization/Deserialization ---

def db_to_user_response(db_user):
    if not db_user:
        return None
    return schemas.UserResponse(
        id=db_user.id,
        name=db_user.name,
        email=db_user.email,
        role=db_user.role,
        avatar_url=db_user.avatar_url
    )

def db_to_review_response(db_review):
    if not db_review:
        return None
    return schemas.ReviewResponse(
        id=db_review.id,
        listing_id=db_review.listing_id,
        guest_id=db_review.guest_id,
        rating=db_review.rating,
        comment=db_review.comment,
        created_at=db_review.created_at,
        guest=db_to_user_response(db_review.guest)
    )

def db_to_listing_summary(db_listing):
    if not db_listing:
        return None
    try:
        img_urls = json.loads(db_listing.image_urls)
    except Exception:
        img_urls = [db_listing.image_urls] if db_listing.image_urls else []
    
    return schemas.ListingSummary(
        id=db_listing.id,
        title=db_listing.title,
        location=db_listing.location,
        country=db_listing.country,
        price_per_night=db_listing.price_per_night,
        image_urls=img_urls
    )

def db_to_listing_response(db_listing):
    if not db_listing:
        return None
    try:
        img_urls = json.loads(db_listing.image_urls)
    except Exception:
        img_urls = [db_listing.image_urls] if db_listing.image_urls else []
    
    try:
        amens = json.loads(db_listing.amenities)
    except Exception:
        amens = []

    # Map reviews
    reviews_list = [db_to_review_response(r) for r in db_listing.reviews]
    
    # Map bookings for frontend to draw calendar disabled dates
    bookings_list = [
        schemas.BookingBase(
            start_date=b.start_date,
            end_date=b.end_date,
            guest_count=b.guest_count
        )
        for b in db_listing.bookings if b.status != "cancelled"
    ]

    return schemas.ListingResponse(
        id=db_listing.id,
        title=db_listing.title,
        description=db_listing.description,
        price_per_night=db_listing.price_per_night,
        location=db_listing.location,
        country=db_listing.country,
        latitude=db_listing.latitude,
        longitude=db_listing.longitude,
        image_urls=img_urls,
        amenities=amens,
        property_type=db_listing.property_type,
        max_guests=db_listing.max_guests,
        bedroom_count=db_listing.bedroom_count,
        bathroom_count=db_listing.bathroom_count,
        host_id=db_listing.host_id,
        rating=db_listing.rating,
        host=db_to_user_response(db_listing.host),
        reviews=reviews_list,
        bookings=bookings_list
    )


# --- User CRUD ---

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_users(db: Session):
    return db.query(models.User).all()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(
        name=user.name,
        email=user.email,
        role=user.role,
        avatar_url=user.avatar_url
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


# --- Listing CRUD ---

def get_listing(db: Session, listing_id: int):
    return db.query(models.Listing).filter(models.Listing.id == listing_id).first()

def get_listings(
    db: Session,
    location: Optional[str] = None,
    check_in: Optional[str] = None,
    check_out: Optional[str] = None,
    guests: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    property_type: Optional[str] = None,
    amenities: Optional[List[str]] = None
):
    query = db.query(models.Listing)

    # 1. Filter by location
    if location:
        query = query.filter(
            or_(
                models.Listing.location.ilike(f"%{location}%"),
                models.Listing.country.ilike(f"%{location}%")
            )
        )

    # 2. Filter by max guests
    if guests:
        query = query.filter(models.Listing.max_guests >= guests)

    # 3. Filter by price range
    if min_price is not None:
        query = query.filter(models.Listing.price_per_night >= min_price)
    if max_price is not None:
        query = query.filter(models.Listing.price_per_night <= max_price)

    # 4. Filter by property type
    if property_type:
        query = query.filter(models.Listing.property_type == property_type)

    # 5. Filter by specific amenities
    if amenities:
        for amenity in amenities:
            # Match elements inside the JSON serialized array
            query = query.filter(models.Listing.amenities.like(f'%"{amenity}"%'))

    # 6. Filter by date range availability
    if check_in and check_out:
        # Find listings that have overlapping bookings in that period
        subquery = db.query(models.Booking.listing_id).filter(
            and_(
                models.Booking.status != "cancelled",
                models.Booking.start_date < check_out,
                models.Booking.end_date > check_in
            )
        )
        query = query.filter(models.Listing.id.notin_(subquery))

    return query.all()

def create_listing(db: Session, listing: schemas.ListingCreate):
    db_listing = models.Listing(
        title=listing.title,
        description=listing.description,
        price_per_night=listing.price_per_night,
        location=listing.location,
        country=listing.country,
        latitude=listing.latitude,
        longitude=listing.longitude,
        image_urls=json.dumps(listing.image_urls),
        amenities=json.dumps(listing.amenities),
        property_type=listing.property_type,
        max_guests=listing.max_guests,
        bedroom_count=listing.bedroom_count,
        bathroom_count=listing.bathroom_count,
        host_id=listing.host_id,
        rating=0.0
    )
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)
    return db_listing

def update_listing(db: Session, listing_id: int, listing: schemas.ListingBase):
    db_listing = get_listing(db, listing_id)
    if not db_listing:
        return None
    
    db_listing.title = listing.title
    db_listing.description = listing.description
    db_listing.price_per_night = listing.price_per_night
    db_listing.location = listing.location
    db_listing.country = listing.country
    db_listing.latitude = listing.latitude
    db_listing.longitude = listing.longitude
    db_listing.image_urls = json.dumps(listing.image_urls)
    db_listing.amenities = json.dumps(listing.amenities)
    db_listing.property_type = listing.property_type
    db_listing.max_guests = listing.max_guests
    db_listing.bedroom_count = listing.bedroom_count
    db_listing.bathroom_count = listing.bathroom_count

    db.commit()
    db.refresh(db_listing)
    return db_listing

def delete_listing(db: Session, listing_id: int):
    db_listing = get_listing(db, listing_id)
    if not db_listing:
        return False
    db.delete(db_listing)
    db.commit()
    return True


# --- Booking CRUD ---

def create_booking(db: Session, booking: schemas.BookingCreate):
    # Double check for overlap
    overlap = db.query(models.Booking).filter(
        models.Booking.listing_id == booking.listing_id,
        models.Booking.status != "cancelled",
        models.Booking.start_date < booking.end_date,
        models.Booking.end_date > booking.start_date
    ).first()
    
    if overlap:
        raise ValueError("Listing is not available for the selected dates.")

    # Calculate total price
    listing = get_listing(db, booking.listing_id)
    if not listing:
        raise ValueError("Listing not found.")
    
    d1 = datetime.strptime(booking.start_date, "%Y-%m-%d")
    d2 = datetime.strptime(booking.end_date, "%Y-%m-%d")
    nights = (d2 - d1).days
    if nights <= 0:
        raise ValueError("Check-out date must be after check-in date.")

    total_price = listing.price_per_night * nights

    db_booking = models.Booking(
        listing_id=booking.listing_id,
        guest_id=booking.guest_id,
        start_date=booking.start_date,
        end_date=booking.end_date,
        guest_count=booking.guest_count,
        total_price=total_price,
        status="confirmed"
    )
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking

def get_user_bookings(db: Session, guest_id: int):
    # Returns bookings with listing summaries
    return db.query(models.Booking).filter(models.Booking.guest_id == guest_id).order_by(models.Booking.start_date.desc()).all()

def get_host_bookings(db: Session, host_id: int):
    # Returns bookings for all listings owned by host
    return db.query(models.Booking).join(models.Listing).filter(models.Listing.host_id == host_id).order_by(models.Booking.start_date.desc()).all()


# --- Review CRUD ---

def create_review(db: Session, review: schemas.ReviewCreate):
    db_review = models.Review(
        listing_id=review.listing_id,
        guest_id=review.guest_id,
        rating=review.rating,
        comment=review.comment,
        created_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)

    # Recalculate listing rating
    reviews = db.query(models.Review).filter(models.Review.listing_id == review.listing_id).all()
    if reviews:
        avg_rating = sum(r.rating for r in reviews) / len(reviews)
        db_listing = get_listing(db, review.listing_id)
        if db_listing:
            db_listing.rating = round(avg_rating, 2)
            db.commit()

    return db_review
