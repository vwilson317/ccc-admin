import { supabase } from '../lib/supabase';
import { EventTicket } from '../types';

const transformFromDB = (row: any): EventTicket => ({
  id: row.id,
  fullName: row.full_name,
  cpf: row.cpf ?? undefined,
  whatsapp: row.whatsapp,
  email: row.email ?? undefined,
  tier: row.tier,
  pricePaidBrl: row.price_paid_brl,
  quantity: row.quantity,
  promoCode: row.promo_code ?? undefined,
  promoterId: row.promoter_id ?? undefined,
  paymentMethod: row.payment_method ?? undefined,
  paymentStatus: row.payment_status,
  stripeSessionId: row.stripe_session_id ?? undefined,
  badgeClaimed: row.badge_claimed,
  confirmationToken: row.confirmation_token ?? undefined,
  adminToken: row.admin_token ?? undefined,
  promoId: row.promo_id ?? undefined,
  badgeLinkedAt: row.badge_linked_at ? new Date(row.badge_linked_at) : undefined,
  notes: row.notes ?? undefined,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

export class TicketService {
  static async getByAdminToken(token: string): Promise<EventTicket | null> {
    const { data, error } = await supabase
      .from('event_tickets')
      .select('*')
      .eq('admin_token', token)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch ticket: ${error.message}`);
    }

    return transformFromDB(data);
  }

  static async confirmPayment(id: string): Promise<EventTicket> {
    const { data, error } = await supabase
      .from('event_tickets')
      .update({
        payment_status: 'confirmed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to confirm ticket: ${error.message}`);
    return transformFromDB(data);
  }

  static async claimBadge(id: string): Promise<EventTicket> {
    const { data, error } = await supabase
      .from('event_tickets')
      .update({
        badge_claimed: true,
        badge_linked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to claim badge: ${error.message}`);
    return transformFromDB(data);
  }

  static async updateNotes(id: string, notes: string): Promise<EventTicket> {
    const { data, error } = await supabase
      .from('event_tickets')
      .update({ notes, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update notes: ${error.message}`);
    return transformFromDB(data);
  }
}
