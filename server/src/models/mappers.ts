import type { ProductRow, UserRow } from '../types/database.types.js';
import type { PublicUser, SerializedProduct } from '../types/domain.types.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function formatTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  return Number.isNaN(parsed.getTime()) ? isoString : parsed.toLocaleString('en-US');
}

export function serializeUserRow(row: UserRow): PublicUser {
  return {
    _id: row.id,
    username: row.username,
    email: row.email,
    name: row.name,
    address: row.address,
    phone: row.phone,
    photo: row.photo,
    role: row.role,
  };
}

export function serializeProductRow(row: ProductRow): SerializedProduct {
  return {
    _id: row.id,
    name: row.name,
    description: row.description,
    code: row.code,
    photo: row.photo,
    price: Number(row.price),
    stock: row.stock,
    category: row.category,
    timeStamp: formatTimestamp(row.created_at),
  };
}
