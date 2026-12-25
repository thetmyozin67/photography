import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  INQUIRY_STATUSES,
  type Inquiry,
  type InquiryStatus,
} from '../../types/portfolio';
import { formatDisplayDate } from '../../lib/mediaUtils';
import { deleteInquiry, updateInquiryStatus } from '../../lib/repository';

interface InquiriesManagerProps {
  inquiries: Inquiry[];
  onInquiriesChanged: (next: Inquiry[]) => void;
}

const STATUS_STYLES: Record<InquiryStatus, string> = {
  New: 'text-[#D4AF6A]',
  Contacted: 'text-sky-300',
  Booked: 'text-emerald-300',
  Archived: 'text-[#7A7873]',
};

export function InquiriesManager({
  inquiries,
  onInquiriesChanged,
}: InquiriesManagerProps) {
  const [filter, setFilter] = useState<'All' | InquiryStatus>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return inquiries;
    return inquiries.filter((inq) => inq.status === filter);
  }, [inquiries, filter]);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const updated = await updateInquiryStatus(id, status);
      onInquiriesChanged(updated);
      setFeedback(`Updated status to ${status}.`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inq: Inquiry) => {
    if (
      !window.confirm(`Remove inquiry from ${inq.clientName}?`)
    ) {
      return;
    }
    setBusyId(inq.id);
    setFeedback(null);
    try {
      const updated = await deleteInquiry(inq.id);
      onInquiriesChanged(updated);
      setFeedback(`Removed inquiry from ${inq.clientName}.`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to delete inquiry.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1E1E21] pb-6">
        <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE]">
          Booking Inquiries
        </h2>
        <p className="mt-1 text-sm text-[#A19E98]">
          Client requests submitted directly from your public booking form.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(['All', ...INQUIRY_STATUSES] as const).map((status) => {
          const count =
            status === 'All'
              ? inquiries.length
              : inquiries.filter((i) => i.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                filter === status
                  ? 'border-[#D4AF6A] text-[#F4F2EE]'
                  : 'border-transparent text-[#A19E98] hover:text-[#F4F2EE]'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="p-3.5 border border-[#D4AF6A]/40 bg-[#12110E] text-xs text-[#F4F2EE]">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#1E1E21] bg-[#0D0D0F] text-sm text-[#A19E98]">
          No inquiries in this view.
        </div>
      ) : (
        <div className="divide-y divide-[#1E1E21] border border-[#222226] bg-[#0D0D0F]">
          {filtered.map((inq) => {
            const isEmail = inq.contact.includes('@');
            return (
              <article
                key={inq.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-2xl text-[#F4F2EE]">
                      {inq.clientName}
                    </h3>
                    <span className={`text-xs font-medium ${STATUS_STYLES[inq.status]}`}>
                      {inq.status}
                    </span>
                    <span className="text-xs text-[#7A7873] font-mono tabular-nums">
                      Submitted {formatDisplayDate(inq.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D8D4CD]">
                    <a
                      href={
                        isEmail
                          ? `mailto:${inq.contact}`
                          : `tel:${inq.contact.replace(/[^\d+]/g, '')}`
                      }
                      className="hover:text-[#D4AF6A] transition-colors font-mono tabular-nums"
                    >
                      {inq.contact}
                    </a>
                    <span aria-hidden="true" className="text-[#4A4844]">
                      ·
                    </span>
                    <span>Package: {inq.packageName}</span>
                    {inq.eventDate && (
                      <>
                        <span aria-hidden="true" className="text-[#4A4844]">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          Event: {formatDisplayDate(inq.eventDate)}
                        </span>
                      </>
                    )}
                  </div>

                  {inq.message && (
                    <p className="text-sm text-[#A19E98] leading-relaxed max-w-3xl pt-1">
                      {inq.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <select
                    aria-label={`Status for ${inq.clientName}`}
                    disabled={busyId === inq.id}
                    value={inq.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        inq.id,
                        e.target.value as InquiryStatus
                      )
                    }
                    className="px-3 py-2 text-xs bg-[#09090B] border border-[#2C2C32] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A] cursor-pointer"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={busyId === inq.id}
                    onClick={() => void handleDelete(inq)}
                    aria-label={`Delete inquiry from ${inq.clientName}`}
                    className="inline-flex items-center justify-center w-9 h-9 border border-[#26262A] text-[#8E8A82] hover:border-rose-500/60 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
