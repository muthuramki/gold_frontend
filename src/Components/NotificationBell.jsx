import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Bell, CheckCheck, IndianRupee } from "lucide-react";
import { getNotifications, getUnreadCount, markAllNotificationsRead, markNotificationRead } from "../services/notifications";
import { formatDateTime } from "../utils/format";

const POLL_MS = 60_000;

function TypeIcon({ type }) {
  if (type === "alert") return <AlertTriangle size={14} className="text-red-500" />;
  if (type === "payment_received") return <IndianRupee size={14} className="text-emerald-600" />;
  return <Bell size={14} className="text-[#C8942E]" />;
}

/** Header bell: unread badge (polled every minute + on tab focus) and a dropdown of the latest notifications. */
export default function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  const refreshCount = useCallback(() => {
    getUnreadCount().then(setUnread).catch(() => {});
  }, []);

  useEffect(() => {
    refreshCount();
    const timer = setInterval(refreshCount, POLL_MS);
    window.addEventListener("focus", refreshCount);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refreshCount);
    };
  }, [refreshCount]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setLoading(true);
    try {
      const data = await getNotifications({ page_size: 15 });
      setItems(data.items || []);
      setUnread(data.unread_count || 0);
    } catch {
      // keep the old list; the badge poll will retry
    } finally {
      setLoading(false);
    }
  }

  async function readOne(n) {
    if (n.is_read) return;
    setItems((list) => list.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
    try {
      const res = await markNotificationRead(n.id);
      setUnread(res?.unread_count ?? 0);
    } catch {
      refreshCount();
    }
  }

  async function readAll() {
    setItems((list) => list.map((x) => ({ ...x, is_read: true })));
    setUnread(0);
    try {
      await markAllNotificationsRead();
    } catch {
      refreshCount();
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={toggle} className="relative text-text hover:text-[#08060d] transition-colors" aria-label="Notifications" aria-haspopup="menu" aria-expanded={open}>
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#EDE8DF] rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#F2EDE4]">
            <p className="text-[12px] font-bold text-stone-800">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={readAll} className="flex items-center gap-1 text-[11px] font-semibold text-[#C58E18] hover:underline">
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12px] text-stone-400">Loading...</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12px] text-stone-400">No notifications yet</p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="menuitem"
                  onClick={() => readOne(n)}
                  className={`w-full text-left flex gap-2.5 px-4 py-3 border-b border-[#F7F3EC] last:border-0 hover:bg-amber-50/60 ${n.is_read ? "" : "bg-[#FFFAF0]"}`}
                >
                  <span className="mt-0.5"><TypeIcon type={n.type} /></span>
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[12px] ${n.is_read ? "font-medium text-stone-600" : "font-bold text-stone-800"}`}>{n.title}</span>
                    <span className="block text-[11px] text-stone-500 mt-0.5 break-words">{n.message}</span>
                    <span className="block text-[10px] text-stone-400 mt-1">{formatDateTime(n.created_at)}</span>
                  </span>
                  {!n.is_read && <span className="mt-1.5 w-2 h-2 rounded-full bg-[#C8942E] shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
