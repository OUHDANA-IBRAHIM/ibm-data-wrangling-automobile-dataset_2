from datetime import datetime

from app.database import SessionLocal
from app.models.models import (
    Admin, Package, PackageImage, PackageFeature,
    Testimonial, FAQ, Setting,
)
from app.utils.auth import hash_password


def seed_database():
    db = SessionLocal()

    try:
        existing_admin = db.query(Admin).filter(Admin.email == "Morocco@gmail.com").first()
        if not existing_admin:
            admin = Admin(
                email="Morocco@gmail.com",
                username="admin",
                full_name="Admin User",
                password_hash=hash_password("Morocco123"),
                role="superadmin",
            )
            db.add(admin)
            print("Created admin user: Morocco@gmail.com / Morocco123")

        if db.query(Package).count() == 0:
            packages_data = [
                {
                    "title": "Sunrise Champagne Flight",
                    "slug": "sunrise-champagne-flight",
                    "description": "Experience the magic of sunrise from the skies. Watch the world awaken as you float gently above the landscape with a glass of premium champagne in hand. This unforgettable journey includes a traditional champagne toast, detailed safety briefing, and expert pilot guidance throughout your flight.",
                    "short_description": "Float above the landscape at dawn with champagne",
                    "price": 299.00,
                    "sale_price": 249.00,
                    "duration": "1 hour",
                    "max_participants": 8,
                    "location": "Cappadocia, Turkey",
                    "includes": ["Champagne toast", "Safety briefing", "Flight certificate", "Hotel transfers", "Light breakfast"],
                    "itinerary": [
                        {"time": "05:00", "title": "Hotel Pickup", "description": "Comfortable transfer from your hotel"},
                        {"time": "05:30", "title": "Arrival & Briefing", "description": "Safety briefing and balloon inflation"},
                        {"time": "06:00", "title": "Takeoff", "description": "Sunrise flight over the valleys"},
                        {"time": "07:00", "title": "Landing & Toast", "description": "Champagne toast and certificate presentation"},
                    ],
                    "is_featured": True,
                    "meta_title": "Sunrise Champagne Balloon Flight | Luxury Hot Air Balloon Rides",
                    "meta_description": "Experience a magical sunrise champagne balloon flight. Premium service, expert pilots, and unforgettable views.",
                    "features_data": [
                        {"feature": "Premium Champagne", "icon": "FaWineGlassAlt"},
                        {"feature": "Expert Pilot", "icon": "FaUserTie"},
                        {"feature": "Flight Certificate", "icon": "FaCertificate"},
                        {"feature": "Hotel Transfers", "icon": "FaShuttleVan"},
                    ],
                },
                {
                    "title": "Sunset Romantic Flight",
                    "slug": "sunset-romantic-flight",
                    "description": "A private sunset flight designed for couples seeking an unforgettable romantic experience. Enjoy the golden hour from above with personalized service, private basket, and a gourmet picnic upon landing. Perfect for proposals, anniversaries, or celebrating your love.",
                    "short_description": "Private sunset flight for couples with gourmet picnic",
                    "price": 599.00,
                    "duration": "1.5 hours",
                    "max_participants": 2,
                    "location": "Cappadocia, Turkey",
                    "includes": ["Private basket", "Gourmet picnic", "Champagne", "Professional photos", "Flowers"],
                    "itinerary": [
                        {"time": "16:00", "title": "Private Transfer", "description": "Luxury car pickup from your hotel"},
                        {"time": "16:30", "title": "Welcome", "description": "Welcome drinks and safety briefing"},
                        {"time": "17:00", "title": "Sunset Flight", "description": "Private flight during golden hour"},
                        {"time": "18:30", "title": "Gourmet Picnic", "description": "Champagne picnic at the landing site"},
                    ],
                    "is_featured": True,
                    "meta_title": "Private Sunset Romantic Balloon Flight | Luxury Couples Experience",
                    "meta_description": "Book a private sunset balloon flight for couples. Romantic experience with gourmet picnic and champagne.",
                    "features_data": [
                        {"feature": "Private Basket", "icon": "FaHeart"},
                        {"feature": "Gourmet Picnic", "icon": "FaUtensils"},
                        {"feature": "Professional Photos", "icon": "FaCamera"},
                        {"feature": "Luxury Transfers", "icon": "FaCar"},
                    ],
                },
                {
                    "title": "Adventure Explorer Flight",
                    "slug": "adventure-explorer-flight",
                    "description": "An extended flight for adventure enthusiasts covering more distance and exploring remote valleys. This comprehensive experience includes a pre-flight breakfast, extended air time, and a celebratory lunch at a local winery upon landing.",
                    "short_description": "Extended flight covering remote valleys with winery lunch",
                    "price": 449.00,
                    "duration": "2 hours",
                    "max_participants": 10,
                    "location": "Cappadocia, Turkey",
                    "includes": ["Pre-flight breakfast", "Extended flight time", "Winery lunch", "Flight certificate", "GoPro footage"],
                    "itinerary": [
                        {"time": "05:30", "title": "Breakfast", "description": "Pre-flight breakfast at the launch site"},
                        {"time": "06:00", "title": "Briefing", "description": "Extended safety briefing and preparation"},
                        {"time": "06:30", "title": "Adventure Flight", "description": "2-hour flight across multiple valleys"},
                        {"time": "08:30", "title": "Winery Lunch", "description": "Celebratory lunch at a local vineyard"},
                    ],
                    "is_featured": False,
                    "meta_title": "Adventure Explorer Balloon Flight | Extended Hot Air Balloon Tour",
                    "meta_description": "An extended adventure balloon flight with breakfast, 2-hour airtime, and winery lunch. For true explorers.",
                    "features_data": [
                        {"feature": "Extended Flight", "icon": "FaClock"},
                        {"feature": "Breakfast Included", "icon": "FaCoffee"},
                        {"feature": "Winery Lunch", "icon": "FaWineBottle"},
                        {"feature": "GoPro Footage", "icon": "FaVideo"},
                    ],
                },
            ]

            for pkg_data in packages_data:
                features = pkg_data.pop("features_data", [])
                pkg = Package(**pkg_data)
                db.add(pkg)
                db.flush()

                for i, feat in enumerate(features):
                    db.add(PackageFeature(package_id=pkg.id, sort_order=i, **feat))

                db.add(PackageImage(
                    package_id=pkg.id,
                    image_url=f"/images/packages/{pkg.slug}.jpg",
                    alt_text=pkg.title,
                    is_primary=True,
                    sort_order=0,
                ))

            print(f"Created {len(packages_data)} sample packages")

        if db.query(Testimonial).count() == 0:
            testimonials_data = [
                {
                    "name": "Sarah & James Mitchell",
                    "location": "London, UK",
                    "content": "An absolutely magical experience! The sunrise champagne flight was the highlight of our entire trip. The team was incredibly professional and made us feel completely safe throughout. The views were simply breathtaking - worth every penny!",
                    "rating": 5,
                    "is_featured": True,
                },
                {
                    "name": "Carlos Rodriguez",
                    "location": "Barcelona, Spain",
                    "content": "I've always wanted to try hot air ballooning and this was the perfect introduction. The pilot was knowledgeable and funny, the scenery was incredible, and the champagne toast at the end was a lovely touch. Highly recommended!",
                    "rating": 5,
                    "is_featured": True,
                },
                {
                    "name": "Emily Chen",
                    "location": "Singapore",
                    "content": "We booked the romantic sunset flight for our anniversary and it exceeded every expectation. The private basket, the flowers, the gourmet picnic... everything was perfect. Our pilot even helped my husband plan a surprise! Unforgettable.",
                    "rating": 5,
                    "is_featured": True,
                },
                {
                    "name": "Michael & Lisa Thompson",
                    "location": "New York, USA",
                    "content": "Professional from start to finish. The booking process was easy, the transfers were punctual, and the flight itself was smooth and beautiful. Seeing the sun rise over the fairy chimneys is something everyone should experience at least once.",
                    "rating": 5,
                    "is_featured": False,
                },
            ]
            for t_data in testimonials_data:
                db.add(Testimonial(**{**t_data, "is_active": True}))
            print(f"Created {len(testimonials_data)} sample testimonials")

        if db.query(FAQ).count() == 0:
            faqs_data = [
                {
                    "question": "What should I wear for a hot air balloon ride?",
                    "answer": "We recommend dressing in layers as mornings can be cool but it gets warmer once the sun rises. Comfortable closed-toe shoes are essential. Avoid loose items that could blow away. A hat is recommended for protection from the burner heat.",
                    "category": "Preparation",
                    "sort_order": 1,
                },
                {
                    "question": "Is it safe to fly in a hot air balloon?",
                    "answer": "Absolutely! Hot air ballooning is one of the safest forms of aviation. Our pilots are highly experienced with thousands of flight hours. All equipment is regularly inspected and maintained to the highest standards. We only fly in suitable weather conditions.",
                    "category": "Safety",
                    "sort_order": 2,
                },
                {
                    "question": "What happens if the weather is bad?",
                    "answer": "Safety is our top priority. If weather conditions are not suitable, we will reschedule your flight or provide a full refund. We monitor weather conditions closely and make decisions early to minimize disruption to your plans.",
                    "category": "Booking",
                    "sort_order": 3,
                },
                {
                    "question": "Can children participate in balloon rides?",
                    "answer": "Yes, children are welcome! Passengers must be at least 120cm (4 feet) tall. Children under 12 must be accompanied by an adult. We recommend the sunrise flight for families as the weather conditions are typically most stable.",
                    "category": "General",
                    "sort_order": 4,
                },
                {
                    "question": "How long does a balloon flight last?",
                    "answer": "Flight duration varies by package. Our standard sunrise flight lasts approximately 1 hour in the air, with the entire experience (including setup, briefing, flight, and celebration) lasting about 3-4 hours. The sunset romantic flight includes additional time for the gourmet picnic.",
                    "category": "General",
                    "sort_order": 5,
                },
                {
                    "question": "What is your cancellation policy?",
                    "answer": "We offer free cancellation up to 48 hours before your scheduled flight. Cancellations within 48 hours may be subject to a 50% fee. Weather-related cancellations are always free and can be rescheduled or fully refunded.",
                    "category": "Booking",
                    "sort_order": 6,
                },
            ]
            for faq_data in faqs_data:
                db.add(FAQ(**{**faq_data, "is_active": True}))
            print(f"Created {len(faqs_data)} sample FAQs")

        if db.query(Setting).count() == 0:
            default_settings = [
                {"key": "site_name", "value": "Balloon Tourism", "group": "general", "is_public": True},
                {"key": "site_description", "value": "Luxury Hot Air Balloon Experiences", "group": "general", "is_public": True},
                {"key": "contact_email", "value": "info@balloontourism.com", "group": "contact", "is_public": True},
                {"key": "contact_phone", "value": "+90 555 123 4567", "group": "contact", "is_public": True},
                {"key": "whatsapp_number", "value": "+905551234567", "group": "contact", "is_public": True},
                {"key": "address", "value": "Goreme, Cappadocia, Turkey", "group": "contact", "is_public": True},
                {"key": "facebook_url", "value": "https://facebook.com/balloontourism", "group": "social", "is_public": True},
                {"key": "instagram_url", "value": "https://instagram.com/balloontourism", "group": "social", "is_public": True},
                {"key": "twitter_url", "value": "https://twitter.com/balloontourism", "group": "social", "is_public": True},
                {"key": "currency", "value": "EUR", "group": "general", "is_public": True},
                {"key": "currency_symbol", "value": "€", "group": "general", "is_public": True},
            ]
            for s_data in default_settings:
                db.add(Setting(**s_data))
            print(f"Created {len(default_settings)} default settings")

        db.commit()
        print("\nDatabase seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
