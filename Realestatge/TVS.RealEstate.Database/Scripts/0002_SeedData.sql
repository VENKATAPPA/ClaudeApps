-- TVS Real Estate - Seed Data

-- Cities
INSERT INTO Cities (Name, State) VALUES
('Bangalore', 'Karnataka'),
('Mysore', 'Karnataka'),
('Hubli', 'Karnataka'),
('Mangalore', 'Karnataka'),
('Belgaum', 'Karnataka');

-- Localities
INSERT INTO Localities (CityId, Name, Pincode) VALUES
(1, 'Rajarajeshwari Nagar', '560098'),
(1, 'Pattanagere', '560098'),
(1, 'Kengeri', '560060'),
(1, 'JP Nagar', '560078'),
(1, 'Bannerghatta Road', '560076'),
(1, 'Electronic City', '560100'),
(1, 'Whitefield', '560066'),
(1, 'Koramangala', '560034'),
(1, 'Indiranagar', '560038'),
(1, 'HSR Layout', '560102'),
(1, 'Sarjapur Road', '560035'),
(1, 'Hebbal', '560024'),
(1, 'Yelahanka', '560064'),
(1, 'Marathahalli', '560037'),
(1, 'BTM Layout', '560076');

-- Admin User (password: Admin@123)
INSERT INTO Users (Name, Email, Phone, PasswordHash, Role) VALUES
('TVS Admin', 'admin@tvsrealestate.com', '+917829107669', '$2a$11$K3nFTRz3DX5ZhZ1B7k9N8uMoL2QjNwY8VJz9vH6y2QKa5Wt3uVc4a', 0);

-- Agents
INSERT INTO Users (Name, Email, Phone, PasswordHash, Role) VALUES
('Ravi Kumar', 'ravi@tvsrealestate.com', '+919876543210', '$2a$11$K3nFTRz3DX5ZhZ1B7k9N8uMoL2QjNwY8VJz9vH6y2QKa5Wt3uVc4a', 1),
('Sunita Sharma', 'sunita@tvsrealestate.com', '+919876543211', '$2a$11$K3nFTRz3DX5ZhZ1B7k9N8uMoL2QjNwY8VJz9vH6y2QKa5Wt3uVc4a', 1),
('Arjun Reddy', 'arjun@tvsrealestate.com', '+919876543212', '$2a$11$K3nFTRz3DX5ZhZ1B7k9N8uMoL2QjNwY8VJz9vH6y2QKa5Wt3uVc4a', 1),
('Priya Nair', 'priya@tvsrealestate.com', '+919876543213', '$2a$11$K3nFTRz3DX5ZhZ1B7k9N8uMoL2QjNwY8VJz9vH6y2QKa5Wt3uVc4a', 1);

INSERT INTO Agents (UserId, AgencyName, License, Experience, Bio, ProfilePhoto, City, Rating, IsVerified) VALUES
(2, 'TVS Real Estate Consultants', 'KA/REA/2018/001', 8, 'Senior property consultant specializing in residential and commercial properties across Bangalore.', '/images/agents/ravi.jpg', 'Bangalore', 4.8, 1),
(3, 'TVS Real Estate Consultants', 'KA/REA/2019/002', 6, 'Expert in luxury homes and premium residential properties in South Bangalore.', '/images/agents/sunita.jpg', 'Bangalore', 4.7, 1),
(4, 'TVS Real Estate Consultants', 'KA/REA/2020/003', 5, 'Agricultural land and commercial space specialist with strong connections across Karnataka.', '/images/agents/arjun.jpg', 'Bangalore', 4.6, 1),
(5, 'TVS Real Estate Consultants', 'KA/REA/2021/004', 4, 'First-time buyer specialist helping families find their dream homes in Bangalore.', '/images/agents/priya.jpg', 'Bangalore', 4.9, 1);

-- Properties - Residential Buy
INSERT INTO Properties (Title, Slug, Description, PropertyType, ListingType, Price, AreaSqft, BHKType, Bedrooms, Bathrooms, Address, Locality, City, Pincode, Latitude, Longitude, FurnishingType, Floor, TotalFloors, CarParking, HasGym, HasSwimmingPool, HasLift, HasSecurity, HasPowerBackup, HasGarden, IsFeatured, IsVerified, Status, AgentId, PostedById) VALUES
('Luxurious 3BHK Villa in RR Nagar', 'luxurious-3bhk-villa-rr-nagar', 'Beautiful villa with modern amenities in the heart of Rajarajeshwari Nagar. This premium property features spacious rooms, stunning views, and world-class facilities.', 0, 0, 8500000, 1850, 3, 3, 3, 'No 15, 2nd Cross, Sharada Layout', 'Rajarajeshwari Nagar', 'Bangalore', '560098', 12.9141, 77.5083, 2, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 2),
('Spacious 2BHK Flat in JP Nagar', 'spacious-2bhk-flat-jp-nagar', 'Well-maintained 2BHK apartment in a gated community with all modern amenities. Close to schools, hospitals, and shopping centers.', 0, 0, 5500000, 1100, 2, 2, 2, '45, 7th Phase, JP Nagar', 'JP Nagar', 'Bangalore', '560078', 12.9052, 77.5838, 1, 4, 12, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 2, 3),
('Premium 4BHK Penthouse in Koramangala', 'premium-4bhk-penthouse-koramangala', 'Exclusive penthouse with panoramic city views. Premium finishes, private terrace, and dedicated parking. Ideal for discerning buyers.', 0, 0, 18000000, 3200, 4, 4, 4, '88, 6th Block, Koramangala', 'Koramangala', 'Bangalore', '560034', 12.9279, 77.6271, 2, 14, 14, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 4),
('Affordable 1BHK Studio in Electronic City', 'affordable-1bhk-studio-electronic-city', 'Compact studio apartment perfect for IT professionals. Walking distance to tech parks and metro connectivity.', 0, 0, 2800000, 550, 1, 1, 1, 'Tech Enclave, Phase 1, Electronic City', 'Electronic City', 'Bangalore', '560100', 12.8456, 77.6603, 1, 6, 20, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 2),
('Classic 3BHK Apartment in Whitefield', 'classic-3bhk-apartment-whitefield', 'Spacious apartment in premium gated society. Italian marble flooring, modular kitchen, and large balconies.', 0, 0, 9200000, 1650, 3, 3, 2, 'Prestige Ferns Residency, Whitefield', 'Whitefield', 'Bangalore', '560066', 12.9698, 77.7499, 2, 8, 15, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 3),
('Cozy 2BHK in Hebbal', 'cozy-2bhk-hebbal', 'Well-designed 2BHK with serene lake view. Quiet neighborhood with excellent connectivity.', 0, 0, 6800000, 1200, 2, 2, 2, 'Lake Front Apartments, Hebbal', 'Hebbal', 'Bangalore', '560024', 13.0358, 77.5970, 2, 5, 10, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 4, 5),

-- Residential Rent
('Furnished 2BHK for Rent in Indiranagar', 'furnished-2bhk-rent-indiranagar', 'Fully furnished 2BHK apartment in prime Indiranagar location. Walking distance to restaurants, bars, and metro.', 0, 1, 35000, 1050, 2, 2, 2, '12, 12th Main, Indiranagar', 'Indiranagar', 'Bangalore', '560038', 12.9784, 77.6408, 2, 2, 5, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 2),
('Semi-furnished 3BHK in HSR Layout', 'semi-furnished-3bhk-hsr-layout', 'Large 3BHK apartment in a peaceful society. Semi-furnished with modular kitchen and wardrobes.', 0, 1, 45000, 1500, 3, 3, 3, '5th Sector, HSR Layout', 'HSR Layout', 'Bangalore', '560102', 12.9116, 77.6446, 1, 3, 8, 2, 1, 1, 1, 1, 1, 0, 0, 1, 0, 2, 3),
('Bachelor 1BHK in BTM Layout', 'bachelor-1bhk-btm-layout', 'Budget-friendly 1BHK ideal for bachelors. Close to Silk Board and major IT hubs.', 0, 1, 12000, 480, 1, 1, 1, '2nd Stage, BTM Layout', 'BTM Layout', 'Bangalore', '560076', 12.9165, 77.6101, 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3, 4),

-- Commercial
('Prime Office Space in Koramangala', 'prime-office-space-koramangala', 'Grade A office space in commercial hub. Open floor plan with conference rooms, parking, and 24/7 power backup.', 1, 0, 25000000, 3500, 5, 0, 4, '1st Block, Koramangala', 'Koramangala', 'Bangalore', '560034', 12.9352, 77.6245, 2, 3, 6, 10, 1, 0, 1, 1, 1, 0, 1, 1, 0, 3, 4),
('Retail Shop in JP Nagar', 'retail-shop-jp-nagar', 'High-footfall corner shop in busy commercial street. Ideal for retail, restaurant, or showroom.', 1, 0, 8500000, 800, 5, 0, 2, 'JP Nagar Main Road', 'JP Nagar', 'Bangalore', '560078', 12.9081, 77.5836, 0, 0, 1, 2, 0, 0, 0, 1, 1, 0, 0, 1, 0, 4, 5),
('Office Space for Rent in Electronic City', 'office-space-rent-electronic-city', 'Modern co-working ready office space. Flexible layouts, high-speed internet infrastructure ready.', 1, 1, 85000, 2000, 5, 0, 6, 'Tech Park, Phase 2, Electronic City', 'Electronic City', 'Bangalore', '560100', 12.8499, 77.6631, 2, 5, 10, 5, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 2),

-- Agricultural
('Fertile Agricultural Land in Mysore Road', 'fertile-agricultural-land-mysore-road', '5 acres of fertile agricultural land with borewell and electricity connection. Ideal for farming or investment.', 2, 0, 4500000, 217800, 5, 0, 0, 'Mysore Road, Kengeri', 'Kengeri', 'Bangalore', '560060', 12.9066, 77.4862, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 4, 5),
('Agricultural Plot near Yelahanka', 'agricultural-plot-yelahanka', '2 acres of agricultural land with water source. Good road connectivity and ideal for organic farming.', 2, 0, 2800000, 87120, 5, 0, 0, 'Yelahanka New Town', 'Yelahanka', 'Bangalore', '560064', 13.1005, 77.5963, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 3, 4),

-- Land
('Residential Plot in Sarjapur Road', 'residential-plot-sarjapur-road', 'BDA approved residential plot in developing area. Clear title, ready for construction.', 3, 0, 5200000, 1200, 5, 0, 0, 'Sarjapur Road, Carmelaram', 'Sarjapur Road', 'Bangalore', '560035', 12.9010, 77.7007, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 2, 3),
('Commercial Site near Marathahalli', 'commercial-site-marathahalli', 'Prime commercial site on main road. High visibility location suitable for showroom or commercial complex.', 3, 0, 12000000, 2400, 5, 0, 0, 'Marathahalli Bridge, Outer Ring Road', 'Marathahalli', 'Bangalore', '560037', 12.9591, 77.6974, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 2);

-- Property Images
INSERT INTO PropertyImages (PropertyId, ImageUrl, IsPrimary, SortOrder) VALUES
(1, '/images/properties/villa-rr-nagar-1.jpg', 1, 1),
(1, '/images/properties/villa-rr-nagar-2.jpg', 0, 2),
(1, '/images/properties/villa-rr-nagar-3.jpg', 0, 3),
(2, '/images/properties/jp-nagar-2bhk-1.jpg', 1, 1),
(2, '/images/properties/jp-nagar-2bhk-2.jpg', 0, 2),
(3, '/images/properties/penthouse-koramangala-1.jpg', 1, 1),
(3, '/images/properties/penthouse-koramangala-2.jpg', 0, 2),
(4, '/images/properties/studio-electronic-city-1.jpg', 1, 1),
(5, '/images/properties/whitefield-3bhk-1.jpg', 1, 1),
(5, '/images/properties/whitefield-3bhk-2.jpg', 0, 2),
(6, '/images/properties/hebbal-2bhk-1.jpg', 1, 1),
(7, '/images/properties/indiranagar-2bhk-1.jpg', 1, 1),
(8, '/images/properties/hsr-3bhk-1.jpg', 1, 1),
(9, '/images/properties/btm-1bhk-1.jpg', 1, 1),
(10, '/images/properties/koramangala-office-1.jpg', 1, 1),
(11, '/images/properties/jp-nagar-shop-1.jpg', 1, 1),
(12, '/images/properties/electronic-city-office-1.jpg', 1, 1),
(13, '/images/properties/mysore-road-land-1.jpg', 1, 1),
(14, '/images/properties/yelahanka-land-1.jpg', 1, 1),
(15, '/images/properties/sarjapur-plot-1.jpg', 1, 1),
(16, '/images/properties/marathahalli-site-1.jpg', 1, 1);

-- Projects
INSERT INTO Projects (Name, Slug, Description, Developer, Location, City, MinPrice, MaxPrice, BHKConfig, Status, TotalUnits, IsReraRegistered, ReraNumber, LaunchDate, PossessionDate) VALUES
('TVS Skyline Gardens', 'tvs-skyline-gardens', 'A premium residential project offering 2 and 3 BHK apartments with world-class amenities. Located in the fast-developing RR Nagar corridor with excellent connectivity.', 'TVS Developers', 'Rajarajeshwari Nagar', 'Bangalore', 5500000, 8500000, '2 BHK, 3 BHK', 1, 240, 1, 'PRM/KA/RERA/1251/446/PR/201223/005781', '2023-06-01', '2026-12-31'),
('TVS Green Valley', 'tvs-green-valley', 'Eco-friendly residential community surrounded by lush greenery. Features solar-powered common areas, rainwater harvesting, and organic garden.', 'TVS Developers', 'Sarjapur Road', 'Bangalore', 6800000, 12000000, '2 BHK, 3 BHK, 4 BHK', 0, 180, 1, 'PRM/KA/RERA/1251/446/PR/201223/005782', '2024-03-01', '2027-06-30'),
('TVS Business Hub', 'tvs-business-hub', 'State-of-the-art commercial complex with Grade A office spaces, retail outlets, and food court. Premium investment opportunity in the IT corridor.', 'TVS Developers', 'Electronic City', 'Bangalore', 8500000, 35000000, 'Office 500-5000 sqft', 1, 120, 1, 'PRM/KA/RERA/1251/446/PR/201223/005783', '2023-09-01', '2026-06-30');

INSERT INTO ProjectImages (ProjectId, ImageUrl, IsPrimary) VALUES
(1, '/images/projects/skyline-gardens-1.jpg', 1),
(1, '/images/projects/skyline-gardens-2.jpg', 0),
(2, '/images/projects/green-valley-1.jpg', 1),
(2, '/images/projects/green-valley-2.jpg', 0),
(3, '/images/projects/business-hub-1.jpg', 1);

-- Testimonials
INSERT INTO Testimonials (Name, Content, Rating, PropertyType, City, Photo) VALUES
('Suresh & Kavitha Gowda', 'TVS Real Estate helped us find our dream home in RR Nagar. The team was professional, patient, and guided us through every step. We are now happily settled in our new home!', 5, 'Residential', 'Bangalore', '/images/testimonials/gowda.jpg'),
('Rajesh Nayak', 'I was looking for commercial office space and TVS Real Estate found me the perfect location within my budget. Their knowledge of the Bangalore market is exceptional.', 5, 'Commercial', 'Bangalore', '/images/testimonials/nayak.jpg'),
('Deepa Srinivas', 'The team at TVS helped me sell my property at the best price in record time. Their marketing approach and network of buyers is impressive.', 5, 'Residential', 'Bangalore', '/images/testimonials/srinivas.jpg'),
('Kiran Patel', 'Excellent service! They found a great investment agricultural land for me near Bangalore. Very transparent in all dealings, no hidden charges.', 4, 'Agricultural', 'Bangalore', '/images/testimonials/patel.jpg'),
('Anitha Murthy', 'As a first-time buyer, I was nervous about the process. TVS Real Estate held my hand through everything. They are more than just consultants — they are family!', 5, 'Residential', 'Bangalore', '/images/testimonials/murthy.jpg'),
('Venkatesh Rao', 'Rented my office space through TVS. The process was smooth, documentation was handled professionally. Highly recommend their services.', 4, 'Commercial', 'Bangalore', '/images/testimonials/rao.jpg');

-- Enquiries (sample)
INSERT INTO Enquiries (PropertyId, Name, Email, Phone, Message, Status) VALUES
(1, 'Mahesh Kumar', 'mahesh@email.com', '+919876501234', 'I am interested in this property. Please arrange a site visit.', 0),
(2, 'Lakshmi Devi', 'lakshmi@email.com', '+919876501235', 'What is the EMI for this property? Can you share more details?', 1),
(3, 'Sanjay Hegde', 'sanjay@email.com', '+919876501236', 'Is the price negotiable? I would like to schedule a visit this weekend.', 0),
(7, 'Meena Sharma', 'meena@email.com', '+919876501237', 'Is this available for 11 months rental? I can move in next month.', 2);
