export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          username: string;
          email: string;
          name: string;
          address: string;
          phone: string;
          photo: string;
          password_hash: string;
          role: 'user' | 'admin';
          created_at: string;
        };
        Insert: {
          id?: string;
          username: string;
          email: string;
          name: string;
          address: string;
          phone: string;
          photo: string;
          password_hash: string;
          role?: 'user' | 'admin';
          created_at?: string;
        };
        Update: {
          username?: string;
          email?: string;
          name?: string;
          address?: string;
          phone?: string;
          photo?: string;
          password_hash?: string;
          role?: 'user' | 'admin';
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string;
          code: number;
          photo: string;
          price: number | string;
          stock: number;
          category: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          code: number;
          photo: string;
          price: number;
          stock: number;
          category: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          description?: string;
          code?: number;
          photo?: string;
          price?: number;
          stock?: number;
          category?: string;
        };
        Relationships: [];
      };
      carts: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          cart_id: string;
          product_id: string;
          count: number;
        };
        Insert: {
          id?: string;
          cart_id: string;
          product_id: string;
          count: number;
        };
        Update: {
          count?: number;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          total: number | string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          total: number;
          created_at?: string;
        };
        Update: {
          total?: number;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          unit_price: number | string;
          count: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          unit_price: number;
          count: number;
        };
        Update: {
          count?: number;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          sender_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          body?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type UserRow = Database['public']['Tables']['users']['Row'];
export type ProductRow = Database['public']['Tables']['products']['Row'];
export type CartRow = Database['public']['Tables']['carts']['Row'];
export type CartItemRow = Database['public']['Tables']['cart_items']['Row'];
export type OrderRow = Database['public']['Tables']['orders']['Row'];
export type OrderItemRow = Database['public']['Tables']['order_items']['Row'];
export type MessageRow = Database['public']['Tables']['messages']['Row'];
