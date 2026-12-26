import React, { useState, useMemo, useEffect } from 'react';
import { X, FileSpreadsheet, Download, Calendar, CheckCircle, AlertTriangle, Filter } from 'lucide-react';
import {
  loadS1aConfig,
  saveS1aConfig,
  buildS1aReportData,
  exportS1aHkdToExcel,
  formatDateDMY,
  isFullYearRange,
  getS1aFileName
} from '../utils/s1aHkdReport';

const formatMoney = (num) => new Intl.NumberFormat('vi-VN').format(Number(num) || 0);

export default function TaxReportModal({ isOpen, onClose, orders = [], trashOrders = [], defaultYear }) {
  const initialYear = String(defaultYear || new Date().getFullYear());

  const [config, setConfig] = useState(() => loadS1aConfig());
  const [rangeMode, setRangeMode] = useState('year'); // 'year' | 'custom'
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [customStart, setCustomStart] = useState(`${initialYear}-01-01`);
  const [customEnd, setCustomEnd] = useState(`${initialYear}-12-31`);
  const [previewOnlyActive, setPreviewOnlyActive] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);

  // Tự động lưu thông tin tiêu đề sổ vào khóa localStorage riêng biệt (không đụng Firebase / dữ liệu gốc)
  useEffect(() => {
    saveS1aConfig(config);
  }, [config]);

  const effectiveStart = rangeMode === 'year' ? `${selectedYear}-01-01` : customStart;
  const effectiveEnd = rangeMode === 'year' ? `${selectedYear}-12-31` : customEnd;

  const yearOptions = useMemo(() => {
    const base = Number(defaultYear) || new Date().getFullYear();
    const years = new Set([base - 2, base - 1, base, base + 1, base + 2, 2027]);
    orders.forEach(o => {
      if (o && typeof o.rentDate === 'string' && /^\d{4}-/.test(o.rentDate)) {
        years.add(Number(o.rentDate.slice(0, 4)));
      }
    });
    return Array.from(years).filter(Boolean).sort((a, b) => a - b);
  }, [defaultYear, orders]);

  const reportData = useMemo(
    () => buildS1aReportData({
      orders,
      trashOrders,
      startDate: effectiveStart,
      endDate: effectiveEnd
    }),
    [orders, trashOrders, effectiveStart, effectiveEnd]
  );

  const previewRows = useMemo(() => {
    if (!previewOnlyActive) return reportData.rows;
    return reportData.rows.filter(r => r.rowType !== 'empty');
  }, [reportData.rows, previewOnlyActive]);

  const fullYear = isFullYearRange(effectiveStart, effectiveEnd);
  const fileName = getS1aFileName(effectiveStart, effectiveEnd);
  const isInvalidRange = !effectiveStart || !effectiveEnd || effectiveStart > effectiveEnd;

  if (!isOpen) return null;

  const handleFieldChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleExport = async () => {
    if (isInvalidRange || isExporting) return;
    setIsExporting(true);
    setExportStatus(null);
    try {
      const savedName = await exportS1aHkdToExcel({
        config,
        startDate: effectiveStart,
        endDate: effectiveEnd,
        reportData
      });
      setExportStatus({ type: 'success', text: `Đã xuất thành công file ${savedName}` });
    } catch (err) {
      console.error('Lỗi xuất file Excel S1a-HKD:', err);
      setExportStatus({ type: 'error', text: 'Không thể xuất file Excel. Vui lòng thử lại!' });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 no-print">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl rounded-3xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Thanh tiêu đề modal */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-950/90 border-b border-slate-700/80 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-amber-300 flex items-center gap-2 truncate">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400 shrink-0" />
              Xuất Sổ Chi Tiết Doanh Thu (Mẫu số S1a-HKD)
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              Theo Thông tư số 152/2025/TT-BTC • File tải về: <span className="text-emerald-300 font-mono">{fileName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-300 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 text-xs">
          {/* 1. Bộ lọc khoảng thời gian & Thông tin tiêu đề sổ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Khoảng thời gian */}
            <div className="lg:col-span-5 bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 space-y-3">
              <div className="font-bold text-amber-300 uppercase flex items-center gap-1.5 text-[11px]">
                <Calendar className="w-3.5 h-3.5" /> 1. Khoảng thời gian báo cáo
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRangeMode('year')}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    rangeMode === 'year'
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'bg-slate-900 text-slate-300 border border-slate-700'
                  }`}
                >
                  Chọn nhanh theo Năm
                </button>
                <button
                  type="button"
                  onClick={() => setRangeMode('custom')}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
                    rangeMode === 'custom'
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'bg-slate-900 text-slate-300 border border-slate-700'
                  }`}
                >
                  Tùy chọn ngày
                </button>
              </div>

              {rangeMode === 'year' ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="text-slate-300 font-medium whitespace-nowrap">Năm kê khai:</label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-amber-200 font-bold focus:outline-none focus:border-amber-400"
                    >
                      {yearOptions.map(yr => (
                        <option key={yr} value={String(yr)}>
                          Năm {yr} (01/01/{yr} - 31/12/{yr})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {yearOptions.filter(y => y >= 2025 && y <= 2028).map(yr => (
                      <button
                        type="button"
                        key={yr}
                        onClick={() => setSelectedYear(String(yr))}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                          selectedYear === String(yr)
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-amber-400/60'
                        }`}
                      >
                        Năm {yr}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Từ ngày:</label>
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Đến ngày:</label>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {isInvalidRange && (
                <div className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.
                </div>
              )}

              {/* Tóm tắt nhanh */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-2">
                  <div className="text-slate-400">Tổng số ngày</div>
                  <div className="font-bold text-slate-100 tabular-nums mt-0.5">
                    {reportData.totalDays} ngày <span className="text-emerald-400 font-normal">({reportData.activeDays} có đơn)</span>
                  </div>
                </div>
                <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-2">
                  <div className="text-slate-400">Đơn hợp lệ</div>
                  <div className="font-bold text-slate-100 tabular-nums mt-0.5">
                    {reportData.validOrdersCount} đơn <span className="text-slate-400 font-normal">({reportData.rows.length} dòng)</span>
                  </div>
                </div>
                <div className="col-span-2 bg-emerald-500/10 border border-emerald-500/35 rounded-xl p-2.5 flex items-center justify-between">
                  <span className="text-emerald-300 font-semibold">Tổng cộng doanh thu (Cột C):</span>
                  <span className="text-sm font-black text-emerald-300 tabular-nums">
                    {formatMoney(reportData.totalRevenue)} đ
                  </span>
                </div>
              </div>
            </div>

            {/* Thông tin tiêu đề sổ (tự động lưu localStorage riêng) */}
            <div className="lg:col-span-7 bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 uppercase text-[11px]">
                  2. Thông tin tiêu đề sổ (tự động lưu trên máy)
                </span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Đã lưu tự động
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">Tên hộ kinh doanh</label>
                  <input
                    type="text"
                    value={config.businessName}
                    onChange={(e) => handleFieldChange('businessName', e.target.value)}
                    placeholder="Trang phục biểu diễn Dương Khiêm"
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">Mã số thuế</label>
                  <input
                    type="text"
                    value={config.taxCode}
                    onChange={(e) => handleFieldChange('taxCode', e.target.value)}
                    placeholder="Nhập mã số thuế hộ kinh doanh..."
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-300 block mb-1">Địa chỉ</label>
                  <input
                    type="text"
                    value={config.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="Địa chỉ hộ kinh doanh..."
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">Địa điểm kinh doanh</label>
                  <input
                    type="text"
                    value={config.businessLocation}
                    onChange={(e) => handleFieldChange('businessLocation', e.target.value)}
                    placeholder="Địa điểm kinh doanh..."
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">Tên người đại diện ký tên</label>
                  <input
                    type="text"
                    value={config.representativeName}
                    onChange={(e) => handleFieldChange('representativeName', e.target.value)}
                    placeholder="Họ và tên người đại diện..."
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Thông báo kết quả xuất file */}
          {exportStatus && (
            <div
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                exportStatus.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
              }`}
            >
              {exportStatus.type === 'success' ? (
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              )}
              <span>{exportStatus.text}</span>
            </div>
          )}

          {/* 3. Bảng xem trước (Preview) chuẩn Mẫu số S1a-HKD */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                3. Xem trước sổ S1a-HKD ({previewRows.length}/{reportData.rows.length} dòng)
              </div>
              <button
                type="button"
                onClick={() => setPreviewOnlyActive(prev => !prev)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border transition-all ${
                  previewOnlyActive
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                <Filter className="w-3 h-3" />
                {previewOnlyActive ? 'Đang chỉ hiện ngày có đơn' : 'Chỉ xem nhanh ngày có đơn'}
              </button>
            </div>

            <div className="bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-inner p-3 sm:p-5 space-y-3" style={{ fontFamily: "'Times New Roman', serif" }}>
              {/* Header mẫu S1a-HKD */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-[11px] sm:text-xs">
                <div className="sm:col-span-7 space-y-0.5">
                  <p className="font-bold">HỘ, CÁ NHÂN KINH DOANH: {config.businessName || '...'}</p>
                  <p>Địa chỉ: {config.address || '...'}</p>
                  <p>Mã số thuế: {config.taxCode || '..............................'}</p>
                </div>
                <div className="sm:col-span-5 sm:text-center space-y-0.5">
                  <p className="font-bold">Mẫu số S1a-HKD</p>
                  <p className="italic text-[10px] sm:text-[11px] text-slate-700">
                    (Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)
                  </p>
                </div>
              </div>

              <div className="text-center space-y-0.5 pt-1">
                <h3 className="font-bold text-sm sm:text-base tracking-wide" style={{ color: '#7B3F4C' }}>
                  SỔ CHI TIẾT DOANH THU BÁN HÀNG HÓA, DỊCH VỤ
                </h3>
                <p className="text-[11px] sm:text-xs">Địa điểm kinh doanh: {config.businessLocation || config.address || '...'}</p>
                <p className="text-[11px] sm:text-xs italic">
                  {fullYear
                    ? `Kỳ kê khai: Năm ${fullYear}`
                    : `Kỳ kê khai: Từ ngày ${formatDateDMY(effectiveStart)} đến ngày ${formatDateDMY(effectiveEnd)}`}
                </p>
                <p className="text-right text-[11px] italic text-slate-700 pr-1">Đơn vị tính: Đồng</p>
              </div>

              {/* Bảng cuộn xem trước */}
              <div className="overflow-auto max-h-80 border border-slate-400">
                <table className="w-full text-[11px] sm:text-xs border-collapse min-w-[540px]">
                  <thead className="sticky top-0 z-10">
                    <tr style={{ backgroundColor: '#7B3F4C', color: '#FFFFFF' }}>
                      <th className="border border-white/80 py-1.5 px-2 w-28 text-center font-bold">Ngày tháng</th>
                      <th className="border border-white/80 py-1.5 px-2 text-center font-bold">Diễn giải</th>
                      <th className="border border-white/80 py-1.5 px-2 w-36 text-center font-bold">Số tiền</th>
                    </tr>
                    <tr style={{ backgroundColor: '#7B3F4C', color: '#FFFFFF' }}>
                      <th className="border border-white/80 py-1 px-2 text-center font-bold">A</th>
                      <th className="border border-white/80 py-1 px-2 text-center font-bold">B</th>
                      <th className="border border-white/80 py-1 px-2 text-center font-bold">1</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 text-center italic text-slate-500 border border-slate-300">
                          {isInvalidRange ? 'Khoảng thời gian chưa hợp lệ.' : 'Không có dòng đơn thuê nào trong khoảng thời gian đã chọn.'}
                        </td>
                      </tr>
                    ) : (
                      previewRows.map((row, idx) => (
                        <tr
                          key={`${row.dateKey}-${idx}`}
                          className={
                            row.rowType === 'discount'
                              ? 'text-red-800 italic bg-rose-50/40'
                              : row.rowType === 'empty'
                              ? 'text-slate-500 italic'
                              : 'text-slate-900'
                          }
                        >
                          <td className="border border-slate-300 py-1 px-2 text-center tabular-nums whitespace-nowrap">
                            {row.displayDate}
                          </td>
                          <td className="border border-slate-300 py-1 px-2">
                            {row.description}
                          </td>
                          <td className="border border-slate-300 py-1 px-2 text-right tabular-nums whitespace-nowrap">
                            {formatMoney(row.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot>
                    <tr style={{ backgroundColor: '#F6ECEE', color: '#7B3F4C' }} className="font-bold">
                      <td colSpan={2} className="border border-slate-500 py-1.5 px-2 text-center">
                        Tổng cộng
                      </td>
                      <td className="border border-slate-500 py-1.5 px-2 text-right tabular-nums whitespace-nowrap">
                        {formatMoney(reportData.totalRevenue)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Phần ký tên xem trước */}
              <div className="flex justify-end pt-2">
                <div className="w-60 text-center text-[11px] space-y-0.5">
                  <p className="italic">
                    Ngày ..... tháng ..... năm {fullYear || (effectiveEnd ? effectiveEnd.slice(0, 4) : '.....')}
                  </p>
                  <p className="font-bold">Người đại diện hộ kinh doanh / cá nhân kinh doanh</p>
                  <p className="italic text-slate-600">(Ký, ghi rõ họ tên)</p>
                  <div className="h-10" />
                  {config.representativeName && (
                    <p className="font-bold">{config.representativeName}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chân modal: Nút tải Excel */}
        <div className="px-4 sm:px-5 py-3 bg-slate-950/90 border-t border-slate-700/80 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs"
          >
            Đóng
          </button>
          <button
            type="button"
            disabled={isInvalidRange || isExporting}
            onClick={handleExport}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-transform"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Đang tạo file Excel...' : 'Tải File Excel (.xlsx)'}
          </button>
        </div>
      </div>
    </div>
  );
}
