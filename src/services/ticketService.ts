import { supabase } from '../lib/supabase';
import { Ticket } from '../types';

const transformTicketFromDB = (row: any): Ticket => ({
  id: row.id,
  token: row.token,
  holderName: row.holder_name,
  holderEmail: row.holder_email,
  eventName: row.event_name,
  barracaId: row.barraca_id ?? undefined,
  barracaName: row.barraca_name ?? undefined,
  eventDate: new Date(row.event_date),
  ticketType: row.ticket_type as Ticket['ticketType'],
  quantity: row.quantity,
  status: row.status as Ticket['status'],
  confirmedAt: row.confirmed_at ? new Date(row.confirmed_at) : undefined,
  confirmedBy: row.confirmed_by ?? undefined,
  notes: row.notes ?? undefined,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

export class TicketService {
  static async getByToken(token: string): Promise<Ticket | null> {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('token', token)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch ticket: ${error.message}`);
    }

    return transformTicketFromDB(data);
  }

  static async confirm(id: string, confirmedBy: string = 'admin'): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .update({
        status: 'confirmed',
        confirmed_at: new Date().toISOString(),
        confirmed_by: confirmedBy,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to confirm ticket: ${error.message}`);

    return transformTicketFromDB(data);
  }

  static async markUsed(id: string, confirmedBy: string = 'admin'): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .update({
        status: 'used',
        confirmed_at: new Date().toISOString(),
        confirmed_by: confirmedBy,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to mark ticket as used: ${error.message}`);

    return transformTicketFromDB(data);
  }

  static async updateNotes(id: string, notes: string): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .update({ notes, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update ticket notes: ${error.message}`);

    return transformTicketFromDB(data);
  }
}
