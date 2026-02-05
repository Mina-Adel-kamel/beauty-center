import { useState } from 'react';
import { Download, FileText, Calculator, DollarSign, TrendingUp, TrendingDown, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import Header from '@/app/components/Header';
import { useApp } from '@/app/context/AppContext';
import { useNavigate } from 'react-router';

export default function PayrollPage() {
  const { employees, attendanceRecords, sales } = useApp();
  const navigate = useNavigate();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const arabicMonths = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  console.log('PayrollPage - Current State:', {
    selectedMonth,
    selectedYear,
    totalEmployees: employees.length,
    totalAttendance: attendanceRecords.length,
    totalSales: sales.length
  });

  // Calculate payroll for an employee
  const calculatePayroll = (employee: any) => {
    // Filter attendance for selected month/year
    const monthAttendance = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date);
      return (
        record.employeeId === employee.id &&
        recordDate.getMonth() === selectedMonth &&
        recordDate.getFullYear() === selectedYear
      );
    });

    // Count attendance
    const presentDays = monthAttendance.filter(r => r.status === 'حاضر' || r.status === 'متأخر').length;
    const lateDays = monthAttendance.filter(r => r.status === 'متأخر').length;
    const absentDays = monthAttendance.filter(r => r.status === 'غائب').length;
    const leaveDays = monthAttendance.filter(r => r.status === 'إجازة').length;

    // Calculate total work hours
    let totalWorkHours = 0;
    let overtimeHours = 0;

    monthAttendance.forEach(record => {
      if (record.workHours) {
        const hours = parseFloat(record.workHours);
        totalWorkHours += hours;
        
        // Calculate overtime (more than shift hours)
        if (hours > employee.shiftHours) {
          overtimeHours += hours - employee.shiftHours;
        }
      }
    });

    // Calculate commission from sales
    let commission = 0;
    if (employee.commission > 0) {
      const employeeSales = sales.filter(sale => {
        const saleDate = new Date(sale.date || sale.createdAt);
        return (
          sale.specialist === employee.name &&
          saleDate.getMonth() === selectedMonth &&
          saleDate.getFullYear() === selectedYear
        );
      });
      
      const totalSalesAmount = employeeSales.reduce((acc, sale) => acc + (sale.total || sale.amount), 0);
      commission = (totalSalesAmount * employee.commission) / 100;
    }

    // Calculate salary based on type
    let baseSalary = employee.baseSalary;
    let dailySalary = 0;
    let hourlySalary = 0;

    if (employee.salaryType === 'يومي') {
      dailySalary = (employee.baseSalary / employee.workDays) * presentDays;
      baseSalary = dailySalary;
    } else if (employee.salaryType === 'بالساعة') {
      hourlySalary = employee.hourlyRate * totalWorkHours;
      baseSalary = hourlySalary;
    }

    // Calculate late minutes deduction (custom per employee)
    let totalLateMinutes = 0;
    monthAttendance.forEach(record => {
      if (record.status === 'متأخر' && record.lateMinutes) {
        totalLateMinutes += parseInt(record.lateMinutes);
      }
    });
    
    // Use custom penalty rates from employee settings (or defaults)
    const latePenaltyPerMinute = employee.latePenaltyPerMinute || 0;
    const absencePenaltyPerDay = employee.absencePenaltyPerDay || 0;
    const customDeductions = employee.customDeductions || 0;
    
    const lateDeduction = totalLateMinutes * latePenaltyPerMinute;
    const absentDeduction = absentDays * absencePenaltyPerDay;

    // Calculate overtime pay (1.5x hourly rate)
    const hourlyRate = employee.salaryType === 'بالساعة' 
      ? employee.hourlyRate 
      : employee.baseSalary / (employee.workDays * employee.shiftHours);
    const overtimePay = overtimeHours * hourlyRate * 1.5;

    // Calculate advances (السلف) - this would come from a separate advances system
    const advances = 0; // TODO: Add advances tracking

    // Calculate final salary
    const totalEarnings = baseSalary + commission + overtimePay;
    const totalDeductions = lateDeduction + absentDeduction + customDeductions + advances;
    const netSalary = totalEarnings - totalDeductions;

    return {
      employeeName: employee.name,
      position: employee.position,
      salaryType: employee.salaryType,
      presentDays,
      lateDays,
      absentDays,
      leaveDays,
      totalWorkHours: totalWorkHours.toFixed(2),
      overtimeHours: overtimeHours.toFixed(2),
      baseSalary: baseSalary.toFixed(2),
      commission: commission.toFixed(2),
      overtimePay: overtimePay.toFixed(2),
      lateDeduction: lateDeduction.toFixed(2),
      absentDeduction: absentDeduction.toFixed(2),
      customDeductions: customDeductions.toFixed(2),
      advances: advances.toFixed(2),
      totalEarnings: totalEarnings.toFixed(2),
      totalDeductions: totalDeductions.toFixed(2),
      netSalary: netSalary.toFixed(2),
      totalLateMinutes,
    };
  };

  // Calculate payroll for all active employees
  const activeEmployees = employees.filter(e => e.status === 'نشط');
  const payrollData = activeEmployees.map(calculatePayroll);

  // Calculate totals
  const totalNetSalary = payrollData.reduce((acc, p) => acc + parseFloat(p.netSalary), 0);
  const totalEarnings = payrollData.reduce((acc, p) => acc + parseFloat(p.totalEarnings), 0);
  const totalDeductions = payrollData.reduce((acc, p) => acc + parseFloat(p.totalDeductions), 0);

  const handleExport = () => {
    const escapeCSV = (value: any) => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvContent = [
      ['الموظف', 'الوظيفة', 'نوع الراتب', 'أيام الحضور', 'التأخير', 'الغياب', 'ساعات العمل', 'الراتب الأساسي', 'العمولات', 'الإضافي', 'الخصومات', 'صافي الراتب'],
      ...payrollData.map(p => [
        escapeCSV(p.employeeName),
        escapeCSV(p.position),
        escapeCSV(p.salaryType),
        escapeCSV(p.presentDays),
        escapeCSV(p.lateDays),
        escapeCSV(p.absentDays),
        escapeCSV(p.totalWorkHours),
        escapeCSV(p.baseSalary),
        escapeCSV(p.commission),
        escapeCSV(p.overtimePay),
        escapeCSV(p.totalDeductions),
        escapeCSV(p.netSalary)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payroll_${arabicMonths[selectedMonth]}_${selectedYear}.csv`;
    link.click();
  };

  const printPayslip = (payroll: any) => {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <html dir="rtl">
          <head>
            <title>كشف راتب - ${payroll.employeeName}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                padding: 40px;
                direction: rtl;
              }
              .header {
                text-align: center;
                margin-bottom: 40px;
                border-bottom: 3px solid #e91e63;
                padding-bottom: 20px;
              }
              .header h1 {
                color: #e91e63;
                margin: 0;
              }
              .info-section {
                margin-bottom: 30px;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 30px;
              }
              th, td {
                padding: 15px;
                text-align: right;
                border-bottom: 1px solid #ddd;
              }
              th {
                background-color: #f8f9fa;
                font-weight: bold;
              }
              .total-row {
                background-color: #e91e63;
                color: white;
                font-size: 20px;
                font-weight: bold;
              }
              .section-title {
                background-color: #9c27b0;
                color: white;
                padding: 10px;
                font-weight: bold;
              }
              .footer {
                text-align: center;
                margin-top: 50px;
                padding-top: 20px;
                border-top: 2px solid #ddd;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Beauty Center</h1>
              <h2>كشف راتب شهر ${arabicMonths[selectedMonth]} ${selectedYear}</h2>
            </div>

            <div class="info-section">
              <h3>معلومات الموظف</h3>
              <p><strong>الاسم:</strong> ${payroll.employeeName}</p>
              <p><strong>الوظيفة:</strong> ${payroll.position}</p>
              <p><strong>نوع الراتب:</strong> ${payroll.salaryType}</p>
              <p><strong>تاريخ الإصدار:</strong> ${new Date().toLocaleDateString('ar-EG')}</p>
            </div>

            <table>
              <tr class="section-title">
                <th colspan="2">ملخص الحضور</th>
              </tr>
              <tr>
                <td>عدد أيام الحضور</td>
                <td>${payroll.presentDays} يوم</td>
              </tr>
              <tr>
                <td>عدد أيام التأخير</td>
                <td>${payroll.lateDays} يوم</td>
              </tr>
              <tr>
                <td>عدد أيام الغياب</td>
                <td>${payroll.absentDays} يوم</td>
              </tr>
              <tr>
                <td>عدد أيام الإجازات</td>
                <td>${payroll.leaveDays} يوم</td>
              </tr>
              <tr>
                <td>إجمالي ساعات العمل</td>
                <td>${payroll.totalWorkHours} ساعة</td>
              </tr>
              <tr>
                <td>ساعات الإضافي</td>
                <td>${payroll.overtimeHours} ساعة</td>
              </tr>

              <tr class="section-title">
                <th colspan="2">الأرباح</th>
              </tr>
              <tr>
                <td>الراتب الأساسي</td>
                <td>${payroll.baseSalary} ج.م</td>
              </tr>
              <tr>
                <td>العمولات</td>
                <td>+${payroll.commission} ج.م</td>
              </tr>
              <tr>
                <td>ساعات الإضافي</td>
                <td>+${payroll.overtimePay} ج.م</td>
              </tr>
              <tr>
                <td><strong>إجمالي الأرباح</strong></td>
                <td><strong>${payroll.totalEarnings} ج.م</strong></td>
              </tr>

              <tr class="section-title">
                <th colspan="2">الخصومات</th>
              </tr>
              <tr>
                <td>خصم التأخير (${payroll.totalLateMinutes || 0} دقيقة)</td>
                <td>-${payroll.lateDeduction} ج.م</td>
              </tr>
              <tr>
                <td>خصم الغياب (${payroll.absentDays} يوم)</td>
                <td>-${payroll.absentDeduction} ج.م</td>
              </tr>
              <tr>
                <td>خصومات أخرى</td>
                <td>-${payroll.customDeductions} ج.م</td>
              </tr>
              <tr>
                <td>السلف</td>
                <td>-${payroll.advances} ج.م</td>
              </tr>
              <tr>
                <td><strong>إجمالي الخصومات</strong></td>
                <td><strong>${payroll.totalDeductions} ج.م</strong></td>
              </tr>

              <tr class="total-row">
                <td>صافي الراتب</td>
                <td>${payroll.netSalary} ج.م</td>
              </tr>
            </table>

            <div class="footer">
              <p>تم إصدار هذا الكشف بواسطة Hi Salon</p>
              <p>Hi Salon</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header title="إدارة الرواتب" />

      <div className="p-4 sm:p-6 lg:p-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">إجمالي الرواتب</p>
                <h3 className="text-3xl font-bold text-gray-900">{totalNetSalary.toLocaleString()}</h3>
                <p className="text-xs text-gray-500 mt-1">جنيه مصري</p>
              </div>
              <DollarSign className="w-12 h-12 text-green-500" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">إجمالي الأرباح</p>
                <h3 className="text-3xl font-bold text-gray-900">{totalEarnings.toLocaleString()}</h3>
                <p className="text-xs text-gray-500 mt-1">جنيه مصري</p>
              </div>
              <TrendingUp className="w-12 h-12 text-blue-500" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">إجمالي الخصومات</p>
                <h3 className="text-3xl font-bold text-gray-900">{totalDeductions.toLocaleString()}</h3>
                <p className="text-xs text-gray-500 mt-1">جنيه مصري</p>
              </div>
              <TrendingDown className="w-12 h-12 text-red-500" />
            </div>
          </Card>
        </div>

        {/* Month/Year Selector and Actions */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  الشهر
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  dir="rtl"
                >
                  {arabicMonths.map((month, index) => (
                    <option key={index} value={index}>
                      {month}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  السنة
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  dir="rtl"
                >
                  {[2024, 2025, 2026, 2027].map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={handleExport}
            >
              <Download className="w-4 h-4 ml-2" />
              تصدير Excel
            </Button>
          </div>
        </Card>

        {/* Payroll Table - Desktop */}
        <Card className="overflow-hidden">
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">الموظف</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">نوع الراتب</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">أيام العمل</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">ساعات العمل</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">الراتب الأساسي</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">العمولات</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">الإضافي</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">الخصومات</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-pink-600 dark:text-pink-400">صافي الراتب</th>
                  <th className="text-right py-4 px-4 text-sm font-bold text-gray-700 dark:text-gray-300">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {payrollData.map((payroll, index) => [
                  <tr key={`payroll-${index}`} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{payroll.employeeName}</p>
                        <p className="text-xs text-gray-500">{payroll.position}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-700 dark:text-gray-300">{payroll.salaryType}</td>
                    <td className="py-4 px-4 text-gray-700 dark:text-gray-300">{payroll.presentDays}</td>
                    <td className="py-4 px-4 text-gray-700 dark:text-gray-300">{payroll.totalWorkHours}</td>
                    <td className="py-4 px-4 font-medium text-gray-900 dark:text-white">{payroll.baseSalary} ج.م</td>
                    <td className="py-4 px-4 text-green-600">+{payroll.commission} ج.م</td>
                    <td className="py-4 px-4 text-blue-600">+{payroll.overtimePay} ج.م</td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => setExpandedRow(expandedRow === index ? null : index)}
                        className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium"
                      >
                        -{payroll.totalDeductions} ج.م
                        {expandedRow === index ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    </td>
                    <td className="py-4 px-4 font-bold text-lg text-pink-600">{payroll.netSalary} ج.م</td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            const employee = activeEmployees[index];
                            console.log('Navigate to payroll for employee:', employee.id, employee.name);
                            navigate(`/employees/${employee.id}/payroll`);
                          }}
                          className="bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        >
                          <Eye className="w-4 h-4 ml-1" />
                          كشف
                        </Button>
                      </div>
                    </td>
                  </tr>,
                  expandedRow === index && (
                    <tr key={`payroll-details-${index}`} className="bg-red-50 dark:bg-red-900/10">
                      <td colSpan={10} className="py-3 px-4">
                        <div className="grid grid-cols-4 gap-3 text-xs">
                          <div className="p-2 bg-white dark:bg-gray-800 rounded">
                            <div className="text-gray-500 mb-1">خصم التأخير</div>
                            <div className="font-bold text-red-600">
                              {payroll.lateDeduction} ج.م
                              {payroll.totalLateMinutes > 0 && (
                                <span className="text-gray-500 text-xs mr-1">({payroll.totalLateMinutes} دقيقة)</span>
                              )}
                            </div>
                          </div>
                          <div className="p-2 bg-white dark:bg-gray-800 rounded">
                            <div className="text-gray-500 mb-1">خصم الغياب</div>
                            <div className="font-bold text-red-600">
                              {payroll.absentDeduction} ج.م
                              {payroll.absentDays > 0 && (
                                <span className="text-gray-500 text-xs mr-1">({payroll.absentDays} يوم)</span>
                              )}
                            </div>
                          </div>
                          <div className="p-2 bg-white dark:bg-gray-800 rounded">
                            <div className="text-gray-500 mb-1">خصومات أخرى</div>
                            <div className="font-bold text-red-600">{payroll.customDeductions} ج.م</div>
                          </div>
                          <div className="p-2 bg-white dark:bg-gray-800 rounded">
                            <div className="text-gray-500 mb-1">السلف</div>
                            <div className="font-bold text-red-600">{payroll.advances} ج.م</div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                ])}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="lg:hidden p-3 space-y-4">
            {payrollData.map((payroll, index) => (
              <Card key={index} className="p-4 dark:bg-gray-700">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-600">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{payroll.employeeName}</h3>
                    <p className="text-sm text-gray-500">{payroll.position}</p>
                    <p className="text-xs text-gray-500 mt-1">{payroll.salaryType}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      const employee = activeEmployees[index];
                      navigate(`/employees/${employee.id}/payroll`);
                    }}
                    className="bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                  >
                    <Eye className="w-4 h-4 ml-1" />
                    كشف
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                  <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                    <div className="font-bold text-green-600">{payroll.presentDays}</div>
                    <div className="text-gray-600 dark:text-gray-400">أيام حضور</div>
                  </div>
                  <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                    <div className="font-bold text-blue-600">{payroll.totalWorkHours}</div>
                    <div className="text-gray-600 dark:text-gray-400">ساعات عمل</div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">الراتب الأساسي</span>
                    <span className="font-bold">{payroll.baseSalary} ج.م</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">العمولات</span>
                    <span className="font-bold text-green-600">+{payroll.commission} ج.م</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">الإضافي</span>
                    <span className="font-bold text-blue-600">+{payroll.overtimePay} ج.م</span>
                  </div>
                  
                  <div className="pt-2 mt-2 border-t border-gray-200 dark:border-gray-600">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">خصم التأخير ({payroll.totalLateMinutes || 0} دقيقة)</span>
                      <span className="text-red-600">-{payroll.lateDeduction} ج.م</span>
                    </div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">خصم الغياب ({payroll.absentDays} يوم)</span>
                      <span className="text-red-600">-{payroll.absentDeduction} ج.م</span>
                    </div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">خصومات أخرى</span>
                      <span className="text-red-600">-{payroll.customDeductions} ج.م</span>
                    </div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">السلف</span>
                      <span className="text-red-600">-{payroll.advances} ج.م</span>
                    </div>
                    <div className="flex justify-between font-medium mt-2 pt-2 border-t border-red-200">
                      <span className="text-gray-600 dark:text-gray-400">إجمالي الخصومات</span>
                      <span className="text-red-600">-{payroll.totalDeductions} ج.م</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between pt-3 mt-3 border-t-2 border-pink-500">
                    <span className="font-bold">صافي الراتب</span>
                    <span className="font-bold text-xl text-pink-600">{payroll.netSalary} ج.م</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {payrollData.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Calculator className="w-16 h-16 mx-auto mb-4" />
              <p>لا توجد بيانات رواتب لهذا الشهر</p>
              <p className="text-sm mt-2">تأكد من تسجيل حضور الموظفين</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}