import { getSupabaseClient } from '../config/supabase.js';
import { AppError, type SerializedMessage } from '../types/domain.types.js';
import { isValidUuid } from './mappers.js';

export const MessageModel = {
  async create(senderId: string, body: string): Promise<SerializedMessage> {
    if (!isValidUuid(senderId)) {
      throw new AppError(400, 'Invalid message sender identifier');
    }

    const { data, error } = await getSupabaseClient()
      .from('messages')
      .insert({
        sender_id: senderId,
        body,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        `Failed to save message: ${error?.message ?? 'unknown error'}`
      );
    }

    return {
      _id: data.id,
      from: data.sender_id,
      body: data.body,
      createdAt: data.created_at,
    };
  },

  async findAll(): Promise<SerializedMessage[]> {
    const { data, error } = await getSupabaseClient()
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, `Failed to fetch messages: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      _id: row.id,
      from: row.sender_id,
      body: row.body,
      createdAt: row.created_at,
    }));
  },
};

export default MessageModel;
