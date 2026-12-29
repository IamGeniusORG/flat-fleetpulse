import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const STORAGE_KEY = 'fleetpulse_flat_v1';
const DAILY_TARGET_ORDERS = 10;

const INCENTIVE_TIERS = [
  { id: 'bronze', label: 'Bronze Streak', minOrders: 4, bonus: 120 },
  { id: 'silver', label: 'Silver Rush', minOrders: 7, bonus: 250 },
  { id: 'gold', label: 'Gold Peak', minOrders: 10, bonus: 450 },
];

const STAGE_SEQUENCE = ['pending', 'accepted', 'arrived', 'picked_up', 'delivered'];

const STAGE_LABELS = {
  pending: 'Pending',
  accepted: 'Accepted',
  arrived: 'Arrived',
  picked_up: 'Picked Up',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const NEXT_STAGE_MAP = {
  pending: { to: 'accepted', label: 'Accept Order', log: 'Accepted delivery trip' },
  accepted: { to: 'arrived', label: 'Arrived at Pickup', log: 'Arrived at kitchen' },
  arrived: { to: 'picked_up', label: 'Confirm Pickup', log: 'Picked up parcel' },
  picked_up: { to: 'delivered', label: 'Mark Delivered', log: 'Delivered to customer' },
};

const todayAt = (h, m) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const createSeedData = () => ({
  isOnline: true,
  rejectedCount: 1,
  weeklyEarnings: [
    { day: 'Mon', payout: 820, orders: 9 },
    { day: 'Tue', payout: 950, orders: 11 },
    { day: 'Wed', payout: 740, orders: 8 },
    { day: 'Thu', payout: 1080, orders: 12 },
    { day: 'Fri', payout: 1190, orders: 13 },
    { day: 'Sat', payout: 1340, orders: 14 },
  ],
  orders: [
    {
      id: 'ORD-8492',
      restaurantName: 'Biryani Blues Express',
      pickupAddress: 'Sector 5, Salt Lake, Kolkata',
      customerName: 'Aarav Sen',
      dropoffAddress: 'Block B, New Town Action Area 1',
      contactPhone: '+91 98301 44210',
      deliveryNote: 'Leave with lobby guard, buzzer 4B',
      distanceKm: 4.2,
      estimatedMins: 24,
      actualMins: null,
      items: [
        { name: 'Hyderabadi Chicken Dum Biryani', qty: 2 },
        { name: 'Mirchi Ka Salan & Raita', qty: 1 },
      ],
      baseFare: 72,
      tip: 25,
      customerPaid: 485,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      rating: null,
      stage: 'pending',
      arrivedAt: null,
      createdAt: todayAt(18, 52),
      deliveredAt: null,
      timeline: [{ label: 'Order received', time: todayAt(18, 52) }],
    },
    {
      id: 'ORD-8491',
      restaurantName: 'Wow! Momo & Bowls',
      pickupAddress: 'City Centre 1, Salt Lake',
      customerName: 'Priya Mukherjee',
      dropoffAddress: 'FD Block, Lane 4, Sector 3',
      contactPhone: '+91 98302 11904',
      deliveryNote: 'Extra spicy red chutney please',
      distanceKm: 2.6,
      estimatedMins: 16,
      actualMins: null,
      items: [
        { name: 'Darjeeling Steamed Chicken Momos', qty: 1 },
        { name: 'Schezwan Pan-Fried Momos', qty: 1 },
      ],
      baseFare: 48,
      tip: 15,
      customerPaid: 318,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      rating: null,
      stage: 'pending',
      arrivedAt: null,
      createdAt: todayAt(18, 48),
      deliveredAt: null,
      timeline: [{ label: 'Order received', time: todayAt(18, 48) }],
    },
    {
      id: 'ORD-8489',
      restaurantName: 'Arsalan Royal Kitchen',
      pickupAddress: 'City Centre 2, Rajarhat, New Town',
      customerName: 'Rohan Dasgupta',
      dropoffAddress: 'Uniworld City, Harmony Tower 2',
      contactPhone: '+91 98304 77621',
      deliveryNote: 'Hand directly at tower reception',
      distanceKm: 5.1,
      estimatedMins: 28,
      actualMins: null,
      items: [
        { name: 'Kolkata Chicken Biryani', qty: 2 },
        { name: 'Chicken Chaap', qty: 1 },
        { name: 'Firni Cup', qty: 1 },
      ],
      baseFare: 88,
      tip: 30,
      customerPaid: 690,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      rating: null,
      stage: 'picked_up',
      arrivedAt: todayAt(18, 18),
      createdAt: todayAt(18, 12),
      deliveredAt: null,
      timeline: [
        { label: 'Order received', time: todayAt(18, 12) },
        { label: 'Accepted delivery trip', time: todayAt(18, 14) },
        { label: 'Arrived at kitchen', time: todayAt(18, 18) },
        { label: 'Picked up parcel', time: todayAt(18, 24) },
      ],
    },
    {
      id: 'ORD-8487',
      restaurantName: 'Chai Point & Snacks',
      pickupAddress: 'Ecospace Business Park, Tower 4',
      customerName: 'Sneha Roy',
      dropoffAddress: 'DLF IT Park 2, Gate 3',
      contactPhone: '+91 98305 33088',
      deliveryNote: 'Call near gate 3 security desk',
      distanceKm: 1.9,
      estimatedMins: 14,
      actualMins: null,
      items: [
        { name: 'Masala Chai Flask', qty: 1 },
        { name: 'Bun Maska Duo', qty: 1 },
      ],
      baseFare: 40,
      tip: 10,
      customerPaid: 245,
      paymentMethod: 'card',
      paymentStatus: 'paid',
      rating: null,
      stage: 'accepted',
      arrivedAt: null,
      createdAt: todayAt(18, 25),
      deliveredAt: null,
      timeline: [
        { label: 'Order received', time: todayAt(18, 25) },
        { label: 'Accepted delivery trip', time: todayAt(18, 27) },
      ],
    },
    {
      id: 'ORD-8484',
      restaurantName: 'Kasturi Bengali Cuisine',
      pickupAddress: 'Karunamoyee Bus Stand, Block ED',
      customerName: 'Debanjan Ghosh',
      dropoffAddress: 'CJ Block, House 14, Sector 2',
      contactPhone: '+91 98306 50112',
      deliveryNote: '',
      distanceKm: 3.1,
      estimatedMins: 20,
      actualMins: 18,
      items: [{ name: 'Royal Bengali Thali', qty: 2 }],
      baseFare: 62,
      tip: 20,
      customerPaid: 420,
      paymentMethod: 'cod',
      paymentStatus: 'paid',
      rating: 5.0,
      stage: 'delivered',
      arrivedAt: todayAt(16, 44),
      createdAt: todayAt(16, 40),
      deliveredAt: todayAt(17, 5),
      timeline: [{ label: 'Delivered to customer', time: todayAt(17, 5) }],
    },
    {
      id: 'ORD-8481',
      restaurantName: 'The Belgian Waffle Co.',
      pickupAddress: 'Axis Mall, Ground Floor, New Town',
      customerName: 'Meera Chakraborty',
      dropoffAddress: 'Elita Garden Vista, Block 7',
      contactPhone: '+91 98307 62045',
      deliveryNote: '',
      distanceKm: 3.4,
      estimatedMins: 21,
      actualMins: 19,
      items: [{ name: 'Triple Chocolate Waffle', qty: 2 }],
      baseFare: 58,
      tip: 25,
      customerPaid: 365,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      rating: 4.9,
      stage: 'delivered',
      arrivedAt: todayAt(15, 16),
      createdAt: todayAt(15, 10),
      deliveredAt: todayAt(15, 36),
      timeline: [{ label: 'Delivered to customer', time: todayAt(15, 36) }],
    },
    {
      id: 'ORD-8477',
      restaurantName: 'Subway Fresh Kitchen',
      pickupAddress: 'Candor TechSpace, Gate 1',
      customerName: 'Vikramjit Bose',
      dropoffAddress: 'Shapoorji Pallonji, Sukhobrishti C3',
      contactPhone: '+91 98308 19834',
      deliveryNote: '',
      distanceKm: 4.0,
      estimatedMins: 23,
      actualMins: 25,
      items: [{ name: 'Paneer Tikka Sub Combo', qty: 2 }],
      baseFare: 66,
      tip: 15,
      customerPaid: 390,
      paymentMethod: 'cod',
      paymentStatus: 'paid',
      rating: 4.6,
      stage: 'delivered',
      arrivedAt: todayAt(13, 24),
      createdAt: todayAt(13, 18),
      deliveredAt: todayAt(13, 49),
      timeline: [{ label: 'Delivered to customer', time: todayAt(13, 49) }],
    },
    {
      id: 'ORD-8473',
      restaurantName: 'Oudh 1590 Express',
      pickupAddress: 'CD Block, Near Tank 4, Salt Lake',
      customerName: 'Ananya Banerjee',
      dropoffAddress: 'EE Block, Flat 4B, Sector 2',
      contactPhone: '+91 98309 41520',
      deliveryNote: '',
      distanceKm: 2.8,
      estimatedMins: 18,
      actualMins: 16,
      items: [{ name: 'Zafrani Mutton Biryani', qty: 1 }],
      baseFare: 56,
      tip: 30,
      customerPaid: 540,
      paymentMethod: 'card',
      paymentStatus: 'paid',
      rating: 5.0,
      stage: 'delivered',
      arrivedAt: todayAt(11, 58),
      createdAt: todayAt(11, 52),
      deliveredAt: todayAt(12, 18),
      timeline: [{ label: 'Delivered to customer', time: todayAt(12, 18) }],
    },
  ],
});

const loadState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.orders)) return createSeedData();
    return parsed;
  } catch {
    return createSeedData();
  }
};

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
};

const stageBadgeClass = (stage) => {
  switch (stage) {
    case 'pending':
      return 'pill pill-amber';
    case 'accepted':
      return 'pill pill-sky';
    case 'arrived':
      return 'pill pill-violet';
    case 'picked_up':
      return 'pill pill-emerald';
    case 'delivered':
      return 'pill pill-delivered';
    case 'cancelled':
    default:
      return 'pill pill-crimson';
  }
};

const maskPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  const tail = digits.slice(-4) || '0000';
  return `+91 ••••• ${tail}`;
};

const getNextRoundHundred = (amount) => {
  const val = Math.max(0, Number(amount) || 0);
  if (val === 0) return 0;
  return val % 100 === 0 ? val : Math.ceil(val / 100) * 100;
};

/* Minimal Inline SVG Icons (Zero external packages) */
const IconOrders = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <path d="m9 14 2 2 4-4" />
  </svg>
);

const IconWallet = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const IconMetrics = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 3v18h18" />
    <path d="m19 9-5 5-4-4-3 3" />
  </svg>
);

const IconBike = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18.5" cy="17.5" r="3.5" />
    <circle cx="5.5" cy="17.5" r="3.5" />
    <circle cx="15" cy="5" r="1" />
    <path d="M12 17.5V14l-3-3 4-3 2 3h2" />
  </svg>
);

const IconPin = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconPhone = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconClose = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const OrderInspector = ({
  order,
  isOnline,
  nowMs,
  onAdvance,
  onCancel,
  onNotify,
  onClose,
}) => {
  const [cancelArmed, setCancelArmed] = useState(false);
  const [tendered, setTendered] = useState(null);

  useEffect(() => {
    setCancelArmed(false);
    setTendered(null);
  }, [order?.id]);

  useEffect(() => {
    if (!cancelArmed) return undefined;
    const t = window.setTimeout(() => setCancelArmed(false), 3000);
    return () => window.clearTimeout(t);
  }, [cancelArmed]);

  if (!order) {
    return (
      <div className="empty-box">
        Select an order card to view route details, items, and live actions.
      </div>
    );
  }

  const nextStep = NEXT_STAGE_MAP[order.stage];
  const stageIdx = STAGE_SEQUENCE.indexOf(order.stage);
  const payout = order.baseFare + order.tip;
  const isDone = order.stage === 'delivered';
  const isCancelled = order.stage === 'cancelled';
  const isCod = order.paymentMethod === 'cod';
  const codDue = isCod && order.paymentStatus !== 'paid' && !isCancelled;
  const needsOnline = order.stage === 'pending' && !isOnline;

  const waitSecs =
    order.stage === 'arrived' && order.arrivedAt
      ? Math.max(0, Math.floor((nowMs - new Date(order.arrivedAt).getTime()) / 1000))
      : 0;
  const waitLabel = `${Math.floor(waitSecs / 60)}:${String(waitSecs % 60).padStart(2, '0')}`;

  const nextHundred = getNextRoundHundred(order.customerPaid);
  const tenderOptions = Array.from(
    new Set([nextHundred, 500, 1000, 2000].filter((n) => n >= order.customerPaid))
  ).sort((a, b) => a - b);
  const activeTender = tendered ?? tenderOptions[0] ?? order.customerPaid;
  const returnChange = Math.max(0, activeTender - order.customerPaid);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${order.pickupAddress} to ${order.dropoffAddress}`
  )}`;

  const handleCancelClick = () => {
    if (!cancelArmed) {
      setCancelArmed(true);
      return;
    }
    setCancelArmed(false);
    onCancel(order.id);
  };

  return (
    <div className="inspector-card">
      <div className="inspector-head">
        <div style={{ minWidth: 0 }}>
          <div className="badge-row">
            <span className={stageBadgeClass(order.stage)}>
              {STAGE_LABELS[order.stage]}
            </span>
            <span
              className={
                isCancelled
                  ? 'pay-badge'
                  : codDue
                    ? 'pay-badge pay-badge-cod'
                    : 'pay-badge pay-badge-paid'
              }
            >
              {isCancelled
                ? 'No Charge'
                : codDue
                  ? `COD Due ${formatINR(order.customerPaid)}`
                  : `${order.paymentMethod.toUpperCase()} Paid`}
            </span>
          </div>
          <h2 className="inspector-title">{order.restaurantName}</h2>
          <p className="order-sub tabular">
            #{order.id} · {order.customerName} · {order.distanceKm} km · ~{order.estimatedMins}m
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="order-payout">
            <strong className="tabular">{formatINR(payout)}</strong>
            <span>Base {formatINR(order.baseFare)} + Tip {formatINR(order.tip)}</span>
          </div>
          {onClose ? (
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close order details"
            >
              <IconClose />
            </button>
          ) : null}
        </div>
      </div>

      {/* 5-Stage Progress Stepper */}
      <div className="stepper" aria-label="Order progress">
        {STAGE_SEQUENCE.map((step, i) => {
          const done = !isCancelled && stageIdx >= i;
          return (
            <div key={step} className="stepper-item">
              <div
                className={`stepper-bar ${
                  isCancelled ? 'cancelled' : done ? 'done' : ''
                }`}
              />
              <span className={done && stageIdx === i ? 'active' : ''}>
                {STAGE_LABELS[step]}
              </span>
            </div>
          );
        })}
      </div>

      {order.stage === 'arrived' ? (
        <div className="wait-box" role="status">
          <span>Waiting at pickup kitchen</span>
          <strong className="tabular">{waitLabel}</strong>
        </div>
      ) : null}

      {/* Pickup & Dropoff Route with vertical dashed connector */}
      <div className="inspector-route">
        <span className="route-connector" aria-hidden="true" />
        <div className="route-point">
          <span className="route-dot pickup" />
          <div>
            <span className="route-label">Pickup</span>
            <strong>{order.pickupAddress}</strong>
          </div>
        </div>
        <div className="route-point">
          <span className="route-dot drop" />
          <div>
            <span className="route-label">Drop-off</span>
            <strong>{order.dropoffAddress}</strong>
            {order.deliveryNote ? (
              <div style={{ fontSize: 11, color: '#fcd34d', marginTop: 3 }}>
                Note: {order.deliveryNote}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Compact 1-line Quick Change helper for active COD orders */}
      {codDue ? (
        <div className="cod-change-row" aria-label="Quick cash change calculator">
          <span className="cod-change-label">Quick Change:</span>
          <div className="cod-chips">
            {tenderOptions.map((amt) => (
              <button
                key={amt}
                type="button"
                className={`cod-chip ${activeTender === amt ? 'active' : ''}`}
                onClick={() => setTendered(amt)}
              >
                ₹{amt}
              </button>
            ))}
          </div>
          <span className="cod-return">
            {returnChange === 0 ? 'Exact' : `Return ${formatINR(returnChange)}`}
          </span>
        </div>
      ) : null}

      {/* Quick Actions: Call & Google Maps */}
      <div className="action-links">
        <a
          className="btn-link"
          href={`tel:${order.contactPhone.replace(/[^\d+]/g, '')}`}
          onClick={() =>
            onNotify?.(`Dialing ${order.customerName} (${maskPhone(order.contactPhone)})`)
          }
        >
          <IconPhone />
          <span>Call Customer</span>
        </a>
        <a
          className="btn-link"
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onNotify?.(`Opening route for #${order.id} in Google Maps`)}
        >
          <IconPin />
          <span>Open in Maps</span>
        </a>
      </div>

      {/* Line Items */}
      <div className="items-box">
        <strong style={{ color: '#9ca3af', fontSize: 11, textTransform: 'uppercase' }}>
          Order Items
        </strong>
        <ul className="items-list">
          {order.items.map((item, idx) => (
            <li key={`${order.id}-${idx}`}>
              <span>{item.name}</span>
              <strong className="tabular">×{item.qty}</strong>
            </li>
          ))}
        </ul>
      </div>

      {/* Primary Guarded Transition + 2-tap Cancel */}
      {isDone ? (
        <div className="wait-box" style={{ background: 'var(--emerald-tint)', borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7' }}>
          <span>Completed at {formatTime(order.deliveredAt)}</span>
          <strong className="tabular">
            {order.rating ? `★ ${order.rating.toFixed(1)}` : 'Delivered'}
          </strong>
        </div>
      ) : isCancelled ? (
        <div className="wait-box" style={{ background: 'var(--crimson-tint)', borderColor: 'rgba(226,55,68,0.45)', color: '#fda4af' }}>
          <span>Order cancelled / skipped</span>
          <span>Closed</span>
        </div>
      ) : (
        <div className="cta-row">
          {(order.stage === 'pending' || order.stage === 'accepted') ? (
            <button
              type="button"
              className={`btn-danger ${cancelArmed ? 'armed' : ''}`}
              onClick={handleCancelClick}
            >
              {cancelArmed ? 'Tap to Confirm' : 'Reject'}
            </button>
          ) : null}
          {nextStep ? (
            <button
              type="button"
              className="btn-primary"
              disabled={needsOnline}
              onClick={() => onAdvance(order.id)}
            >
              {needsOnline ? 'Go Online to Accept' : nextStep.label}
            </button>
          ) : null}
        </div>
      )}

      {/* Audit Timeline */}
      <div className="timeline">
        <span className="route-label">Audit Timeline</span>
        {(order.timeline ?? []).slice().reverse().map((ev, idx) => (
          <div key={idx} className="timeline-item">
            <strong>{ev.label}</strong>
            <span className="tabular">{formatTime(ev.time)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  const [state, setState] = useState(loadState);
  const [activeTab, setActiveTab] = useState('orders');
  const [queueFilter, setQueueFilter] = useState('live');
  const [selectedOrderId, setSelectedOrderId] = useState('ORD-8489');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [toast, setToast] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const hasArrivedOrder = state.orders.some((o) => o.stage === 'arrived');
  useEffect(() => {
    if (!hasArrivedOrder) return undefined;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasArrivedOrder]);

  useEffect(() => {
    if (!resetArmed) return undefined;
    const id = window.setTimeout(() => setResetArmed(false), 3000);
    return () => window.clearTimeout(id);
  }, [resetArmed]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // Derived Earnings & Metrics (single source of truth — zero duplicated stored totals)
  const summary = useMemo(() => {
    const delivered = state.orders.filter((o) => o.stage === 'delivered');
    const pending = state.orders.filter((o) => o.stage === 'pending');
    const active = state.orders.filter(
      (o) => o.stage === 'accepted' || o.stage === 'arrived' || o.stage === 'picked_up'
    );
    const cancelled = state.orders.filter((o) => o.stage === 'cancelled');

    const baseFare = delivered.reduce((s, o) => s + o.baseFare, 0);
    const tips = delivered.reduce((s, o) => s + o.tip, 0);

    let currentTier = null;
    let nextTier = null;
    for (const t of INCENTIVE_TIERS) {
      if (delivered.length >= t.minOrders) currentTier = t;
      else if (!nextTier) nextTier = t;
    }
    const incentiveBonus = currentTier ? currentTier.bonus : 0;
    const totalPayout = baseFare + tips + incentiveBonus;

    const deliveredCodOrders = delivered.filter((o) => o.paymentMethod === 'cod');
    const codCashInHand = deliveredCodOrders.reduce(
      (s, o) => s + (o.customerPaid ?? 0),
      0
    );
    const cashCollected = deliveredCodOrders.reduce(
      (s, o) => s + o.baseFare + o.tip,
      0
    );
    const digitalCollected = Math.max(0, baseFare + tips - cashCollected);

    const onTimeCount = delivered.filter(
      (o) => (o.actualMins ?? o.estimatedMins) <= o.estimatedMins + 2
    ).length;
    const onTimeRate =
      delivered.length > 0 ? Math.round((onTimeCount / delivered.length) * 100) : 100;

    const rated = delivered.filter((o) => typeof o.rating === 'number');
    const avgRating =
      rated.length > 0
        ? (rated.reduce((s, o) => s + o.rating, 0) / rated.length).toFixed(2)
        : '—';

    const avgDeliveryMins =
      delivered.length > 0
        ? Math.round(
            delivered.reduce((s, o) => s + (o.actualMins ?? o.estimatedMins), 0) /
              delivered.length
          )
        : 0;

    const acceptedOrDone = active.length + delivered.length;
    const totalOffers = acceptedOrDone + state.rejectedCount;
    const acceptanceRate =
      totalOffers > 0 ? Math.round((acceptedOrDone / totalOffers) * 100) : 100;

    const yesterday = state.weeklyEarnings[state.weeklyEarnings.length - 1]?.payout ?? 0;
    const deltaPct =
      yesterday > 0 ? Math.round(((totalPayout - yesterday) / yesterday) * 100) : 0;

    const totalDistanceKm = delivered
      .reduce((s, o) => s + o.distanceKm, 0)
      .toFixed(1);

    return {
      delivered,
      pending,
      active,
      cancelled,
      baseFare,
      tips,
      incentiveBonus,
      currentTier,
      nextTier,
      totalPayout,
      codCashInHand,
      codDeliveredCount: deliveredCodOrders.length,
      cashCollected,
      digitalCollected,
      onTimeRate,
      avgRating,
      avgDeliveryMins,
      acceptanceRate,
      deltaPct,
      totalDistanceKm,
      targetPct: Math.min(100, Math.round((delivered.length / DAILY_TARGET_ORDERS) * 100)),
    };
  }, [state.orders, state.rejectedCount, state.weeklyEarnings]);

  const weeklyChart = useMemo(
    () => [
      ...state.weeklyEarnings,
      { day: 'Today', payout: summary.totalPayout, isToday: true },
    ],
    [state.weeklyEarnings, summary.totalPayout]
  );
  const maxWeeklyPayout = Math.max(100, ...weeklyChart.map((d) => d.payout));

  const selectedOrder =
    state.orders.find((o) => o.id === selectedOrderId) ??
    summary.active[0] ??
    summary.pending[0] ??
    summary.delivered[0] ??
    null;

  const notify = (msg) => setToast(msg);

  const handleToggleOnline = () => {
    setState((prev) => {
      const next = !prev.isOnline;
      notify(next ? 'You are now Online for new trips' : 'Shift paused — Offline');
      return { ...prev, isOnline: next };
    });
  };

  const handleAdvanceOrder = (orderId) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const move = NEXT_STAGE_MAP[target.stage];
      if (!move) return prev;
      if (target.stage === 'pending' && !prev.isOnline) {
        notify('Go Online before accepting new orders.');
        return prev;
      }
      const nowIso = new Date().toISOString();
      const orders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        const isDelivered = move.to === 'delivered';
        const actualMins = isDelivered
          ? Math.max(10, Math.round((o.estimatedMins || 20) - 1 + Math.random() * 3))
          : o.actualMins;
        return {
          ...o,
          stage: move.to,
          arrivedAt: move.to === 'arrived' ? nowIso : o.arrivedAt,
          deliveredAt: isDelivered ? nowIso : o.deliveredAt,
          actualMins,
          paymentStatus: isDelivered ? 'paid' : o.paymentStatus,
          rating: isDelivered ? o.rating ?? 4.9 : o.rating,
          timeline: [...(o.timeline ?? []), { label: move.log, time: nowIso }],
        };
      });
      notify(
        move.to === 'delivered'
          ? `${orderId} delivered! Earnings & metrics updated.`
          : `${orderId} → ${STAGE_LABELS[move.to]}`
      );
      return { ...prev, orders };
    });
  };

  const handleCancelOrder = (orderId) => {
    setState((prev) => {
      const nowIso = new Date().toISOString();
      const orders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              stage: 'cancelled',
              timeline: [...(o.timeline ?? []), { label: 'Rejected / cancelled', time: nowIso }],
            }
          : o
      );
      notify(`${orderId} moved to history`);
      return {
        ...prev,
        rejectedCount: prev.rejectedCount + 1,
        orders,
      };
    });
  };

  const handleResetDemo = () => {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    setResetArmed(false);
    const fresh = createSeedData();
    setState(fresh);
    setSelectedOrderId('ORD-8489');
    setDrawerOpen(false);
    notify('Demo shift reset to initial data');
  };

  const handleSelectCard = (orderId) => {
    setSelectedOrderId(orderId);
    if (window.innerWidth < 960) {
      setDrawerOpen(true);
    }
  };

  const navItems = [
    { id: 'orders', label: 'Orders', count: summary.active.length + summary.pending.length, Icon: IconOrders },
    { id: 'earnings', label: 'Earnings', count: null, Icon: IconWallet },
    { id: 'metrics', label: 'Metrics', count: null, Icon: IconMetrics },
  ];

  const bonusGoal = summary.nextTier?.minOrders ?? DAILY_TARGET_ORDERS;
  const bonusPct = Math.min(100, Math.round((summary.delivered.length / bonusGoal) * 100));

  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - summary.targetPct / 100);

  return (
    <div className="app-shell">
      {/* Top Sticky Header */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-group">
            <div className="brand-mark">
              <IconBike />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 className="brand-title">
                FleetPulse <span className="brand-dot" aria-hidden="true" />
              </h1>
              <p className="brand-sub">Tanmay Dey · Salt Lake &amp; New Town</p>
            </div>
          </div>

          <div className="header-controls">
            <button
              type="button"
              className={`online-toggle ${state.isOnline ? 'is-online' : 'is-offline'}`}
              onClick={handleToggleOnline}
              aria-pressed={state.isOnline}
            >
              <span className="status-dot" aria-hidden="true" />
              <span>{state.isOnline ? 'Online' : 'Offline'}</span>
            </button>

            <button
              type="button"
              className={`btn-reset ${resetArmed ? 'armed' : ''}`}
              onClick={handleResetDemo}
            >
              {resetArmed ? 'Confirm Reset' : 'Reset Demo'}
            </button>
          </div>
        </div>
      </header>

      <div className="workspace">
        {/* Desktop Sidebar Navigation */}
        <aside className="desktop-nav" aria-label="Dashboard sections">
          {navItems.map(({ id, label, count, Icon }) => (
            <button
              key={id}
              type="button"
              className={`side-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <span className="side-btn-left">
                <Icon />
                <span>{label}</span>
              </span>
              {count !== null ? (
                <span className="side-count tabular">{count}</span>
              ) : null}
            </button>
          ))}

          {/* Compact Read-Only Shift Snapshot (desktop sidebar only) */}
          <div className="shift-snapshot" aria-label="Shift snapshot">
            <div className="snapshot-head">
              <span>Shift Snapshot</span>
              <span
                className={`snapshot-status ${state.isOnline ? 'online' : 'offline'}`}
              >
                <span className="status-dot" aria-hidden="true" />
                {state.isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            <div className="snapshot-row">
              <span>COD Cash-in-Hand</span>
              <strong className="gold">{formatINR(summary.codCashInHand)}</strong>
            </div>
            <span className="snapshot-sub tabular">
              {summary.codDeliveredCount} delivered COD trip
              {summary.codDeliveredCount === 1 ? '' : 's'}
            </span>
            <div className="snapshot-row" style={{ marginTop: 2 }}>
              <span>Daily Target</span>
              <strong>
                {summary.targetPct}% ({summary.delivered.length}/{DAILY_TARGET_ORDERS})
              </strong>
            </div>
            <div className="progress-track" style={{ height: 6 }}>
              <div
                className="progress-fill emerald"
                style={{ width: `${summary.targetPct}%` }}
              />
            </div>
          </div>
        </aside>

        <main className="main-area">
          {/* Rider Cockpit Hero Strip */}
          <section className="cockpit-strip" aria-label="Daily shift summary">
            <div>
              <div className="cockpit-payout-label">Today&apos;s Live Payout</div>
              <p className="cockpit-payout-value tabular">{formatINR(summary.totalPayout)}</p>
              <span className="cockpit-zone">
                <IconPin /> Salt Lake · New Town Zone
              </span>
            </div>

            <div className="cockpit-progress-wrap">
              <div className="progress-meta">
                <span>
                  {summary.nextTier
                    ? `${summary.nextTier.minOrders - summary.delivered.length} more for ${formatINR(summary.nextTier.bonus)} bonus`
                    : 'All daily bonus tiers unlocked!'}
                </span>
                <span className="tabular">
                  {summary.delivered.length}/{bonusGoal} orders
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${bonusPct}%` }} />
              </div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>
                Includes {formatINR(summary.baseFare)} fare · {formatINR(summary.tips)} tips · {formatINR(summary.incentiveBonus)} bonus
              </div>
            </div>

            <div className="cockpit-counters">
              <div className="mini-counter">
                <strong className="tabular" style={{ color: '#fcd34d' }}>
                  {summary.pending.length}
                </strong>
                <span>Incoming</span>
              </div>
              <div className="mini-counter">
                <strong className="tabular" style={{ color: '#6ee7b7' }}>
                  {summary.active.length}
                </strong>
                <span>Active</span>
              </div>
              <div className="mini-counter">
                <strong className="tabular" style={{ color: '#7dd3fc' }}>
                  {summary.delivered.length}
                </strong>
                <span>Done</span>
              </div>
            </div>
          </section>

          {!state.isOnline ? (
            <div className="offline-banner" role="alert">
              <span>Shift is paused (Offline). Active trips stay completable; go Online to accept incoming orders.</span>
              <button
                type="button"
                className="pill pill-emerald"
                onClick={handleToggleOnline}
                style={{ minHeight: 34, padding: '0 12px', cursor: 'pointer' }}
              >
                Go Online
              </button>
            </div>
          ) : null}

          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' ? (
            <>
              <div className="segmented-bar" role="tablist" aria-label="Order queue filter">
                <button
                  type="button"
                  role="tab"
                  aria-selected={queueFilter === 'live'}
                  className={`seg-btn ${queueFilter === 'live' ? 'active' : ''}`}
                  onClick={() => setQueueFilter('live')}
                >
                  Live Queue ({summary.active.length + summary.pending.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={queueFilter === 'completed'}
                  className={`seg-btn ${queueFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setQueueFilter('completed')}
                >
                  Completed ({summary.delivered.length + summary.cancelled.length})
                </button>
              </div>

              <div className="orders-layout">
                <div className="queue-column">
                  {queueFilter === 'live' ? (
                    summary.active.length === 0 && summary.pending.length === 0 ? (
                      <div className="empty-box">
                        All live orders are completed! Check Earnings &amp; Metrics or tap Reset Demo.
                      </div>
                    ) : (
                      <>
                        {summary.active.length > 0 ? (
                          <div className="group-label">
                            <span>Active Trips</span>
                            <span className="tabular">{summary.active.length}</span>
                          </div>
                        ) : null}
                        {summary.active.map((order) => {
                          const idx = STAGE_SEQUENCE.indexOf(order.stage);
                          return (
                            <button
                              key={order.id}
                              type="button"
                              className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                              onClick={() => handleSelectCard(order.id)}
                            >
                              <span className={`order-card-accent accent-${order.stage}`} />
                              <div className="order-top">
                                <div className="badge-row">
                                  <span className={stageBadgeClass(order.stage)}>
                                    {STAGE_LABELS[order.stage]}
                                  </span>
                                  <span
                                    className={
                                      order.paymentMethod === 'cod'
                                        ? 'pay-badge pay-badge-cod'
                                        : 'pay-badge'
                                    }
                                  >
                                    {order.paymentMethod.toUpperCase()}
                                  </span>
                                </div>
                                <span className="tabular" style={{ fontSize: 11, color: '#9ca3af' }}>
                                  {order.distanceKm} km · ~{order.estimatedMins}m
                                </span>
                              </div>
                              <div className="order-mid">
                                <div className="order-meta">
                                  <h3 className="order-rest">{order.restaurantName}</h3>
                                  <p className="order-sub">{order.dropoffAddress}</p>
                                </div>
                                <div className="order-payout">
                                  <strong className="tabular">
                                    {formatINR(order.baseFare + order.tip)}
                                  </strong>
                                  <span className="tabular">#{order.id}</span>
                                </div>
                              </div>
                              <div className="seg-progress" aria-hidden="true">
                                {STAGE_SEQUENCE.map((s, i) => (
                                  <span
                                    key={s}
                                    className={`seg-step ${
                                      i <= idx ? `done-${order.stage}` : ''
                                    }`}
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}

                        {summary.pending.length > 0 ? (
                          <div className="group-label" style={{ marginTop: 6 }}>
                            <span>Incoming Requests</span>
                            <span className="tabular">{summary.pending.length}</span>
                          </div>
                        ) : null}
                        {summary.pending.map((order) => (
                          <button
                            key={order.id}
                            type="button"
                            className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                            onClick={() => handleSelectCard(order.id)}
                          >
                            <span className="order-card-accent accent-pending" />
                            <div className="order-top">
                              <div className="badge-row">
                                <span className="pill pill-amber">Pending</span>
                                <span
                                  className={
                                    order.paymentMethod === 'cod'
                                      ? 'pay-badge pay-badge-cod'
                                      : 'pay-badge'
                                  }
                                >
                                  {order.paymentMethod.toUpperCase()}
                                </span>
                              </div>
                              <span className="tabular" style={{ fontSize: 11, color: '#9ca3af' }}>
                                {order.distanceKm} km · ~{order.estimatedMins}m
                              </span>
                            </div>
                            <div className="order-mid">
                              <div className="order-meta">
                                <h3 className="order-rest">{order.restaurantName}</h3>
                                <p className="order-sub">{order.pickupAddress}</p>
                              </div>
                              <div className="order-payout">
                                <strong className="tabular">
                                  {formatINR(order.baseFare + order.tip)}
                                </strong>
                                <span>#{order.id}</span>
                              </div>
                            </div>
                            <div className="seg-progress" aria-hidden="true">
                              {STAGE_SEQUENCE.map((s, i) => (
                                <span
                                  key={s}
                                  className={`seg-step ${i === 0 ? 'pending' : ''}`}
                                />
                              ))}
                            </div>
                          </button>
                        ))}
                      </>
                    )
                  ) : summary.delivered.length === 0 && summary.cancelled.length === 0 ? (
                    <div className="empty-box">No completed or cancelled trips yet.</div>
                  ) : (
                    [...summary.delivered, ...summary.cancelled].map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        className="receipt-row"
                        onClick={() => handleSelectCard(order.id)}
                      >
                        <div className="order-meta">
                          <h3 className="order-rest">{order.restaurantName}</h3>
                          <p className="order-sub tabular">
                            #{order.id} · {formatTime(order.deliveredAt || order.createdAt)} ·{' '}
                            {order.stage === 'cancelled'
                              ? 'Cancelled'
                              : order.rating
                                ? `★ ${order.rating.toFixed(1)}`
                                : 'Delivered'}
                          </p>
                        </div>
                        <div className="order-payout">
                          <strong className="tabular">
                            {order.stage === 'cancelled'
                              ? '—'
                              : formatINR(order.baseFare + order.tip)}
                          </strong>
                          <span className={stageBadgeClass(order.stage)}>
                            {order.stage === 'cancelled' ? 'Cancelled' : 'Paid'}
                          </span>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {/* Desktop Sticky Order Inspector */}
                <div className="inspector-desktop">
                  <OrderInspector
                    order={selectedOrder}
                    isOnline={state.isOnline}
                    nowMs={nowMs}
                    onAdvance={handleAdvanceOrder}
                    onCancel={handleCancelOrder}
                    onNotify={notify}
                  />
                </div>
              </div>
            </>
          ) : null}

          {/* TAB 2: EARNINGS */}
          {activeTab === 'earnings' ? (
            <>
              <section className="card">
                <div className="card-title">
                  <span>Daily Payout Breakdown</span>
                  <span className={summary.deltaPct >= 0 ? 'pill pill-emerald' : 'pill pill-crimson'}>
                    {summary.deltaPct >= 0 ? '+' : ''}
                    {summary.deltaPct}% vs yesterday
                  </span>
                </div>
                <div className="stats-grid">
                  <div className="stat-tile">
                    <span>Base Fare</span>
                    <strong className="tabular">{formatINR(summary.baseFare)}</strong>
                    <small>{summary.delivered.length} trips completed</small>
                  </div>
                  <div className="stat-tile">
                    <span>Customer Tips</span>
                    <strong className="tabular" style={{ color: '#6ee7b7' }}>
                      {formatINR(summary.tips)}
                    </strong>
                    <small>100% goes to partner</small>
                  </div>
                  <div className="stat-tile">
                    <span>Incentive Bonus</span>
                    <strong className="tabular" style={{ color: '#fcd34d' }}>
                      {formatINR(summary.incentiveBonus)}
                    </strong>
                    <small>{summary.currentTier?.label ?? 'Hit 4 orders to unlock'}</small>
                  </div>
                  <div className="stat-tile">
                    <span>Cash vs Digital</span>
                    <strong className="tabular">{formatINR(summary.cashCollected)}</strong>
                    <small>Digital: {formatINR(summary.digitalCollected)}</small>
                  </div>
                </div>
              </section>

              <section className="card">
                <div className="card-title">
                  <span>Weekly Earnings Trend</span>
                  <span className="tabular" style={{ fontSize: 12, color: '#9ca3af' }}>
                    Today highlighted
                  </span>
                </div>
                <div className="chart-wrap">
                  {weeklyChart.map((d) => {
                    const heightPct = Math.max(8, Math.round((d.payout / maxWeeklyPayout) * 100));
                    return (
                      <div key={d.day} className="bar-col">
                        <span className="bar-val tabular">₹{d.payout}</span>
                        <div
                          className={`bar-fill ${d.isToday ? 'today' : ''}`}
                          style={{ height: `${heightPct}%` }}
                          title={`${d.day}: ${formatINR(d.payout)}`}
                        />
                        <span className={`bar-day ${d.isToday ? 'today' : ''}`}>{d.day}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="card">
                <h2 className="card-title">Incentive Milestones</h2>
                <div className="tier-list">
                  {INCENTIVE_TIERS.map((tier) => {
                    const unlocked = summary.delivered.length >= tier.minOrders;
                    return (
                      <div key={tier.id} className={`tier-row ${unlocked ? 'unlocked' : ''}`}>
                        <div>
                          <strong>{tier.label}</strong>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>
                            Complete {tier.minOrders} orders today
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong className="tabular" style={{ display: 'block', fontSize: 16 }}>
                            +{formatINR(tier.bonus)}
                          </strong>
                          <span className={unlocked ? 'pill pill-emerald' : 'pill pill-muted'}>
                            {unlocked ? 'Unlocked' : `${tier.minOrders - summary.delivered.length} left`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="card">
                <h2 className="card-title">Payout Ledger</h2>
                <div className="queue-column">
                  {summary.delivered.map((order) => (
                    <div key={order.id} className="receipt-row">
                      <div className="order-meta">
                        <h3 className="order-rest">{order.restaurantName}</h3>
                        <p className="order-sub tabular">
                          #{order.id} · {formatTime(order.deliveredAt)} · {order.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                      <strong className="tabular">{formatINR(order.baseFare + order.tip)}</strong>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : null}

          {/* TAB 3: METRICS */}
          {activeTab === 'metrics' ? (
            <>
              <section className="card metrics-hero">
                <div className="ring-wrap">
                  <svg width="156" height="156" viewBox="0 0 156 156" aria-label="Daily target ring">
                    <circle
                      cx="78"
                      cy="78"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.09)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="78"
                      cy="78"
                      r={ringRadius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 78 78)"
                      style={{ transition: 'stroke-dashoffset 0.45s ease' }}
                    />
                  </svg>
                  <div className="ring-center">
                    <strong className="tabular">
                      {summary.delivered.length}/{DAILY_TARGET_ORDERS}
                    </strong>
                    <span className="tabular">{summary.targetPct}% goal</span>
                  </div>
                </div>
                <div>
                  <span className="pill pill-emerald">
                    {summary.currentTier ? `${summary.currentTier.label} Partner` : 'Active Partner'}
                  </span>
                  <h2 style={{ margin: '10px 0 6px', fontSize: 22 }}>
                    Shift Performance Overview
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: '#9ca3af', maxWidth: 420 }}>
                    Every KPI updates live the moment you accept, arrive, pick up, or complete an order in the Orders tab.
                  </p>
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-tile">
                  <span>Completed Orders</span>
                  <strong className="tabular">{summary.delivered.length}</strong>
                  <small>{summary.totalDistanceKm} km covered</small>
                </div>
                <div className="stat-tile">
                  <span>On-Time Rate</span>
                  <strong className="tabular" style={{ color: '#6ee7b7' }}>
                    {summary.onTimeRate}%
                  </strong>
                  <small>Within ETA + 2 min</small>
                </div>
                <div className="stat-tile">
                  <span>Acceptance Rate</span>
                  <strong className="tabular">{summary.acceptanceRate}%</strong>
                  <small>{state.rejectedCount} rejected today</small>
                </div>
                <div className="stat-tile">
                  <span>Avg Rating</span>
                  <strong className="tabular" style={{ color: '#fcd34d' }}>
                    ★ {summary.avgRating}
                  </strong>
                  <small>From completed trips</small>
                </div>
              </section>

              <section className="card">
                <h2 className="card-title">Zone &amp; Wait Summary</h2>
                <div className="stats-grid">
                  <div className="stat-tile">
                    <span>Avg Delivery Time</span>
                    <strong className="tabular">{summary.avgDeliveryMins} min</strong>
                    <small>Zone avg: 22 min</small>
                  </div>
                  <div className="stat-tile">
                    <span>Active Zone</span>
                    <strong style={{ fontSize: 16 }}>Salt Lake</strong>
                    <small>New Town corridor</small>
                  </div>
                </div>
              </section>
            </>
          ) : null}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Mobile / Tablet Slide-Up Order Drawer */}
      {drawerOpen && selectedOrder ? (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Order details drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-handle" />
            <OrderInspector
              order={selectedOrder}
              isOnline={state.isOnline}
              nowMs={nowMs}
              onAdvance={handleAdvanceOrder}
              onCancel={handleCancelOrder}
              onNotify={notify}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
