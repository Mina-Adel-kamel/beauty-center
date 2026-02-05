import { useState } from 'react';
import { Download, FileText, TrendingUp, ShoppingBag, Users, DollarSign } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import Header from '@/app/components/Header';
import { useApp } from '@/app/context/AppContext';

export default function ReportsPage() {
  const { sales, services, inventory, attendanceRecords, expenses, customers } = useApp();
  const [reportType, setReportType] = useState('تقرير المبيعات');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showReport, setShowReport] = useState(false);

  // Filter data based on date range
  const filteredSales = sales.filter(sale => {
    if (!fromDate && !toDate) return true;
    const saleDate = new Date(sale.date);
    const from = fromDate ? new Date(fromDate) : new Date(0);
    const to = toDate ? new Date(toDate) : new Date();
    to.setHours(23, 59, 59, 999); // Include the entire end date
    return saleDate >= from && saleDate <= to;
  });

  const filteredExpenses = expenses.filter(expense => {
    if (!fromDate && !toDate) return true;
    const expenseDate = new Date(expense.date);
    const from = fromDate ? new Date(fromDate) : new Date(0);
    const to = toDate ? new Date(toDate) : new Date();
    to.setHours(23, 59, 59, 999);
    return expenseDate >= from && expenseDate <= to;
  });

  const filteredAttendance = attendanceRecords.filter(record => {
    if (!fromDate && !toDate) return true;
    const recordDate = new Date(record.date);
    const from = fromDate ? new Date(fromDate) : new Date(0);
    const to = toDate ? new Date(toDate) : new Date();
    to.setHours(23, 59, 59, 999);
    return recordDate >= from && recordDate <= to;
  });

  // Calculate statistics based on report type
  const getStatistics = () => {
    if (reportType === 'تقرير المبيعات') {
      const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.amount, 0);
      const totalDiscount = filteredSales.reduce((sum, sale) => sum + (sale.discount || 0), 0);
      const avgInvoice = filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0;
      
      // Calculate payment methods
      const cashTotal = filteredSales.filter(s => s.paymentMethod === 'نقدي').reduce((sum, s) => sum + s.amount, 0);
      const cardTotal = filteredSales.filter(s => s.paymentMethod === 'بطاقة').reduce((sum, s) => sum + s.amount, 0);
      const instaPayTotal = filteredSales.filter(s => s.paymentMethod === 'InstaPay').reduce((sum, s) => sum + s.amount, 0);
      
      // Calculate service counts
      const serviceCount: { [key: string]: number } = {};
      filteredSales.forEach(sale => {
        if (sale.items && sale.items.length > 0) {
          sale.items.forEach(item => {
            serviceCount[item.name] = (serviceCount[item.name] || 0) + item.quantity;
          });
        }
      });
      
      const topService = Object.entries(serviceCount).sort((a, b) => b[1] - a[1])[0];
      
      return {
        totalRevenue,
        totalDiscount,
        avgInvoice,
        topService: topService ? topService[0] : '-',
        totalTransactions: filteredSales.length,
        cashTotal,
        cardTotal,
        instaPayTotal,
      };
    } else if (reportType === 'تقرير الخدمات') {
      const serviceRevenue: { [key: string]: number } = {};
      const serviceCount: { [key: string]: number } = {};
      
      filteredSales.forEach(sale => {
        if (sale.items && sale.items.length > 0) {
          sale.items.forEach(item => {
            serviceRevenue[item.name] = (serviceRevenue[item.name] || 0) + (item.price * item.quantity);
            serviceCount[item.name] = (serviceCount[item.name] || 0) + item.quantity;
          });
        }
      });
      
      const topService = Object.entries(serviceRevenue).sort((a, b) => b[1] - a[1])[0];
      const totalRevenue = Object.values(serviceRevenue).reduce((sum, val) => sum + val, 0);
      const totalServicesProvided = Object.values(serviceCount).reduce((sum, val) => sum + val, 0);
      
      return {
        totalRevenue,
        topService: topService ? topService[0] : '-',
        totalServices: services.length,
        totalServicesProvided,
      };
    } else if (reportType === 'تقرير المخزن') {
      const totalValue = inventory.reduce((sum, item) => sum + (item.stock * item.price), 0);
      const lowStock = inventory.filter(item => item.minStock && item.stock <= item.minStock).length;
      
      return {
        totalValue,
        lowStock,
        totalItems: inventory.length,
      };
    } else if (reportType === 'تقرير الحضور') {
      const presentCount = filteredAttendance.filter(r => r.status === 'حاضر' || r.status === 'تأخير').length;
      const lateCount = filteredAttendance.filter(r => r.status === 'تأخير').length;
      const absentCount = filteredAttendance.filter(r => r.status === 'غياب').length;
      const totalAdvances = filteredAttendance.reduce((sum, r) => sum + (r.advance || 0), 0);
      
      return {
        presentCount,
        lateCount,
        absentCount,
        totalAdvances,
        totalRecords: filteredAttendance.length,
      };
    }
    
    return {};
  };

  const stats = getStatistics();

  // Get daily sales grouped by date
  const getDailySales = () => {
    const dailyData: { [key: string]: { revenue: number; transactions: number; } } = {};
    
    filteredSales.forEach(sale => {
      const date = new Date(sale.date).toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      if (!dailyData[date]) {
        dailyData[date] = { revenue: 0, transactions: 0 };
      }
      dailyData[date].revenue += sale.amount;
      dailyData[date].transactions += 1;
    });

    return Object.entries(dailyData)
      .map(([date, data]) => ({
        date,
        revenue: data.revenue,
        transactions: data.transactions,
      }))
      .sort((a, b) => new Date(b.date.split('/').reverse().join('-')).getTime() - new Date(a.date.split('/').reverse().join('-')).getTime())
      .slice(0, 10);
  };

  // Get top services
  const getTopServices = () => {
    const serviceData: { [key: string]: { count: number; revenue: number } } = {};
    
    filteredSales.forEach(sale => {
      if (sale.items && sale.items.length > 0) {
        sale.items.forEach(item => {
          if (!serviceData[item.name]) {
            serviceData[item.name] = { count: 0, revenue: 0 };
          }
          serviceData[item.name].count += item.quantity;
          serviceData[item.name].revenue += item.price * item.quantity;
        });
      }
    });

    return Object.entries(serviceData)
      .map(([name, data]) => ({ name, count: data.count, revenue: data.revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const handleExport = () => {
    let csvContent = '';
    
    const escapeCSV = (value: any) => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    
    if (reportType === 'تقرير المبيعات') {
      csvContent = [
        ['التاريخ', 'العميل', 'الخدمات', 'المبلغ', 'الخصم', 'طريقة الدفع'],
        ...filteredSales.map(sale => [
          escapeCSV(new Date(sale.date).toLocaleDateString('ar-EG')),
          escapeCSV(sale.customer),
          escapeCSV(sale.items?.map(i => i.name).join(', ') || ''),
          escapeCSV(sale.amount.toString()),
          escapeCSV((sale.discount || 0).toString()),
          escapeCSV(sale.paymentMethod || 'نقدي')
        ])
      ].map(row => row.join(',')).join('\n');
    } else if (reportType === 'تقرير الخدمات') {
      csvContent = [
        ['الخدمة', 'الفئة', 'السعر', 'المدة'],
        ...services.map(service => [
          escapeCSV(service.name),
          escapeCSV(service.category),
          escapeCSV(service.price.toString()),
          escapeCSV(service.duration || '')
        ])
      ].map(row => row.join(',')).join('\n');
    } else if (reportType === 'تقرير المخزن') {
      csvContent = [
        ['المنتج', 'الفئة', 'الكمية', 'السعر', 'الحد الأدنى'],
        ...inventory.map(item => [
          escapeCSV(item.name),
          escapeCSV(item.category),
          escapeCSV(item.stock.toString()),
          escapeCSV(item.price.toString()),
          escapeCSV(item.minStock?.toString() || '-')
        ])
      ].map(row => row.join(',')).join('\n');
    } else if (reportType === 'تقرير الحضور') {
      csvContent = [
        ['الاسم', 'الوظيفة', 'الدخول', 'الخروج', 'الحالة', 'السلفة', 'التاريخ'],
        ...filteredAttendance.map(record => [
          escapeCSV(record.name),
          escapeCSV(record.position),
          escapeCSV(record.checkIn),
          escapeCSV(record.checkOut || '-'),
          escapeCSV(record.status),
          escapeCSV((record.advance || 0).toString()),
          escapeCSV(new Date(record.date).toLocaleDateString('ar-EG'))
        ])
      ].map(row => row.join(',')).join('\n');
    }

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const dailySales = getDailySales();
  const topServices = getTopServices();

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header title="التقارير" />

      <div className="p-8">
        {/* Header with Export */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-6 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">التقارير</h1>
            <p className="text-white/80">تقارير شاملة عن الأداء المالي والتشغيلي</p>
          </div>
          <Button
            onClick={handleExport}
            className="bg-white text-pink-600 hover:bg-gray-100"
          >
            <Download className="w-4 h-4 ml-2" />
            تصدير التقرير
          </Button>
        </div>

        {/* Filters Card */}
        <Card className="p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* From Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                من تاريخ
              </label>
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full"
              />
            </div>

            {/* To Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                إلى تاريخ
              </label>
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Report Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                نوع التقرير
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                dir="rtl"
              >
                <option value="تقرير المبيعات">تقرير المبيعات</option>
                <option value="تقرير الخدمات">تقرير الخدمات</option>
                <option value="تقرير المخزن">تقرير المخزن</option>
                <option value="تقرير الحضور">تقرير الحضور</option>
              </select>
            </div>

            {/* Show Report Button */}
            <div className="flex items-end">
              <Button
                onClick={() => setShowReport(true)}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white"
              >
                <FileText className="w-4 h-4 ml-2" />
                عرض التقرير
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        {reportType === 'تقرير المبيعات' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
                <div className="flex items-start gap-4">
                  <div className="bg-green-500 p-3 rounded-xl text-white">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي المبيعات</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalRevenue?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">متوسط الفاتورة</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.avgInvoice?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800">
                <div className="flex items-start gap-4">
                  <div className="bg-purple-500 p-3 rounded-xl text-white">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">عدد المعاملات</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalTransactions}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
                <div className="flex items-start gap-4">
                  <div className="bg-red-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي الخصومات</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalDiscount?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>
            </div>

            {/* Payment Methods */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-500 p-3 rounded-xl text-white">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">مبيعات نقدي</p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.cashTotal?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 border-indigo-200 dark:border-indigo-800">
                <div className="flex items-start gap-4">
                  <div className="bg-indigo-500 p-3 rounded-xl text-white">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">مبيعات بطاقة</p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.cardTotal?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 border-pink-200 dark:border-pink-800">
                <div className="flex items-start gap-4">
                  <div className="bg-pink-500 p-3 rounded-xl text-white">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">مبيعات InstaPay</p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.instaPayTotal?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>
            </div>

            {/* Daily Sales Table and Top Services */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Daily Sales */}
              <div className="md:col-span-2">
                <Card className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">المبيعات اليومية</h3>
                  {dailySales.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400">لا توجد مبيعات في الفترة المحددة</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                          <tr>
                            <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                            <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الإيرادات</th>
                            <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">المعاملات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dailySales.map((day, index) => (
                            <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{day.date}</td>
                              <td className="py-3 px-4 text-green-600 dark:text-green-400 font-bold">{day.revenue.toFixed(2)} ج.م</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{day.transactions}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>

              {/* Top Services */}
              <div>
                <Card className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">أكثر الخدمات طلباً</h3>
                  {topServices.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400">لا توجد خدمات</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {topServices.map((service, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white truncate">{service.name}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                              <span>{service.count} مرة</span>
                              <span>•</span>
                              <span className="text-green-600 dark:text-green-400 font-medium">{service.revenue.toFixed(0)} ج.م</span>
                            </div>
                          </div>
                          <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-4">
                            <div
                              className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full"
                              style={{ width: `${(service.count / Math.max(...topServices.map(s => s.count))) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </>
        )}

        {/* Services Report */}
        {reportType === 'تقرير الخدمات' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
                <div className="flex items-start gap-4">
                  <div className="bg-green-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي الإيرادات</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalRevenue?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800">
                <div className="flex items-start gap-4">
                  <div className="bg-purple-500 p-3 rounded-xl text-white">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">أكثر خدمة مبيعاً</p>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">{stats.topService}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-500 p-3 rounded-xl text-white">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">عدد الخدمات المتاحة</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalServices}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">الخدمات المقدمة</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalServicesProvided}</h3>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">قائمة الخدمات</h3>
              {services.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">لا توجد خدمات مضافة</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الخدمة</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الفئة</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">السعر</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">المدة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((service, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{service.name}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{service.category}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">{service.price} ج.م</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{service.duration || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}

        {/* Inventory Report */}
        {reportType === 'تقرير المخزن' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">قيمة المخزون</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalValue?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
                <div className="flex items-start gap-4">
                  <div className="bg-red-500 p-3 rounded-xl text-white">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">منتجات قليلة المخزون</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.lowStock}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-500 p-3 rounded-xl text-white">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي المنتجات</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalItems}</h3>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">قائمة المخزون</h3>
              {inventory.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">لا توجد منتجات في المخزن</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">المنتج</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الفئة</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الكمية</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">السعر</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">القيمة الإجمالية</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الحالة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventory.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{item.name}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{item.category}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">{item.stock}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{item.price.toFixed(2)} ج.م</td>
                          <td className="py-3 px-4 text-green-600 dark:text-green-400 font-bold">{(item.stock * item.price).toFixed(2)} ج.م</td>
                          <td className="py-3 px-4">
                            {item.minStock && item.stock <= item.minStock ? (
                              <span className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-1 rounded-full text-xs font-medium">
                                قليل
                              </span>
                            ) : (
                              <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full text-xs font-medium">
                                متوفر
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}

        {/* Attendance Report */}
        {reportType === 'تقرير الحضور' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
                <div className="flex items-start gap-4">
                  <div className="bg-green-500 p-3 rounded-xl text-white">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">الحضور</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.presentCount}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-500 p-3 rounded-xl text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">التأخير</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.lateCount}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
                <div className="flex items-start gap-4">
                  <div className="bg-red-500 p-3 rounded-xl text-white">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">الغياب</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.absentCount}</h3>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-500 p-3 rounded-xl text-white">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">إجمالي السلف</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalAdvances?.toFixed(2)} ج.م</h3>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">سجلات الحضور</h3>
              {filteredAttendance.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">لا توجد سجلات حضور في الفترة المحددة</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الاسم</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الوظيفة</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الدخول</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الخروج</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">الحالة</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">السلفة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendance.map((record, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">
                            {new Date(record.date).toLocaleDateString('ar-EG')}
                          </td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">{record.name}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{record.position}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{record.checkIn}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{record.checkOut || '---'}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${ 
                                record.status === 'حاضر'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                  : record.status === 'تأخير'
                                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              }`}
                            >
                              {record.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                            {record.advance ? `${record.advance.toFixed(2)} ج.م` : '---'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
