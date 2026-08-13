import json
from datetime import datetime, timedelta
from backend.database import SessionLocal, Base, engine
from backend import models

def seed_db():
    # Recreate tables
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # 1. Create Users
        users = [
            models.User(
                name="Sarah Jenkins",
                email="sarah@stayora.com",
                role="host",
                avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
            ),
            models.User(
                name="David Chen",
                email="david@stayora.com",
                role="host",
                avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
            ),
            models.User(
                name="Emily Watson",
                email="emily@gmail.com",
                role="guest",
                avatar_url="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop"
            ),
            models.User(
                name="Michael Brown",
                email="michael@gmail.com",
                role="guest",
                avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
            )
        ]
        
        for u in users:
            db.add(u)
        db.commit()

        # Retrieve user ids for references
        sarah_id = db.query(models.User).filter(models.User.email == "sarah@stayora.com").first().id
        david_id = db.query(models.User).filter(models.User.email == "david@stayora.com").first().id
        emily_id = db.query(models.User).filter(models.User.email == "emily@gmail.com").first().id
        michael_id = db.query(models.User).filter(models.User.email == "michael@gmail.com").first().id

        # 2. Create Listings
        listings = [
            models.Listing(
                title="Cozy Redwood A-Frame Cabin",
                description="Escape to the towering redwoods in this hand-built A-frame cabin. Features a wood-burning stove, private cedar hot tub, and a loft bedroom looking out into the forest canopy. Perfect for romantic getaways or peaceful solo writing retreats.",
                price_per_night=185.00,
                location="Guerneville, California",
                country="United States",
                latitude=38.5019,
                longitude=-123.0033,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Hot Tub", "Indoor Fireplace", "Kitchen", "Free parking", "Pet friendly"]),
                property_type="Cabin",
                max_guests=4,
                bedroom_count=1,
                bathroom_count=1,
                host_id=sarah_id,
                rating=4.88
            ),
            models.Listing(
                title="Luxury Cliffside Beachfront Villa",
                description="Perched high on the cliffs of Malibu, this architectural masterpiece offers panoramic ocean views. Floor-to-ceiling glass windows open onto a huge infinity pool and sunbathing deck. Walk down our private steps directly to the sand.",
                price_per_night=650.00,
                location="Malibu, California",
                country="United States",
                latitude=34.0259,
                longitude=-118.7798,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Infinity Pool", "Ocean View", "Air Conditioning", "Beach access", "Kitchen", "Gym"]),
                property_type="Beachfront",
                max_guests=6,
                bedroom_count=3,
                bathroom_count=3.5,
                host_id=david_id,
                rating=4.95
            ),
            models.Listing(
                title="Secluded Rainforest Treehouse",
                description="Live among the tree canopies in this design-forward treehouse. Spanning three platforms connected by suspension bridges, this escape features an open-air rain shower, hammock nets, and organic breakfast delivered by pulley each morning.",
                price_per_night=210.00,
                location="Portland, Oregon",
                country="United States",
                latitude=45.5152,
                longitude=-122.6784,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1546548970-71785318a17b?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Outdoor Shower", "Breakfast included", "Free parking", "Fire pit"]),
                property_type="Treehouse",
                max_guests=2,
                bedroom_count=1,
                bathroom_count=1,
                host_id=sarah_id,
                rating=4.76
            ),
            models.Listing(
                title="Modern Industrial Loft in Soho",
                description="Experience Manhattan like a local from this spacious loft. Boasting double-height ceilings, exposed brick walls, original structural columns, and curated modern art. Fully equipped kitchen, office desk, and premium sound system.",
                price_per_night=320.00,
                location="New York City, New York",
                country="United States",
                latitude=40.7233,
                longitude=-74.0030,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Dedicated workspace", "Washing Machine", "Kitchen", "Air Conditioning", "Elevator"]),
                property_type="Modern Loft",
                max_guests=3,
                bedroom_count=1,
                bathroom_count=1.5,
                host_id=david_id,
                rating=4.91
            ),
            models.Listing(
                title="Grand French Chateau & Gardens",
                description="Step back in time at this breathtaking 18th-century chateau in Provence. Features grand dining rooms, crystal chandeliers, a private tennis court, olive groves, and a heated pool. Perfect for family reunions or intimate milestone celebrations.",
                price_per_night=980.00,
                location="Avignon, Provence-Alpes-Côte d'Azur",
                country="France",
                latitude=43.9493,
                longitude=4.8055,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Private Pool", "Kitchen", "Tennis Court", "Dedicated workspace", "BBQ Grill", "Gym"]),
                property_type="Mansion",
                max_guests=12,
                bedroom_count=6,
                bathroom_count=6,
                host_id=sarah_id,
                rating=4.98
            ),
            models.Listing(
                title="Traditional Stone Cottage",
                description="Nestled in the rolling hills of the Cotswolds, this historic 17th-century stone cottage features low timber beams, a limestone fireplace, and a lush cottage garden with lavender borders. Cozy up with a book or walk to local pubs.",
                price_per_night=155.00,
                location="Chipping Campden, Cotswolds",
                country="United Kingdom",
                latitude=52.0507,
                longitude=-1.7801,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Indoor Fireplace", "Kitchen", "Washing Machine", "Garden", "Free parking"]),
                property_type="Countryside",
                max_guests=4,
                bedroom_count=2,
                bathroom_count=1,
                host_id=david_id,
                rating=4.82
            ),
            models.Listing(
                title="Scandinavian Floating Lakehouse",
                description="Float on pristine waters in this Scandinavian-designed cabin. Features clean timber structures, a glass-walled sauna with lake views, and paddleboards/kayaks tied to the front deck. Jump straight from the bedroom into the refreshing lake water.",
                price_per_night=230.00,
                location="Saimaa, Savo",
                country="Finland",
                latitude=61.2642,
                longitude=28.2570,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Sauna", "Waterfront", "Kitchen", "Free parking", "Kayak / SUP"]),
                property_type="Lakefront",
                max_guests=3,
                bedroom_count=1,
                bathroom_count=1,
                host_id=sarah_id,
                rating=4.75
            ),
            models.Listing(
                title="Overwater Tropical Bungalow",
                description="Experience paradise in a traditional thatched bungalow suspended over crystal clear turquoise waters. Watch tropical fish swim beneath the glass floor viewing panels, and watch beautiful sunset views directly from your private deck plunge pool.",
                price_per_night=780.00,
                location="Bora Bora, French Polynesia",
                country="France",
                latitude=-16.5004,
                longitude=-151.7415,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Air Conditioning", "Plunge Pool", "Waterfront", "Snorkel Gear", "Kitchen"]),
                property_type="Tropical",
                max_guests=2,
                bedroom_count=1,
                bathroom_count=1.5,
                host_id=david_id,
                rating=4.97
            ),
            models.Listing(
                title="Desert Mirror House",
                description="An architectural marvel of glass and mirrors reflecting the stunning Mojave desert landscapes. Features minimalist interiors, an outdoor hot tub under the stars, a cold plunge, and a fire pit area surrounded by Joshua trees.",
                price_per_night=410.00,
                location="Joshua Tree, California",
                country="United States",
                latitude=34.1347,
                longitude=-116.3131,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Hot Tub", "Dedicated workspace", "Kitchen", "Air Conditioning", "Fire pit"]),
                property_type="Desert",
                max_guests=4,
                bedroom_count=2,
                bathroom_count=2,
                host_id=sarah_id,
                rating=4.90
            ),
            models.Listing(
                title="Minimalist micro-apartment near Shibuya",
                description="Perfect for solo travelers or couples exploring Tokyo. A masterclass in spatial design, this micro-apartment features a compact loft bedroom, smart amenities, high-speed fiber internet, and is located just minutes away from Shibuya crossing.",
                price_per_night=95.00,
                location="Shibuya, Tokyo",
                country="Japan",
                latitude=35.6580,
                longitude=139.7016,
                image_urls=json.dumps([
                    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop",
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&fit=crop"
                ]),
                amenities=json.dumps(["Wi-Fi", "Air Conditioning", "Pocket Wi-Fi", "Kitchen", "Washing Machine"]),
                property_type="Trending",
                max_guests=2,
                bedroom_count=1,
                bathroom_count=1,
                host_id=david_id,
                rating=4.69
            )
        ]

        for l in listings:
            db.add(l)
        db.commit()

        # Retrieve listings for references
        db_listings = db.query(models.Listing).all()
        l_cabin = [l for l in db_listings if "Cabin" in l.title][0]
        l_villa = [l for l in db_listings if "Villa" in l.title][0]
        l_loft = [l for l in db_listings if "Soho" in l.title][0]

        # 3. Create Sample Bookings
        bookings = [
            models.Booking(
                listing_id=l_cabin.id,
                guest_id=emily_id,
                start_date=(datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"),
                end_date=(datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d"),
                total_price=l_cabin.price_per_night * 3,
                guest_count=2,
                status="confirmed"
            ),
            models.Booking(
                listing_id=l_villa.id,
                guest_id=michael_id,
                start_date=(datetime.now() + timedelta(days=14)).strftime("%Y-%m-%d"),
                end_date=(datetime.now() + timedelta(days=18)).strftime("%Y-%m-%d"),
                total_price=l_villa.price_per_night * 4,
                guest_count=4,
                status="confirmed"
            ),
            models.Booking(
                listing_id=l_loft.id,
                guest_id=emily_id,
                start_date=(datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d"),
                end_date=(datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d"),
                total_price=l_loft.price_per_night * 3,
                guest_count=1,
                status="confirmed"
            )
        ]

        for b in bookings:
            db.add(b)
        db.commit()

        # 4. Create Sample Reviews
        reviews = [
            models.Review(
                listing_id=l_cabin.id,
                guest_id=emily_id,
                rating=5,
                comment="Absolutely magical! The A-frame is stunning and Sarah was an exceptional host. The wood stove kept us warm, and the cedar hot tub under the stars was unforgettable. Highly recommend!",
                created_at=(datetime.now() - timedelta(days=6)).strftime("%Y-%m-%d %H:%M:%S")
            ),
            models.Review(
                listing_id=l_cabin.id,
                guest_id=michael_id,
                rating=4,
                comment="Beautiful location and cabin. A bit chilly at night but the fire wood was plentiful. Recommended for a peaceful getaway.",
                created_at=(datetime.now() - timedelta(days=20)).strftime("%Y-%m-%d %H:%M:%S")
            ),
            models.Review(
                listing_id=l_villa.id,
                guest_id=emily_id,
                rating=5,
                comment="The views are even better than the photos! Waking up to the ocean sound was a dream. David was very helpful and check-in was smooth. Exceeded all expectations.",
                created_at=(datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d %H:%M:%S")
            )
        ]

        for r in reviews:
            db.add(r)
        db.commit()

        # Recalculate listing ratings based on review averages
        for l in db_listings:
            revs = db.query(models.Review).filter(models.Review.listing_id == l.id).all()
            if revs:
                avg = sum(r.rating for r in revs) / len(revs)
                l.rating = round(avg, 2)
        db.commit()

        print("Database seeded successfully!")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
