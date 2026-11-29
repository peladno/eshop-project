import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '../config/supabase.js';
import {
  AppError,
  type PublicUser,
  type SignupInput,
} from '../types/domain.types.js';
import { isValidUuid, serializeUserRow } from './mappers.js';

const BCRYPT_ROUNDS = 10;

export const UserModel = {
  async findById(userId: string): Promise<PublicUser | null> {
    if (!isValidUuid(userId)) return null;

    const { data, error } = await getSupabaseClient()
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to load user: ${error.message}`);
    }
    return data ? serializeUserRow(data) : null;
  },

  async existsByUsernameOrEmail(
    username: string,
    email: string
  ): Promise<boolean> {
    const { data, error } = await getSupabaseClient()
      .from('users')
      .select('id')
      .or(`username.eq.${username},email.eq.${email}`)
      .limit(1);

    if (error) {
      throw new AppError(500, `Failed to check existing user: ${error.message}`);
    }
    return Boolean(data && data.length > 0);
  },

  async create(input: SignupInput): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

    const { data, error } = await getSupabaseClient()
      .from('users')
      .insert({
        username: input.username,
        email: input.email,
        name: input.name,
        address: input.address,
        phone: input.phone,
        photo: input.photo,
        password_hash: passwordHash,
        role: 'user',
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        `Failed to create user: ${error?.message ?? 'unknown error'}`
      );
    }

    return serializeUserRow(data);
  },

  async verifyCredentials(
    username: string,
    plainPassword: string
  ): Promise<PublicUser | null> {
    const { data, error } = await getSupabaseClient()
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to query credentials: ${error.message}`);
    }
    if (!data) {
      return null;
    }

    const matches = await bcrypt.compare(plainPassword, data.password_hash);
    return matches ? serializeUserRow(data) : null;
  },
};

export default UserModel;
