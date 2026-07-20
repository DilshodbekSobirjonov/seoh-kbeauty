'use client';

import { useState } from 'react';
import { CheckCircle, Maximize2, X, Phone, Mail, Copy, Check, Trash2, MessageSquare, Calendar } from 'lucide-react';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import PendingIconButton from '@/components/admin/PendingIconButton';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';

export type SerializedContactMessage = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
};

type ContactMessagesListProps = {
  messages: SerializedContactMessage[];
  markAsReadAction: (id: string, state: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  deleteMessageAction: (id: string, state: AdminActionState, formData: FormData) => Promise<AdminActionState>;
};

export default function ContactMessagesList({
  messages,
  markAsReadAction,
  deleteMessageAction,
}: ContactMessagesListProps) {
  const [selectedMessage, setSelectedMessage] = useState<SerializedContactMessage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function handleCopy(text: string, id: string) {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function formatDate(isoString: string) {
    const d = new Date(isoString);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      {/* Subheader / Counter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#9A9590]">
            Total: <strong className="text-[#F2EDE4]">{messages.length}</strong>
          </span>
          {unreadCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.35)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#E8C96A]">
              {unreadCount} non {unreadCount > 1 ? 'lus' : 'lu'}
            </span>
          )}
        </div>
      </div>

      {/* MOBILE CARD VIEW (Phone version) */}
      <div className="space-y-4 md:hidden">
        {messages.length === 0 ? (
          <div className="admin-card p-8 text-center text-[#5A5550] font-mono text-xs uppercase tracking-wider">
            Aucun message
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-4 transition-all duration-200 shadow-md ${
                !msg.isRead
                  ? 'border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.04)]'
                  : 'border-[#1E1E1E] bg-[#141414]'
              }`}
            >
              {/* Header: Status + Date */}
              <div className="flex items-center justify-between border-b border-[#222] pb-3 mb-3">
                <div>
                  {msg.isRead ? (
                    <span className="admin-badge admin-badge-delivered">Lu</span>
                  ) : (
                    <span className="admin-badge admin-badge-pending">Nouveau</span>
                  )}
                </div>
                <span className="flex items-center gap-1 font-mono text-[10px] text-[#77716B]">
                  <Calendar className="h-3 w-3" />
                  {formatDate(msg.createdAt)}
                </span>
              </div>

              {/* Contact Info */}
              <div className="mb-3 space-y-1">
                <h3 className="font-bold text-[#F2EDE4] text-base">
                  {msg.firstName} {msg.lastName}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
                  <a
                    href={`tel:${msg.phone}`}
                    className="flex items-center gap-1 font-mono text-[#C9A84C] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {msg.phone}
                  </a>
                  {msg.email && (
                    <a
                      href={`mailto:${msg.email}`}
                      className="flex items-center gap-1 font-mono text-[#9A9590] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {msg.email}
                    </a>
                  )}
                </div>
              </div>

              {/* Message Box */}
              <div className="relative rounded-xl border border-[#242424] bg-[#0A0A0A] p-3.5 text-xs text-[#D4CEC3] leading-relaxed">
                <p className="line-clamp-4 whitespace-pre-wrap">{msg.message}</p>
                {msg.message.length > 100 && (
                  <button
                    type="button"
                    onClick={() => setSelectedMessage(msg)}
                    className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#E8C96A] hover:text-[#F2EDE4] transition-colors"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Agrandir le message complet
                  </button>
                )}
              </div>

              {/* Footer Actions */}
              <div className="mt-4 flex items-center justify-between border-t border-[#222] pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedMessage(msg)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#3A3A38] bg-[#1E1E1E] px-3 py-1.5 font-mono text-xs font-medium text-[#F2EDE4] hover:bg-[#2A2A2A] transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#C9A84C]" />
                  Ouvrir
                </button>

                <div className="flex items-center gap-2">
                  {!msg.isRead && (
                    <AdminActionForm action={markAsReadAction.bind(null, msg.id)}>
                      <PendingIconButton
                        className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                        title="Marquer comme lu"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </PendingIconButton>
                    </AdminActionForm>
                  )}
                  <AdminActionForm action={deleteMessageAction.bind(null, msg.id)}>
                    <ConfirmSubmitButton
                      message="Supprimer définitivement ce message ?"
                      label="Supprimer"
                    />
                  </AdminActionForm>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block admin-card overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-[#1E1E1E] bg-[rgba(255,255,255,0.02)]">
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em] w-28">
                Statut
              </th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em] w-56">
                Contact
              </th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">
                Message
              </th>
              <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em] text-right w-36">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E1E]">
            {messages.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-12 text-center text-[#5A5550] font-mono text-xs uppercase tracking-wider"
                >
                  Aucun message
                </td>
              </tr>
            ) : (
              messages.map((msg) => (
                <tr
                  key={msg.id}
                  className={`admin-table-row ${
                    !msg.isRead ? 'bg-[rgba(201,168,76,0.03)]' : ''
                  }`}
                >
                  <td className="px-6 py-4 align-top whitespace-nowrap">
                    {msg.isRead ? (
                      <span className="admin-badge admin-badge-delivered">Lu</span>
                    ) : (
                      <span className="admin-badge admin-badge-pending">Nouveau</span>
                    )}
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="font-bold text-[#F2EDE4] text-sm">
                      {msg.firstName} {msg.lastName}
                    </div>
                    <a
                      href={`tel:${msg.phone}`}
                      className="block text-xs text-[#C9A84C] hover:underline mt-1 font-mono"
                    >
                      {msg.phone}
                    </a>
                    {msg.email && (
                      <a
                        href={`mailto:${msg.email}`}
                        className="block text-xs text-[#9A9590] hover:underline mt-0.5 font-mono"
                      >
                        {msg.email}
                      </a>
                    )}
                    <div className="text-[10px] text-[#5A5550] mt-1 font-mono">
                      {formatDate(msg.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="group/msg relative rounded-xl border border-[#222] bg-[#0E0E0E] p-3 transition-colors hover:border-[#333]">
                      <p className="text-sm text-[#D4CEC3] leading-relaxed line-clamp-3 whitespace-pre-wrap">
                        {msg.message}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedMessage(msg)}
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#E8C96A] hover:text-[#F2EDE4] transition-colors"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Agrandir le message
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 align-top whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedMessage(msg)}
                        className="p-2 text-[#9A9590] hover:text-[#E8C96A] hover:bg-[#1E1E1E] rounded-lg transition-colors"
                        title="Agrandir et lire le message"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>

                      {!msg.isRead && (
                        <AdminActionForm action={markAsReadAction.bind(null, msg.id)}>
                          <PendingIconButton
                            className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                            title="Marquer comme lu"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </PendingIconButton>
                        </AdminActionForm>
                      )}
                      <AdminActionForm action={deleteMessageAction.bind(null, msg.id)}>
                        <ConfirmSubmitButton
                          message="Supprimer définitivement ce message ?"
                          label="Supprimer"
                        />
                      </AdminActionForm>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* FULL MESSAGE MODAL / EXPANDED READER */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg space-y-5 rounded-2xl border border-[rgba(201,168,76,0.35)] bg-[#141414] p-6 text-left shadow-2xl">
            {/* Close button */}
            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9A9590] hover:bg-[#222] hover:text-white transition-colors"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header info */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                {selectedMessage.isRead ? (
                  <span className="admin-badge admin-badge-delivered">Lu</span>
                ) : (
                  <span className="admin-badge admin-badge-pending">Nouveau</span>
                )}
                <span className="font-mono text-xs text-[#77716B]">
                  {formatDate(selectedMessage.createdAt)}
                </span>
              </div>
              <h2 className="font-serif text-xl font-bold text-[#F2EDE4]">
                {selectedMessage.firstName} {selectedMessage.lastName}
              </h2>
            </div>

            {/* Contact details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#222] bg-[#0A0A0A] p-3 text-xs">
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-wider text-[#5A5550]">
                  Téléphone
                </span>
                <a
                  href={`tel:${selectedMessage.phone}`}
                  className="mt-0.5 inline-flex items-center gap-1.5 font-mono font-medium text-[#C9A84C] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {selectedMessage.phone}
                </a>
              </div>
              {selectedMessage.email && (
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-[#5A5550]">
                    Email
                  </span>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 font-mono font-medium text-[#9A9590] hover:underline break-all"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    {selectedMessage.email}
                  </a>
                </div>
              )}
            </div>

            {/* Full Message Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C9A84C]">
                  Message Client Complet
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedMessage.message, selectedMessage.id)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9A9590] hover:text-[#E8C96A] transition-colors"
                >
                  {copiedId === selectedMessage.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-green-400" />
                      <span className="text-green-400">Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier le texte</span>
                    </>
                  )}
                </button>
              </div>

              <div className="max-h-[50vh] overflow-y-auto rounded-xl border border-[#262626] bg-[#080808] p-4 font-sans text-sm sm:text-base text-[#F2EDE4] leading-relaxed whitespace-pre-wrap select-text scrollbar-thin">
                {selectedMessage.message}
              </div>
            </div>

            {/* Footer buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#222] pt-4">
              <div className="flex items-center gap-2">
                {!selectedMessage.isRead && (
                  <AdminActionForm
                    action={markAsReadAction.bind(null, selectedMessage.id)}
                    successMessage="Marqué comme lu"
                  >
                    <button
                      type="submit"
                      onClick={() => setSelectedMessage((prev) => prev ? { ...prev, isRead: true } : null)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 font-mono text-xs font-bold text-green-400 hover:bg-green-500/20 transition-colors"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Marquer comme lu
                    </button>
                  </AdminActionForm>
                )}

                <AdminActionForm
                  action={deleteMessageAction.bind(null, selectedMessage.id)}
                >
                  <ConfirmSubmitButton
                    message="Supprimer définitivement ce message ?"
                    label="Supprimer"
                    icon="cancel"
                    showLabel
                    className="admin-btn-ghost flex items-center gap-1.5 px-3 py-2 text-xs text-red-400 hover:text-red-300"
                  />
                </AdminActionForm>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-lg border border-[#333] bg-[#1E1E1E] px-4 py-2 font-mono text-xs font-bold text-[#F2EDE4] hover:bg-[#2A2A2A] transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
