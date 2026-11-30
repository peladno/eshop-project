import { describe, expect, it } from 'vitest';
import { parseAllowedOrigins } from '../../src/config/env.js';
import {
  formatTimestamp,
  isValidUuid,
  serializeProductRow,
  serializeUserRow,
} from '../../src/models/mappers.js';

describe('Server Unit: mappers', () => {
  it('validates standard UUIDs and rejects malformed identifiers', () => {
    expect(isValidUuid('11111111-1111-4111-8111-111111111111')).toBe(true);
    expect(isValidUuid('633d14f2f7d14e0103a9017d')).toBe(false);
    expect(isValidUuid('')).toBe(false);
    expect(isValidUuid('not-a-uuid')).toBe(false);
  });

  it('formats ISO timestamps and falls back gracefully on invalid dates', () => {
    const formatted = formatTimestamp('2026-11-29T12:00:00.000Z');
    expect(formatted).toContain('2026');
    expect(formatTimestamp('not-a-date')).toBe('not-a-date');
  });

  it('serializes UserRow to PublicUser and strips password_hash', () => {
    const publicUser = serializeUserRow({
      id: '11111111-1111-4111-8111-111111111111',
      username: 'javier',
      email: 'javier@example.com',
      name: 'Javier Perez',
      address: '123 Main St',
      phone: '+56911112222',
      photo: 'https://placehold.co/200x200/png',
      password_hash: '$2b$10$secretHashValue',
      role: 'admin',
      created_at: '2026-11-29T12:00:00.000Z',
    });

    expect(publicUser).toEqual({
      _id: '11111111-1111-4111-8111-111111111111',
      username: 'javier',
      email: 'javier@example.com',
      name: 'Javier Perez',
      address: '123 Main St',
      phone: '+56911112222',
      photo: 'https://placehold.co/200x200/png',
      role: 'admin',
    });
    expect('password_hash' in publicUser).toBe(false);
  });

  it('serializes ProductRow and converts Postgres numeric strings to numbers', () => {
    const product = serializeProductRow({
      id: '33333333-3333-4333-8333-333333333333',
      name: 'Anodized Lamp',
      description: 'Desk luminaire',
      code: 1009,
      photo: 'https://placehold.co/400x400/png',
      price: '185.50',
      stock: 22,
      category: 'Home',
      created_at: '2026-11-29T12:00:00.000Z',
    });

    expect(product._id).toBe('33333333-3333-4333-8333-333333333333');
    expect(product.price).toBe(185.5);
    expect(typeof product.price).toBe('number');
    expect(product.stock).toBe(22);
  });

  it('includes Firebase Hosting origins in production CORS and strips trailing slashes', () => {
    const origins = parseAllowedOrigins(
      'https://custom.domain.com/, https://eshop-project-29f5e.web.app/',
      true
    );
    expect(origins).toContain('https://eshop-project-29f5e.web.app');
    expect(origins).toContain('https://eshop-project-29f5e.firebaseapp.com');
    expect(origins).toContain('https://custom.domain.com');
  });
});
