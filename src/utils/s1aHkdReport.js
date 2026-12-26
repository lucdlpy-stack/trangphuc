import ExcelJS from 'exceljs';

export const S1A_CONFIG_STORAGE_KEY = 'dk_s1a_hkd_config';

export const DEFAULT_S1A_CONFIG = {
  businessName: 'Trang phục biểu diễn Dương Khiêm',
  address: '375 QL1A, xã Tuy An Bắc – Đắk Lắk',
  taxCode: '',
  businessLocation: '375 QL1A, xã Tuy An Bắc – Đắk Lắk',
  representativeName: 'Dương Thị Minh Khiêm'
};

export function loadS1aConfig() {
  try {
    const raw = localStorage.getItem(S1A_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_S1A_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_S1A_CONFIG,
      ...(parsed && typeof parsed === 'object' ? parsed : {})
    };
  } catch {
    return { ...DEFAULT_S1A_CONFIG };
  }
}

export function saveS1aConfig(config) {
  try {
    localStorage.setItem(S1A_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt bị chặn hoặc đầy
  }
}

export function formatDateDMY(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function parseYMDToUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function formatUtcToYMD(utcMs) {
  const dt = new Date(utcMs);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isFullYearRange(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const s = startDate.split('-');
  const e = endDate.split('-');
  if (s.length !== 3 || e.length !== 3) return null;
  if (s[0] === e[0] && s[1] === '01' && s[2] === '01' && e[1] === '12' && e[2] === '31') {
    return s[0];
  }
  return null;
}

/**
 * Tổng hợp dữ liệu Sổ chi tiết doanh thu Mẫu số S1a-HKD (Thông tư 152/2025/TT-BTC)
 * Duyệt liên tiếp từng ngày từ startDate đến endDate (đủ 365/366 ngày nếu chọn cả năm).
 */
export function buildS1aReportData({ orders = [], trashOrders = [], startDate, endDate }) {
  if (!startDate || !endDate || startDate > endDate) {
    return {
      rows: [],
      totalRevenue: 0,
      totalDays: 0,
      activeDays: 0,
      emptyDays: 0,
      validOrdersCount: 0,
      totalDiscount: 0
    };
  }

  const trashIdSet = new Set(
    (Array.isArray(trashOrders) ? trashOrders : [])
      .filter(t => t && t.id)
      .map(t => t.id)
  );

  // Chỉ tính các đơn hợp lệ (bỏ qua đơn trong thùng rác hoặc đã hủy)
  const validOrdersByDate = new Map();
  let validOrdersCount = 0;

  (Array.isArray(orders) ? orders : []).forEach((order) => {
    if (!order || !order.rentDate) return;
    if (trashIdSet.has(order.id)) return;
    const status = String(order.status || '').toLowerCase();
    if (status === 'cancelled' || status === 'canceled' || status === 'deleted') return;
    const dateKey = order.rentDate.trim();
    if (dateKey < startDate || dateKey > endDate) return;

    validOrdersCount += 1;
    if (!validOrdersByDate.has(dateKey)) {
      validOrdersByDate.set(dateKey, []);
    }
    validOrdersByDate.get(dateKey).push(order);
  });

  const rows = [];
  let totalRevenue = 0;
  let totalDiscount = 0;
  let totalDays = 0;
  let activeDays = 0;
  let emptyDays = 0;

  const startUtc = parseYMDToUtc(startDate);
  const endUtc = parseYMDToUtc(endDate);
  const ONE_DAY_MS = 86400000;

  // Giới hạn an toàn tránh treo trình duyệt nếu chọn nhầm khoảng quá 20 năm
  const MAX_DAYS = 7500;

  for (let cursor = startUtc; cursor <= endUtc && totalDays < MAX_DAYS; cursor += ONE_DAY_MS) {
    totalDays += 1;
    const dateKey = formatUtcToYMD(cursor);
    const displayDate = formatDateDMY(dateKey);
    const dayOrders = validOrdersByDate.get(dateKey);

    if (!dayOrders || dayOrders.length === 0) {
      emptyDays += 1;
      rows.push({
        dateKey,
        displayDate,
        description: 'Không có đơn thuê',
        amount: 0,
        rowType: 'empty',
        orderId: null
      });
      continue;
    }

    activeDays += 1;

    dayOrders.forEach((order) => {
      const items = Array.isArray(order.items) ? order.items : [];

      if (items.length === 0) {
        // Trường hợp hiếm gặp đơn không có danh sách món: ghi theo tổng tiền trước chiết khấu
        const fallbackGross = (Number(order.subTotal) || 0) || ((Number(order.totalRentPrice) || 0) + (Number(order.discountAmount) || 0));
        rows.push({
          dateKey,
          displayDate,
          description: '1 Thuê trang phục',
          amount: fallbackGross,
          rowType: 'item',
          orderId: order.id
        });
        totalRevenue += fallbackGross;
      } else {
        items.forEach((item) => {
          const qty = Number(item?.quantity) || 0;
          const unitPrice = Number(item?.unitPrice) || 0;
          const name = (item?.costumeName || 'Trang phục').trim();
          const lineAmount = item?.itemTotal !== undefined && item?.itemTotal !== null && Number(item.itemTotal) > 0
            ? Number(item.itemTotal)
            : qty * unitPrice;

          rows.push({
            dateKey,
            displayDate,
            description: `${qty} ${name}`,
            amount: lineAmount,
            rowType: 'item',
            orderId: order.id
          });
          totalRevenue += lineAmount;
        });
      }

      const discount = Math.abs(Number(order.discountAmount) || 0);
      if (discount > 0) {
        rows.push({
          dateKey,
          displayDate,
          description: 'Chiết khấu đơn hàng',
          amount: -discount,
          rowType: 'discount',
          orderId: order.id
        });
        totalRevenue -= discount;
        totalDiscount += discount;
      }
    });
  }

  return {
    rows,
    totalRevenue,
    totalDays,
    activeDays,
    emptyDays,
    validOrdersCount,
    totalDiscount
  };
}

export function getS1aFileName(startDate, endDate) {
  const fullYear = isFullYearRange(startDate, endDate);
  if (fullYear) {
    return `So_Doanh_Thu_S1a_HKD_Nam_${fullYear}.xlsx`;
  }
  const sYear = (startDate || '').slice(0, 4);
  const eYear = (endDate || '').slice(0, 4);
  if (sYear && sYear === eYear) {
    return `So_Doanh_Thu_S1a_HKD_Nam_${sYear}_${startDate}_den_${endDate}.xlsx`;
  }
  return `So_Doanh_Thu_S1a_HKD_Nam_${sYear || 'BC'}_${eYear || 'BC'}.xlsx`;
}

export function buildS1aWorkbook({ config, startDate, endDate, reportData }) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = config.businessName || 'Trang phục biểu diễn Dương Khiêm';
  workbook.created = new Date();

  const fullYear = isFullYearRange(startDate, endDate);
  const signatureYear = fullYear || (endDate ? endDate.slice(0, 4) : String(new Date().getFullYear()));
  const sheetName = fullYear ? `S1a-HKD ${fullYear}` : 'S1a-HKD';

  const sheet = workbook.addWorksheet(sheetName, {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: {
        left: 0.4,
        right: 0.4,
        top: 0.4,
        bottom: 0.4,
        header: 0.2,
        footer: 0.2
      }
    },
    views: [{ showGridLines: true }]
  });

  // 3 cột chuẩn theo mẫu S1a-HKD
  sheet.columns = [
    { key: 'date', width: 16 },
    { key: 'desc', width: 62 },
    { key: 'amount', width: 30 }
  ];

  const FONT_FAMILY = 'Times New Roman';
  const BURGUNDY = 'FF7B3F4C';
  const BURGUNDY_LIGHT = 'FFF6ECEE';
  const BORDER_GRAY = 'FF9CA3AF';
  const BORDER_DARK = 'FF4B5563';

  const thinCellBorder = {
    top: { style: 'thin', color: { argb: BORDER_GRAY } },
    left: { style: 'thin', color: { argb: BORDER_GRAY } },
    bottom: { style: 'thin', color: { argb: BORDER_GRAY } },
    right: { style: 'thin', color: { argb: BORDER_GRAY } }
  };

  // Hàm dùng chung vẽ lại toàn bộ tiêu đề đầu trang (10 dòng) ở đầu MỖI trang A4
  const addFullPageHeader = (worksheet, startRow) => {
    const r1 = startRow;
    const r2 = startRow + 1;
    const r3 = startRow + 2;
    const r4 = startRow + 3;
    const r5 = startRow + 4;
    const r6 = startRow + 5;
    const r7 = startRow + 6;
    const r8 = startRow + 7;
    const r9 = startRow + 8;
    const r10 = startRow + 9;

    // Bên trái (A:B cho 3 dòng đầu)
    worksheet.mergeCells(`A${r1}:B${r1}`);
    const bizCell = worksheet.getCell(`A${r1}`);
    bizCell.value = `HỘ, CÁ NHÂN KINH DOANH: ${config.businessName || ''}`;
    bizCell.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: 'FF111827' } };
    bizCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

    worksheet.mergeCells(`A${r2}:B${r2}`);
    const addrCell = worksheet.getCell(`A${r2}`);
    addrCell.value = `Địa chỉ: ${config.address || ''}`;
    addrCell.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF1F2937' } };
    addrCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

    worksheet.mergeCells(`A${r3}:B${r3}`);
    const taxCell = worksheet.getCell(`A${r3}`);
    taxCell.value = `Mã số thuế: ${config.taxCode || '..............................'}`;
    taxCell.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF1F2937' } };
    taxCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

    // Bên phải (C cho 3 dòng đầu)
    const formCodeCell = worksheet.getCell(`C${r1}`);
    formCodeCell.value = 'Mẫu số S1a-HKD';
    formCodeCell.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: 'FF111827' } };
    formCodeCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells(`C${r2}:C${r3}`);
    const circularCell = worksheet.getCell(`C${r2}`);
    circularCell.value = '(Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)';
    circularCell.font = { name: FONT_FAMILY, size: 9.5, italic: true, color: { argb: 'FF374151' } };
    circularCell.alignment = { horizontal: 'center', vertical: 'top', wrapText: true };

    worksheet.getRow(r1).height = 18;
    worksheet.getRow(r2).height = 18;
    worksheet.getRow(r3).height = 18;
    worksheet.getRow(r4).height = 6;

    // Tiêu đề sổ
    worksheet.mergeCells(`A${r5}:C${r5}`);
    const titleCell = worksheet.getCell(`A${r5}`);
    titleCell.value = 'SỔ CHI TIẾT DOANH THU BÁN HÀNG HÓA, DỊCH VỤ';
    titleCell.font = { name: FONT_FAMILY, size: 14, bold: true, color: { argb: BURGUNDY } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(r5).height = 24;

    worksheet.mergeCells(`A${r6}:C${r6}`);
    const locCell = worksheet.getCell(`A${r6}`);
    locCell.value = `Địa điểm kinh doanh: ${config.businessLocation || config.address || ''}`;
    locCell.font = { name: FONT_FAMILY, size: 11, color: { argb: 'FF1F2937' } };
    locCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    worksheet.getRow(r6).height = 18;

    worksheet.mergeCells(`A${r7}:C${r7}`);
    const periodCell = worksheet.getCell(`A${r7}`);
    periodCell.value = fullYear
      ? `Kỳ kê khai: Năm ${fullYear}`
      : `Kỳ kê khai: Từ ngày ${formatDateDMY(startDate)} đến ngày ${formatDateDMY(endDate)}`;
    periodCell.font = { name: FONT_FAMILY, size: 11, italic: true, color: { argb: 'FF1F2937' } };
    periodCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(r7).height = 18;

    const unitCell = worksheet.getCell(`C${r8}`);
    unitCell.value = 'Đơn vị tính: Đồng';
    unitCell.font = { name: FONT_FAMILY, size: 10.5, italic: true, color: { argb: 'FF374151' } };
    unitCell.alignment = { horizontal: 'right', vertical: 'middle' };
    worksheet.getRow(r8).height = 16;

    // 2 dòng tiêu đề bảng màu đỏ đô (#7B3F4C)
    const hRow1 = worksheet.getRow(r9);
    hRow1.values = ['Ngày tháng', 'Diễn giải', 'Số tiền'];
    hRow1.height = 22;

    const hRow2 = worksheet.getRow(r10);
    hRow2.values = ['A', 'B', '1'];
    hRow2.height = 18;

    [hRow1, hRow2].forEach((row) => {
      for (let col = 1; col <= 3; col++) {
        const cell = row.getCell(col);
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: BURGUNDY }
        };
        cell.font = {
          name: FONT_FAMILY,
          size: 11,
          bold: true,
          color: { argb: 'FFFFFFFF' }
        };
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
          left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
          bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
          right: { style: 'thin', color: { argb: 'FFFFFFFF' } }
        };
      }
    });

    return startRow + 10;
  };

  // ==================== PHÂN TRANG A4 ĐỒNG BỘ (TỐI ĐA 27 DÒNG DỮ LIỆU/TRANG) ====================
  // Không dùng printTitlesRow vì mỗi trang đã được vẽ lại đầy đủ khối tiêu đề đầu trang
  const ROWS_PER_PAGE = 27;
  const DATA_ROW_HEIGHT = 20;

  const allRows = Array.isArray(reportData?.rows) ? reportData.rows : [];
  const pages = [];
  if (allRows.length === 0) {
    pages.push([]);
  } else {
    for (let offset = 0; offset < allRows.length; offset += ROWS_PER_PAGE) {
      pages.push(allRows.slice(offset, offset + ROWS_PER_PAGE));
    }
  }

  let currentRow = 1;
  const pageTotalCells = [];

  pages.forEach((pageRows, pageIndex) => {
    const isLastPage = pageIndex === pages.length - 1;
    // Vẽ đầy đủ phần tiêu đề đầu trang + 2 dòng tiêu đề đỏ đô cho TẤT CẢ các trang
    currentRow = addFullPageHeader(sheet, currentRow);

    const pageStartRow = currentRow;
    let pageSum = 0;

    pageRows.forEach((item) => {
      const excelRow = sheet.getRow(currentRow);
      excelRow.values = [item.displayDate, item.description, item.amount];
      excelRow.height = DATA_ROW_HEIGHT;

      const cDate = excelRow.getCell(1);
      const cDesc = excelRow.getCell(2);
      const cAmount = excelRow.getCell(3);

      cDate.alignment = { horizontal: 'center', vertical: 'middle' };
      cDesc.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
      cAmount.alignment = { horizontal: 'right', vertical: 'middle' };
      cAmount.numFmt = '#,##0';

      if (item.rowType === 'empty') {
        cDate.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF4B5563' } };
        cDesc.font = { name: FONT_FAMILY, size: 10.5, italic: true, color: { argb: 'FF6B7280' } };
        cAmount.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF6B7280' } };
      } else if (item.rowType === 'discount') {
        cDate.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF111827' } };
        cDesc.font = { name: FONT_FAMILY, size: 10.5, italic: true, color: { argb: 'FF991B1B' } };
        cAmount.font = { name: FONT_FAMILY, size: 10.5, italic: true, color: { argb: 'FF991B1B' } };
      } else {
        cDate.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF111827' } };
        cDesc.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF111827' } };
        cAmount.font = { name: FONT_FAMILY, size: 10.5, color: { argb: 'FF111827' } };
      }

      cDate.border = thinCellBorder;
      cDesc.border = thinCellBorder;
      cAmount.border = thinCellBorder;

      pageSum += Number(item.amount) || 0;
      currentRow += 1;
    });

    const pageEndRow = currentRow - 1;

    // --- DÒNG TỔNG CỘNG CỦA TRANG ---
    const pageTotalRowNum = currentRow;
    sheet.mergeCells(`A${pageTotalRowNum}:B${pageTotalRowNum}`);
    const pageTotalLabel = sheet.getCell(`A${pageTotalRowNum}`);
    pageTotalLabel.value = 'Tổng cộng';
    pageTotalLabel.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: BURGUNDY } };
    pageTotalLabel.alignment = { horizontal: 'center', vertical: 'middle' };

    const pageTotalValue = sheet.getCell(`C${pageTotalRowNum}`);
    if (pageRows.length > 0) {
      pageTotalValue.value = {
        formula: `SUM(C${pageStartRow}:C${pageEndRow})`,
        result: pageSum
      };
    } else {
      pageTotalValue.value = 0;
    }
    pageTotalValue.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: BURGUNDY } };
    pageTotalValue.alignment = { horizontal: 'right', vertical: 'middle' };
    pageTotalValue.numFmt = '#,##0';

    const pageTotalRow = sheet.getRow(pageTotalRowNum);
    pageTotalRow.height = 22;
    for (let col = 1; col <= 3; col++) {
      const cell = pageTotalRow.getCell(col);
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: BURGUNDY_LIGHT }
      };
      cell.border = {
        top: { style: 'thin', color: { argb: BURGUNDY } },
        bottom: { style: 'medium', color: { argb: BURGUNDY } },
        left: { style: 'thin', color: { argb: BORDER_DARK } },
        right: { style: 'thin', color: { argb: BORDER_DARK } }
      };
    }

    pageTotalCells.push(`C${pageTotalRowNum}`);
    currentRow += 1;

    // --- DÒNG TỔNG CỘNG CẢ KỲ (CHỈ Ở TRANG CUỐI CÙNG) ---
    if (isLastPage) {
      const grandTotalRowNum = currentRow;
      sheet.mergeCells(`A${grandTotalRowNum}:B${grandTotalRowNum}`);
      const grandTotalLabel = sheet.getCell(`A${grandTotalRowNum}`);
      grandTotalLabel.value = 'TỔNG CỘNG CẢ KỲ';
      grandTotalLabel.font = { name: FONT_FAMILY, size: 11.5, bold: true, color: { argb: 'FFFFFFFF' } };
      grandTotalLabel.alignment = { horizontal: 'center', vertical: 'middle' };

      const grandTotalValue = sheet.getCell(`C${grandTotalRowNum}`);
      grandTotalValue.value = {
        formula: pageTotalCells.join('+'),
        result: Number(reportData?.totalRevenue) || 0
      };
      grandTotalValue.font = { name: FONT_FAMILY, size: 11.5, bold: true, color: { argb: 'FFFFFFFF' } };
      grandTotalValue.alignment = { horizontal: 'right', vertical: 'middle' };
      grandTotalValue.numFmt = '#,##0';

      const grandTotalRow = sheet.getRow(grandTotalRowNum);
      grandTotalRow.height = 24;
      for (let col = 1; col <= 3; col++) {
        const cell = grandTotalRow.getCell(col);
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: BURGUNDY }
        };
        cell.border = {
          top: { style: 'medium', color: { argb: BURGUNDY } },
          bottom: { style: 'double', color: { argb: BURGUNDY } },
          left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
          right: { style: 'thin', color: { argb: 'FFFFFFFF' } }
        };
      }

      currentRow += 1;
    }

    // --- KHỐI CHỮ KÝ CUỐI MỖI TRANG ---
    // Chừa 1 dòng trống ngay sau dòng Tổng cộng (hoặc TỔNG CỘNG CẢ KỲ)
    const blankBeforeSig = sheet.getRow(currentRow);
    blankBeforeSig.height = 8;
    currentRow += 1;

    const sigDateRowNum = currentRow;
    const sigDateCell = sheet.getCell(`C${sigDateRowNum}`);
    sigDateCell.value = `Ngày ..... tháng ..... năm ${signatureYear}`;
    sigDateCell.font = { name: FONT_FAMILY, size: 10.5, italic: true, color: { argb: 'FF1F2937' } };
    sigDateCell.alignment = { horizontal: 'center', vertical: 'middle' };
    sheet.getRow(sigDateRowNum).height = 16;
    currentRow += 1;

    const sigTitleRowNum = currentRow;
    const sigTitleCell = sheet.getCell(`C${sigTitleRowNum}`);
    sigTitleCell.value = 'Người đại diện hộ kinh doanh / cá nhân kinh doanh';
    sigTitleCell.font = { name: FONT_FAMILY, size: 10.5, bold: true, color: { argb: 'FF111827' } };
    sigTitleCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    sheet.getRow(sigTitleRowNum).height = 26;
    currentRow += 1;

    const sigNoteRowNum = currentRow;
    const sigNoteCell = sheet.getCell(`C${sigNoteRowNum}`);
    sigNoteCell.value = '(Ký, ghi rõ họ tên)';
    sigNoteCell.font = { name: FONT_FAMILY, size: 10, italic: true, color: { argb: 'FF374151' } };
    sigNoteCell.alignment = { horizontal: 'center', vertical: 'middle' };
    sheet.getRow(sigNoteRowNum).height = 15;
    currentRow += 1;

    // Chừa 3 dòng trống bên dưới để lấy chỗ ký tên
    for (let i = 0; i < 3; i++) {
      const blankSigRow = sheet.getRow(currentRow);
      blankSigRow.height = 13;
      currentRow += 1;
    }

    // Nếu chưa phải trang cuối cùng, ngắt trang cứng ngay sau dòng trống cuối cùng của khối chữ ký
    if (!isLastPage) {
      const lastSigBlankRow = sheet.getRow(currentRow - 1);
      lastSigBlankRow.addPageBreak();
    } else if (config.representativeName && config.representativeName.trim()) {
      const sigNameCell = sheet.getCell(`C${currentRow}`);
      sigNameCell.value = config.representativeName.trim();
      sigNameCell.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: 'FF111827' } };
      sigNameCell.alignment = { horizontal: 'center', vertical: 'middle' };
      sheet.getRow(currentRow).height = 18;
      currentRow += 1;
    }
  });

  return { workbook, fileName: getS1aFileName(startDate, endDate), pageCount: pages.length, pageTotalCells };
}

export async function exportS1aHkdToExcel({ config, startDate, endDate, reportData }) {
  const { workbook, fileName } = buildS1aWorkbook({ config, startDate, endDate, reportData });

  // ==================== TẢI FILE .XLSX VỀ MÁY ====================
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
}
