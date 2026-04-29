import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Phone,
  Mail,
  CreditCard,
  ArrowLeft,
  AlertTriangle,
  Award,
  Hash,
} from 'lucide-react';
import { EventTicket } from '../types';
import { TicketService } from '../services/ticketService';
import { useAppSelector } from '../store/hooks';
import toast from 'react-hot-toast';

const TIER_LABELS: Record<EventTicket['tier'], string> = {
  general: 'General',
  guest: 'Guest',
  vip: 'VIP',
  promoter: 'Promoter',
  early_bird: 'Early Bird',
};

const PAYMENT_STATUS_CONFIG: Record<
  EventTicket['paymentStatus'],
  { label: string; colorClass: string; Icon: React.ElementType }
> = {
  pending: { label: 'Payment Pending', colorClass: 'text-yellow-600 bg-yellow-100', Icon: Clock },
  confirmed: { label: 'Payment Confirmed', colorClass: 'text-green-600 bg-green-100', Icon: CheckCircle },
  failed: { label: 'Payment Failed', colorClass: 'text-red-600 bg-red-100', Icon: XCircle },
  refunded: { label: 'Refunded', colorClass: 'text-gray-600 bg-gray-100', Icon: XCircle },
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  stripe: 'Stripe (Card)',
  pix: 'PIX',
  free: 'Free',
};

const AdminConfirm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const isAdmin = useAppSelector((state: any) => state.app.isAdmin);
  const isSpecialAdmin = useAppSelector((state: any) => state.app.isSpecialAdmin);

  const [ticket, setTicket] = useState<EventTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    loadTicket(token);
  }, [token]);

  const loadTicket = async (tkn: string) => {
    try {
      setLoading(true);
      const data = await TicketService.getByAdminToken(tkn);
      if (!data) {
        setNotFound(true);
      } else {
        setTicket(data);
        setNotes(data.notes ?? '');
      }
    } catch (err) {
      console.error('Error loading ticket:', err);
      toast.error('Failed to load ticket details');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!ticket) return;
    try {
      setUpdating(true);
      const updated = await TicketService.confirmPayment(ticket.id);
      setTicket(updated);
      toast.success('Payment confirmed');
    } catch (err) {
      console.error('Error confirming payment:', err);
      toast.error('Failed to confirm payment');
    } finally {
      setUpdating(false);
    }
  };

  const handleClaimBadge = async () => {
    if (!ticket) return;
    try {
      setUpdating(true);
      const updated = await TicketService.claimBadge(ticket.id);
      setTicket(updated);
      toast.success('Badge claimed / checked in');
    } catch (err) {
      console.error('Error claiming badge:', err);
      toast.error('Failed to claim badge');
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!ticket) return;
    try {
      setSavingNotes(true);
      const updated = await TicketService.updateNotes(ticket.id, notes);
      setTicket(updated);
      toast.success('Notes saved');
    } catch (err) {
      console.error('Error saving notes:', err);
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  if (!isAdmin && !isSpecialAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center max-w-md px-4">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Admin Access Required</h2>
          <p className="mt-2 text-gray-600">You must be logged in as an admin to confirm tickets.</p>
          <button
            onClick={() => navigate('/admin')}
            className="mt-4 px-4 py-2 bg-beach-500 text-white rounded-lg hover:bg-beach-600"
          >
            Go to Admin Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-beach-500 mx-auto" />
          <p className="mt-4 text-gray-600">Loading ticket...</p>
        </div>
      </div>
    );
  }

  if (notFound || !ticket) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center max-w-md px-4">
          <XCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Ticket Not Found</h2>
          <p className="mt-2 text-gray-600">
            {token
              ? 'No ticket matches this admin link. It may be invalid.'
              : 'No token was provided in this link.'}
          </p>
          <button
            onClick={() => navigate('/admin')}
            className="mt-4 px-4 py-2 bg-beach-500 text-white rounded-lg hover:bg-beach-600"
          >
            Back to Admin
          </button>
        </div>
      </div>
    );
  }

  const paymentCfg = PAYMENT_STATUS_CONFIG[ticket.paymentStatus];
  const PaymentIcon = paymentCfg.Icon;

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm font-medium">Back to Admin</span>
          </button>

          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${paymentCfg.colorClass}`}>
            <PaymentIcon className="h-4 w-4" />
            <span className="font-medium text-sm">{paymentCfg.label}</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Ticket Confirmation</h1>

        {/* Ticket Details */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6 space-y-5">
          {/* Tier badge */}
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Tier</p>
              <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-beach-100 text-beach-700">
                {TIER_LABELS[ticket.tier]}
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Qty</p>
              <p className="text-2xl font-bold text-gray-900">{ticket.quantity}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <User className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Full Name</p>
                <p className="font-medium text-gray-800">{ticket.fullName}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Phone className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">WhatsApp</p>
                <p className="font-medium text-gray-800">{ticket.whatsapp}</p>
              </div>
            </div>

            {ticket.email && (
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-800">{ticket.email}</p>
                </div>
              </div>
            )}

            {ticket.cpf && (
              <div className="flex items-start space-x-3">
                <Hash className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">CPF</p>
                  <p className="font-medium text-gray-800">{ticket.cpf}</p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <CreditCard className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Payment</p>
                <p className="font-medium text-gray-800">
                  {ticket.paymentMethod ? PAYMENT_METHOD_LABELS[ticket.paymentMethod] : '—'}
                  {ticket.pricePaidBrl > 0 && (
                    <span className="ml-2 text-gray-500">
                      R$ {(ticket.pricePaidBrl / 100).toFixed(2)}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {ticket.promoCode && (
              <div className="flex items-start space-x-3">
                <Award className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">Promo Code</p>
                  <p className="font-medium text-gray-800">{ticket.promoCode}</p>
                </div>
              </div>
            )}
          </div>

          {/* Badge status */}
          <div className={`flex items-center space-x-3 p-3 rounded-lg ${ticket.badgeClaimed ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'}`}>
            <Award className={`h-5 w-5 ${ticket.badgeClaimed ? 'text-blue-500' : 'text-gray-400'}`} />
            <div>
              <p className="text-sm font-medium text-gray-800">
                Badge: {ticket.badgeClaimed ? 'Claimed' : 'Not yet claimed'}
              </p>
              {ticket.badgeLinkedAt && (
                <p className="text-xs text-gray-500">
                  {ticket.badgeLinkedAt.toLocaleString('pt-BR')}
                </p>
              )}
            </div>
          </div>

          {/* Ticket ID */}
          <div className="border-t pt-4">
            <p className="text-xs text-gray-500 mb-1">Ticket ID</p>
            <p className="text-xs font-mono text-gray-600 break-all">{ticket.id}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-sm border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Actions</h2>

          {ticket.paymentStatus === 'pending' && (
            <button
              onClick={handleConfirmPayment}
              disabled={updating}
              className="w-full flex items-center justify-center space-x-2 bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors font-medium"
            >
              <CheckCircle className="h-5 w-5" />
              <span>Confirm Payment</span>
            </button>
          )}

          {ticket.paymentStatus === 'confirmed' && !ticket.badgeClaimed && (
            <button
              onClick={handleClaimBadge}
              disabled={updating}
              className="w-full flex items-center justify-center space-x-2 bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors font-medium"
            >
              <Award className="h-5 w-5" />
              <span>Check In &amp; Claim Badge</span>
            </button>
          )}

          {ticket.paymentStatus === 'confirmed' && ticket.badgeClaimed && (
            <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-blue-500 flex-shrink-0" />
              <p className="text-blue-800 font-medium text-sm">Already checked in and badge claimed.</p>
            </div>
          )}

          {(ticket.paymentStatus === 'failed' || ticket.paymentStatus === 'refunded') && (
            <div className="flex items-center space-x-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <p className="text-red-800 font-medium text-sm">
                This ticket cannot be used — payment {ticket.paymentStatus}.
              </p>
            </div>
          )}

          {/* Notes */}
          <div className="border-t pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Admin Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-beach-500 focus:border-transparent text-sm"
              placeholder="Add notes about this ticket..."
            />
            <button
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="mt-2 px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
            >
              {savingNotes ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminConfirm;
