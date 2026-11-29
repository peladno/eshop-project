-- Sample KOVA Catalog Seed Data
insert into public.products (name, description, code, photo, price, stock, category)
values
  (
    'Field Rangefinder Camera',
    'Compact machined aluminum digital rangefinder with full-frame sensor and manual dials.',
    1001,
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    1290.00,
    8,
    'Cameras'
  ),
  (
    'Studio Reference Headphones',
    'Open-back planar magnetic headphones engineered for neutral acoustic monitoring.',
    1002,
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    340.00,
    15,
    'Headphones'
  ),
  (
    'Anodized Task Lamp',
    'Articulated desk luminaire in matte graphite aluminum with warm-to-cool dimmer.',
    1003,
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    185.00,
    22,
    'Home'
  ),
  (
    'Ultralight Daypack 22L',
    'Weatherproof ripstop commuter pack with suspended 16-inch laptop sleeve.',
    1004,
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    145.00,
    19,
    'Outdoor'
  ),
  (
    'Precision Mechanical Keyboard',
    'Low-profile 75 percent wireless mechanical keyboard with PBT keycaps.',
    1005,
    'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
    210.00,
    12,
    'Accessories'
  ),
  (
    'Industrial Design Monograph',
    'Hardcover visual archive of functionalist household instruments from 1955 to 1995.',
    1006,
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    68.00,
    30,
    'Books'
  );
