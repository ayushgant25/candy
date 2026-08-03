import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are valid and not default placeholders
const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'YOUR_SUPABASE_URL' && 
  supabaseUrl.startsWith('https://') &&
  supabaseAnonKey && 
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const USING_MOCK_DATA = !isSupabaseConfigured;

if (USING_MOCK_DATA) {
  console.warn(
    '⚠️ Supabase environment variables are missing or set to placeholders. The dashboard is running in local MOCK REALTIME mode.'
  );
}

// ---------------------------------------------------------
// Mock Realtime Pub-Sub System (For Classroom Demonstration)
// ---------------------------------------------------------
type SubscriptionCallback = (payload: {
  eventType: 'INSERT' | 'DELETE' | 'UPDATE';
  new?: any;
  old?: any;
}) => void;

class MockRealtimeHub {
  private listeners: Set<SubscriptionCallback> = new Set();

  subscribe(callback: SubscriptionCallback) {
    this.listeners.add(callback);
    return {
      unsubscribe: () => {
        this.listeners.delete(callback);
      }
    };
  }

  broadcast(eventType: 'INSERT' | 'DELETE' | 'UPDATE', data: { new?: any; old?: any }) {
    this.listeners.forEach((listener) => {
      try {
        listener({ eventType, ...data });
      } catch (err) {
        console.error('Error executing mock realtime subscriber', err);
      }
    });
  }
}

export const mockRealtimeHub = new MockRealtimeHub();
