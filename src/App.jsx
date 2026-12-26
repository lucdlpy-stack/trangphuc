// Trang phục biểu diễn Dương Khiêm - Realtime Dynamic Date Overdue Alert & Cloud Sync
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BarChart3,
  Search,
  Plus,
  CheckCircle,
  AlertTriangle,
  Clock,
  Printer,
  Calendar,
  Phone,
  User,
  MapPin,
  Camera,
  Trash2,
  X,
  CreditCard,
  Edit,
  Eye,
  ChevronRight,
  FolderPlus,
  ArrowRight,
  Download,
  Wifi,
  WifiOff,
  Lock,
  Unlock,
  KeyRound,
  ShieldCheck,
  RotateCcw,
  Layers,
  Inbox,
  Image as ImageIcon,
  Tag,
  Calculator,
  Truck,
  Check,
  RefreshCw,
  Palette,
  FileSpreadsheet
} from 'lucide-react';

import { db } from './firebase';
import { doc, onSnapshot, setDoc, collection, deleteDoc, runTransaction, getDocFromServer } from 'firebase/firestore';
import { THEME_CATALOG, resolveRealtimeTheme, SeasonalAmbientLayer, LogoBotanicalBackdrop } from './themeEngine';
import TaxReportModal from './components/TaxReportModal';

// --- HÀM LẤY NGÀY THỰC TẾ CHUẨN MÚI GIỜ ĐỊA PHƯƠNG (YYYY-MM-DD) ---
const getLocalTodayStr = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Hàm cộng thêm số ngày từ một chuỗi YYYY-MM-DD
const addDaysToDateStr = (dateStr, daysToAdd) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + daysToAdd);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Định dạng hiển thị YYYY-MM-DD sang DD/MM/YYYY cho dễ nhìn
const formatDisplayDate = (dateStr) => {
  if (!dateStr || !dateStr.includes('-')) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
};

// --- LOGO SVG VÁY DẠ HỘI ÁNH KIM HOÀNG GIA ---
const RoyalDressLogo = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 500 500" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFE259" />
        <stop offset="50%" stopColor="#FFA751" />
        <stop offset="100%" stopColor="#D4AF37" />
      </linearGradient>
      <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF2A3" />
        <stop offset="70%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#AA771C" />
      </radialGradient>
    </defs>
    <path
      d="M250 50 C235 50 225 65 225 80 C225 95 238 102 245 110 L250 120"
      stroke="url(#goldGradient)"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M170 160 L250 120 L330 160"
      stroke="url(#goldGradient)"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="250" cy="175" r="7" fill="url(#goldGradient)" />
    <circle cx="230" cy="168" r="6" fill="url(#goldGradient)" />
    <circle cx="270" cy="168" r="6" fill="url(#goldGradient)" />
    <circle cx="212" cy="160" r="5" fill="url(#goldGradient)" />
    <circle cx="288" cy="160" r="5" fill="url(#goldGradient)" />
    <path
      d="M165 175 C190 190 230 190 250 220 C270 190 310 190 335 175 C350 215 325 290 280 300 C270 302 230 302 220 300 C175 290 150 215 165 175 Z"
      fill="url(#goldGlow)"
    />
    <path
      d="M220 300 C180 340 140 400 120 460 C180 470 230 465 250 465 C270 465 320 470 380 460 C360 400 320 340 280 300 Z"
      fill="url(#goldGradient)"
    />
    <path d="M250 305 Q250 380 250 465" stroke="#946300" strokeWidth="5" opacity="0.6" strokeLinecap="round" />
    <path d="M235 305 Q210 385 190 462" stroke="#946300" strokeWidth="5" opacity="0.6" strokeLinecap="round" />
    <path d="M265 305 Q290 385 310 462" stroke="#946300" strokeWidth="5" opacity="0.6" strokeLinecap="round" />
  </svg>
);

// --- CHỮ KÝ DƯƠNG THỊ MINH KHIÊM ---
const SignatureSVG = ({ className = "h-14" }) => (
  <svg viewBox="0 0 450 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M 40 85 C 20 65 35 48 85 52 C 145 56 168 85 160 120 C 148 155 110 150 96 110 C 90 92 125 100 135 72 C 142 55 125 65 102 122 M 102 122 L 130 92 M 130 92 L 140 115 L 152 90 L 165 110 L 175 92 L 190 102 M 190 102 L 210 85 L 215 100 L 235 88 L 260 92 L 380 98 M 145 130 L 400 132"
      stroke="#1e3a8a"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.9"
    />
  </svg>
);

// --- NÚT XÓA LÙI MÃ PIN ---
const BackspaceIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
    <line x1="18" y1="9" x2="12" y2="15" />
    <line x1="12" y1="9" x2="18" y2="15" />
  </svg>
);

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&auto=format&fit=crop&q=60';
const INITIAL_CATEGORIES = ['Áo dài nữ', 'Áo dài nam', 'Đồ Tây Nguyên', 'Cổ phục Việt', 'Đạo cụ biểu diễn'];
const INITIAL_COSTUMES = [];
const INITIAL_ORDERS = [];

export default function App() {
  // --- NGÀY HÔM NAY THỰC TẾ (TỰ ĐỘNG CẬP NHẬT THEO THỜI GIAN THỰC) ---
  const [todayStr, setTodayStr] = useState(() => getLocalTodayStr());

  useEffect(() => {
    // Tự động kiểm tra lại ngày mỗi phút (phòng trường hợp mở máy qua nửa đêm)
    const timer = setInterval(() => {
      const current = getLocalTodayStr();
      setTodayStr(prev => (prev !== current ? current : prev));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const currentMonthPrefix = useMemo(() => todayStr.slice(0, 7), [todayStr]);
  const currentYearPrefix = useMemo(() => todayStr.slice(0, 4), [todayStr]);

  // --- CHỦ ĐỀ GIAO DIỆN ĐỘNG 4 MÙA & SỰ KIỆN THỜI GIAN THỰC (CHỈ LƯU TRÊN MÁY, KHÔNG ĐỤNG FIREBASE) ---
  const [manualThemeId, setManualThemeId] = useState(() => {
    try {
      return localStorage.getItem('dk_theme_override') || 'auto';
    } catch {
      return 'auto';
    }
  });
  const [showThemeModal, setShowThemeModal] = useState(false);

  const handleSelectTheme = useCallback((nextId) => {
    setManualThemeId(nextId);
    try {
      if (nextId === 'auto') {
        localStorage.removeItem('dk_theme_override');
      } else {
        localStorage.setItem('dk_theme_override', nextId);
      }
    } catch {}
  }, []);

  const themeContext = useMemo(
    () => resolveRealtimeTheme(todayStr, manualThemeId),
    [todayStr, manualThemeId]
  );
  const { theme: activeTheme, autoThemeId, lunarStr } = themeContext;

  // --- MÃ PIN 6 SỐ SIÊU NHẠY ---
  const [appPin, setAppPin] = useState(() => localStorage.getItem('dk_app_pin') || '260899');
  const appPinRef = useRef(appPin);
  useEffect(() => {
    appPinRef.current = appPin;
  }, [appPin]);

  const [isUnlocked, setIsUnlocked] = useState(() => sessionStorage.getItem('dk_session_unlocked') === 'true');
  const [enteredPin, setEnteredPin] = useState('');
  const enteredPinRef = useRef('');
  useEffect(() => {
    enteredPinRef.current = enteredPin;
  }, [enteredPin]);

  const [pinError, setPinError] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [oldPinInput, setOldPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');

  // --- STATE DỮ LIỆU ---
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('dk_categories');
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [costumes, setCostumes] = useState(() => {
    try {
      const saved = localStorage.getItem('dk_costumes');
      return saved ? JSON.parse(saved) : INITIAL_COSTUMES;
    } catch {
      return INITIAL_COSTUMES;
    }
  });

  const [costumeImagesMap, setCostumeImagesMap] = useState({});

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('dk_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [trashOrders, setTrashOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('dk_trash_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [failedSyncCount, setFailedSyncCount] = useState(0);
  const [lastSyncError, setLastSyncError] = useState('');
  const [isSavingCostume, setIsSavingCostume] = useState(false);
  const [orderNotice, setOrderNotice] = useState(null);
  const orderNoticeTimerRef = useRef(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashStartDate, setDashStartDate] = useState('');
  const [dashEndDate, setDashEndDate] = useState('');

  const [ordersSubTab, setOrdersSubTab] = useState('active');

  const [orderFilter, setOrderFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');

  const [selectedCostumeCategory, setSelectedCostumeCategory] = useState('Tất cả');

  // Modals
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [detailOrderId, setDetailOrderId] = useState(null);
  const [returnModalOrderId, setReturnModalOrderId] = useState(null);

  const detailOrder = useMemo(
    () => (detailOrderId ? orders.find(o => o.id === detailOrderId) || null : null),
    [orders, detailOrderId]
  );

  const returnModalOrder = useMemo(
    () => (returnModalOrderId ? orders.find(o => o.id === returnModalOrderId) || null : null),
    [orders, returnModalOrderId]
  );

  const setDetailOrder = useCallback((orderOrNull) => {
    setDetailOrderId(orderOrNull ? (typeof orderOrNull === 'string' ? orderOrNull : orderOrNull.id) : null);
  }, []);

  const [showCostumeModal, setShowCostumeModal] = useState(false);
  const [editingCostume, setEditingCostume] = useState(null);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [viewInvoiceOrder, setViewInvoiceOrder] = useState(null);
  const [showTaxReportModal, setShowTaxReportModal] = useState(false);

  // Thống kê Doanh thu
  const [statsDrilldown, setStatsDrilldown] = useState('all');
  const [statsDateFilter, setStatsDateFilter] = useState('all');
  const [customStatsDate, setCustomStatsDate] = useState(() => getLocalTodayStr());

  // Autocomplete khách
  const [suggestedCustomers, setSuggestedCustomers] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Form Đơn hàng
  const [orderForm, setOrderForm] = useState(() => {
    const today = getLocalTodayStr();
    return {
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      rentDate: today,
      returnDate: addDaysToDateStr(today, 2),
      subTotal: 0,
      discountAmount: '',
      totalRentPrice: '',
      depositAmount: '',
      paidAmount: '',
      notes: '',
      selectedItems: {}
    };
  });
  const [modalCategoryTab, setModalCategoryTab] = useState(categories[0] || 'Áo dài nữ');

  // Form Kho & Camera / Thư viện
  const [costumeForm, setCostumeForm] = useState({
    name: '',
    category: categories[0] || 'Áo dài nữ',
    totalQty: 10,
    size: 'Freesize',
    image: ''
  });
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  // Dọn dẹp thùng rác quá 30 ngày
  const cleanExpiredTrash = (trashList) => {
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return trashList.filter(item => {
      if (!item.deletedAt) return true;
      const deletedTime = new Date(item.deletedAt).getTime();
      return (now - deletedTime) < THIRTY_DAYS_MS;
    });
  };

  const safeSetLocalStorage = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn(`LocalStorage đầy cho khóa ${key}, dữ liệu vẫn được lưu trên Firebase Cloud.`);
    }
  };

  // Lưu tham chiếu dữ liệu mới nhất để đồng bộ đa thiết bị không bao giờ bị đè dữ liệu cũ
  const stateRef = useRef({ categories, costumes, orders, trashOrders, appPin });
  useEffect(() => {
    stateRef.current = { categories, costumes, orders, trashOrders, appPin };
  }, [categories, costumes, orders, trashOrders, appPin]);

  const queuedMutationsRef = useRef([]);
  const isSyncWorkerRunningRef = useRef(false);
  const inFlightTransactionRef = useRef(false);
  const batchTimerRef = useRef(null);
  const offloadedImageIdsRef = useRef(new Set());
  const hasTriggeredAutoOffloadRef = useRef(false);
  const PENDING_OPS_KEY = 'dk_pending_ops';

  const showOrderNotice = useCallback((text, tone = 'info', durationMs = 3500) => {
    if (orderNoticeTimerRef.current) {
      clearTimeout(orderNoticeTimerRef.current);
      orderNoticeTimerRef.current = null;
    }
    setOrderNotice({ text, tone });
    if (durationMs > 0) {
      orderNoticeTimerRef.current = setTimeout(() => {
        orderNoticeTimerRef.current = null;
        setOrderNotice(null);
      }, durationMs);
    }
  }, []);

  // Thực thi lại một thao tác đã tuần tự hóa (dùng cả khi khôi phục hàng đợi sau khi tải lại trang)
  const applySerializedOp = useCallback((serverData, op) => {
    if (!op || !op.type) return {};
    const curOrders = Array.isArray(serverData.orders) ? serverData.orders : [];
    const curTrash = Array.isArray(serverData.trashOrders) ? serverData.trashOrders : [];

    switch (op.type) {
      case 'create_order': {
        const order = op.order;
        if (!order || !order.id) return {};
        const sameById = curOrders.find(o => o.id === order.id);
        if (sameById) {
          // Đã tồn tại đúng đơn này rồi (thử lại sau mất mạng) -> bỏ qua an toàn để không nhân đôi
          if (sameById.customerPhone === order.customerPhone && sameById.rentDate === order.rentDate && sameById.customerName === order.customerName) {
            return {};
          }
          // Trùng mã DH với một đơn khác trên server -> tự cấp mã mới duy nhất thay vì làm mất đơn!
          const usedIds = new Set([...curOrders.map(o => o.id), ...curTrash.map(o => o.id)]);
          let uniqueId = `DH-${Date.now().toString().slice(-5)}${Math.floor(Math.random() * 10)}`;
          while (usedIds.has(uniqueId)) {
            uniqueId = `DH-${Math.floor(100000 + Math.random() * 899999)}`;
          }
          return { orders: [{ ...order, id: uniqueId }, ...curOrders] };
        }
        return { orders: [order, ...curOrders] };
      }
      case 'update_order': {
        const { targetId, fields, baseItems } = op;
        return {
          orders: curOrders.map(o => {
            if (o.id !== targetId) return o;
            let newStatus = o.status;
            if (o.status === 'returned_debt' && fields.paidAmount >= fields.totalRentPrice) {
              newStatus = 'returned';
            }
            const preservedItems = baseItems.map(bi => {
              const existing = (o.items || []).find(old => old.costumeId === bi.costumeId);
              return existing && existing.isReturned ? { ...bi, isReturned: true } : bi;
            });
            return { ...o, ...fields, items: preservedItems, status: newStatus };
          })
        };
      }
      case 'trash_order': {
        const target = curOrders.find(o => o.id === op.orderId);
        if (!target) return {};
        return {
          orders: curOrders.filter(o => o.id !== op.orderId),
          trashOrders: [{ ...target, deletedAt: op.deletedAt }, ...curTrash.filter(t => t.id !== op.orderId)]
        };
      }
      case 'restore_order': {
        const target = curTrash.find(o => o.id === op.orderId);
        if (!target) return {};
        const { deletedAt, ...originalOrder } = target;
        return {
          trashOrders: curTrash.filter(o => o.id !== op.orderId),
          orders: curOrders.some(o => o.id === op.orderId) ? curOrders : [originalOrder, ...curOrders]
        };
      }
      case 'delete_order_perm':
        return { trashOrders: curTrash.filter(o => o.id !== op.orderId) };
      case 'update_return_date':
        return { orders: curOrders.map(o => o.id === op.orderId ? { ...o, returnDate: op.newDate } : o) };
      case 'toggle_delivered':
        return { orders: curOrders.map(o => o.id === op.orderId ? { ...o, isDelivered: op.isDelivered } : o) };
      case 'toggle_return_item':
        return {
          orders: curOrders.map(o => {
            if (o.id !== op.orderId) return o;
            const nextItems = (o.items || []).map((it, idx) =>
              idx === op.itemIndex ? { ...it, isReturned: op.isReturned } : it
            );
            return { ...o, items: nextItems };
          })
        };
      case 'toggle_all_return_items':
        return {
          orders: curOrders.map(o => {
            if (o.id !== op.orderId) return o;
            const nextItems = (o.items || []).map(it => ({ ...it, isReturned: op.isReturned }));
            return { ...o, items: nextItems };
          })
        };
      case 'complete_return_order':
        return {
          orders: curOrders.map(o => {
            if (o.id !== op.orderId) return o;
            const nextPaid = op.payDebtToo ? (Number(o.totalRentPrice) || 0) : (Number(o.paidAmount) || 0);
            const debt = (Number(o.totalRentPrice) || 0) - nextPaid;
            const nextItems = (o.items || []).map(it => ({ ...it, isReturned: true }));
            return { ...o, items: nextItems, paidAmount: nextPaid, status: debt > 0 ? 'returned_debt' : 'returned' };
          })
        };
      case 'pay_debt':
        return {
          orders: curOrders.map(o => o.id === op.orderId ? { ...o, paidAmount: o.totalRentPrice, status: 'returned' } : o)
        };
      default:
        return {};
    }
  }, []);

  const readPersistedOps = useCallback(() => {
    try {
      const raw = localStorage.getItem(PENDING_OPS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const savePersistedOps = useCallback((ops) => {
    try {
      if (!ops || ops.length === 0) {
        localStorage.removeItem(PENDING_OPS_KEY);
      } else {
        localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(ops));
      }
    } catch {}
  }, []);

  const persistPendingQueueSnapshot = useCallback(() => {
    const ops = queuedMutationsRef.current
      .filter(item => item && item.op)
      .map(item => item.op);
    savePersistedOps(ops);
  }, [savePersistedOps]);

  // Loại bỏ giá trị undefined sâu để Firestore không bao giờ từ chối gói ghi (invalid-argument)
  const stripUndefinedDeep = useCallback((value) => {
    if (Array.isArray(value)) {
      return value.map(item => stripUndefinedDeep(item));
    }
    if (value && typeof value === 'object') {
      const cleaned = {};
      for (const [k, v] of Object.entries(value)) {
        if (v !== undefined) {
          cleaned[k] = stripUndefinedDeep(v);
        }
      }
      return cleaned;
    }
    return value;
  }, []);

  const applyServerDataToLocal = useCallback((data) => {
    if (!data) return;
    if (Array.isArray(data.categories)) {
      stateRef.current.categories = data.categories;
      setCategories(prev => JSON.stringify(prev) !== JSON.stringify(data.categories) ? data.categories : prev);
      safeSetLocalStorage('dk_categories', data.categories);
    }
    if (Array.isArray(data.costumes)) {
      stateRef.current.costumes = data.costumes;
      setCostumes(prev => JSON.stringify(prev) !== JSON.stringify(data.costumes) ? data.costumes : prev);
      safeSetLocalStorage('dk_costumes', data.costumes);
    }
    if (Array.isArray(data.orders)) {
      stateRef.current.orders = data.orders;
      setOrders(prev => JSON.stringify(prev) !== JSON.stringify(data.orders) ? data.orders : prev);
      safeSetLocalStorage('dk_orders', data.orders);
    }
    if (Array.isArray(data.trashOrders)) {
      const cleaned = cleanExpiredTrash(data.trashOrders);
      stateRef.current.trashOrders = cleaned;
      setTrashOrders(prev => JSON.stringify(prev) !== JSON.stringify(cleaned) ? cleaned : prev);
      safeSetLocalStorage('dk_trash_orders', cleaned);
    }
    if (data.appPin) {
      stateRef.current.appPin = data.appPin;
      appPinRef.current = data.appPin;
      setAppPin(prev => {
        if (prev !== data.appPin) {
          try { localStorage.setItem('dk_app_pin', data.appPin); } catch {}
          return data.appPin;
        }
        return prev;
      });
    }
  }, []);

  // Tách an toàn các ảnh base64 cũ đang nằm trong main_data sang kho ảnh duong_khiem_images (tránh vượt giới hạn 1MB của Firestore)
  // Cam kết: CHỈ rút gọn link ảnh trong main_data SAU KHI đã lưu thành công 100% ảnh gốc vào duong_khiem_images/{id}
  const offloadInlineBase64Images = useCallback(async (costumesList) => {
    if (!Array.isArray(costumesList)) return 0;
    const targets = costumesList.filter(
      c => c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && !offloadedImageIdsRef.current.has(c.id)
    );
    if (targets.length === 0) return 0;

    const savedMap = {};
    const CHUNK_SIZE = 4;

    for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
      const chunk = targets.slice(i, i + CHUNK_SIZE);
      await Promise.all(
        chunk.map(async (c) => {
          try {
            await setDoc(
              doc(db, 'duong_khiem_images', c.id),
              {
                image: c.image,
                updatedAt: new Date().toISOString()
              },
              { merge: true }
            );
            offloadedImageIdsRef.current.add(c.id);
            savedMap[c.id] = c.image;
          } catch (err) {
            console.warn(`Chưa tách được ảnh mẫu ${c.id} sang kho ảnh riêng:`, err);
          }
        })
      );
    }

    const savedCount = Object.keys(savedMap).length;
    if (savedCount > 0) {
      setCostumeImagesMap(prev => ({ ...prev, ...savedMap }));
    }
    return savedCount;
  }, []);

  // Giới hạn thời gian chờ mỗi lần gọi Transaction để không bao giờ bị xoay tròn vô hạn khi mạng 4G/5G bị treo kết nối
  const runTransactionWithTimeout = useCallback((txFn, timeoutMs = 20000) => {
    let timerId = null;
    inFlightTransactionRef.current = true;
    const txPromise = runTransaction(db, txFn).finally(() => {
      inFlightTransactionRef.current = false;
    });
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        const timeoutErr = new Error('Kết nối máy chủ quá thời gian chờ');
        timeoutErr.code = 'deadline-exceeded';
        reject(timeoutErr);
      }, timeoutMs);
    });

    return Promise.race([txPromise, timeoutPromise]).finally(() => {
      if (timerId) clearTimeout(timerId);
    });
  }, []);

  // Thực thi gộp hàng loạt thay đổi trong 1 giao dịch nguyên tử (Atomic Batch Transaction) + tự động tách ảnh quá tải 1MB + thử lại thông minh
  const executeBatchTransactionWithRetry = useCallback(async (mutationsBatch) => {
    const storeDocRef = doc(db, 'duong_khiem_shop', 'main_data');
    const retryDelays = [0, 500, 1500, 3000];
    let lastError = null;
    let extraOffloadAttempts = 0;

    // Kiểm tra trước trên máy: nếu còn ảnh base64 cũ nằm trong main_data thì tách ngay sang duong_khiem_images
    if (Array.isArray(stateRef.current.costumes)) {
      const hasLocalInline = stateRef.current.costumes.some(
        c => c && typeof c.image === 'string' && c.image.startsWith('data:image') && !offloadedImageIdsRef.current.has(c.id)
      );
      if (hasLocalInline) {
        await offloadInlineBase64Images(stateRef.current.costumes);
      }
    }

    for (let attempt = 0; attempt < retryDelays.length; attempt++) {
      if (retryDelays[attempt] > 0) {
        await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
      }

      try {
        const mergedData = await runTransactionWithTimeout(async (transaction) => {
          const snap = await transaction.get(storeDocRef);
          const serverRaw = snap.exists() ? snap.data() : stateRef.current;

          const serverCostumes = Array.isArray(serverRaw.costumes) ? serverRaw.costumes : INITIAL_COSTUMES;

          // Kiểm tra trên server còn ảnh base64 nào chưa được xác nhận lưu sang duong_khiem_images không
          const unoffloadedInline = serverCostumes.filter(
            c => c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && !offloadedImageIdsRef.current.has(c.id)
          );
          if (unoffloadedInline.length > 0) {
            const signal = new Error('Cần tách ảnh cũ sang kho ảnh riêng trước khi lưu');
            signal.__needsImageOffload = true;
            signal.costumes = serverCostumes;
            throw signal;
          }

          let costumesSlimmed = false;
          const slimmedCostumes = serverCostumes.map(c => {
            if (c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && offloadedImageIdsRef.current.has(c.id)) {
              costumesSlimmed = true;
              return { ...c, image: DEFAULT_IMAGE };
            }
            return c;
          });

          const normalized = {
            categories: Array.isArray(serverRaw.categories) ? serverRaw.categories : INITIAL_CATEGORIES,
            costumes: slimmedCostumes,
            orders: Array.isArray(serverRaw.orders) ? serverRaw.orders : INITIAL_ORDERS,
            trashOrders: Array.isArray(serverRaw.trashOrders) ? serverRaw.trashOrders : [],
            appPin: serverRaw.appPin || appPinRef.current || '260899'
          };

          let workingState = { ...normalized };
          const combinedPatch = {};

          if (costumesSlimmed) {
            combinedPatch.costumes = slimmedCostumes;
          }

          for (const mutateDoc of mutationsBatch) {
            const patch = mutateDoc(workingState);
            if (patch && typeof patch === 'object' && Object.keys(patch).length > 0) {
              Object.assign(combinedPatch, patch);
              workingState = { ...workingState, ...patch };
            }
          }

          // Đảm bảo danh sách trang phục ghi lên main_data không bao giờ chứa ảnh base64 đã tách
          if (Array.isArray(combinedPatch.costumes)) {
            combinedPatch.costumes = combinedPatch.costumes.map(c =>
              c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && offloadedImageIdsRef.current.has(c.id)
                ? { ...c, image: DEFAULT_IMAGE }
                : c
            );
            workingState.costumes = combinedPatch.costumes;
          }

          if (Object.keys(combinedPatch).length === 0) {
            return workingState;
          }

          const payload = stripUndefinedDeep({
            ...combinedPatch,
            updatedAt: new Date().toISOString()
          });

          if (snap.exists()) {
            transaction.set(storeDocRef, payload, { merge: true });
          } else {
            transaction.set(storeDocRef, stripUndefinedDeep({ ...normalized, ...payload }), { merge: true });
          }

          return { ...workingState, updatedAt: payload.updatedAt };
        }, 20000);

        setIsCloudSynced(true);
        return { ok: true, mergedData };
      } catch (err) {
        if (err && err.__needsImageOffload && extraOffloadAttempts < 2) {
          extraOffloadAttempts += 1;
          const saved = await offloadInlineBase64Images(err.costumes);
          if (saved > 0) {
            attempt -= 1; // Không tính vào số lần thử lại lỗi mạng
            continue;
          }
        }

        lastError = err;
        console.warn(`Lần đồng bộ Cloud thứ ${attempt + 1} chưa thành công:`, err);

        // Nếu là lỗi quyền hoặc lỗi dữ liệu không thể khắc phục bằng thử lại mạng thì dừng sớm
        const errCode = err?.code || '';
        if (errCode === 'permission-denied' || errCode === 'invalid-argument') {
          break;
        }
        // Tránh bắn thêm giao dịch chồng chéo khi giao dịch trước chưa kịp đóng trên SDK
        if (inFlightTransactionRef.current) {
          await new Promise(resolve => setTimeout(resolve, 1200));
        }
      }
    }

    setIsCloudSynced(false);
    return { ok: false, error: lastError };
  }, [offloadInlineBase64Images, runTransactionWithTimeout, stripUndefinedDeep]);

  // Worker xử lý hàng đợi FIFO: gộp các thao tác bấm nhanh thành 1 giao dịch gọn nhẹ, tự động dừng khi mất mạng và giữ nguyên thứ tự
  const runSyncWorker = useCallback(async () => {
    if (isSyncWorkerRunningRef.current) return;
    if (queuedMutationsRef.current.length === 0) return;

    isSyncWorkerRunningRef.current = true;
    setFailedSyncCount(0);
    setLastSyncError('');
    setPendingSyncCount(queuedMutationsRef.current.length);

    try {
      while (queuedMutationsRef.current.length > 0) {
        const batchItems = queuedMutationsRef.current.slice();
        setPendingSyncCount(queuedMutationsRef.current.length);

        const res = await executeBatchTransactionWithRetry(batchItems.map(item => item.fn));

        if (res.ok) {
          queuedMutationsRef.current.splice(0, batchItems.length);
          persistPendingQueueSnapshot();
          batchItems.forEach(item => {
            if (item.resolve) {
              item.resolve(true);
              item.resolve = null;
            }
          });
          setPendingSyncCount(queuedMutationsRef.current.length);
          setFailedSyncCount(0);
          setLastSyncError('');
          setIsCloudSynced(true);

          if (queuedMutationsRef.current.length === 0 && res.mergedData) {
            applyServerDataToLocal(res.mergedData);
          }
        } else {
          // Giữ nguyên các thao tác ở đầu hàng đợi + trong localStorage để không mất đơn khi tải lại trang
          persistPendingQueueSnapshot();
          batchItems.forEach(item => {
            if (item.resolve) {
              item.resolve(false);
              item.resolve = null;
            }
          });
          setPendingSyncCount(0);
          setFailedSyncCount(queuedMutationsRef.current.length);

          const rawMsg = res.error?.message || '';
          const rawCode = res.error?.code || '';
          if (rawCode === 'invalid-argument' && rawMsg.toLowerCase().includes('size')) {
            setLastSyncError('Dữ liệu đang tối ưu dung lượng ảnh. Nhấn để thử lại ngay.');
          } else if (rawCode === 'permission-denied') {
            setLastSyncError('Không có quyền ghi dữ liệu trên Firebase.');
          } else {
            setLastSyncError('Mạng chập chờn hoặc mất kết nối. Đơn vẫn được giữ trên máy — nhấn để lưu lại lên Cloud.');
          }
          break;
        }
      }
    } finally {
      isSyncWorkerRunningRef.current = false;
      if (queuedMutationsRef.current.length === 0) {
        setPendingSyncCount(0);
      }
    }
  }, [applyServerDataToLocal, executeBatchTransactionWithRetry, persistPendingQueueSnapshot]);

  // Đẩy lại các thao tác đang chờ ngay khi có mạng hoặc khi người dùng nhấn Thử lại
  const flushFailedMutations = useCallback(() => {
    if (batchTimerRef.current) {
      clearTimeout(batchTimerRef.current);
      batchTimerRef.current = null;
    }
    return runSyncWorker();
  }, [runSyncWorker]);

  // Hàm ghi dữ liệu chuẩn FIFO + Optimistic 0ms + Lưu an toàn vào localStorage (chống mất đơn khi tắt/tải lại trang)
  const commitCloudMutation = useCallback((mutateDoc, options = {}) => {
    const { persistOp = null, immediate = false } = options || {};

    // 1. Áp dụng ngay lập tức lên giao diện & LocalStorage (0ms)
    const currentSnapshot = { ...stateRef.current };
    const optimisticPatch = mutateDoc(currentSnapshot);
    if (optimisticPatch) {
      applyServerDataToLocal({ ...currentSnapshot, ...optimisticPatch });
    }

    // 2. Xếp vào hàng đợi FIFO & lưu bản sao an toàn vào localStorage cho tới khi Firebase xác nhận
    return new Promise((resolve) => {
      queuedMutationsRef.current.push({ fn: mutateDoc, op: persistOp, resolve });
      persistPendingQueueSnapshot();
      setFailedSyncCount(0);
      setLastSyncError('');
      setPendingSyncCount(queuedMutationsRef.current.length);

      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
        batchTimerRef.current = null;
      }

      if (immediate) {
        runSyncWorker();
      } else {
        batchTimerRef.current = setTimeout(() => {
          batchTimerRef.current = null;
          runSyncWorker();
        }, 60);
      }
    });
  }, [applyServerDataToLocal, persistPendingQueueSnapshot, runSyncWorker]);

  // ==================== ĐỒNG BỘ THỜI GIAN THỰC FIREBASE (ĐA THIẾT BỊ AN TOÀN TUYỆT ĐỐI) ====================
  useEffect(() => {
    let unsubMain = null;
    let unsubImages = null;

    // Khôi phục mọi thao tác đơn hàng chưa kịp đồng bộ từ lần mở trước (nếu có)
    const savedPendingOps = readPersistedOps();
    if (savedPendingOps.length > 0 && queuedMutationsRef.current.length === 0) {
      savedPendingOps.forEach((op) => {
        const fn = (serverData) => applySerializedOp(serverData, op);
        const optimistic = fn({ ...stateRef.current });
        if (optimistic && Object.keys(optimistic).length > 0) {
          applyServerDataToLocal({ ...stateRef.current, ...optimistic });
        }
        queuedMutationsRef.current.push({ fn, op, resolve: null });
      });
      setPendingSyncCount(queuedMutationsRef.current.length);
      flushFailedMutations();
    }

    try {
      const storeDocRef = doc(db, 'duong_khiem_shop', 'main_data');
      unsubMain = onSnapshot(
        storeDocRef,
        { includeMetadataChanges: false },
        (snapshot) => {
          // Bỏ qua bản tin đến giữa lúc máy này đang có thao tác chờ lưu để không bao giờ nhảy ngược UI
          if (queuedMutationsRef.current.length > 0 || isSyncWorkerRunningRef.current) return;

          if (snapshot.exists()) {
            const data = snapshot.data();
            applyServerDataToLocal(data);
            setIsCloudSynced(true);

            // Tự động tách thầm lặng các ảnh base64 cũ còn nằm trong main_data sang duong_khiem_images để giải phóng giới hạn 1MB của Firebase
            if (
              !hasTriggeredAutoOffloadRef.current &&
              Array.isArray(data.costumes) &&
              data.costumes.some(c => c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image'))
            ) {
              hasTriggeredAutoOffloadRef.current = true;
              (async () => {
                await offloadInlineBase64Images(data.costumes);
                const hasConfirmedInline = data.costumes.some(
                  c => c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && offloadedImageIdsRef.current.has(c.id)
                );
                if (hasConfirmedInline) {
                  commitCloudMutation((serverData) => ({
                    costumes: serverData.costumes.map(c =>
                      c && c.id && typeof c.image === 'string' && c.image.startsWith('data:image') && offloadedImageIdsRef.current.has(c.id)
                        ? { ...c, image: DEFAULT_IMAGE }
                        : c
                    )
                  }));
                } else {
                  hasTriggeredAutoOffloadRef.current = false;
                }
              })();
            }
          } else if (!snapshot.metadata.fromCache) {
            setDoc(storeDocRef, {
              categories: INITIAL_CATEGORIES,
              costumes: INITIAL_COSTUMES,
              orders: INITIAL_ORDERS,
              trashOrders: [],
              appPin: '260899',
              updatedAt: new Date().toISOString()
            });
            setIsCloudSynced(true);
          }
        },
        (error) => {
          console.warn("Lỗi lắng nghe Firebase:", error);
          setIsCloudSynced(false);
        }
      );

      const imagesColRef = collection(db, 'duong_khiem_images');
      unsubImages = onSnapshot(
        imagesColRef,
        { includeMetadataChanges: false },
        (querySnapshot) => {
          const imgMap = {};
          querySnapshot.forEach((docSnap) => {
            const d = docSnap.data();
            if (d && d.image) {
              imgMap[docSnap.id] = d.image;
              offloadedImageIdsRef.current.add(docSnap.id);
            }
          });
          setCostumeImagesMap(prev => {
            const prevKeys = Object.keys(prev);
            const newKeys = Object.keys(imgMap);
            if (prevKeys.length === newKeys.length && prevKeys.every(k => prev[k] === imgMap[k])) {
              return prev;
            }
            return { ...prev, ...imgMap };
          });
        },
        (err) => {
          console.warn("Lỗi lắng nghe kho ảnh:", err);
        }
      );
    } catch (e) {
      console.warn("Lỗi kết nối Firebase:", e);
      setIsCloudSynced(false);
    }

    // Tự động đồng bộ lại khi có mạng trở lại hoặc khi mở lại tab trên điện thoại sau lúc tắt màn hình
    const handleOnline = () => {
      if (queuedMutationsRef.current.length > 0) {
        flushFailedMutations();
      }
    };

    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        if (queuedMutationsRef.current.length > 0) {
          flushFailedMutations();
        } else if (!isSyncWorkerRunningRef.current) {
          try {
            const freshSnap = await getDocFromServer(doc(db, 'duong_khiem_shop', 'main_data'));
            if (freshSnap.exists() && queuedMutationsRef.current.length === 0 && !isSyncWorkerRunningRef.current) {
              applyServerDataToLocal(freshSnap.data());
              setIsCloudSynced(true);
            }
          } catch {}
        }
      }
    };

    const handleBeforeUnload = (e) => {
      if (queuedMutationsRef.current.length > 0 || isSyncWorkerRunningRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      if (orderNoticeTimerRef.current) {
        clearTimeout(orderNoticeTimerRef.current);
        orderNoticeTimerRef.current = null;
      }
      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
        batchTimerRef.current = null;
      }
      persistPendingQueueSnapshot();
      if (unsubMain) unsubMain();
      if (unsubImages) unsubImages();
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [applySerializedOp, applyServerDataToLocal, commitCloudMutation, flushFailedMutations, offloadInlineBase64Images, persistPendingQueueSnapshot, readPersistedOps]);

  // --- XỬ LÝ MÃ PIN 6 SỐ SIÊU TỐC, KHÔNG ĐỘ TRỄ ---
  const handlePinKeyPress = useCallback((digit) => {
    setPinError(false);
    const current = enteredPinRef.current;
    if (current.length >= 6) return;
    const nextPin = current + digit;
    enteredPinRef.current = nextPin;
    setEnteredPin(nextPin);

    if (nextPin.length === 6) {
      if (nextPin === appPinRef.current) {
        sessionStorage.setItem('dk_session_unlocked', 'true');
        setIsUnlocked(true);
        enteredPinRef.current = '';
        setEnteredPin('');
      } else {
        setPinError(true);
        setTimeout(() => {
          enteredPinRef.current = '';
          setEnteredPin('');
          setPinError(false);
        }, 300);
      }
    }
  }, []);

  const handlePinDelete = useCallback(() => {
    setPinError(false);
    const next = enteredPinRef.current.slice(0, -1);
    enteredPinRef.current = next;
    setEnteredPin(next);
  }, []);

  // Lắng nghe bàn phím máy tính để nhập số tức thì không cần click chuột
  useEffect(() => {
    if (isUnlocked) return;
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handlePinKeyPress(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handlePinDelete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isUnlocked, handlePinKeyPress, handlePinDelete]);

  const handleLockApp = () => {
    setIsUnlocked(false);
    sessionStorage.removeItem('dk_session_unlocked');
    enteredPinRef.current = '';
    setEnteredPin('');
  };

  const handleChangePin = (e) => {
    e.preventDefault();
    if (oldPinInput !== appPin) {
      alert("Mã PIN hiện tại không đúng!");
      return;
    }
    if (newPinInput.length !== 6 || !/^\d{6}$/.test(newPinInput)) {
      alert("Mã PIN mới phải gồm đúng 6 chữ số!");
      return;
    }
    const nextPin = newPinInput;
    commitCloudMutation(() => ({ appPin: nextPin }));
    alert("Đổi mã PIN 6 số thành công!");
    setShowChangePinModal(false);
    setOldPinInput('');
    setNewPinInput('');
  };

  // TÍNH TỒN KHO (HÔM NAY - tự động trừ các mẫu đã được tick trả lẻ)
  const inventoryStats = useMemo(() => {
    const rentedMap = {};
    orders.forEach(order => {
      if (order.status === 'renting') {
        if (order.rentDate <= todayStr) {
          order.items.forEach(item => {
            if (!item.isReturned) {
              rentedMap[item.costumeId] = (rentedMap[item.costumeId] || 0) + Number(item.quantity);
            }
          });
        }
      }
    });

    return costumes.map(c => {
      const rentedQty = rentedMap[c.id] || 0;
      const availableQty = Math.max(0, c.totalQty - rentedQty);
      const resolvedImage = costumeImagesMap[c.id] || c.image || DEFAULT_IMAGE;
      return {
        ...c,
        image: resolvedImage,
        rentedQty,
        availableQty
      };
    });
  }, [costumes, orders, costumeImagesMap, todayStr]);

  // HÀM KIỂM TRA TỒN KHO & XUNG ĐỘT TRONG KHOẢNG THỜI GIAN THUÊ (CHO MODAL TẠO/SỬA ĐƠN)
  const getModalItemAvailability = useCallback((costumeId) => {
    const costume = costumes.find(c => c.id === costumeId);
    if (!costume) return { totalQty: 0, rentedQty: 0, availableQty: 0, conflicts: [] };

    const rentStart = orderForm.rentDate;
    const rentEnd = orderForm.returnDate;

    let rentedQty = 0;
    const conflicts = [];

    orders.forEach(order => {
      if (editingOrderId && order.id === editingOrderId) return;
      if (order.status !== 'renting') return;

      const overlap = !(order.returnDate < rentStart || order.rentDate > rentEnd);
      if (overlap) {
        const foundItem = order.items.find(i => i.costumeId === costumeId && !i.isReturned);
        if (foundItem) {
          const q = Number(foundItem.quantity) || 0;
          rentedQty += q;
          conflicts.push({
            orderId: order.id,
            customerName: order.customerName,
            phone: order.customerPhone,
            rentDate: order.rentDate,
            returnDate: order.returnDate,
            quantity: q
          });
        }
      }
    });

    const totalQty = Number(costume.totalQty) || 0;
    const availableQty = Math.max(0, totalQty - rentedQty);
    return { totalQty, rentedQty, availableQty, conflicts };
  }, [costumes, orders, orderForm.rentDate, orderForm.returnDate, editingOrderId]);

  const pastCustomers = useMemo(() => {
    const map = new Map();
    orders.forEach(o => {
      if (o.customerPhone && !map.has(o.customerPhone)) {
        map.set(o.customerPhone, {
          name: o.customerName,
          phone: o.customerPhone,
          address: o.customerAddress
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  // --- KIỂM TRA QUÁ HẠN CHUẨN XÁC THEO NGÀY THỰC TẾ HIỆN TẠI ---
  const isOrderOverdue = useCallback((order) => {
    if (!order || order.status !== 'renting' || !order.returnDate) return false;
    return order.returnDate.trim() < todayStr;
  }, [todayStr]);

  // Kiểm tra đơn đến hạn trả ngay trong ngày hôm nay
  const isOrderDueToday = useCallback((order) => {
    if (!order || order.status !== 'renting' || !order.returnDate) return false;
    return order.returnDate.trim() === todayStr;
  }, [todayStr]);

  // Tính số ngày đã trễ hạn
  const getOverdueDaysCount = useCallback((returnDateStr) => {
    if (!returnDateStr) return 0;
    const [ry, rm, rd] = returnDateStr.split('-').map(Number);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const rDate = new Date(ry, rm - 1, rd);
    const tDate = new Date(ty, tm - 1, td);
    const diff = Math.round((tDate - rDate) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [todayStr]);

  const formatVND = (amount) => {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
  };

  const formatInputNumber = (val) => {
    if (!val) return '';
    const raw = String(val).replace(/\D/g, '');
    return raw ? new Intl.NumberFormat('vi-VN').format(Number(raw)) : '';
  };

  const parseInputNumber = (val) => {
    if (!val) return 0;
    return Number(String(val).replace(/\D/g, '')) || 0;
  };

  const handleCustomerNameChange = (text) => {
    setOrderForm(prev => ({ ...prev, customerName: text }));
    if (text.trim().length > 0) {
      const filtered = pastCustomers.filter(c =>
        c.name.toLowerCase().includes(text.toLowerCase()) ||
        c.phone.includes(text)
      );
      setSuggestedCustomers(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestedCustomer = (c) => {
    setOrderForm(prev => ({
      ...prev,
      customerName: c.name,
      customerPhone: c.phone,
      customerAddress: c.address
    }));
    setShowSuggestions(false);
  };

  // --- TÍNH TOÁN TIỀN TỰ ĐỘNG ---
  const recalculateTotals = (selectedItemsObj, discountStr) => {
    let subTotal = 0;
    Object.values(selectedItemsObj).forEach(it => {
      const q = Number(it.quantity) || 0;
      const p = Number(it.unitPrice) || 0;
      subTotal += q * p;
    });

    const discount = parseInputNumber(discountStr);
    const finalTotal = Math.max(0, subTotal - discount);
    return { subTotal, finalTotal };
  };

  const handleItemQtyChange = (costumeId, delta) => {
    setOrderForm(prev => {
      const current = prev.selectedItems[costumeId] || { quantity: 0, unitPrice: 0 };
      const nextQty = Math.max(0, current.quantity + delta);
      const updated = { ...prev.selectedItems };

      if (nextQty <= 0) {
        delete updated[costumeId];
      } else {
        updated[costumeId] = {
          quantity: nextQty,
          unitPrice: current.unitPrice || 0
        };
      }

      const { subTotal, finalTotal } = recalculateTotals(updated, prev.discountAmount);
      return {
        ...prev,
        selectedItems: updated,
        subTotal,
        totalRentPrice: String(finalTotal)
      };
    });
  };

  const handleItemUnitPriceChange = (costumeId, priceRaw) => {
    const unitPrice = parseInputNumber(priceRaw);
    setOrderForm(prev => {
      const current = prev.selectedItems[costumeId] || { quantity: 1, unitPrice: 0 };
      const updated = {
        ...prev.selectedItems,
        [costumeId]: {
          ...current,
          unitPrice
        }
      };

      const { subTotal, finalTotal } = recalculateTotals(updated, prev.discountAmount);
      return {
        ...prev,
        selectedItems: updated,
        subTotal,
        totalRentPrice: String(finalTotal)
      };
    });
  };

  const handleRemoveSelectedItem = (costumeId) => {
    setOrderForm(prev => {
      const updated = { ...prev.selectedItems };
      delete updated[costumeId];
      const { subTotal, finalTotal } = recalculateTotals(updated, prev.discountAmount);
      return {
        ...prev,
        selectedItems: updated,
        subTotal,
        totalRentPrice: String(finalTotal)
      };
    });
  };

  const handleDiscountChange = (discountRaw) => {
    setOrderForm(prev => {
      const discount = parseInputNumber(discountRaw);
      const finalTotal = Math.max(0, prev.subTotal - discount);
      return {
        ...prev,
        discountAmount: discountRaw,
        totalRentPrice: String(finalTotal)
      };
    });
  };

  const handleOpenCreateOrder = () => {
    const today = getLocalTodayStr();
    setTodayStr(today);
    setEditingOrderId(null);
    setOrderForm({
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      rentDate: today,
      returnDate: addDaysToDateStr(today, 2),
      subTotal: 0,
      discountAmount: '',
      totalRentPrice: '',
      depositAmount: '',
      paidAmount: '',
      notes: '',
      selectedItems: {}
    });
    setModalCategoryTab(categories[0] || 'Áo dài nữ');
    setShowOrderModal(true);
  };

  const handleOpenEditOrder = (order) => {
    setEditingOrderId(order.id);
    const selectedMap = {};
    let subTotal = 0;

    order.items.forEach(it => {
      const q = Number(it.quantity) || 1;
      const p = Number(it.unitPrice) || 0;
      selectedMap[it.costumeId] = { quantity: q, unitPrice: p };
      subTotal += q * p;
    });

    const disc = order.discountAmount ? String(order.discountAmount) : '';

    setOrderForm({
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress || '',
      rentDate: order.rentDate,
      returnDate: order.returnDate,
      subTotal: subTotal || Number(order.totalRentPrice) || 0,
      discountAmount: disc,
      totalRentPrice: String(order.totalRentPrice || 0),
      depositAmount: String(order.depositAmount || 0),
      paidAmount: String(order.paidAmount || 0),
      notes: order.notes || '',
      selectedItems: selectedMap
    });
    setModalCategoryTab(categories[0] || 'Áo dài nữ');
    setShowOrderModal(true);
  };

  const handleSaveOrder = (e) => {
    e.preventDefault();
    const itemIds = Object.keys(orderForm.selectedItems);
    if (itemIds.length === 0) {
      alert('Vui lòng chọn ít nhất 1 trang phục hoặc đạo cụ!');
      return;
    }

    const baseItems = itemIds.map(id => {
      const c = costumes.find(x => x.id === id);
      const it = orderForm.selectedItems[id];
      const q = Number(it.quantity) || 1;
      const p = Number(it.unitPrice) || 0;
      return {
        costumeId: id,
        costumeName: c ? c.name : 'Trang phục',
        quantity: q,
        unitPrice: p,
        itemTotal: q * p
      };
    });

    const totalRent = parseInputNumber(orderForm.totalRentPrice);
    const paid = parseInputNumber(orderForm.paidAmount);
    const discount = parseInputNumber(orderForm.discountAmount);
    const deposit = parseInputNumber(orderForm.depositAmount);
    const customerName = orderForm.customerName.trim();
    const customerPhone = orderForm.customerPhone.trim();
    const customerAddress = orderForm.customerAddress.trim();
    const rentDate = orderForm.rentDate;
    const returnDate = orderForm.returnDate;
    const subTotal = orderForm.subTotal;
    const notes = orderForm.notes.trim();

    if (editingOrderId) {
      const targetId = editingOrderId;
      const fields = {
        customerName,
        customerPhone,
        customerAddress,
        rentDate,
        returnDate,
        subTotal,
        discountAmount: discount,
        totalRentPrice: totalRent,
        depositAmount: deposit,
        paidAmount: paid,
        notes
      };
      const op = { type: 'update_order', targetId, fields, baseItems };
      showOrderNotice(`Đang lưu thay đổi đơn #${targetId}...`, 'info', 0);
      commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
        persistOp: op,
        immediate: true
      }).then((ok) => {
        if (ok) {
          showOrderNotice(`Đã lưu thay đổi đơn #${targetId} lên Cloud`, 'success', 3000);
        } else {
          showOrderNotice(`Chưa lưu được đơn #${targetId} — đã giữ tạm trên máy`, 'error', 5500);
        }
      });
    } else {
      const existingIds = new Set([
        ...stateRef.current.orders.map(o => o.id),
        ...stateRef.current.trashOrders.map(o => o.id)
      ]);
      let newId = `DH-${Date.now().toString().slice(-5)}${Math.floor(Math.random() * 10)}`;
      while (existingIds.has(newId)) {
        newId = `DH-${Math.floor(100000 + Math.random() * 899999)}`;
      }

      const newOrder = {
        id: newId,
        customerName,
        customerPhone,
        customerAddress,
        items: baseItems,
        rentDate,
        returnDate,
        subTotal,
        discountAmount: discount,
        totalRentPrice: totalRent,
        depositAmount: deposit,
        paidAmount: paid,
        status: 'renting',
        notes
      };

      const op = { type: 'create_order', order: newOrder };
      showOrderNotice(`Đang tạo & đồng bộ đơn #${newId}...`, 'info', 0);
      commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
        persistOp: op,
        immediate: true
      }).then((ok) => {
        if (ok) {
          showOrderNotice(`Đã lưu đơn #${newId} (${customerName}) lên Firebase`, 'success', 3500);
        } else {
          showOrderNotice(`Mạng yếu: đơn #${newId} đang giữ an toàn trên máy, nhấn Thử lại để đồng bộ`, 'error', 6500);
        }
      });

      // Chuyển ngay về danh sách Đơn Thuê và xóa lọc cũ để luôn nhìn thấy đơn vừa tạo ở đầu danh sách
      setActiveTab('orders');
      setOrdersSubTab('active');
      setOrderFilter('all');
      setSearchQuery('');
      setDateRangeStart('');
      setDateRangeEnd('');
    }

    setShowOrderModal(false);
  };

  // Thùng rác
  const handleMoveOrderToTrash = (orderId) => {
    const orderToDelete = stateRef.current.orders.find(o => o.id === orderId);
    if (!orderToDelete) return;

    if (window.confirm(`Chuyển đơn #${orderId} vào Thùng rác? (Lưu trữ an toàn 30 ngày trước khi xóa hẳn)`)) {
      const op = { type: 'trash_order', orderId, deletedAt: new Date().toISOString() };
      commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
        persistOp: op,
        immediate: true
      });

      if (detailOrderId === orderId) setDetailOrderId(null);
      if (returnModalOrderId === orderId) setReturnModalOrderId(null);
    }
  };

  const handleRestoreOrder = (orderId) => {
    const restoredItem = stateRef.current.trashOrders.find(o => o.id === orderId);
    if (!restoredItem) return;

    const op = { type: 'restore_order', orderId };
    commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
      persistOp: op,
      immediate: true
    });
    alert(`Đã khôi phục thành công đơn #${orderId}!`);
  };

  const handlePermanentDeleteOrder = (orderId) => {
    if (window.confirm(`CẢNH BÁO: Bạn có chắc chắn muốn XÓA VĨNH VIỄN đơn #${orderId}? Thao tác này không thể hoàn tác!`)) {
      const op = { type: 'delete_order_perm', orderId };
      commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
        persistOp: op,
        immediate: true
      });
    }
  };

  const handleUpdateDetailReturnDate = (newDate) => {
    if (!detailOrderId) return;
    const op = { type: 'update_return_date', orderId: detailOrderId, newDate };
    commitCloudMutation((serverData) => applySerializedOp(serverData, op), { persistOp: op });
  };

  const handleToggleDelivered = (orderId) => {
    const currentOrder = stateRef.current.orders.find(o => o.id === orderId);
    if (!currentOrder) return;
    const op = { type: 'toggle_delivered', orderId, isDelivered: !currentOrder.isDelivered };

    commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
      persistOp: op,
      immediate: true
    });
  };

  // Mở màn hình lớn kiểm tra & tick trả từng mẫu trang phục
  const handleOpenReturnModal = (orderId) => {
    setDetailOrderId(null);
    setReturnModalOrderId(orderId);
  };

  // Tick / bỏ tick xanh từng mẫu trang phục đã trả (lưu ngay lên Cloud, giữ nguyên trạng thái đang thuê nếu chưa trả đủ)
  const handleToggleReturnItem = (orderId, itemIndex) => {
    const currentOrder = stateRef.current.orders.find(o => o.id === orderId);
    if (!currentOrder || !Array.isArray(currentOrder.items) || !currentOrder.items[itemIndex]) return;
    const op = {
      type: 'toggle_return_item',
      orderId,
      itemIndex,
      isReturned: !currentOrder.items[itemIndex].isReturned
    };

    commitCloudMutation((serverData) => applySerializedOp(serverData, op), { persistOp: op });
  };

  // Tick / bỏ tick tất cả mẫu trang phục trong màn hình trả đồ
  const handleToggleAllReturnItems = (orderId, targetReturned) => {
    const op = { type: 'toggle_all_return_items', orderId, isReturned: targetReturned };
    commitCloudMutation((serverData) => applySerializedOp(serverData, op), { persistOp: op });
  };

  // Xác nhận hoàn tất trả đủ toàn bộ đơn hàng (từ màn hình trả đồ)
  const handleCompleteReturnOrder = (orderId, payDebtToo = false) => {
    const op = { type: 'complete_return_order', orderId, payDebtToo };
    commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
      persistOp: op,
      immediate: true
    });
    setReturnModalOrderId(null);
    if (detailOrderId === orderId) {
      setDetailOrderId(null);
    }
  };

  const handlePayRemainingDebt = (orderId) => {
    const op = { type: 'pay_debt', orderId };
    commitCloudMutation((serverData) => applySerializedOp(serverData, op), {
      persistOp: op,
      immediate: true
    });
    if (detailOrderId === orderId) {
      setDetailOrderId(null);
    }
  };

  const handleAdjustCostumeQty = (costumeId, delta) => {
    commitCloudMutation((serverData) => ({
      costumes: serverData.costumes.map(c => {
        if (c.id !== costumeId) return c;
        const nextQty = Math.max(0, (Number(c.totalQty) || 0) + delta);
        return { ...c, totalQty: nextQty };
      })
    }));
  };

  const handleDeleteCostume = async (costumeId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa mẫu trang phục này khỏi kho?")) {
      await commitCloudMutation((serverData) => ({
        costumes: serverData.costumes.filter(c => c.id !== costumeId)
      }));
      try {
        await deleteDoc(doc(db, 'duong_khiem_images', costumeId));
      } catch {}
    }
  };

  const handleSaveEditCostume = async (e) => {
    e.preventDefault();
    if (!editingCostume || !editingCostume.name.trim()) return;

    setIsSavingCostume(true);
    try {
      const targetId = editingCostume.id;
      const isBase64Image = editingCostume.image && editingCostume.image.startsWith('data:image');
      if (isBase64Image) {
        await setDoc(doc(db, 'duong_khiem_images', targetId), {
          image: editingCostume.image,
          updatedAt: new Date().toISOString()
        });
        setCostumeImagesMap(prev => ({ ...prev, [targetId]: editingCostume.image }));
      }

      const nextName = editingCostume.name.trim();
      const nextCategory = editingCostume.category;
      const nextSize = editingCostume.size.trim() || 'Freesize';
      const nextQty = Number(editingCostume.totalQty) || 1;
      const nextImage = isBase64Image ? DEFAULT_IMAGE : (editingCostume.image || DEFAULT_IMAGE);

      await commitCloudMutation((serverData) => ({
        costumes: serverData.costumes.map(c => {
          if (c.id !== targetId) return c;
          return {
            ...c,
            name: nextName,
            category: nextCategory,
            size: nextSize,
            totalQty: nextQty,
            image: nextImage
          };
        })
      }));
      setEditingCostume(null);
    } catch (err) {
      console.error("Lỗi cập nhật mẫu:", err);
      alert("Đã xảy ra lỗi khi lưu mẫu. Vui lòng thử lại!");
    } finally {
      setIsSavingCostume(false);
    }
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const catName = newCategoryName.trim();
    if (catName && !categories.includes(catName)) {
      commitCloudMutation((serverData) => ({
        categories: serverData.categories.includes(catName)
          ? serverData.categories
          : [...serverData.categories, catName]
      }));
      setNewCategoryName('');
      setShowCategoryModal(false);
    }
  };

  const compressImage = (imageSource, callback) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 300;
        let width = img.width || 300;
        let height = img.height || 300;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
        callback(compressedBase64);
      } catch (err) {
        console.warn("Lỗi nén ảnh:", err);
        callback(DEFAULT_IMAGE);
      }
    };
    img.onerror = () => {
      alert("Định dạng ảnh này không hỗ trợ. Vui lòng chọn ảnh JPEG hoặc PNG!");
    };
    img.src = imageSource;
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      alert("Không thể mở Camera. Vui lòng cấp quyền truy cập máy ảnh!");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const takePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, 300, 300);
    const compressed = canvas.toDataURL('image/jpeg', 0.5);
    setCostumeForm(prev => ({ ...prev, image: compressed }));
    stopCamera();
  };

  const handleImageFileChange = (e, isEditing = false) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && event.target.result) {
        compressImage(event.target.result, (compact) => {
          if (isEditing) {
            setEditingCostume(prev => ({ ...prev, image: compact }));
          } else {
            setCostumeForm(prev => ({ ...prev, image: compact }));
          }
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddCostume = async (e) => {
    e.preventDefault();
    if (!costumeForm.name.trim() || isSavingCostume) return;

    setIsSavingCostume(true);
    try {
      const newId = `C-${Date.now().toString().slice(-5)}`;
      const isBase64Image = costumeForm.image && costumeForm.image.startsWith('data:image');

      if (isBase64Image) {
        await setDoc(doc(db, 'duong_khiem_images', newId), {
          image: costumeForm.image,
          updatedAt: new Date().toISOString()
        });
        setCostumeImagesMap(prev => ({ ...prev, [newId]: costumeForm.image }));
      }

      const newCostume = {
        id: newId,
        name: costumeForm.name.trim(),
        category: costumeForm.category || categories[0] || 'Áo dài nữ',
        totalQty: Number(costumeForm.totalQty) || 1,
        size: costumeForm.size.trim() || 'Freesize',
        image: DEFAULT_IMAGE
      };

      await commitCloudMutation((serverData) => ({
        costumes: serverData.costumes.some(c => c.id === newCostume.id)
          ? serverData.costumes
          : [newCostume, ...serverData.costumes]
      }));

      setShowCostumeModal(false);
      setCostumeForm({
        name: '',
        category: categories[0] || 'Áo dài nữ',
        totalQty: 10,
        size: 'Freesize',
        image: ''
      });
    } catch (err) {
      console.error("Lỗi khi lưu mẫu mới:", err);
      alert("Không thể lưu mẫu mới. Vui lòng kiểm tra kết nối mạng!");
    } finally {
      setIsSavingCostume(false);
    }
  };

  // Lọc Dashboard
  const dashboardFilteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (dashStartDate && order.rentDate < dashStartDate) return false;
      if (dashEndDate && order.rentDate > dashEndDate) return false;
      return true;
    });
  }, [orders, dashStartDate, dashEndDate]);

  const dashboardStats = useMemo(() => {
    const renting = dashboardFilteredOrders.filter(o => o.status === 'renting' && !isOrderOverdue(o)).length;
    const overdue = dashboardFilteredOrders.filter(isOrderOverdue).length;
    const debt = dashboardFilteredOrders.filter(o => o.status === 'returned_debt').length;
    const completed = dashboardFilteredOrders.filter(o => o.status === 'returned').length;
    return { renting, overdue, debt, completed };
  }, [dashboardFilteredOrders, isOrderOverdue]);

  // Lọc Đơn thuê
  const filteredOrders = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return orders.filter(order => {
      if (!order) return false;
      const matchSearch =
        (order.customerName || '').toLowerCase().includes(q) ||
        (order.customerPhone || '').includes(searchQuery || '') ||
        (order.id || '').toLowerCase().includes(q);
      if (!matchSearch) return false;

      if (dateRangeStart && (order.rentDate || '') < dateRangeStart) return false;
      if (dateRangeEnd && (order.rentDate || '') > dateRangeEnd) return false;

      const overdue = isOrderOverdue(order);
      if (orderFilter === 'renting') return order.status === 'renting' && !overdue;
      if (orderFilter === 'overdue') return overdue;
      if (orderFilter === 'returned_debt') return order.status === 'returned_debt';
      if (orderFilter === 'returned') return order.status === 'returned';

      return true;
    });
  }, [orders, searchQuery, dateRangeStart, dateRangeEnd, orderFilter, isOrderOverdue]);

  // Thống kê Doanh thu
  const statsOrders = useMemo(() => {
    return orders.filter(order => {
      if (statsDateFilter === 'today') return order.rentDate === todayStr;
      if (statsDateFilter === 'this_month') return order.rentDate && order.rentDate.startsWith(currentMonthPrefix);
      if (statsDateFilter === 'custom') return order.rentDate === customStatsDate;
      return true;
    });
  }, [orders, statsDateFilter, customStatsDate, todayStr, currentMonthPrefix]);

  const statsTotals = useMemo(() => {
    let totalRevenue = 0;
    let totalPaid = 0;
    let totalDebt = 0;
    let totalDeposit = 0;

    statsOrders.forEach(order => {
      totalRevenue += Number(order.totalRentPrice) || 0;
      totalPaid += Number(order.paidAmount) || 0;
      const debt = Math.max(0, (Number(order.totalRentPrice) || 0) - (Number(order.paidAmount) || 0));
      totalDebt += debt;
      if (order.status === 'renting') {
        totalDeposit += Number(order.depositAmount) || 0;
      }
    });

    return { totalRevenue, totalPaid, totalDebt, totalDeposit };
  }, [statsOrders]);

  const monthlyRevenueData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => {
      const m = (i + 1).toString().padStart(2, '0');
      return { month: `T${i + 1}`, fullMonth: `${currentYearPrefix}-${m}`, total: 0, paid: 0 };
    });

    orders.forEach(order => {
      if (order.rentDate) {
        const ym = order.rentDate.slice(0, 7);
        const found = months.find(m => m.fullMonth === ym);
        if (found) {
          found.total += Number(order.totalRentPrice) || 0;
          found.paid += Number(order.paidAmount) || 0;
        }
      }
    });

    const maxVal = Math.max(...months.map(m => m.total), 1000000);
    return { months, maxVal };
  }, [orders, currentYearPrefix]);

  const drilldownOrders = useMemo(() => {
    if (statsDrilldown === 'paid') return statsOrders.filter(o => (o.paidAmount || 0) > 0);
    if (statsDrilldown === 'debt') return statsOrders.filter(o => ((o.totalRentPrice || 0) - (o.paidAmount || 0)) > 0);
    if (statsDrilldown === 'deposit') return statsOrders.filter(o => o.status === 'renting' && (o.depositAmount || 0) > 0);
    return statsOrders;
  }, [statsOrders, statsDrilldown]);

  // Danh sách món đã chọn trong Form đơn hàng
  const selectedCostumesList = useMemo(() => {
    return Object.keys(orderForm.selectedItems).map(id => {
      const c = inventoryStats.find(x => x.id === id);
      const it = orderForm.selectedItems[id];
      const q = Number(it.quantity) || 1;
      const p = Number(it.unitPrice) || 0;
      return {
        id,
        name: c ? c.name : 'Mẫu trang phục',
        image: c ? c.image : DEFAULT_IMAGE,
        category: c ? c.category : '',
        quantity: q,
        unitPrice: p,
        total: q * p
      };
    });
  }, [orderForm.selectedItems, inventoryStats]);

  // ==================== 1. MÀN HÌNH KHÓA MÃ PIN 6 SỐ (PHẢN HỒI TỨC THÌ + CHỦ ĐỀ ĐỘNG) ====================
  if (!isUnlocked) {
    return (
      <div
        className="min-h-screen text-slate-100 flex flex-col items-center justify-center p-4 select-none touch-manipulation relative overflow-hidden"
        style={{ background: '#0d3a49' }}
      >
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes seasonalFall {
                0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
                12% { opacity: 0.92; }
                88% { opacity: 0.85; }
                100% { transform: translate3d(var(--drift, 20px), 108vh, 0) rotate(260deg); opacity: 0; }
              }
              @keyframes seasonalRise {
                0% { transform: translate3d(0, 108vh, 0) scale(0.9); opacity: 0; }
                15% { opacity: 0.9; }
                85% { opacity: 0.8; }
                100% { transform: translate3d(var(--drift, 20px), -12vh, 0) scale(1.08); opacity: 0; }
              }
              @keyframes seasonalOrbFloat {
                0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
                50% { transform: translate3d(18px, -16px, 0) scale(1.08); }
              }
              .seasonal-particle-fall, .seasonal-particle-rise {
                position: absolute;
                top: 0;
                will-change: transform, opacity;
                pointer-events: none;
              }
              .seasonal-particle-fall { animation-name: seasonalFall; animation-timing-function: linear; animation-iteration-count: infinite; }
              .seasonal-particle-rise { animation-name: seasonalRise; animation-timing-function: linear; animation-iteration-count: infinite; }
              .seasonal-orb-a { animation: seasonalOrbFloat 11s ease-in-out infinite; }
              .seasonal-orb-b { animation: seasonalOrbFloat 14s ease-in-out infinite reverse; }
              @media (prefers-reduced-motion: reduce) {
                .seasonal-particle-fall, .seasonal-particle-rise, .seasonal-orb-a, .seasonal-orb-b { animation: none !important; opacity: 0.25; }
              }
            `
          }}
        />
        <LogoBotanicalBackdrop theme={activeTheme} variant="lock" />
        <SeasonalAmbientLayer theme={activeTheme} />

        <div className="w-full max-w-xs flex flex-col items-center space-y-5 relative z-10">
          <div
            className="w-24 h-24 rounded-2xl border-2 overflow-hidden shadow-2xl shrink-0"
            style={{
              borderColor: activeTheme.bannerBorder,
              boxShadow: `0 10px 30px ${activeTheme.cardGlow}, 0 0 0 1px rgba(251, 191, 36, 0.35)`
            }}
          >
            <img
              src="/assets/dk-logo-icon.jpg"
              alt="Logo Dương Khiêm"
              className="w-full h-full object-cover scale-[1.08]"
              decoding="async"
            />
          </div>

          <div className="text-center space-y-1.5">
            <div className="text-xs font-semibold text-slate-200/90 flex items-center justify-center gap-1.5">
              <span>{activeTheme.emoji}</span>
              <span>{activeTheme.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300/80">{lunarStr}</span>
            </div>
            <h1
              className="text-xl font-extrabold bg-clip-text text-transparent uppercase tracking-wider"
              style={{ backgroundImage: activeTheme.titleGradient }}
            >
              Dương Khiêm
            </h1>
            <p className="text-xs text-slate-300 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} /> Nhập mã PIN 6 số để mở khóa
            </p>
          </div>

          <div className="flex items-center gap-3 py-2">
            {[0, 1, 2, 3, 4, 5].map((index) => {
              const isFilled = enteredPin.length > index;
              return (
                <div
                  key={index}
                  className="w-3.5 h-3.5 rounded-full border-2"
                  style={
                    pinError
                      ? { backgroundColor: '#f43f5e', borderColor: '#f43f5e' }
                      : isFilled
                      ? { backgroundColor: activeTheme.accentColor, borderColor: activeTheme.accentColor, boxShadow: `0 0 10px ${activeTheme.accentColor}` }
                      : { borderColor: 'rgba(148,163,184,0.45)', backgroundColor: 'rgba(15,23,42,0.8)' }
                  }
                />
              );
            })}
          </div>

          {pinError && (
            <p className="text-xs font-semibold text-rose-400">
              Mã PIN không đúng, vui lòng thử lại!
            </p>
          )}

          <div className="grid grid-cols-3 gap-3 w-full pt-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                type="button"
                key={num}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handlePinKeyPress(String(num));
                }}
                className="h-14 rounded-2xl bg-slate-950/60 backdrop-blur-md active:bg-amber-400 active:text-slate-950 border border-amber-200/25 active:border-amber-400 text-xl font-bold text-slate-100 flex items-center justify-center touch-manipulation select-none transition-none shadow-lg"
              >
                {num}
              </button>
            ))}

            <div />

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handlePinKeyPress('0');
              }}
              className="h-14 rounded-2xl bg-slate-950/60 backdrop-blur-md active:bg-amber-400 active:text-slate-950 border border-amber-200/25 active:border-amber-400 text-xl font-bold text-slate-100 flex items-center justify-center touch-manipulation select-none transition-none shadow-lg"
            >
              0
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handlePinDelete();
              }}
              className="h-14 rounded-2xl bg-slate-950/50 backdrop-blur-md active:bg-slate-700 border border-amber-200/25 text-amber-200 flex items-center justify-center touch-manipulation select-none transition-none shadow-lg"
            >
              <BackspaceIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== GIAO DIỆN CHÍNH ====================
  return (
    <div
      className="min-h-screen text-slate-100 flex flex-col font-sans pb-24 md:pb-8 select-none relative overflow-x-hidden transition-colors duration-500"
      style={{
        background: activeTheme.pageBg,
        '--theme-accent': activeTheme.accentColor,
        '--theme-accent-2': activeTheme.accentSecondary,
        '--theme-glow': activeTheme.cardGlow
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            input, select, textarea {
              font-size: 16px !important;
            }
            @media (min-width: 640px) {
              input, select, textarea {
                font-size: 14px !important;
              }
            }
            .tabular-nums {
              font-variant-numeric: tabular-nums;
            }
            @keyframes pulseBorder {
              0%, 100% { border-color: #f43f5e; box-shadow: 0 0 0 2px rgba(244, 63, 94, 0.4); }
              50% { border-color: #fda4af; box-shadow: 0 0 0 4px rgba(244, 63, 94, 0.7); }
            }
            .animate-price-alert {
              animation: pulseBorder 1s infinite ease-in-out;
            }
            @keyframes seasonalFall {
              0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
              12% { opacity: 0.92; }
              88% { opacity: 0.85; }
              100% { transform: translate3d(var(--drift, 20px), 108vh, 0) rotate(260deg); opacity: 0; }
            }
            @keyframes seasonalRise {
              0% { transform: translate3d(0, 108vh, 0) scale(0.9); opacity: 0; }
              15% { opacity: 0.9; }
              85% { opacity: 0.8; }
              100% { transform: translate3d(var(--drift, 20px), -12vh, 0) scale(1.08); opacity: 0; }
            }
            @keyframes seasonalOrbFloat {
              0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
              50% { transform: translate3d(18px, -16px, 0) scale(1.08); }
            }
            @keyframes bannerSheen {
              0% { transform: translate3d(-120%, 0, 0) skewX(-18deg); }
              45%, 100% { transform: translate3d(240%, 0, 0) skewX(-18deg); }
            }
            @keyframes cardReveal {
              0% { opacity: 0; transform: translate3d(0, 8px, 0); }
              100% { opacity: 1; transform: translate3d(0, 0, 0); }
            }
            .seasonal-particle-fall, .seasonal-particle-rise {
              position: absolute;
              top: 0;
              will-change: transform, opacity;
              pointer-events: none;
            }
            .seasonal-particle-fall {
              animation-name: seasonalFall;
              animation-timing-function: linear;
              animation-iteration-count: infinite;
            }
            .seasonal-particle-rise {
              animation-name: seasonalRise;
              animation-timing-function: linear;
              animation-iteration-count: infinite;
            }
            .seasonal-orb-a {
              animation: seasonalOrbFloat 11s ease-in-out infinite;
            }
            .seasonal-orb-b {
              animation: seasonalOrbFloat 14s ease-in-out infinite reverse;
            }
            .seasonal-banner-sheen {
              animation: bannerSheen 6.5s ease-in-out infinite;
            }
            .animate-tab-enter {
              animation: cardReveal 0.22s cubic-bezier(0.16, 1, 0.3, 1);
            }
            @media (prefers-reduced-motion: reduce) {
              .seasonal-particle-fall, .seasonal-particle-rise, .seasonal-orb-a, .seasonal-orb-b, .seasonal-banner-sheen, .animate-tab-enter {
                animation: none !important;
              }
            }
            @media print {
              @page {
                size: A4 portrait;
                margin: 10mm;
              }
              html, body {
                background: #ffffff !important;
                color: #000000 !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                height: 100% !important;
              }
              header, nav, main, .no-print {
                display: none !important;
              }
              .print-container {
                display: block !important;
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: 100% !important;
                background: #ffffff !important;
                color: #000000 !important;
                padding: 10mm !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                z-index: 999999 !important;
              }
            }
          `
        }}
      />

      <LogoBotanicalBackdrop theme={activeTheme} variant="inner" />
      <SeasonalAmbientLayer theme={activeTheme} />

      {/* HEADER ỨNG DỤNG */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b px-3 sm:px-4 py-2.5 sm:py-3 shadow-lg no-print transition-colors duration-300"
        style={{
          background: activeTheme.headerBg,
          borderColor: activeTheme.headerBorder
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer min-w-0" onClick={() => setActiveTab('dashboard')}>
            <div
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden shrink-0 transition-transform duration-200 hover:scale-105"
              style={{
                borderColor: 'rgba(251, 191, 36, 0.72)',
                boxShadow: `0 0 16px ${activeTheme.cardGlow}`
              }}
            >
              <img
                src="/assets/dk-logo-icon.jpg"
                alt="Biểu tượng DK Dương Khiêm"
                className="w-full h-full object-cover scale-[1.28]"
                decoding="async"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1
                  className="text-base sm:text-lg font-extrabold bg-clip-text text-transparent uppercase tracking-wider whitespace-nowrap truncate"
                  style={{ backgroundImage: activeTheme.titleGradient }}
                >
                  Dương Khiêm
                </h1>
                {failedSyncCount > 0 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      flushFailedMutations();
                    }}
                    title={lastSyncError || "Mất kết nối khi lưu. Nhấn để đồng bộ lại ngay lên Cloud."}
                    className="flex items-center gap-1 text-[10px] text-rose-200 bg-rose-600/80 hover:bg-rose-500 px-2 py-0.5 rounded-full border border-rose-400/60 font-bold animate-pulse whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" /> Chưa lưu ({failedSyncCount}) • Thử lại
                  </button>
                ) : pendingSyncCount > 0 ? (
                  <span title="Đang đồng bộ an toàn lên Google Cloud" className="flex items-center gap-1 text-[10px] text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-400/40 font-semibold whitespace-nowrap shrink-0">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Đang lưu...
                  </span>
                ) : isCloudSynced ? (
                  <span title="Đã đồng bộ an toàn với Google Cloud" className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/30 whitespace-nowrap shrink-0">
                    <Wifi className="w-3 h-3 animate-pulse" /> Live
                  </span>
                ) : (
                  <span title="Chưa kết nối Cloud" className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded-full border border-slate-700 whitespace-nowrap shrink-0">
                    <WifiOff className="w-3 h-3" /> Local
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-300/80 font-medium truncate">
                {activeTheme.emoji} {activeTheme.badgeLabel} · Trang Phục & Đạo Cụ
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowThemeModal(true)}
              title="Chủ đề 4 Mùa & Sự kiện"
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border text-xs font-bold text-slate-100 transition-all active:scale-95 whitespace-nowrap"
              style={{ borderColor: activeTheme.bannerBorder }}
            >
              <Palette className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
              <span className="hidden md:inline">{activeTheme.shortName}</span>
            </button>

            <button
              onClick={handleOpenCreateOrder}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl font-bold text-xs sm:text-sm shadow-lg active:scale-95 transition-transform duration-150 whitespace-nowrap"
              style={{
                background: activeTheme.ctaGradient,
                color: activeTheme.ctaTextColor,
                boxShadow: `0 6px 20px ${activeTheme.cardGlow}`
              }}
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Tạo Đơn Thuê</span>
            </button>

            <button
              onClick={() => setShowChangePinModal(true)}
              title="Đổi mã PIN 6 số"
              className="p-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-700/80 text-amber-400 transition-all active:scale-95"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              onClick={handleLockApp}
              title="Khóa màn hình"
              className="p-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition-all active:scale-95"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* NỘI DUNG CHÍNH */}
      <main className="max-w-6xl mx-auto w-full px-3 sm:px-4 py-4 flex-1 no-print relative z-10">
        {/* ==================== 1. DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4 animate-tab-enter">
            <div className="bg-slate-900/55 backdrop-blur-sm border border-white/15 rounded-2xl p-3.5 space-y-2.5 shadow-lg">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5" style={{ color: activeTheme.accentColor }} /> Dashboard Tổng Quan
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 tabular-nums">Hôm nay: <b style={{ color: activeTheme.accentColor }}>{formatDisplayDate(todayStr)}</b></span>
                  {(dashStartDate || dashEndDate) && (
                    <button
                      onClick={() => { setDashStartDate(''); setDashEndDate(''); }}
                      className="text-[11px] hover:underline ml-1"
                      style={{ color: activeTheme.accentColor }}
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Từ ngày:</label>
                  <input
                    type="date"
                    value={dashStartDate}
                    onChange={(e) => setDashStartDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-950/80 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Đến ngày:</label>
                  <input
                    type="date"
                    value={dashEndDate}
                    onChange={(e) => setDashEndDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-950/80 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div
                onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); setOrderFilter('renting'); }}
                className="bg-slate-800/90 border border-blue-500/40 p-3.5 rounded-2xl cursor-pointer hover:border-blue-400 transition-all shadow-md"
              >
                <div className="flex items-center justify-between text-blue-400 text-xs font-bold">
                  <span>ĐANG CHO THUÊ</span>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-2xl font-black text-slate-100 mt-2">{dashboardStats.renting}</div>
                <div className="text-[11px] text-slate-400 mt-1">Đơn đang giữ đồ</div>
              </div>

              <div
                onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); setOrderFilter('overdue'); }}
                className={`p-3.5 rounded-2xl cursor-pointer transition-all shadow-md ${
                  dashboardStats.overdue > 0
                    ? 'bg-amber-500/20 border-2 border-amber-400 ring-2 ring-amber-400/30'
                    : 'bg-amber-400/10 border border-amber-400/50'
                }`}
              >
                <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
                  <span>QUÁ HẠN TRẢ</span>
                  <AlertTriangle className={`w-4 h-4 ${dashboardStats.overdue > 0 ? 'animate-bounce text-amber-300' : ''}`} />
                </div>
                <div className="text-2xl font-black text-amber-300 mt-2">{dashboardStats.overdue}</div>
                <div className="text-[11px] text-amber-300/80 mt-1">
                  {dashboardStats.overdue > 0 ? '⚠️ Cần nhắc khách ngay!' : 'Không có đơn trễ'}
                </div>
              </div>

              <div
                onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); setOrderFilter('returned_debt'); }}
                className="bg-rose-500/10 border border-rose-500 p-3.5 rounded-2xl cursor-pointer hover:bg-rose-500/20 transition-all shadow-md ring-1 ring-rose-500/30"
              >
                <div className="flex items-center justify-between text-rose-400 text-xs font-bold">
                  <span>CÒN NỢ TIỀN</span>
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="text-2xl font-black text-rose-400 mt-2">{dashboardStats.debt}</div>
                <div className="text-[11px] text-rose-300/80 mt-1">Đã trả đồ - Còn thiếu nợ</div>
              </div>

              <div
                onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); setOrderFilter('returned'); }}
                className="bg-slate-800/90 border border-emerald-500/40 p-3.5 rounded-2xl cursor-pointer hover:border-emerald-400 transition-all shadow-md"
              >
                <div className="flex items-center justify-between text-emerald-400 text-xs font-bold">
                  <span>ĐÃ HOÀN TẤT</span>
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="text-2xl font-black text-emerald-400 mt-2">{dashboardStats.completed}</div>
                <div className="text-[11px] text-slate-400 mt-1">Đã trả đồ & thanh toán đủ</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Đơn Cần Xử Lý Nhanh (Quá hạn, Hạn hôm nay & Còn nợ)
                </h3>
                <button
                  onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); }}
                  className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1"
                >
                  Xem tất cả đơn <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {dashboardFilteredOrders.filter(o => isOrderOverdue(o) || isOrderDueToday(o) || o.status === 'returned_debt').length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-800/40 border border-slate-800 rounded-2xl">
                  Hiện không có đơn nào quá hạn hoặc nợ tiền trong giai đoạn này.
                </div>
              ) : (
                <div className="space-y-2">
                  {dashboardFilteredOrders
                    .filter(o => isOrderOverdue(o) || isOrderDueToday(o) || o.status === 'returned_debt')
                    .slice(0, 8)
                    .map(o => {
                      const overdue = isOrderOverdue(o);
                      const dueToday = isOrderDueToday(o);
                      return (
                        <div
                          key={o.id}
                          className={`p-3 bg-slate-800 border rounded-xl flex items-center justify-between text-xs ${
                            overdue ? 'border-amber-400/80 bg-amber-500/5' : 'border-slate-700'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-100 truncate">{o.customerName}</span>
                              <span className="text-[11px] text-amber-400 font-mono">#{o.id}</span>
                              {overdue && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px] animate-pulse">
                                  ⚠️ Quá hạn {getOverdueDaysCount(o.returnDate)} ngày
                                </span>
                              )}
                              {dueToday && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-400 text-slate-950 font-bold text-[10px]">
                                  📅 Hạn trả hôm nay
                                </span>
                              )}
                              {o.status === 'returned_debt' && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                                  Còn nợ
                                </span>
                              )}
                            </div>
                            <div className="text-slate-400 text-[11px] mt-0.5">
                              SĐT: <a href={`tel:${o.customerPhone}`} className="text-amber-300 font-medium">{o.customerPhone}</a> • Hạn trả: <b className={overdue ? 'text-amber-300' : 'text-slate-200'}>{formatDisplayDate(o.returnDate)}</b>
                            </div>
                          </div>

                          <button
                            onClick={() => setDetailOrder(o)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex-shrink-0"
                          >
                            Chi tiết
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 2. QUẢN LÝ ĐƠN THUÊ & THÙNG RÁC ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700">
              <button
                onClick={() => setOrdersSubTab('active')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  ordersSubTab === 'active'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShoppingBag className="w-4 h-4" /> Danh Sách Đơn Thuê ({orders.length})
              </button>

              <button
                onClick={() => setOrdersSubTab('trash')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  ordersSubTab === 'trash'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Trash2 className="w-4 h-4" /> Thùng Rác (Lưu 30 ngày) ({trashOrders.length})
              </button>
            </div>

            {/* TAB CON: ĐƠN HOẠT ĐỘNG */}
            {ordersSubTab === 'active' && (
              <div className="space-y-3">
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3 space-y-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Tra cứu tên khách, SĐT, mã đơn..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Từ ngày thuê:</label>
                      <input
                        type="date"
                        value={dateRangeStart}
                        onChange={(e) => setDateRangeStart(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Đến ngày thuê:</label>
                      <input
                        type="date"
                        value={dateRangeEnd}
                        onChange={(e) => setDateRangeEnd(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar pt-1">
                    <button
                      onClick={() => setOrderFilter('all')}
                      className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                        orderFilter === 'all'
                          ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                          : 'bg-slate-900 text-slate-300 border border-slate-700'
                      }`}
                    >
                      Tất cả ({orders.length})
                    </button>
                    <button
                      onClick={() => setOrderFilter('renting')}
                      className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                        orderFilter === 'renting'
                          ? 'bg-blue-500 text-white font-bold shadow-sm'
                          : 'bg-slate-900 text-blue-400 border border-slate-700'
                      }`}
                    >
                      Đang thuê ({orders.filter(o => o.status === 'renting' && !isOrderOverdue(o)).length})
                    </button>
                    <button
                      onClick={() => setOrderFilter('overdue')}
                      className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                        orderFilter === 'overdue'
                          ? 'bg-amber-400 text-slate-950 font-bold shadow-sm ring-2 ring-amber-300'
                          : 'bg-amber-400/10 text-amber-300 border border-amber-400/40'
                      }`}
                    >
                      ⚠️ Quá hạn ({orders.filter(isOrderOverdue).length})
                    </button>
                    <button
                      onClick={() => setOrderFilter('returned_debt')}
                      className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                        orderFilter === 'returned_debt'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/40'
                      }`}
                    >
                      🛑 Còn nợ ({orders.filter(o => o.status === 'returned_debt').length})
                    </button>
                    <button
                      onClick={() => setOrderFilter('returned')}
                      className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                        orderFilter === 'returned'
                          ? 'bg-emerald-500 text-white font-bold shadow-sm'
                          : 'bg-slate-900 text-emerald-400 border border-slate-700'
                      }`}
                    >
                      Đã hoàn tất ({orders.filter(o => o.status === 'returned').length})
                    </button>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-12 text-center bg-slate-800/40 border border-slate-800 rounded-2xl">
                    <ShoppingBag className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400 text-xs sm:text-sm">Không tìm thấy đơn hàng nào phù hợp</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map(order => {
                      const overdue = isOrderOverdue(order);
                      const dueToday = isOrderDueToday(order);
                      const debt = (Number(order.totalRentPrice) || 0) - (Number(order.paidAmount) || 0);
                      const totalItemsCount = (order.items || []).length;
                      const returnedItemsCount = (order.items || []).filter(it => !!it.isReturned).length;
                      const hasPartialReturn = order.status === 'renting' && returnedItemsCount > 0;

                      return (
                        <div
                          key={order.id}
                          className={`bg-slate-800/90 border rounded-2xl p-3.5 shadow-md space-y-3 transition-all ${
                            overdue
                              ? 'border-amber-400 ring-1 ring-amber-400/30'
                              : 'border-slate-700 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-slate-700/60 pb-2.5">
                            <div className="cursor-pointer" onClick={() => setDetailOrder(order)}>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm sm:text-base text-amber-200 hover:underline">
                                  {order.customerName}
                                </span>
                                <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 font-mono font-semibold">
                                  #{order.id}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                                <a href={`tel:${order.customerPhone}`} className="text-amber-400 font-medium">
                                  {order.customerPhone}
                                </a>
                                {order.customerAddress && (
                                  <span className="truncate max-w-[150px]">• {order.customerAddress}</span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                              {overdue ? (
                                <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px] shadow-sm flex items-center gap-1 animate-pulse">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Quá hạn {getOverdueDaysCount(order.returnDate)} ngày
                                </span>
                              ) : dueToday ? (
                                <span className="px-2.5 py-1 rounded-lg bg-sky-400 text-slate-950 font-bold text-[11px] shadow-sm flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" /> Hạn trả hôm nay
                                </span>
                              ) : order.status === 'returned_debt' ? (
                                <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] shadow-sm flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" /> Đã trả - Còn nợ
                                </span>
                              ) : order.status === 'renting' ? (
                                <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/40 text-[11px] font-medium">
                                  Đang thuê
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-medium flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Đã trả đủ
                                </span>
                              )}

                              {hasPartialReturn && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[3]" /> Đã trả {returnedItemsCount}/{totalItemsCount} mẫu
                                </span>
                              )}
                            </div>
                          </div>

                          <div
                            onClick={() => setDetailOrder(order)}
                            className="bg-slate-900/60 rounded-xl p-2.5 text-xs space-y-1 cursor-pointer hover:bg-slate-900"
                          >
                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                              <span>TRANG PHỤC & ĐẠO CỤ ({order.items.length}):</span>
                              <span className="text-amber-300 flex items-center gap-0.5">
                                Chi tiết <Eye className="w-3 h-3" />
                              </span>
                            </div>
                            <div className="space-y-1">
                              {order.items.map((it, idx) => {
                                const itemReturned = order.status === 'renting' && !!it.isReturned;
                                return (
                                  <div key={idx} className="flex justify-between items-center gap-2 text-slate-200">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      {itemReturned ? (
                                        <span className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center shrink-0" title="Đã trả mẫu này">
                                          <Check className="w-3 h-3 stroke-[3]" />
                                        </span>
                                      ) : (
                                        <span className="text-slate-500 shrink-0">•</span>
                                      )}
                                      <span className={`truncate ${itemReturned ? 'line-through text-emerald-300/80' : ''}`}>
                                        {it.costumeName}
                                      </span>
                                      {itemReturned && (
                                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold shrink-0">
                                          Đã trả
                                        </span>
                                      )}
                                      {hasPartialReturn && !itemReturned && (
                                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold shrink-0">
                                          Chưa trả
                                        </span>
                                      )}
                                    </div>
                                    <span className={`font-bold shrink-0 ${itemReturned ? 'text-emerald-400/70' : 'text-amber-300'}`}>
                                      {it.unitPrice > 0 ? `${formatVND(it.unitPrice)} x ` : ''}{it.quantity}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                            <div>
                              <div className="text-slate-400">Thuê: <span className="text-slate-200">{formatDisplayDate(order.rentDate)}</span></div>
                              <div className={overdue ? "text-amber-400 font-bold" : dueToday ? "text-sky-300 font-bold" : "text-slate-400"}>
                                Hẹn trả: <span>{formatDisplayDate(order.returnDate)}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-slate-400">
                                Tiền thuê: <span className="font-bold text-slate-100">{formatVND(order.totalRentPrice)}</span>
                                {order.discountAmount > 0 && (
                                  <span className="block text-[10px] text-amber-400">(Đã giảm: {formatVND(order.discountAmount)})</span>
                                )}
                              </div>
                              {debt > 0 ? (
                                <div className="text-[11px] font-bold text-rose-400">Còn nợ: {formatVND(debt)}</div>
                              ) : (
                                <div className="text-[11px] text-emerald-400 font-medium">Đã thanh toán đủ</div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-700/60 gap-1.5 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditOrder(order)}
                                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-amber-300 text-xs flex items-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sửa đơn</span>
                              </button>
                              <button
                                onClick={() => { setViewInvoiceOrder(order); setShowInvoiceModal(true); }}
                                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs flex items-center gap-1"
                              >
                                <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">In phiếu</span>
                              </button>
                              <button
                                onClick={() => handleMoveOrderToTrash(order.id)}
                                title="Chuyển vào thùng rác (lưu 30 ngày)"
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Xóa</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {order.status === 'renting' && (
                                <>
                                  <button
                                    onClick={() => handleToggleDelivered(order.id)}
                                    title={order.isDelivered ? "Nhấn để hủy trạng thái đã giao hàng" : "Nhấn để xác nhận đã giao hàng cho khách"}
                                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95 ${
                                      order.isDelivered
                                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                        : 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                                    }`}
                                  >
                                    <Truck className="w-3.5 h-3.5" />
                                    <span>{order.isDelivered ? 'Đã giao hàng' : 'Chưa giao hàng'}</span>
                                  </button>

                                  {order.isDelivered ? (
                                    <button
                                      onClick={() => handleOpenReturnModal(order.id)}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95"
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>{hasPartialReturn ? `Trả Đồ (${returnedItemsCount}/${totalItemsCount})` : 'Trả Đồ'}</span>
                                    </button>
                                  ) : (
                                    <button
                                      disabled
                                      title="Cần xác nhận Đã giao hàng trước khi trả đồ"
                                      className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-500 font-medium text-xs flex items-center gap-1 opacity-50 cursor-not-allowed select-none"
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" /> Trả Đồ
                                    </button>
                                  )}
                                </>
                              )}
                              {order.status === 'returned_debt' && (
                                <button
                                  onClick={() => handlePayRemainingDebt(order.id)}
                                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95"
                                >
                                  <CreditCard className="w-3.5 h-3.5" /> Thu Hết Nợ
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CON: THÙNG RÁC */}
            {ordersSubTab === 'trash' && (
              <div className="space-y-3">
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-300 flex items-center justify-between">
                  <span>💡 Các đơn trong thùng rác sẽ tự động xóa vĩnh viễn sau <b>30 ngày</b>.</span>
                  <span className="font-bold">{trashOrders.length} đơn</span>
                </div>

                {trashOrders.length === 0 ? (
                  <div className="py-16 text-center bg-slate-800/40 border border-slate-800 rounded-2xl space-y-2">
                    <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-slate-400 text-xs">Thùng rác trống. Không có đơn hàng nào bị xóa!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {trashOrders.map((tOrder) => {
                      const deletedDate = tOrder.deletedAt ? new Date(tOrder.deletedAt) : new Date();
                      const daysPassed = Math.floor((Date.now() - deletedDate.getTime()) / (1000 * 60 * 60 * 24));
                      const daysLeft = Math.max(0, 30 - daysPassed);

                      return (
                        <div
                          key={tOrder.id}
                          className="bg-slate-800/80 border border-rose-900/40 rounded-2xl p-3.5 shadow-md space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs border-b border-slate-700/60 pb-2">
                            <div>
                              <span className="font-bold text-slate-100">{tOrder.customerName}</span>
                              <span className="text-[11px] font-mono text-amber-300 ml-2">#{tOrder.id}</span>
                              <div className="text-[11px] text-slate-400 mt-0.5">SĐT: {tOrder.customerPhone}</div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-medium">
                              Còn {daysLeft} ngày
                            </span>
                          </div>

                          <div className="text-xs text-slate-300 space-y-1 bg-slate-900/60 p-2.5 rounded-xl">
                            <div className="text-[11px] text-slate-400 font-semibold">Trang phục:</div>
                            {tOrder.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between text-[11px]">
                                <span>• {it.costumeName}</span>
                                <span className="font-bold text-amber-300">x{it.quantity}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs text-slate-400">
                              Tổng tiền: <b className="text-slate-100">{formatVND(tOrder.totalRentPrice)}</b>
                            </span>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleRestoreOrder(tOrder.id)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow transition-all active:scale-95"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Khôi Phục
                              </button>
                              <button
                                onClick={() => handlePermanentDeleteOrder(tOrder.id)}
                                className="px-3 py-1.5 rounded-lg bg-rose-950 text-rose-400 border border-rose-800 hover:bg-rose-900 font-bold text-xs flex items-center gap-1 transition-all active:scale-95"
                              >
                                <X className="w-3.5 h-3.5" /> Xóa Hẳn
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. KHO VỚI MENU SIDEBAR BÊN TRÁI ==================== */}
        {activeTab === 'costumes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" /> Quản Lý Kho & Đạo Cụ ({inventoryStats.length} mẫu)
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCategoryModal(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-medium text-xs flex items-center gap-1 hover:bg-slate-700"
                >
                  <FolderPlus className="w-3.5 h-3.5" /> Thêm Danh Mục
                </button>
                <button
                  onClick={() => {
                    setCostumeForm({
                      name: '',
                      category: selectedCostumeCategory !== 'Tất cả' ? selectedCostumeCategory : (categories[0] || 'Áo dài nữ'),
                      totalQty: 10,
                      size: 'Freesize',
                      image: ''
                    });
                    setShowCostumeModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Thêm Mẫu Mới
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-start">
              {/* MENU TRÁI */}
              <div className="w-full md:w-56 flex-shrink-0 bg-slate-800/90 border border-slate-700/80 rounded-2xl p-2.5 space-y-1 shadow-md">
                <div className="text-[11px] font-bold text-slate-400 uppercase px-2.5 py-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" /> Danh mục trang phục
                </div>

                <div className="flex flex-row md:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                  <button
                    onClick={() => setSelectedCostumeCategory('Tất cả')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-between gap-2 text-left ${
                      selectedCostumeCategory === 'Tất cả'
                        ? 'bg-amber-400 text-slate-950 font-bold shadow'
                        : 'text-slate-300 hover:bg-slate-700/60'
                    }`}
                  >
                    <span>Tất cả mẫu</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                      selectedCostumeCategory === 'Tất cả' ? 'bg-slate-950/20 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                    }`}>
                      {inventoryStats.length}
                    </span>
                  </button>

                  {categories.map((cat) => {
                    const count = inventoryStats.filter(c => c.category === cat).length;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCostumeCategory(cat)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-between gap-2 text-left ${
                          selectedCostumeCategory === cat
                            ? 'bg-amber-400 text-slate-950 font-bold shadow'
                            : 'text-slate-300 hover:bg-slate-700/60'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                          selectedCostumeCategory === cat ? 'bg-slate-950/20 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LƯỚI TRANG PHỤC BÊN PHẢI */}
              <div className="flex-1 w-full">
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3">
                  {inventoryStats
                    .filter(c => selectedCostumeCategory === 'Tất cả' || c.category === selectedCostumeCategory)
                    .map(item => (
                      <div
                        key={item.id}
                        className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden flex flex-col shadow-md relative group hover:border-slate-600 transition-all"
                      >
                        <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingCostume({ ...item })}
                            title="Chỉnh sửa tên và thông tin mẫu này"
                            className="p-1.5 rounded-full bg-black/60 text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition-all shadow"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCostume(item.id)}
                            title="Xóa mẫu này"
                            className="p-1.5 rounded-full bg-black/60 text-rose-400 hover:bg-rose-600 hover:text-white transition-all shadow"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="relative aspect-square w-full bg-slate-900">
                          <img
                            src={item.image || DEFAULT_IMAGE}
                            alt={item.name}
                            onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-[10px] text-amber-300 font-semibold shadow">
                            {item.category}
                          </span>
                        </div>

                        <div className="p-3 flex-1 flex flex-col justify-between space-y-2.5">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <h3 className="font-bold text-xs sm:text-sm text-slate-100 line-clamp-2 leading-tight">
                                {item.name}
                              </h3>
                              <button
                                onClick={() => setEditingCostume({ ...item })}
                                className="text-amber-400 hover:text-amber-300 flex-shrink-0 mt-0.5"
                                title="Sửa tên mẫu"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">Size/Quy cách: {item.size}</p>
                          </div>

                          <div className="space-y-2 pt-1 border-t border-slate-700/80">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400 text-[11px]">Tổng kho:</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleAdjustCostumeQty(item.id, -1)}
                                  className="w-5 h-5 rounded bg-slate-700 text-slate-200 font-bold flex items-center justify-center hover:bg-slate-600"
                                >
                                  -
                                </button>
                                <span className="font-bold text-slate-100 text-xs w-6 text-center">{item.totalQty}</span>
                                <button
                                  onClick={() => handleAdjustCostumeQty(item.id, 1)}
                                  className="w-5 h-5 rounded bg-amber-400 text-slate-950 font-bold flex items-center justify-center hover:bg-amber-300"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 text-center text-[10px] bg-slate-900/60 rounded-xl py-1.5">
                              <div>
                                <span className="text-blue-400">Đang thuê:</span> <b>{item.rentedQty}</b>
                              </div>
                              <div>
                                <span className="text-emerald-400">Sẵn có:</span> <b>{item.availableQty}</b>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. BÁO CÁO DOANH THU ==================== */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-[#7B3F4C]/90 via-rose-900/80 to-slate-800/90 border border-rose-400/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-amber-300 shrink-0" />
                  Sổ Chi Tiết Doanh Thu (Mẫu số S1a-HKD)
                </h3>
                <p className="text-xs text-rose-100/85">
                  Tổng hợp liên tiếp theo từng ngày (Thông tư 152/2025/TT-BTC), xem trước trực tiếp và xuất file Excel chuẩn định dạng.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTaxReportModal(true)}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Báo cáo thuế (Excel S1a-HKD)
              </button>
            </div>

            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-amber-400" /> Biểu Đồ Doanh Thu Từng Tháng (Năm {currentYearPrefix})
                </h3>
                <span className="text-[11px] text-slate-400">Đơn vị: VNĐ</span>
              </div>

              <div className="h-44 pt-6 pb-2 flex items-end justify-between gap-1 border-b border-slate-700">
                {monthlyRevenueData.months.map((item, idx) => {
                  const heightPercent = Math.min(100, Math.round((item.total / monthlyRevenueData.maxVal) * 100));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -translate-y-12 bg-slate-950 text-amber-300 text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none z-20 whitespace-nowrap">
                        {item.month}: {formatVND(item.total)}
                      </div>

                      <div className="w-full max-w-[20px] bg-slate-700/60 rounded-t-md h-full flex items-end overflow-hidden">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            item.total > 0
                              ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                              : 'bg-transparent'
                          }`}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{item.month}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-amber-600 to-amber-400" />
                  <span>Doanh thu tháng</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300 uppercase">
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4" /> Báo Cáo Chi Tiết
                </span>
                <span className="text-[11px] text-slate-400 font-normal">Hôm nay: {formatDisplayDate(todayStr)}</span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  onClick={() => setStatsDateFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium ${
                    statsDateFilter === 'all' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  Toàn bộ
                </button>
                <button
                  onClick={() => setStatsDateFilter('today')}
                  className={`px-3 py-1.5 rounded-lg font-medium ${
                    statsDateFilter === 'today' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  Hôm nay
                </button>
                <button
                  onClick={() => setStatsDateFilter('this_month')}
                  className={`px-3 py-1.5 rounded-lg font-medium ${
                    statsDateFilter === 'this_month' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  Tháng này ({currentMonthPrefix.split('-').reverse().join('/')})
                </button>
                <button
                  onClick={() => setStatsDateFilter('custom')}
                  className={`px-3 py-1.5 rounded-lg font-medium ${
                    statsDateFilter === 'custom' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  Chọn ngày
                </button>
              </div>

              {statsDateFilter === 'custom' && (
                <div className="pt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-400">Xem ngày:</span>
                  <input
                    type="date"
                    value={customStatsDate}
                    onChange={(e) => setCustomStatsDate(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-amber-200"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setStatsDrilldown('all')}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  statsDrilldown === 'all' ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400' : 'bg-slate-800 border-slate-700'
                }`}
              >
                <div className="text-[11px] font-semibold text-amber-300 flex items-center justify-between">
                  <span>TỔNG DOANH THU</span> <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-base sm:text-lg font-bold text-slate-100 mt-1">{formatVND(statsTotals.totalRevenue)}</div>
              </button>

              <button
                onClick={() => setStatsDrilldown('paid')}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  statsDrilldown === 'paid' ? 'bg-emerald-500/20 border-emerald-400 ring-1 ring-emerald-400' : 'bg-slate-800 border-slate-700'
                }`}
              >
                <div className="text-[11px] font-semibold text-emerald-400 flex items-center justify-between">
                  <span>ĐÃ THANH TOÁN</span> <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-base sm:text-lg font-bold text-emerald-400 mt-1">{formatVND(statsTotals.totalPaid)}</div>
              </button>

              <button
                onClick={() => setStatsDrilldown('debt')}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  statsDrilldown === 'debt' ? 'bg-rose-500/20 border-rose-400 ring-1 ring-rose-400' : 'bg-slate-800 border-slate-700'
                }`}
              >
                <div className="text-[11px] font-semibold text-rose-400 flex items-center justify-between">
                  <span>CHƯA THU (NỢ)</span> <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-base sm:text-lg font-bold text-rose-400 mt-1">{formatVND(statsTotals.totalDebt)}</div>
              </button>

              <button
                onClick={() => setStatsDrilldown('deposit')}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  statsDrilldown === 'deposit' ? 'bg-blue-500/20 border-blue-400 ring-1 ring-blue-400' : 'bg-slate-800 border-slate-700'
                }`}
              >
                <div className="text-[11px] font-semibold text-blue-400 flex items-center justify-between">
                  <span>CỌC ĐANG GIỮ</span> <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-base sm:text-lg font-bold text-blue-400 mt-1">{formatVND(statsTotals.totalDeposit)}</div>
              </button>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold text-slate-300">
                Chi tiết danh sách ({drilldownOrders.length} đơn)
              </div>
              <div className="space-y-2">
                {drilldownOrders.map(o => {
                  const debt = (Number(o.totalRentPrice) || 0) - (Number(o.paidAmount) || 0);
                  return (
                    <div key={o.id} className="p-3 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-200">{o.customerName} - #{o.id}</div>
                        <div className="text-slate-400 text-[11px]">Ngày thuê: {formatDisplayDate(o.rentDate)}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-100">{formatVND(o.totalRentPrice)}</div>
                        {debt > 0 ? (
                          <div className="text-[11px] font-bold text-rose-400">Nợ: {formatVND(debt)}</div>
                        ) : (
                          <div className="text-[11px] text-emerald-400">Đã trả đủ</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== MODAL SỬA TÊN & THÔNG TIN MẪU TRANG PHỤC ==================== */}
      {editingCostume && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
          <div className="bg-slate-800 border-t sm:border border-slate-700 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                <Edit className="w-4 h-4" /> Sửa Thông Tin Mẫu Trang Phục
              </h3>
              <button onClick={() => setEditingCostume(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditCostume} className="p-4 space-y-3.5 overflow-y-auto text-xs">
              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">Tên Mẫu Trang Phục / Đạo Cụ *</label>
                <input
                  type="text"
                  required
                  value={editingCostume.name}
                  onChange={(e) => setEditingCostume({ ...editingCostume, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Danh Mục</label>
                  <select
                    value={editingCostume.category}
                    onChange={(e) => setEditingCostume({ ...editingCostume, category: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Tổng Số Lượng</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingCostume.totalQty}
                    onChange={(e) => setEditingCostume({ ...editingCostume, totalQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">Size / Quy Cách</label>
                <input
                  type="text"
                  value={editingCostume.size}
                  onChange={(e) => setEditingCostume({ ...editingCostume, size: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="text-[11px] text-slate-300 font-medium block">Hình Ảnh Sản Phẩm</label>
                <div className="flex items-center gap-3">
                  {editingCostume.image && (
                    <img src={editingCostume.image} alt="Preview" className="w-14 h-14 rounded-xl object-cover border border-slate-700" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    ref={editFileInputRef}
                    onChange={(e) => handleImageFileChange(e, true)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current && editFileInputRef.current.click()}
                    className="flex-1 py-2.5 px-3 bg-slate-900 border border-dashed border-amber-400/60 rounded-xl text-xs text-amber-300 font-semibold flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <ImageIcon className="w-4 h-4" /> Đổi Ảnh Từ Thư Viện
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingCostume}
                  className="w-full py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-md active:scale-95 disabled:opacity-50"
                >
                  {isSavingCostume ? 'Đang lưu lên Cloud...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL ĐỔI MÃ PIN 6 SỐ ==================== */}
      {showChangePinModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-xs rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Đổi Mã PIN 6 Số
              </h3>
              <button onClick={() => setShowChangePinModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangePin} className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Mã PIN hiện tại (6 số):</label>
                <input
                  type="password"
                  maxLength={6}
                  required
                  placeholder="Nhập 6 số cũ..."
                  value={oldPinInput}
                  onChange={(e) => setOldPinInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-center tracking-widest text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Mã PIN mới (6 số):</label>
                <input
                  type="password"
                  maxLength={6}
                  required
                  placeholder="Nhập 6 số mới..."
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-center tracking-widest text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow active:scale-95"
              >
                Lưu Mã PIN Mới
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== POPUP CHI TIẾT ĐƠN HÀNG ==================== */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
          <div className="bg-slate-800 border-t sm:border border-slate-700 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                  Chi Tiết Đơn Hàng #{detailOrder.id}
                </h3>
                <p className="text-[11px] text-slate-400">Khách: {detailOrder.customerName}</p>
              </div>
              <button onClick={() => setDetailOrder(null)} className="p-1 rounded-full text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto text-xs">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Số điện thoại:</span>
                  <a href={`tel:${detailOrder.customerPhone}`} className="text-amber-400 font-bold">{detailOrder.customerPhone}</a>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Địa chỉ / CCCD:</span>
                  <span className="text-slate-200">{detailOrder.customerAddress || 'Chưa cung cấp'}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-800">
                  <span className="text-slate-400">Ngày thuê:</span>
                  <span className="text-slate-200">{formatDisplayDate(detailOrder.rentDate)}</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-amber-300 font-semibold">Hẹn ngày trả:</span>
                  <input
                    type="date"
                    value={detailOrder.returnDate}
                    onChange={(e) => handleUpdateDetailReturnDate(e.target.value)}
                    className="bg-slate-800 border border-amber-400/50 rounded px-2 py-1 text-xs text-amber-200 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-amber-300 uppercase text-[11px]">
                    Danh sách trang phục & đạo cụ ({detailOrder.items.length}):
                  </div>
                  {detailOrder.status === 'renting' && (detailOrder.items || []).some(it => !!it.isReturned) && (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                      Đã trả {(detailOrder.items || []).filter(it => !!it.isReturned).length}/{detailOrder.items.length} mẫu
                    </span>
                  )}
                </div>
                <div className="border border-slate-700 rounded-xl overflow-hidden divide-y divide-slate-700">
                  {detailOrder.items.map((it, idx) => {
                    const isItemReturned = detailOrder.status === 'renting' && !!it.isReturned;
                    const anyReturned = detailOrder.status === 'renting' && (detailOrder.items || []).some(x => !!x.isReturned);
                    return (
                      <div key={idx} className={`p-2.5 flex items-center justify-between ${isItemReturned ? 'bg-emerald-950/30' : 'bg-slate-900/40'}`}>
                        <div className="flex items-center space-x-2">
                          {isItemReturned ? (
                            <span className="w-5 h-5 rounded bg-emerald-500 text-white flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono">{idx + 1}.</span>
                          )}
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`font-semibold ${isItemReturned ? 'line-through text-emerald-300/80' : 'text-slate-200'}`}>
                                {it.costumeName}
                              </span>
                              {isItemReturned && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                                  Đã trả
                                </span>
                              )}
                              {anyReturned && !isItemReturned && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
                                  Chưa trả
                                </span>
                              )}
                            </div>
                            {it.unitPrice > 0 && (
                              <span className="block text-[10px] text-slate-400">Đơn giá: {formatVND(it.unitPrice)}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold text-xs">
                            x{it.quantity} bộ/cái
                          </span>
                          {it.unitPrice > 0 && (
                            <div className="text-[10px] text-amber-400 font-bold mt-0.5">
                              = {formatVND(it.quantity * it.unitPrice)}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700 space-y-1">
                {detailOrder.subTotal > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>Tổng tiền đồ:</span>
                    <span>{formatVND(detailOrder.subTotal)}</span>
                  </div>
                )}
                {detailOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-400 font-medium">
                    <span>Chiết khấu (giảm giá):</span>
                    <span>- {formatVND(detailOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-300 font-semibold">Tổng tiền thuê:</span>
                  <span className="font-bold text-slate-100">{formatVND(detailOrder.totalRentPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tiền cọc giữ:</span>
                  <span className="text-blue-300 font-medium">{formatVND(detailOrder.depositAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Khách đã trả:</span>
                  <span className="text-emerald-400 font-medium">{formatVND(detailOrder.paidAmount)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-sm">
                  <span>Còn nợ:</span>
                  <span className="text-rose-400">
                    {formatVND(Math.max(0, (detailOrder.totalRentPrice || 0) - (detailOrder.paidAmount || 0)))}
                  </span>
                </div>
              </div>

              {detailOrder.status === 'renting' && (
                <div className="flex items-center gap-2 pt-1 border-t border-slate-700">
                  <button
                    onClick={() => handleToggleDelivered(detailOrder.id)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 shadow transition-all active:scale-95 ${
                      detailOrder.isDelivered
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{detailOrder.isDelivered ? '✓ Đã giao hàng' : '✕ Chưa giao hàng'}</span>
                  </button>

                  {detailOrder.isDelivered ? (
                    <button
                      onClick={() => handleOpenReturnModal(detailOrder.id)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow transition-all active:scale-95"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Trả Đồ / Kiểm Đếm
                    </button>
                  ) : (
                    <button
                      disabled
                      title="Cần xác nhận Đã giao hàng trước khi trả đồ"
                      className="flex-1 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-500 font-medium text-xs flex items-center justify-center gap-1 opacity-50 cursor-not-allowed select-none"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Trả Đồ
                    </button>
                  )}
                </div>
              )}

              {detailOrder.status === 'returned_debt' && (
                <div className="pt-1 border-t border-slate-700">
                  <button
                    onClick={() => handlePayRemainingDebt(detailOrder.id)}
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow active:scale-95"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Thu Hết Nợ Còn Thiếu
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    handleOpenEditOrder(detailOrder);
                    setDetailOrder(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1"
                >
                  <Edit className="w-3.5 h-3.5" /> Sửa Đơn Này
                </button>
                <button
                  onClick={() => {
                    setViewInvoiceOrder(detailOrder);
                    setShowInvoiceModal(true);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> In Phiếu PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MÀN HÌNH LỚN KIỂM TRA & TICK TRẢ TỪNG MẪU TRANG PHỤC ==================== */}
      {returnModalOrder && (() => {
        const itemsList = returnModalOrder.items || [];
        const totalCount = itemsList.length;
        const returnedCount = itemsList.filter(it => !!it.isReturned).length;
        const remainingCount = totalCount - returnedCount;
        const allReturned = totalCount > 0 && returnedCount === totalCount;
        const progressPercent = totalCount > 0 ? Math.round((returnedCount / totalCount) * 100) : 0;
        const debt = Math.max(0, (Number(returnModalOrder.totalRentPrice) || 0) - (Number(returnModalOrder.paidAmount) || 0));

        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 no-print">
            <div className="bg-slate-900 border-2 border-emerald-500/60 w-full max-w-2xl rounded-3xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
              {/* Header lớn nổi bật */}
              <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/60 border-b border-emerald-500/30 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle className="w-3.5 h-3.5" /> Kiểm tra trả đồ
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono font-bold border border-slate-700">
                      #{returnModalOrder.id}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-lg sm:text-xl text-white truncate">
                    {returnModalOrder.customerName}
                  </h3>
                  <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 flex-wrap">
                    <a href={`tel:${returnModalOrder.customerPhone}`} className="text-amber-400 font-semibold hover:underline">
                      {returnModalOrder.customerPhone}
                    </a>
                    <span className="text-slate-500">•</span>
                    <span>
                      Thuê: <b className="text-slate-100">{formatDisplayDate(returnModalOrder.rentDate)}</b> ➔ Hẹn trả: <b className="text-amber-300">{formatDisplayDate(returnModalOrder.returnDate)}</b>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReturnModalOrderId(null)}
                  className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
                  title="Đóng màn hình trả đồ"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Thanh tiến độ & nút tick nhanh */}
              <div className="px-4 sm:px-6 py-3 bg-slate-950/70 border-b border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs sm:text-sm font-bold">
                    {allReturned ? (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" /> Đã tick đủ {returnedCount}/{totalCount} mẫu trang phục!
                      </span>
                    ) : (
                      <span className="text-slate-200">
                        Đã tick trả: <span className="text-emerald-400">{returnedCount}/{totalCount}</span> mẫu
                        <span className="text-amber-400 ml-2">(Còn thiếu {remainingCount} mẫu chưa trả)</span>
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAllReturnItems(returnModalOrder.id, !allReturned)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${
                      allReturned
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/50'
                    }`}
                  >
                    {allReturned ? 'Bỏ tick tất cả' : 'Tick xanh tất cả'}
                  </button>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Danh sách từng mẫu trang phục với ô vuông tick xanh */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2.5">
                <p className="text-xs text-slate-400">
                  Nhấn vào ô vuông hoặc từng dòng mẫu trang phục để tick xanh các mẫu khách đã trả (tự động lưu ngay lập tức):
                </p>

                {itemsList.map((it, idx) => {
                  const isChecked = !!it.isReturned;
                  const matchedCostume = costumes.find(c => c.id === it.costumeId);
                  const imgSrc = costumeImagesMap[it.costumeId] || matchedCostume?.image || DEFAULT_IMAGE;

                  return (
                    <div
                      key={`${it.costumeId || idx}-${idx}`}
                      role="checkbox"
                      aria-checked={isChecked}
                      tabIndex={0}
                      onClick={() => handleToggleReturnItem(returnModalOrder.id, idx)}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          handleToggleReturnItem(returnModalOrder.id, idx);
                        }
                      }}
                      className={`w-full p-3 sm:p-3.5 rounded-2xl border-2 flex items-center gap-3 sm:gap-4 cursor-pointer select-none transition-all active:scale-[0.99] ${
                        isChecked
                          ? 'bg-emerald-950/40 border-emerald-500/70 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-slate-800/70 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {/* Ô vuông nhỏ tick xanh */}
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                          isChecked
                            ? 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                            : 'bg-slate-950 border-slate-500 text-transparent'
                        }`}
                      >
                        <Check className="w-5 h-5 stroke-[3.5]" />
                      </div>

                      {/* Ảnh mẫu trang phục */}
                      <img
                        src={imgSrc}
                        alt={it.costumeName}
                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border shrink-0 transition-opacity ${
                          isChecked ? 'border-emerald-500/50 opacity-75' : 'border-slate-600'
                        }`}
                      />

                      {/* Tên & số lượng mẫu */}
                      <div className="flex-1 min-w-0">
                        <div className={`font-bold text-sm sm:text-base leading-snug ${
                          isChecked ? 'text-emerald-200 line-through decoration-emerald-400/70' : 'text-white'
                        }`}>
                          {it.costumeName}
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                            isChecked
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                          }`}>
                            Số lượng: x{it.quantity}
                          </span>
                          {it.unitPrice > 0 && (
                            <span className="text-xs text-slate-400">
                              {formatVND(it.unitPrice)} / cái
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Nhãn trạng thái từng mẫu */}
                      <div className="shrink-0 text-right">
                        {isChecked ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                            <Check className="w-3.5 h-3.5 stroke-[3]" /> Đã trả
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold">
                            Chưa trả
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tóm tắt thanh toán & Nút hành động cuối màn hình */}
              <div className="px-4 sm:px-6 py-4 bg-slate-950 border-t border-slate-800 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                  <div>
                    <div className="text-slate-400">Tổng tiền thuê</div>
                    <div className="font-bold text-slate-100">{formatVND(returnModalOrder.totalRentPrice)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Tiền cọc giữ</div>
                    <div className="font-bold text-blue-300">{formatVND(returnModalOrder.depositAmount)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Đã thanh toán</div>
                    <div className="font-bold text-emerald-400">{formatVND(returnModalOrder.paidAmount)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Còn nợ</div>
                    <div className={`font-bold ${debt > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {debt > 0 ? formatVND(debt) : '0 đ (Đã đủ)'}
                    </div>
                  </div>
                </div>

                {!allReturned ? (
                  <div className="space-y-2.5">
                    <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Khách còn <b>{remainingCount} mẫu chưa trả</b>. Đơn hàng vẫn giữ trạng thái <b>Đang thuê</b> để bạn theo dõi các mẫu còn lại.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReturnModalOrderId(null)}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white font-bold text-sm shadow-lg active:scale-95 transition-all"
                    >
                      Lưu & Đóng (Giữ Trạng Thái Đang Thuê)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {debt > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCompleteReturnOrder(returnModalOrder.id, false)}
                          className="py-3 px-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" /> Trả Đủ Đồ (Còn Nợ {formatVND(debt)})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCompleteReturnOrder(returnModalOrder.id, true)}
                          className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
                        >
                          <CreditCard className="w-4 h-4" /> Trả Đủ Đồ & Thu Hết Nợ
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCompleteReturnOrder(returnModalOrder.id, false)}
                        className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" /> Xác Nhận Đã Trả Đủ Đồ (Hoàn Tất Đơn)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReturnModalOrderId(null)}
                      className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all"
                    >
                      Đóng tạm (Chưa chốt hoàn tất đơn)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== FORM TẠO / SỬA ĐƠN THUÊ ==================== */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
          <div className="bg-slate-800 border-t sm:border border-slate-700 w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base text-amber-300">
                {editingOrderId ? `Chỉnh Sửa Đơn Thuê #${editingOrderId}` : 'Tạo Đơn Thuê Trang Phục Mới'}
              </h3>
              <button onClick={() => setShowOrderModal(false)} className="p-1 rounded-full text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrder} className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="space-y-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-700/60 relative">
                <div className="text-xs font-bold text-amber-300 uppercase flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Thông tin người thuê
                </div>

                <div className="relative">
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Họ Tên Khách Hàng *</label>
                  <input
                    type="text"
                    required
                    placeholder="Gõ tên khách (tự động gợi ý khách quen)..."
                    value={orderForm.customerName}
                    onChange={(e) => handleCustomerNameChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />

                  {showSuggestions && suggestedCustomers.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-slate-800 border border-amber-400/50 rounded-xl shadow-2xl z-20 max-h-40 overflow-y-auto divide-y divide-slate-700">
                      {suggestedCustomers.map((c, i) => (
                        <div
                          key={i}
                          onClick={() => handleSelectSuggestedCustomer(c)}
                          className="p-2.5 hover:bg-slate-700 cursor-pointer text-xs"
                        >
                          <div className="font-bold text-amber-300">{c.name}</div>
                          <div className="text-slate-400 text-[11px]">{c.phone} - {c.address}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Số Điện Thoại *</label>
                    <input
                      type="tel"
                      required
                      placeholder="09xxxxxxxx"
                      value={orderForm.customerPhone}
                      onChange={(e) => setOrderForm({ ...orderForm, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Địa Chỉ / CCCD</label>
                    <input
                      type="text"
                      placeholder="Địa chỉ hoặc căn cước..."
                      value={orderForm.customerAddress}
                      onChange={(e) => setOrderForm({ ...orderForm, customerAddress: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Ngày Thuê</label>
                    <input
                      type="date"
                      value={orderForm.rentDate}
                      onChange={(e) => setOrderForm({ ...orderForm, rentDate: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Hẹn Ngày Trả</label>
                    <input
                      type="date"
                      value={orderForm.returnDate}
                      onChange={(e) => setOrderForm({ ...orderForm, returnDate: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* CHỌN ĐỒ THUÊ VÀ ĐIỀN ĐƠN GIÁ CÓ HIỆU ỨNG NHẤP NHÁY ĐỎ */}
              <div className="space-y-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-700/60">
                <div className="text-xs font-bold text-amber-300 uppercase flex items-center justify-between">
                  <span>Chọn trang phục / đạo cụ thuê:</span>
                  <span className="text-[11px] text-slate-400">
                    Đã chọn: <b className="text-amber-400">
                      {Object.values(orderForm.selectedItems).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0)}
                    </b> món
                  </span>
                </div>

                <div className="flex gap-1 overflow-x-auto pb-1 text-xs no-scrollbar">
                  {categories.map(cat => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setModalCategoryTab(cat)}
                      className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap text-xs transition-all ${
                        modalCategoryTab === cat ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
                  {inventoryStats
                    .filter(c => c.category === modalCategoryTab)
                    .map(item => {
                      const itemData = orderForm.selectedItems[item.id] || { quantity: 0, unitPrice: 0 };
                      const selectedCount = itemData.quantity;
                      const isPriceMissing = selectedCount > 0 && (!itemData.unitPrice || itemData.unitPrice === 0);
                      const periodAvail = getModalItemAvailability(item.id);
                      const availableInPeriod = periodAvail.availableQty;
                      const isOverbooked = selectedCount > availableInPeriod;

                      return (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border transition-all text-xs ${
                            isOverbooked
                              ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-400/40'
                              : selectedCount > 0
                              ? 'bg-slate-800/95 border-amber-400/60 shadow-sm ring-1 ring-amber-400/20'
                              : 'bg-slate-800/60 border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 min-w-0 pr-2">
                              <img
                                src={item.image || DEFAULT_IMAGE}
                                alt={item.name}
                                onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-200 truncate">{item.name}</p>
                                <p className="text-[11px] text-slate-400">
                                  Kho trống (trong kỳ): <span className="font-bold text-emerald-400">{availableInPeriod}</span>
                                  {isOverbooked && (
                                    <span className="text-amber-400 ml-1 font-bold">(Lấy ngoài +{selectedCount - availableInPeriod})</span>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-1.5 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => handleItemQtyChange(item.id, -1)}
                                disabled={selectedCount <= 0}
                                className="w-7 h-7 rounded-lg bg-slate-700 text-slate-200 disabled:opacity-30 flex items-center justify-center font-bold text-sm"
                              >
                                -
                              </button>
                              <span className="w-6 text-center font-bold text-amber-300 text-sm">{selectedCount}</span>
                              <button
                                type="button"
                                onClick={() => handleItemQtyChange(item.id, 1)}
                                className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-sm"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* CẢNH BÁO TRÙNG LỊCH & NHẮC NHỞ THUÊ NGOÀI */}
                          {isOverbooked && (
                            <div className="mt-2.5 p-2 rounded-xl bg-slate-900/80 border border-amber-500/50 text-[11px] space-y-1 text-amber-200">
                              <div className="font-bold flex items-center gap-1 text-amber-300">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 animate-bounce" />
                                <span>⚠️ Trùng lịch thuê ({formatDisplayDate(orderForm.rentDate)} - {formatDisplayDate(orderForm.returnDate)}):</span>
                              </div>
                              <div className="text-slate-300">
                                Mẫu <b>{item.name}</b> chỉ còn trống <b>{availableInPeriod}</b> bộ (Tổng kho: {periodAvail.totalQty}).
                              </div>
                              {periodAvail.conflicts.map((conf, ci) => (
                                <div key={ci} className="text-rose-300 font-medium pl-1 border-l-2 border-rose-500">
                                  • Đã bị trùng với đơn của khách: <b>{conf.customerName}</b> ({conf.phone}) từ {formatDisplayDate(conf.rentDate)} đến {formatDisplayDate(conf.returnDate)} (SL đặt: {conf.quantity} bộ).
                                </div>
                              ))}
                              <div className="text-amber-300 font-bold pt-1 border-t border-amber-500/30 flex items-center gap-1">
                                <span>💡 Nhắc nhở: Cần liên hệ thuê thêm trang phục bên ngoài để đáp ứng đủ số lượng cho khách!</span>
                              </div>
                            </div>
                          )}

                          {/* Ô NHẬP ĐƠN GIÁ NHẤP NHÁY ĐỎ KHI CHƯA NHẬP */}
                          {selectedCount > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-1">
                                <span className={`text-[11px] font-medium whitespace-nowrap ${isPriceMissing ? 'text-rose-400 font-bold' : 'text-amber-300'}`}>
                                  {isPriceMissing ? '⚠️ Nhập đơn giá:' : 'Đơn giá:'}
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="Nhập giá..."
                                  value={formatInputNumber(itemData.unitPrice)}
                                  onChange={(e) => handleItemUnitPriceChange(item.id, e.target.value)}
                                  className={`w-full max-w-[130px] px-2.5 py-1.5 rounded-lg text-slate-100 text-xs font-bold focus:outline-none transition-all ${
                                    isPriceMissing
                                      ? 'bg-rose-950/40 border-2 border-rose-500 animate-price-alert'
                                      : 'bg-slate-900 border border-slate-700 focus:border-amber-400'
                                  }`}
                                />
                                <span className="text-[11px] text-slate-400">₫</span>
                              </div>
                              <div className="text-[11px] text-right font-bold text-emerald-400 whitespace-nowrap">
                                = {formatVND(selectedCount * (Number(itemData.unitPrice) || 0))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>

                {/* DANH SÁCH TẤT CẢ CÁC MẪU VỪA CHỌN THUÊ BÊN DƯỚI */}
                {selectedCostumesList.length > 0 && (
                  <div className="pt-3 border-t border-slate-700/80 space-y-2">
                    <div className="text-xs font-bold text-amber-300 uppercase flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Danh sách đồ vừa chọn ({selectedCostumesList.length} mẫu)
                      </span>
                      <span className="text-[11px] text-emerald-400 font-mono font-bold">
                        Tổng đồ: {formatVND(orderForm.subTotal)}
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {selectedCostumesList.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2 bg-slate-800/90 border border-slate-700 rounded-xl text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0 pr-2">
                            <span className="font-mono text-slate-400 text-[10px]">{idx + 1}.</span>
                            <img
                              src={item.image || DEFAULT_IMAGE}
                              alt={item.name}
                              onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                              className="w-7 h-7 rounded-md object-cover flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-200 truncate text-[11px]">{item.name}</p>
                              <p className="text-[10px] text-slate-400">
                                {formatVND(item.unitPrice)} × {item.quantity} = <b className="text-amber-300">{formatVND(item.total)}</b>
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveSelectedItem(item.id)}
                            className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/20 active:scale-95 flex-shrink-0"
                            title="Bỏ chọn món này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* CHI PHÍ & THANH TOÁN CÓ CHIẾT KHẤU & TỰ ĐỘNG TÍNH */}
              <div className="space-y-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-700/60">
                <div className="text-xs font-bold text-amber-300 uppercase flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Chi phí & Thanh toán</span>
                  {orderForm.subTotal > 0 && (
                    <span className="text-[11px] text-slate-300 font-normal">
                      Tổng tiền đồ: <b className="text-amber-400">{formatVND(orderForm.subTotal)}</b>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">
                      Chiết Khấu / Giảm Giá (VNĐ)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={formatInputNumber(orderForm.discountAmount)}
                      onChange={(e) => handleDiscountChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-bold text-rose-300 focus:outline-none focus:border-rose-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">
                      Tổng Tiền Thuê (Sau giảm) *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="0"
                      value={formatInputNumber(orderForm.totalRentPrice)}
                      onChange={(e) => setOrderForm({ ...orderForm, totalRentPrice: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Tiền Cọc Giữ Đồ (VNĐ)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={formatInputNumber(orderForm.depositAmount)}
                      onChange={(e) => setOrderForm({ ...orderForm, depositAmount: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-bold text-blue-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-medium block mb-1">Khách Trả Trước (VNĐ)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={formatInputNumber(orderForm.paidAmount)}
                      onChange={(e) => setOrderForm({ ...orderForm, paidAmount: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-bold text-emerald-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
                  <span className="text-slate-300 font-medium">Còn Nợ Thu Sau:</span>
                  <span className="font-extrabold text-sm text-rose-400">
                    {formatVND(
                      Math.max(0, parseInputNumber(orderForm.totalRentPrice) - parseInputNumber(orderForm.paidAmount))
                    )}
                  </span>
                </div>

                <div>
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Ghi Chú Đơn Hàng</label>
                  <input
                    type="text"
                    placeholder="Diễn văn nghệ, yêu cầu riêng..."
                    value={orderForm.notes}
                    onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm shadow-lg active:scale-98"
                >
                  {editingOrderId ? 'Lưu Thay Đổi Đơn Hàng' : 'Hoàn Tất & Tạo Đơn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL TẠO DANH MỤC MỚI ==================== */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-xs rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-amber-300">Tạo Danh Mục Mới</h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Ví dụ: Áo bà ba, Váy múa Tây Bắc..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="w-full py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl"
              >
                Thêm Danh Mục
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL THÊM SẢN PHẨM MỚI ==================== */}
      {showCostumeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
          <div className="bg-slate-800 border-t sm:border border-slate-700 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-sm text-amber-300">Thêm Mẫu Mới Vào Kho</h3>
              <button onClick={() => { stopCamera(); setShowCostumeModal(false); }} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCostume} className="p-4 space-y-3 overflow-y-auto">
              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">Tên Mẫu Sản Phẩm *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đồ múa quạt lụa sen..."
                  value={costumeForm.name}
                  onChange={(e) => setCostumeForm({ ...costumeForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Danh Mục</label>
                  <select
                    value={costumeForm.category}
                    onChange={(e) => setCostumeForm({ ...costumeForm, category: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-300 font-medium block mb-1">Số Lượng Tổng</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={costumeForm.totalQty}
                    onChange={(e) => setCostumeForm({ ...costumeForm, totalQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">Size / Quy cách</label>
                <input
                  type="text"
                  placeholder="S, M, L hoặc Tiêu chuẩn..."
                  value={costumeForm.size}
                  onChange={(e) => setCostumeForm({ ...costumeForm, size: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] text-slate-300 font-medium block">Hình Ảnh Sản Phẩm</label>
                {showCamera ? (
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-square flex flex-col items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <div className="absolute bottom-3 flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={takePhoto}
                        className="px-4 py-2 bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg"
                      >
                        Chụp Ngay
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {costumeForm.image && (
                      <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-xl border border-emerald-500/40">
                        <div className="flex items-center gap-2">
                          <img src={costumeForm.image} alt="Preview" className="w-14 h-14 rounded-lg object-cover" />
                          <span className="text-[11px] text-emerald-400 font-medium">✓ Đã sẵn sàng lưu lên Cloud</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCostumeForm(prev => ({ ...prev, image: '' }))}
                          className="p-1 text-slate-400 hover:text-rose-400"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={(e) => handleImageFileChange(e, false)}
                      className="hidden"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        className="py-2.5 px-2 bg-slate-900 border border-dashed border-amber-400/60 rounded-xl text-xs text-amber-300 font-semibold flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <ImageIcon className="w-4 h-4" /> Từ Thư Viện Ảnh
                      </button>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="py-2.5 px-2 bg-slate-900 border border-dashed border-slate-700 rounded-xl text-xs text-slate-300 font-semibold flex items-center justify-center gap-1.5 active:scale-95 hover:border-slate-600"
                      >
                        <Camera className="w-4 h-4 text-amber-400" /> Chụp Camera
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingCostume}
                  className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow active:scale-95 disabled:opacity-50"
                >
                  {isSavingCostume ? 'Đang lưu mẫu & ảnh lên Cloud...' : 'Lưu Vào Kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MẪU IN PHIẾU THUÊ CHUẨN A4 / PDF ==================== */}
      {showInvoiceModal && viewInvoiceOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white text-slate-900 w-full max-w-xl rounded-2xl p-6 shadow-2xl relative space-y-4 max-h-[92vh] overflow-y-auto print:max-h-none print:overflow-visible print-container">
            <button
              onClick={() => setShowInvoiceModal(false)}
              className="absolute top-3 right-3 p-1 rounded-full bg-slate-100 text-slate-500 hover:text-black no-print"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-extrabold text-base sm:text-lg uppercase text-amber-800">
                    Trang Phục Biểu Diễn Dương Khiêm
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    <b>Địa chỉ:</b> 375 QL1A, xã Tuy An Bắc – Đắk Lắk
                  </p>
                  <p className="text-xs text-slate-600">
                    <b>Hotline:</b> 0392704934
                  </p>
                </div>
                <div className="w-12 h-12 flex-shrink-0">
                  <RoyalDressLogo className="w-12 h-12" />
                </div>
              </div>

              <div className="text-center mt-3 pt-2 border-t border-dashed">
                <h3 className="font-black text-lg text-slate-900 uppercase tracking-wider">
                  PHIẾU THUÊ TRANG PHỤC & ĐẠO CỤ
                </h3>
                <p className="text-xs text-slate-500">Mã phiếu: <b>#{viewInvoiceOrder.id}</b></p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>Khách hàng: <b>{viewInvoiceOrder.customerName}</b></div>
              <div>Số điện thoại: <b>{viewInvoiceOrder.customerPhone}</b></div>
              <div>Địa chỉ/CCCD: {viewInvoiceOrder.customerAddress || 'Tại cửa hàng'}</div>
              <div>
                Thời hạn: <b>{formatDisplayDate(viewInvoiceOrder.rentDate)}</b> ➔ <b>{formatDisplayDate(viewInvoiceOrder.returnDate)}</b>
              </div>
            </div>

            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 border-b border-slate-300 font-bold text-slate-700">
                  <tr>
                    <th className="p-2 w-8 text-center">STT</th>
                    <th className="p-2">Tên Trang Phục / Đạo Cụ</th>
                    <th className="p-2 w-16 text-center">SL</th>
                    <th className="p-2 w-24 text-right">Đơn giá</th>
                    <th className="p-2 w-24 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {viewInvoiceOrder.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="p-2 text-center text-slate-500">{idx + 1}</td>
                      <td className="p-2 font-medium text-slate-800">{it.costumeName}</td>
                      <td className="p-2 text-center font-bold text-slate-900">{it.quantity}</td>
                      <td className="p-2 text-right text-slate-600">
                        {it.unitPrice > 0 ? formatVND(it.unitPrice) : '-'}
                      </td>
                      <td className="p-2 text-right font-semibold text-slate-900">
                        {it.unitPrice > 0 ? formatVND(it.quantity * it.unitPrice) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-xs space-y-1 pt-1">
              {viewInvoiceOrder.discountAmount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Chiết khấu / Giảm giá:</span>
                  <span className="font-semibold text-rose-600">- {formatVND(viewInvoiceOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tổng tiền thuê:</span>
                <span className="font-bold">{formatVND(viewInvoiceOrder.totalRentPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tiền cọc đảm bảo:</span>
                <span className="font-medium">{formatVND(viewInvoiceOrder.depositAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Khách đã thanh toán:</span>
                <span className="font-semibold text-emerald-700">{formatVND(viewInvoiceOrder.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold border-t pt-1">
                <span>Số tiền còn nợ:</span>
                <span className="text-rose-600">
                  {formatVND(Math.max(0, (viewInvoiceOrder.totalRentPrice || 0) - (viewInvoiceOrder.paidAmount || 0)))}
                </span>
              </div>
            </div>

            <div className="border-t pt-2.5 text-[11px] text-slate-600 space-y-2.5">
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-2.5 space-y-1.5 leading-relaxed">
                <p className="font-bold text-slate-800 uppercase tracking-wide text-[10.5px]">
                  Lưu ý dành cho khách hàng:
                </p>
                <p>
                  <b>1. Kiểm tra đồ:</b> Quý khách vui lòng kiểm tra kỹ tình trạng và số lượng trang phục/đạo cụ trước khi nhận và khi hoàn trả.
                </p>
                <div className="space-y-0.5">
                  <p>
                    <b>2. Chính sách Đổi / Trả:</b>
                  </p>
                  <p className="pl-3">
                    - Sau khi mang đồ ra khỏi cửa hàng, quý khách vẫn được hỗ trợ đổi sang mẫu khác nếu chưa ưng ý.
                  </p>
                  <p className="pl-3">
                    - Trường hợp quý khách hoàn trả đồ và hủy thuê (không tiếp tục thuê) bất kỳ mẫu trang phục/đạo cụ nào, cửa hàng xin phép thu 50% tổng giá trị tiền thuê của các món đồ đã chọn.
                  </p>
                </div>
                <p>
                  <b>3. Hư hỏng / Mất mát:</b> Quý khách vui lòng giữ gìn trang phục/đạo cụ cẩn thận. Nếu xảy ra hư hỏng, rách hoặc mất mát, quý khách chịu trách nhiệm bồi thường theo giá trị thỏa thuận với cửa hàng.
                </p>
              </div>

              <div className="grid grid-cols-2 text-center pt-2">
                <div>
                  <b className="text-slate-800">Người Thuê Đồ</b>
                  <p className="text-[10px] text-slate-400 mt-0.5">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16" />
                </div>

                <div className="flex flex-col items-center">
                  <b className="text-slate-800">Đại diện bên Thuê</b>
                  <p className="text-[10px] text-slate-400 mt-0.5">(Ký nhận)</p>
                  <div className="h-14 flex items-center justify-center my-1">
                    <SignatureSVG className="h-12 w-auto" />
                  </div>
                  <b className="text-xs text-slate-900 font-bold uppercase tracking-wide">
                    Dương Thị Minh Khiêm
                  </b>
                </div>
              </div>
            </div>

            <div className="pt-2 no-print">
              <button
                onClick={() => window.print()}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800"
              >
                <Printer className="w-4 h-4" /> In Phiếu Hóa Đơn (Khổ A4 / Lưu PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL CHỌN & XEM TRƯỚC GIAO DIỆN 4 MÙA - SỰ KIỆN ==================== */}
      {showThemeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 no-print">
          <div
            className="bg-slate-900 border w-full max-w-xl rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            style={{ borderColor: activeTheme.bannerBorder }}
          >
            <div
              className="px-4 sm:px-5 py-3.5 border-b flex items-center justify-between"
              style={{ background: activeTheme.bannerGradient, borderColor: activeTheme.bannerBorder }}
            >
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5" style={{ color: activeTheme.accentColor }} />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white">
                    Giao Diện 4 Mùa & Sự Kiện Lễ Hội
                  </h3>
                  <p className="text-[11px] text-slate-200/80">
                    Tự động đổi màu sắc & hiệu ứng theo ngày Dương lịch + Âm lịch
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                className="p-1.5 rounded-full bg-slate-950/60 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Tùy chọn tự động theo ngày thực tế */}
              <button
                type="button"
                onClick={() => handleSelectTheme('auto')}
                className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                  manualThemeId === 'auto'
                    ? 'bg-emerald-500/15 border-emerald-400 shadow-lg'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 font-bold text-sm text-white">
                    <span>🗓️ Tự động theo ngày thực tế</span>
                    {manualThemeId === 'auto' && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-extrabold">ĐANG BẬT</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">
                    Hôm nay ({formatDisplayDate(todayStr)} · {lunarStr}):{' '}
                    <b className="text-amber-300">
                      {THEME_CATALOG[autoThemeId]?.emoji} {THEME_CATALOG[autoThemeId]?.name}
                    </b>
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {(THEME_CATALOG[autoThemeId]?.swatchColors || []).map((c, idx) => (
                    <span key={idx} className="w-3.5 h-3.5 rounded-full border border-white/30" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </button>

              {/* 4 Mùa trong năm */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  Giao diện 4 Mùa (Xuân · Hạ · Thu · Đông)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(THEME_CATALOG)
                    .filter(t => t.kind === 'season')
                    .map(t => {
                      const isSelected = manualThemeId === t.id || (manualThemeId === 'auto' && autoThemeId === t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectTheme(t.id)}
                          className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
                            isSelected
                              ? 'border-white/80 shadow-lg'
                              : 'bg-slate-800/50 border-slate-700/80 hover:border-slate-500'
                          }`}
                          style={isSelected ? { background: t.bannerGradient, borderColor: t.accentColor } : undefined}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-lg">{t.emoji}</span>
                            <div className="flex items-center gap-1">
                              {t.swatchColors.map((c, i) => (
                                <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />
                              ))}
                            </div>
                          </div>
                          <div className="font-bold text-xs sm:text-sm text-white mt-1.5">{t.name}</div>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Các sự kiện & ngày lễ lớn */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  Giao diện theo Sự Kiện & Ngày Lễ Việt Nam
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.values(THEME_CATALOG)
                    .filter(t => t.kind === 'event')
                    .map(t => {
                      const isSelected = manualThemeId === t.id || (manualThemeId === 'auto' && autoThemeId === t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectTheme(t.id)}
                          className={`p-3 rounded-2xl border text-left transition-all active:scale-95 flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'shadow-lg'
                              : 'bg-slate-800/50 border-slate-700/80 hover:border-slate-500'
                          }`}
                          style={isSelected ? { background: t.bannerGradient, borderColor: t.accentColor } : undefined}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xl shrink-0">{t.emoji}</span>
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-white truncate">{t.name}</div>
                              <div className="text-[10px] text-slate-300 truncate">{t.badgeLabel}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {t.swatchColors.map((c, i) => (
                              <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                className="px-4 py-2 rounded-xl font-bold text-xs shadow active:scale-95 transition-transform"
                style={{ background: activeTheme.ctaGradient, color: activeTheme.ctaTextColor }}
              >
                Xong
              </button>
            </div>
          </div>
        </div>
      )}

      {/* THANH ĐIỀU HƯỚNG DƯỚI ĐÁY */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md border-t px-3 py-2 flex justify-around items-center max-w-6xl mx-auto shadow-2xl no-print transition-colors duration-300"
        style={{
          background: activeTheme.navBg,
          borderColor: activeTheme.headerBorder
        }}
      >
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-transform duration-150 ${
            activeTab === 'dashboard' ? 'font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          style={activeTab === 'dashboard' ? { color: activeTheme.navActiveColor } : undefined}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Tổng Quan</span>
        </button>

        <button
          onClick={() => { setActiveTab('orders'); setOrdersSubTab('active'); }}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-transform duration-150 relative ${
            activeTab === 'orders' ? 'font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          style={activeTab === 'orders' ? { color: activeTheme.navActiveColor } : undefined}
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Đơn Thuê</span>
          {dashboardStats.overdue > 0 && (
            <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-black text-[9px] flex items-center justify-center shadow tabular-nums">
              {dashboardStats.overdue}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('costumes')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-transform duration-150 ${
            activeTab === 'costumes' ? 'font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          style={activeTab === 'costumes' ? { color: activeTheme.navActiveColor } : undefined}
        >
          <Package className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Kho & Đạo Cụ</span>
        </button>

        <button
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-transform duration-150 ${
            activeTab === 'stats' ? 'font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          style={activeTab === 'stats' ? { color: activeTheme.navActiveColor } : undefined}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Doanh Thu</span>
        </button>
      </nav>

      {/* MODAL XUẤT BÁO CÁO THUẾ S1a-HKD (EXCEL) */}
      <TaxReportModal
        isOpen={showTaxReportModal}
        onClose={() => setShowTaxReportModal(false)}
        orders={orders}
        trashOrders={trashOrders}
        defaultYear={Number(currentYearPrefix)}
      />

      {/* THÔNG BÁO TRẠNG THÁI LƯU ĐƠN HÀNG */}
      {orderNotice && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-3 w-full max-w-md no-print pointer-events-none">
          <div
            className={`px-4 py-2.5 rounded-2xl border shadow-2xl text-xs font-bold flex items-center justify-center gap-2 backdrop-blur-md pointer-events-auto ${
              orderNotice.tone === 'success'
                ? 'bg-emerald-900/90 border-emerald-400/60 text-emerald-100'
                : orderNotice.tone === 'error'
                ? 'bg-rose-900/92 border-rose-400/70 text-rose-100'
                : 'bg-slate-900/92 border-amber-400/60 text-amber-200'
            }`}
          >
            {orderNotice.tone === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-300" />
            ) : orderNotice.tone === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-300" />
            ) : (
              <RefreshCw className="w-4 h-4 shrink-0 animate-spin text-amber-300" />
            )}
            <span className="truncate">{orderNotice.text}</span>
            {orderNotice.tone === 'error' && failedSyncCount > 0 && (
              <button
                type="button"
                onClick={() => flushFailedMutations()}
                className="ml-1 px-2 py-0.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] shrink-0"
              >
                Thử lại
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
