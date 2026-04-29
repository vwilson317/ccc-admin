import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Clock,
  Ticket,
  User,
  Mail,
  Calendar,
  Users,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';
import { Ticket as TicketType } from '../types';
import { TicketService } from '../services/ticketService';
import { useAppSelector } from '../store/hooks';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    colorClass: 'text-yellow-600 bg-yellow-100',
    Icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    colorClass: 'text-green-600 bg-green-100',
    Icon: CheckCircle,
  },
  used: {
    label: 'Used / Checked In',
    colorClass: 'text-blue-600 bg-blue-100',
    Icon: CheckCircle,
  },
  cancelled: {
    label: 'Cancelled',
    colorClass: 'text-red-600 bg-red-100',
    Icon: XCircle,
  },
};

const TICKET_TYPE_LABELS: Record<string, string> = {
  standard: 'Standard',
  vip: 'VIP',
  group: 'Group',
};

const AdminConfirm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const isAdmin = useAppSelector((state) => state.app.isAdmin);
  const isSpecialAdmin = useAppSelector((state) => state.app.isSpecialAdmin);
  const session = useAppSelector((state) => state.app.session);

  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const adminEmail = session?.user?.email ?? 'admin';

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
      const data = await TicketService.getByToken(tkn);
      if (!data) {
        setNotFound(true);
      } else {
        setTicket(data);
      }
    } catch (err) {
      console.error('Error loading ticket:', err);
      toast.error('Failed to load ticket details');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!ticket) return;
    try {
      setUpdating(true);
      const updated = await TicketService.confirm(ticket.id, adminEmail);
      setTicket(updated);
      toast.success('Ticket confirmed successfully');
    } catch (err) {
      console.error('Error confirming ticket:', err);
      toast.error('Failed to confirm ticket');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkUsed = async () => {
    if (!ticket) return;
    try {
      setUpdating(true);
      const updated = await TicketService.markUsed(ticket.id, adminEmail);
      setTicket(updated);
      toast.success('Ticket marked as used / checked in');
    } catch (err) {
      console.error('Error marking ticket as used:', err);
      toast.error('Failed to update ticket');
    } finally {
      setUpdating(false);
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
          <p className="mt-4 text-gray-600">Loading ticket details...</p>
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
              ? 'No ticket matches this confirmation link. It may be invalid or expired.'
              : 'No confirmation token was provided in this link.'}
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

  const statusCfg = STATUS_CONFIG[ticket.status] ?? STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.Icon;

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

          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${statusCfg.colorClass}`}>
            <StatusIcon className="h-4 w-4" />
            <span className="font-medium text-sm">{statusCfg.label}</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Ticket Confirmation</h1>

        {/* Ticket Details Card */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6 space-y-5">
          <div className="flex items-center space-x-3 border-b pb-4">
            <Ticket className="h-6 w-6 text-beach-500" />
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Event</p>
              <p className="text-lg font-semibold text-gray-900">{ticket.eventName}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Holder</p>
                <p className="font-medium text-gray-800">{ticket.holderName}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Mail className="h-5 w-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium text-gray-800">{ticket.holderEmail}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Event Date</p>
                <p className="font-medium text-gray-800">
                  {ticket.eventDate.toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Ticket Type / Qty</p>
                <p className="font-medium text-gray-800">
                  {TICKET_TYPE_LABELS[ticket.ticketType] ?? ticket.ticketType} &times; {ticket.quantity}
                </p>
              </div>
            </div>

            {ticket.barracaName && (
              <div className="sm:col-span-2 flex items-center space-x-3">
                <Ticket className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">Barraca</p>
                  <p className="font-medium text-gray-800">{ticket.barracaName}</p>
                </div>
              </div>
            )}
          </div>

          {/* Token */}
          <div className="border-t pt-4">
            <p className="text-xs text-gray-500 mb-1">Confirmation Token</p>
            <p className="text-xs font-mono text-gray-600 break-all">{ticket.token}</p>
          </div>

          {/* Confirmation info */}
          {(ticket.confirmedAt || ticket.confirmedBy) && (
            <div className="border-t pt-4 text-sm text-gray-600 space-y-1">
              {ticket.confirmedAt && (
                <p>
                  <span className="font-medium">Confirmed at:</span>{' '}
                  {ticket.confirmedAt.toLocaleString('pt-BR')}
                </p>
              )}
              {ticket.confirmedBy && (
                <p>
                  <span className="font-medium">Confirmed by:</span> {ticket.confirmedBy}
                </p>
              )}
            </div>
          )}

          {ticket.notes && (
            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 mb-1">Notes</p>
              <p className="text-sm text-gray-700">{ticket.notes}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        {(ticket.status === 'pending' || ticket.status === 'confirmed') && (
          <div className="bg-white rounded-lg shadow-sm border p-6 space-y-3">
            <h2 className="text-lg font-semibold mb-2">Actions</h2>

            {ticket.status === 'pending' && (
              <button
                onClick={handleConfirm}
                disabled={updating}
                className="w-full flex items-center justify-center space-x-2 bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors font-medium"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Confirm Ticket</span>
              </button>
            )}

            <button
              onClick={handleMarkUsed}
              disabled={updating}
              className="w-full flex items-center justify-center space-x-2 bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors font-medium"
            >
              <CheckCircle className="h-5 w-5" />
              <span>Check In / Mark as Used</span>
            </button>
          </div>
        )}

        {ticket.status === 'used' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-blue-500 flex-shrink-0" />
            <p className="text-blue-800 font-medium">This ticket has already been checked in.</p>
          </div>
        )}

        {ticket.status === 'cancelled' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
            <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
            <p className="text-red-800 font-medium">This ticket has been cancelled and cannot be used.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminConfirm;
