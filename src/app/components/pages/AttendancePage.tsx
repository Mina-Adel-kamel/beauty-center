import { useState } from 'react';
import { Download, Plus, Edit, Filter, Trash2, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import Header from '@/app/components/Header';
import { useApp } from '@/app/context/AppContext';

export default function AttendancePage() {
  const { employees, attendanceRecords, addAttendanceRecord, updateAttendanceRecord, deleteAttendanceRecord } = useApp();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter records
  const filteredRecords = attendanceRecords.filter(record => {
    const matchesStatus = filterStatus === 'الكل' || record.status === filterStatus;
    const matchesSearch = !searchQuery || 
      record.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDate = record.date === selectedDate;
    
    return matchesStatus && matchesSearch && matchesDate;
  });

  // Today's statistics
  const todayRecords = attendanceRecords.filter(r => r.date === selectedDate);
  const presentCount = todayRecords.filter(r => r.status === 'حاضر' || r.status === 'متأخر').length;
  const lateCount = todayRecords.filter(r => r.status === 'متأخر').length;
  const absentCount = todayRecords.filter(r => r.status === 'غائب').length;
  const leaveCount = todayRecords.filter(r => r.status === 'إجازة').length;

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا السجل؟')) {
      deleteAttendanceRecord(id);
    }
  };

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
      ['التاريخ', 'الموظف', 'الوظيفة', 'الحضور', 'الانصراف', 'ساعات العمل', 'الحالة', 'ملاحظات'],
      ...filteredRecords.map(record => [
        escapeCSV(record.date),
        escapeCSV(record.employeeName),
        escapeCSV(record.position),
        escapeCSV(record.checkIn || '-'),
        escapeCSV(record.checkOut || '-'),
        escapeCSV(record.workHours || '-'),
        escapeCSV(record.status),
        escapeCSV(record.notes || '-')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `attendance_${selectedDate}.csv`;
    link.click();
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900" dir="rtl">
      <Header title="الحضور والانصراف" />

      <div className="p-4 sm:p-6 lg:p-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6">
          <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <div className="flex flex-col items-center text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{presentCount}</h3>
              <p className="text-sm text-gray-600">حاضرون</p>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <div className="flex flex-col items-center text-center">
              <Clock className="w-8 h-8 text-orange-500 mb-2" />
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{lateCount}</h3>
              <p className="text-sm text-gray-600">متأخرون</p>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
            <div className="flex flex-col items-center text-center">
              <XCircle className="w-8 h-8 text-red-500 mb-2" />
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{absentCount}</h3>
              <p className="text-sm text-gray-600">غائبون</p>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <div className="flex flex-col items-center text-center">
              <AlertCircle className="w-8 h-8 text-blue-500 mb-2" />
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{leaveCount}</h3>
              <p className="text-sm text-gray-600">في إجازة</p>
            </div>
          </Card>
        </div>

        {/* Actions and Filters */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                التاريخ
              </label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {/* Employee Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                بحث عن موظف
              </label>
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="اسم الموظف..."
                dir="rtl"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحالة
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                dir="rtl"
              >
                <option value="الكل">الكل</option>
                <option value="حاضر">حاضر</option>
                <option value="متأخر">متأخر</option>
                <option value="غائب">غائب</option>
                <option value="إجازة">إجازة</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex flex-col justify-end gap-2">
              <Button
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                onClick={() => setShowAddDialog(true)}
                size="sm"
              >
                <Plus className="w-4 h-4 ml-2" />
                تسجيل حضور
              </Button>
              <Button
                variant="outline"
                onClick={handleExport}
                size="sm"
              >
                <Download className="w-4 h-4 ml-2" />
                تصدير
              </Button>
            </div>
          </div>
        </Card>

        {/* Attendance Table - Desktop */}
        <Card className="overflow-hidden">
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">الموظف</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">الوظيفة</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">وقت الحضور</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">وقت الانصراف</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">ساعات العمل</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">الحالة</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-400">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-4 px-6">
                      <span className="font-medium text-gray-900 dark:text-white">{record.employeeName}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gray-600 dark:text-gray-400">{record.position}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gray-900 dark:text-white">{new Date(record.date).toLocaleDateString('ar-EG')}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gray-900 dark:text-white">{record.checkIn || '---'}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gray-900 dark:text-white">{record.checkOut || '---'}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-blue-600">
                        {record.workHours ? `${record.workHours} ساعة` : '---'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          record.status === 'حاضر'
                            ? 'bg-green-100 text-green-700'
                            : record.status === 'متأخر'
                            ? 'bg-orange-100 text-orange-700'
                            : record.status === 'غائب'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingRecord(record)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(record.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="lg:hidden p-3 space-y-3">
            {filteredRecords.map((record) => (
              <div key={record.id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200 dark:border-gray-600">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">{record.employeeName}</p>
                    <p className="text-xs text-gray-500">{record.position}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      record.status === 'حاضر'
                        ? 'bg-green-100 text-green-700'
                        : record.status === 'متأخر'
                        ? 'bg-orange-100 text-orange-700'
                        : record.status === 'غائب'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {record.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm mb-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">التاريخ:</span>
                    <span className="font-medium">{new Date(record.date).toLocaleDateString('ar-EG')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">الحضور:</span>
                    <span className="font-medium">{record.checkIn || '---'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">الانصراف:</span>
                    <span className="font-medium">{record.checkOut || '---'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">ساعات العمل:</span>
                    <span className="font-bold text-blue-600">
                      {record.workHours ? `${record.workHours} ساعة` : '---'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-600">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingRecord(record)}
                    className="flex-1"
                  >
                    <Edit className="w-3 h-3 ml-1" />
                    تعديل
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600"
                    onClick={() => handleDelete(record.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {filteredRecords.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Clock className="w-16 h-16 mx-auto mb-4" />
              <p>لا توجد سجلات حضور لهذا التاريخ</p>
            </div>
          )}
        </Card>
      </div>

      {/* Add/Edit Attendance Dialog */}
      {(showAddDialog || editingRecord) && (
        <AttendanceDialog
          record={editingRecord}
          employees={employees}
          onClose={() => {
            setShowAddDialog(false);
            setEditingRecord(null);
          }}
          onSave={(record) => {
            if (editingRecord) {
              updateAttendanceRecord(editingRecord.id, record);
            } else {
              addAttendanceRecord(record);
            }
            setShowAddDialog(false);
            setEditingRecord(null);
          }}
        />
      )}
    </div>
  );
}

function AttendanceDialog({ record, employees, onClose, onSave }: any) {
  const [formData, setFormData] = useState({
    employeeId: record?.employeeId || '',
    employeeName: record?.employeeName || '',
    position: record?.position || '',
    date: record?.date || new Date().toISOString().split('T')[0],
    checkIn: record?.checkIn || '',
    checkOut: record?.checkOut || '',
    status: record?.status || 'حاضر',
    notes: record?.notes || '',
  });

  // Calculate work hours
  const calculateWorkHours = () => {
    if (formData.checkIn && formData.checkOut) {
      const [inHour, inMin] = formData.checkIn.split(':').map(Number);
      const [outHour, outMin] = formData.checkOut.split(':').map(Number);
      const hours = (outHour + outMin / 60) - (inHour + inMin / 60);
      return hours > 0 ? hours.toFixed(2) : 0;
    }
    return 0;
  };

  const handleEmployeeChange = (employeeId: string) => {
    const employee = employees.find((e: any) => e.id === employeeId);
    if (employee) {
      setFormData({
        ...formData,
        employeeId: employee.id,
        employeeName: employee.name,
        position: employee.position,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const workHours = calculateWorkHours();
    onSave({ ...formData, workHours });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-md p-6 dark:bg-gray-800" onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {record ? 'تعديل سجل الحضور' : 'تسجيل حضور جديد'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              الموظف *
            </label>
            <select
              value={formData.employeeId}
              onChange={(e) => handleEmployeeChange(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
              dir="rtl"
            >
              <option value="">اختر الموظف</option>
              {employees.filter((e: any) => e.status === 'نشط').map((employee: any) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} - {employee.position}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              التاريخ *
            </label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                وقت الحضور
              </label>
              <Input
                type="time"
                value={formData.checkIn}
                onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                وقت الانصراف
              </label>
              <Input
                type="time"
                value={formData.checkOut}
                onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
              />
            </div>
          </div>

          {formData.checkIn && formData.checkOut && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                ساعات العمل: <span className="font-bold text-blue-600">{calculateWorkHours()} ساعة</span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              الحالة *
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
              dir="rtl"
            >
              <option value="حاضر">حاضر</option>
              <option value="متأخر">متأخر</option>
              <option value="غائب">غائب</option>
              <option value="إجازة">إجازة</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              ملاحظات
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white resize-none"
              rows={3}
              placeholder="ملاحظات إضافية..."
              dir="rtl"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white"
            >
              حفظ
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
