import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { translations, Language, TranslationKey } from '@/app/translations';
import { toast } from 'sonner';

// Import all services
import saleService from '@/services/sale.service';
import expenseService from '@/services/expense.service';
import customerService from '@/services/customer.service';
import appointmentService from '@/services/appointment.service';
import employeeService from '@/services/employee.service';
import attendanceService from '@/services/attendance.service';
import inventoryService from '@/services/inventory.service';
import serviceService from '@/services/service.service';
import settingService from '@/services/setting.service';
import reportService from '@/services/report.service';

// Import Mock Data for offline mode
import {
  mockServices,
  mockCustomers,
  mockAppointments,
  mockSales,
  mockInventory,
  mockAttendance,
  mockEmployees,
  mockExpenses,
} from './MockData';

// Beauty Salon Management System - Main Application Context v3 (Backend Integrated with Offline Support)

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  duration?: string;
  image?: string;
  active?: boolean;
  salesCount?: number;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  image?: string;
  visits?: number;
  spending?: number;
  vip?: boolean;
  visitHistory?: { date: string; services: string; amount: number }[];
}

interface Appointment {
  id: string;
  customer: string;
  customerPhone?: string;
  customerImage?: string;
  service: string;
  time: string;
  duration: string;
  status: string;
  date?: string;
  specialist?: string;
}

interface Sale {
  id: string;
  customer: string;
  customerPhone?: string;
  service: string;
  amount: number;
  discount?: number;
  status: string;
  date: string;
  category?: string;
  items?: { name: string; quantity: number; price: number; customPrice?: number; notes?: string }[];
  paymentMethod?: string;
  notes?: string;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  minStock?: number;
  image?: string;
}

interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  name: string;
  position: string;
  checkIn: string;
  checkOut: string;
  workHours?: string | number;
  status: string;
  date: string;
  image?: string;
  advance?: number;
  day?: string;
  notes?: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type?: string;
}

interface Specialist {
  id: string;
  name: string;
  position: string;
  image?: string;
  salary?: number;
  commission?: number;
}

interface Employee {
  id: string;
  name: string;
  phone: string;
  position: string;
  hireDate: string;
  salaryType: 'شهري' | 'يومي' | 'بالساعة';
  baseSalary: number;
  workDays: number;
  shiftHours: number;
  hourlyRate?: number;
  commission: number;
  status: 'نشط' | 'موقوف';
  latePenaltyPerMinute?: number;
  absencePenaltyPerDay?: number;
  customDeductions?: number;
}

interface Bonus {
  id: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  reason: string;
  month: number;
  year: number;
  date: string;
  addedBy?: string;
}

interface Expense {
  id: string;
  date: string;
  description: string;
  amount: number;
  paymentMethod: string;
  notes?: string;
  category?: string;
}

interface Shift {
  id: string;
  startTime: string;
  endTime: string;
  startingCash: number;
  totalSales: number;
  totalExpenses: number;
  finalCash: number;
  status: 'open' | 'closed';
  date: string;
  cashier: string;
  salesDetails?: {
    cash: number;
    card: number;
    instapay: number;
  };
}

interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'cashier';
  name: string;
  email: string;
  phone: string;
  image?: string;
  permissions?: {
    dashboard: boolean;
    sales: boolean;
    invoices: boolean;
    customers: boolean;
    appointments: boolean;
    inventory: boolean;
    services: boolean;
    expenses: boolean;
    shifts: boolean;
    employees: boolean;
    attendance: boolean;
    payroll: boolean;
    reports: boolean;
    settings: boolean;
  };
}

interface SystemSettings {
  shopName: string;
  shopLogo?: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  language: string;
  workingHours: {
    start: string;
    end: string;
  };
  notifications: boolean;
  darkMode: boolean;
  invoiceSettings?: {
    showLogo: boolean;
    showAddress: boolean;
    showPhone: boolean;
    showEmail: boolean;
    footer?: string;
    autoNumber?: boolean;
    footerText?: string;
  };
  businessName?: string;
  businessPhone?: string;
  businessEmail?: string;
  businessAddress?: string;
  timezone?: string;
}

interface AppContextType {
  // Loading states
  loading: boolean;
  
  // Services
  services: Service[];
  addService: (service: Omit<Service, 'id'>) => Promise<void>;
  updateService: (id: string, service: Partial<Service>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  
  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id'>) => Promise<Customer>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  getOrCreateCustomer: (phone: string, name?: string) => Customer;
  
  // Appointments
  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, 'id'>) => Promise<void>;
  updateAppointment: (id: string, appointment: Partial<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  
  // Sales
  sales: Sale[];
  addSale: (sale: Omit<Sale, 'id'>) => Promise<void>;
  
  // Inventory
  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;
  decreaseInventoryStock: (id: string, quantity: number) => void;
  
  // Attendance
  attendanceRecords: AttendanceRecord[];
  addAttendanceRecord: (record: Omit<AttendanceRecord, 'id'>) => Promise<void>;
  updateAttendanceRecord: (id: string, record: Partial<AttendanceRecord>) => Promise<void>;
  deleteAttendanceRecord: (id: string) => void;
  
  // Specialists
  specialists: Specialist[];
  addSpecialist: (specialist: Omit<Specialist, 'id'>) => void;
  updateSpecialist: (id: string, specialist: Partial<Specialist>) => void;
  
  // Employees
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => Promise<void>;
  updateEmployee: (id: string, employee: Partial<Employee>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  
  // Bonuses
  bonuses: Bonus[];
  addBonus: (bonus: Omit<Bonus, 'id'>) => void;
  updateBonus: (id: string, bonus: Partial<Bonus>) => void;
  deleteBonus: (id: string) => void;
  
  // Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  
  // Shifts
  shifts: Shift[];
  addShift: (shift: Omit<Shift, 'id'>) => void;
  updateShift: (id: string, shift: Partial<Shift>) => void;
  closeShift: (id: string) => void;
  
  // Notifications
  notifications: Notification[];
  markNotificationAsRead: (id: string) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  
  // Users & Authentication
  currentUser: User | null;
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
  updateCurrentUser: (user: Partial<User>) => void;
  loginUser: (userId: string) => void;
  logoutUser: () => void;
  
  // System Settings
  systemSettings: SystemSettings;
  updateSystemSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  
  // Dark Mode
  darkMode: boolean;
  toggleDarkMode: () => void;
  
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Refresh data
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const initialUsers: User[] = [
    {
      id: '1',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      name: 'المدير العام',
      email: 'admin@example.com',
      phone: '01000000000',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
      permissions: {
        dashboard: true,
        sales: true,
        invoices: true,
        customers: true,
        appointments: true,
        inventory: true,
        services: true,
        expenses: true,
        shifts: true,
        employees: true,
        attendance: true,
        payroll: true,
        reports: true,
        settings: true,
      },
    },
    {
      id: '2',
      username: 'cashier',
      password: 'cashier123',
      role: 'cashier',
      name: 'الكاشير',
      email: 'cashier@example.com',
      phone: '01111111111',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
      permissions: {
        dashboard: true,
        sales: true,
        invoices: true,
        customers: true,
        appointments: true,
        inventory: false,
        services: false,
        expenses: false,
        shifts: false,
        employees: false,
        attendance: false,
        payroll: false,
        reports: false,
        settings: false,
      },
    },
  ];

  const [users, setUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUsers[0]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    shopName: 'صالون الجمال',
    address: 'القاهرة، مصر',
    phone: '01234567890',
    email: 'info@salon.com',
    currency: 'ج.م',
    language: 'ar',
    workingHours: {
      start: '09:00',
      end: '21:00',
    },
    notifications: true,
    darkMode: false,
    invoiceSettings: {
      showLogo: true,
      showAddress: true,
      showPhone: true,
      showEmail: true,
      footer: 'شكراً لزيارتكم - نتمنى لكم تجربة رائعة',
    },
  });

  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Load all data from backend on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadServices(),
        loadCustomers(),
        loadAppointments(),
        loadSales(),
        loadInventory(),
        loadAttendance(),
        loadEmployees(),
        loadExpenses(),
        loadSettings(),
      ]);
    } catch (error) {
      // Errors are handled individually in each load function
      console.log('تم تحميل البيانات التجريبية (Demo Mode)');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    await loadAllData();
  };

  // Load functions for each entity
  const loadServices = async () => {
    try {
      const response = await serviceService.getAllServices();
      if (response.success && response.data?.services) {
        const mappedServices = response.data.services.map((s: any) => ({
          id: s._id || s.id,
          name: s.name,
          category: s.category,
          price: s.price,
          duration: s.duration ? `${s.duration} دقيقة` : '60 دقيقة',
          image: s.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
          active: s.isActive !== undefined ? s.isActive : true,
          salesCount: s.popularity || 0,
        }));
        setServices(mappedServices);
      }
    } catch (error) {
      console.log('Backend not available - using mock services data');
      // Use mock data as fallback
      setServices(mockServices);
      toast.info('تم تفعيل وضع العرض (Demo Mode)');
    }
  };

  const loadCustomers = async () => {
    try {
      const response = await customerService.getAll();
      if (response.success && response.data?.customers) {
        const mappedCustomers = response.data.customers.map((c: any) => ({
          id: c._id || c.id,
          name: c.name,
          email: c.email || '',
          phone: c.phone,
          image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
          visits: c.totalVisits || 0,
          spending: c.totalSpent || 0,
          vip: false,
          visitHistory: [],
        }));
        setCustomers(mappedCustomers);
      }
    } catch (error) {
      console.log('Backend not available - using mock customers data');
      // Use mock data as fallback
      setCustomers(mockCustomers);
    }
  };

  const loadAppointments = async () => {
    try {
      const response = await appointmentService.getAllAppointments();
      if (response.success && response.data?.appointments) {
        const mappedAppointments = response.data.appointments.map((a: any) => ({
          id: a._id || a.id,
          customer: a.customerName || a.customer?.name || '',
          customerPhone: a.customerPhone || a.customer?.phone || '',
          customerImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
          service: a.serviceName || a.service?.name || '',
          time: a.time,
          duration: `${a.duration} دقيقة`,
          status: mapStatus(a.status),
          date: a.date,
          specialist: a.specialist || 'غير محدد',
        }));
        setAppointments(mappedAppointments);
      }
    } catch (error) {
      console.log('Backend not available - using mock appointments data');
      // Use mock data as fallback
      setAppointments(mockAppointments);
    }
  };

  const loadSales = async () => {
    try {
      const response = await saleService.getAllSales();
      if (response.success && response.data?.sales) {
        const mappedSales = response.data.sales.map((s: any) => ({
          id: s._id || s.id,
          customer: s.customerName || s.customer?.name || 'عميل نقدي',
          customerPhone: s.customerPhone || s.customer?.phone || '',
          service: s.items?.map((i: any) => i.serviceName).join(', ') || '',
          amount: s.total || s.amount || 0,
          discount: s.discount || 0,
          status: mapStatus(s.status),
          date: new Date(s.createdAt || s.date).toLocaleDateString('en-CA'),
          items: s.items?.map((i: any) => ({
            name: i.serviceName,
            quantity: i.quantity,
            price: i.price,
            customPrice: i.customPrice,
            notes: i.notes || '',
          })) || [],
          paymentMethod: mapPaymentMethod(s.paymentMethod),
          notes: s.notes || '',
        }));
        setSales(mappedSales);
      }
    } catch (error) {
      console.log('Backend not available - using mock sales data');
      // Use mock data as fallback
      setSales(mockSales);
    }
  };

  const loadInventory = async () => {
    try {
      const response = await inventoryService.getAllInventory();
      if (response.success && response.data?.inventory) {
        const mappedInventory = response.data.inventory.map((i: any) => ({
          id: i._id || i.id,
          name: i.name,
          category: i.category,
          stock: i.quantity || i.stock || 0,
          price: i.price || 0,
          minStock: i.minStock || i.lowStockThreshold || 5,
          image: i.image || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400',
        }));
        setInventory(mappedInventory);
      }
    } catch (error) {
      console.log('Backend not available - using mock inventory data');
      // Use mock data as fallback
      setInventory(mockInventory);
    }
  };

  const loadAttendance = async () => {
    try {
      const response = await attendanceService.getAllAttendance();
      if (response.success && response.data?.attendance) {
        const mappedAttendance = response.data.attendance.map((a: any) => ({
          id: a._id || a.id,
          employeeId: a.employee?._id || a.employee || '',
          employeeName: a.employeeName || a.employee?.name || '',
          name: a.employeeName || a.employee?.name || '',
          position: a.employee?.position || '',
          checkIn: new Date(a.checkIn).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          checkOut: a.checkOut ? new Date(a.checkOut).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '',
          workHours: a.workHours || 0,
          status: mapStatus(a.status),
          date: new Date(a.date).toLocaleDateString('en-CA'),
          advance: a.advance || 0,
          notes: a.notes || '',
        }));
        setAttendanceRecords(mappedAttendance);
      }
    } catch (error) {
      console.log('Backend not available - using mock attendance data');
      // Use mock data as fallback
      setAttendanceRecords(mockAttendance);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await employeeService.getAllEmployees();
      if (response.success && response.data?.employees) {
        const mappedEmployees = response.data.employees.map((e: any) => ({
          id: e._id || e.id,
          name: e.name,
          phone: e.phone || e.phoneNumber || '',
          position: e.position,
          hireDate: e.hireDate || e.joinDate || new Date().toISOString(),
          salaryType: e.salaryType || 'شهري',
          baseSalary: e.salary || e.baseSalary || 0,
          workDays: e.workDays || 26,
          shiftHours: e.workingHours || e.shiftHours || 8,
          hourlyRate: e.hourlyRate,
          commission: e.commission || 0,
          status: e.isActive !== false ? 'نشط' : 'موقوف',
          latePenaltyPerMinute: e.latePenaltyPerMinute,
          absencePenaltyPerDay: e.absencePenaltyPerDay,
          customDeductions: e.customDeductions,
        }));
        setEmployees(mappedEmployees);
      }
    } catch (error) {
      console.log('Backend not available - using mock employees data');
      // Use mock data as fallback
      setEmployees(mockEmployees);
    }
  };

  const loadExpenses = async () => {
    try {
      const response = await expenseService.getAllExpenses();
      if (response.success && response.data?.expenses) {
        const mappedExpenses = response.data.expenses.map((e: any) => ({
          id: e._id || e.id,
          date: new Date(e.date).toLocaleDateString('en-CA'),
          description: e.title || e.description || '',
          amount: e.amount || 0,
          paymentMethod: mapPaymentMethod(e.paymentMethod),
          notes: e.description || e.descriptionEn || e.notes || '',
          category: e.category || 'عام',
        }));
        setExpenses(mappedExpenses);
      }
    } catch (error) {
      console.log('Backend not available - using mock expenses data');
      // Use mock data as fallback
      setExpenses(mockExpenses);
    }
  };

  const loadSettings = async () => {
    try {
      const response = await settingService.getSettings();
      if (response.success && response.data?.settings) {
        const settings = response.data.settings;
        setSystemSettings({
          shopName: settings.businessName || systemSettings.shopName,
          address: settings.address || systemSettings.address,
          phone: settings.phone || systemSettings.phone,
          email: settings.email || systemSettings.email,
          currency: settings.currency || systemSettings.currency,
          language: settings.language || systemSettings.language,
          workingHours: settings.workingHours || systemSettings.workingHours,
          notifications: settings.notifications !== undefined ? settings.notifications : systemSettings.notifications,
          darkMode: settings.darkMode !== undefined ? settings.darkMode : systemSettings.darkMode,
          invoiceSettings: settings.invoiceSettings || systemSettings.invoiceSettings,
        });
      }
    } catch (error) {
      console.log('Backend not available - using default settings');
      // Settings already have defaults
    }
  };

  // Helper functions to map backend data to frontend format
  const mapStatus = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      'pending': 'معلق',
      'confirmed': 'مؤكد',
      'completed': 'منتهي',
      'cancelled': 'ملغي',
      'no-show': 'لم يحضر',
      'present': 'حاضر',
      'late': 'متأخر',
      'absent': 'غائب',
      'half-day': 'نصف يوم',
      'on-leave': 'إجازة',
    };
    return statusMap[status.toLowerCase()] || status;
  };

  const mapStatusToEnglish = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      'معلق': 'pending',
      'مؤكد': 'confirmed',
      'منتهي': 'completed',
      'ملغي': 'cancelled',
      'لم يحضر': 'no-show',
      'حاضر': 'present',
      'متأخر': 'late',
      'غائب': 'absent',
      'نصف يوم': 'half-day',
      'إجازة': 'on-leave',
    };
    return statusMap[status] || status;
  };

  const mapPaymentMethod = (method: string): string => {
    const methodMap: { [key: string]: string } = {
      'cash': 'نقدي',
      'card': 'بطاقة',
      'instapay': 'InstaPay',
      'mixed': 'مختلط',
      'bank-transfer': 'تحويل بنكي',
    };
    return methodMap[method?.toLowerCase()] || method || 'نقدي';
  };

  const mapPaymentMethodToEnglish = (method: string): string => {
    const methodMap: { [key: string]: string } = {
      'نقدي': 'cash',
      'بطاقة': 'card',
      'InstaPay': 'instapay',
      'مختلط': 'mixed',
      'تحويل بنكي': 'bank-transfer',
    };
    return methodMap[method] || method || 'cash';
  };

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Services functions
  const addService = async (service: Omit<Service, 'id'>) => {
    try {
      const response = await serviceService.createService({
        name: service.name,
        nameEn: service.name,
        category: service.category,
        categoryEn: service.category,
        price: service.price,
        duration: parseInt(service.duration?.replace(' دقيقة', '') || '60'),
        description: '',
        descriptionEn: '',
        isActive: service.active !== false,
      });

      if (response.success && response.data?.service) {
        await loadServices();
        addNotification({
          title: 'خدمة جديدة',
          message: `تم إضافة خدمة "${service.name}" بنجاح`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة الخدمة بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding service:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة الخدمة');
      throw error;
    }
  };

  const updateService = async (id: string, service: Partial<Service>) => {
    try {
      const updateData: any = {};
      if (service.name) {
        updateData.name = service.name;
        updateData.nameEn = service.name;
      }
      if (service.category) {
        updateData.category = service.category;
        updateData.categoryEn = service.category;
      }
      if (service.price !== undefined) updateData.price = service.price;
      if (service.duration) updateData.duration = parseInt(service.duration.replace(' دقيقة', ''));
      if (service.active !== undefined) updateData.isActive = service.active;

      const response = await serviceService.updateService(id, updateData);
      
      if (response.success) {
        await loadServices();
        addNotification({
          title: 'تحديث خدمة',
          message: `تم تحديث خدمة "${service.name}" بنجاح`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم تحديث الخدمة بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating service:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث الخدمة');
      throw error;
    }
  };

  const deleteService = async (id: string) => {
    try {
      const service = services.find((s) => s.id === id);
      const response = await serviceService.deleteService(id);
      
      if (response.success) {
        await loadServices();
        addNotification({
          title: 'حذف خدمة',
          message: `تم حذف خدمة "${service?.name}" بنجاح`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف الخدمة بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting service:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف الخدمة');
      throw error;
    }
  };

  // Customers functions
  const addCustomer = async (customer: Omit<Customer, 'id'>): Promise<Customer> => {
    try {
      const response = await customerService.create({
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone,
        address: '',
        notes: '',
        totalVisits: 0,
        totalSpent: 0,
        isActive: true,
      });

      if (response.success && response.data?.customer) {
        await loadCustomers();
        const newCustomer = {
          id: response.data.customer._id || response.data.customer.id,
          name: customer.name,
          email: customer.email || '',
          phone: customer.phone,
          visits: 0,
          spending: 0,
          vip: false,
          visitHistory: [],
        };
        addNotification({
          title: 'عميل جديد',
          message: `تم إضافة عميل جديد "${customer.name}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة العميل بنجاح');
        return newCustomer;
      }
      throw new Error('فشل في إضافة العميل');
    } catch (error: any) {
      console.error('Error adding customer:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة العميل');
      throw error;
    }
  };

  const updateCustomer = async (id: string, customer: Partial<Customer>) => {
    try {
      const updateData: any = {};
      if (customer.name) updateData.name = customer.name;
      if (customer.email !== undefined) updateData.email = customer.email;
      if (customer.phone) updateData.phone = customer.phone;
      if (customer.visits !== undefined) updateData.totalVisits = customer.visits;
      if (customer.spending !== undefined) updateData.totalSpent = customer.spending;

      const response = await customerService.update(id, updateData);
      
      if (response.success) {
        await loadCustomers();
        toast.success('تم تحديث العميل بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating customer:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث العميل');
      throw error;
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      const customer = customers.find((c) => c.id === id);
      const response = await customerService.delete(id);
      
      if (response.success) {
        await loadCustomers();
        addNotification({
          title: 'حذف عميل',
          message: `تم حذف العميل "${customer?.name}" بنجاح`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف العميل بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting customer:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف العميل');
      throw error;
    }
  };

  const getOrCreateCustomer = (phone: string, name?: string): Customer => {
    let customer = customers.find((c) => c.phone === phone);
    if (!customer && name) {
      const newCustomer: Customer = {
        id: Date.now().toString(),
        name,
        email: '',
        phone,
        visits: 0,
        spending: 0,
        visitHistory: [],
      };
      // This will be handled async in the addSale function
      return newCustomer;
    }
    return customer || {
      id: 'temp',
      name: name || 'عميل نقدي',
      email: '',
      phone,
      visits: 0,
      spending: 0,
      visitHistory: [],
    };
  };

  // Appointments functions
  const addAppointment = async (appointment: Omit<Appointment, 'id'>) => {
    try {
      // Find customer by phone
      let customerId = customers.find(c => c.phone === appointment.customerPhone)?.id;
      
      // If customer doesn't exist, create one first
      if (!customerId && appointment.customer && appointment.customerPhone) {
        try {
          const newCustomer = await addCustomer({
            name: appointment.customer,
            email: '',
            phone: appointment.customerPhone,
          });
          customerId = newCustomer.id;
        } catch (error) {
          console.error('Error creating customer:', error);
        }
      }

      // Find service
      const service = services.find(s => s.name === appointment.service);

      const response = await appointmentService.createAppointment({
        customer: customerId || '',
        customerPhone: appointment.customerPhone || '',
        service: service?.id || '',
        time: appointment.time,
        duration: parseInt(appointment.duration.replace(' دقيقة', '')),
        status: mapStatusToEnglish(appointment.status),
        date: appointment.date || new Date().toISOString(),
        specialist: appointment.specialist || '',
      });

      if (response.success) {
        await loadAppointments();
        addNotification({
          title: 'موعد جديد',
          message: `تم حجز موعد جديد لـ "${appointment.customer}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة الموعد بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding appointment:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة الموعد');
      throw error;
    }
  };

  const updateAppointment = async (id: string, appointment: Partial<Appointment>) => {
    try {
      const updateData: any = {};
      if (appointment.time) updateData.time = appointment.time;
      if (appointment.status) updateData.status = mapStatusToEnglish(appointment.status);
      if (appointment.specialist) updateData.specialist = appointment.specialist;
      if (appointment.date) updateData.date = appointment.date;

      const response = await appointmentService.updateAppointment(id, updateData);
      
      if (response.success) {
        await loadAppointments();
        toast.success('تم تحديث الموعد بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating appointment:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث الموعد');
      throw error;
    }
  };

  const deleteAppointment = async (id: string) => {
    try {
      const response = await appointmentService.deleteAppointment(id);
      
      if (response.success) {
        await loadAppointments();
        addNotification({
          title: 'تم حذف الموعد',
          message: 'تم حذف الموعد بنجاح',
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف الموعد بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting appointment:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف الموعد');
      throw error;
    }
  };

  // Sales functions
  const addSale = async (sale: Omit<Sale, 'id'>) => {
    try {
      // Find or create customer
      let customerId = customers.find(c => c.phone === sale.customerPhone)?.id;
      let isCashCustomer = false;

      if (!customerId && sale.customer && sale.customerPhone && sale.customer !== 'عميل نقدي') {
        try {
          const newCustomer = await addCustomer({
            name: sale.customer,
            email: '',
            phone: sale.customerPhone,
          });
          customerId = newCustomer.id;
        } catch (error) {
          console.error('Error creating customer:', error);
          isCashCustomer = true;
        }
      } else if (sale.customer === 'عميل نقدي') {
        isCashCustomer = true;
      }

      // Map items to backend format
      const items = sale.items?.map(item => {
        const service = services.find(s => s.name === item.name);
        return {
          service: service?.id || '',
          serviceName: item.name,
          quantity: item.quantity,
          price: item.customPrice || item.price,
          subtotal: (item.customPrice || item.price) * item.quantity,
        };
      }) || [];

      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
      const total = subtotal - (sale.discount || 0);

      // Determine payment details based on payment method
      const paymentDetails = {
        cash: 0,
        card: 0,
        instapay: 0,
      };

      const paymentMethodEnglish = mapPaymentMethodToEnglish(sale.paymentMethod || 'نقدي');
      if (paymentMethodEnglish === 'cash') {
        paymentDetails.cash = total;
      } else if (paymentMethodEnglish === 'card') {
        paymentDetails.card = total;
      } else if (paymentMethodEnglish === 'instapay') {
        paymentDetails.instapay = total;
      } else {
        // For mixed, split equally or handle as needed
        paymentDetails.cash = total;
      }

      const saleData = {
        customer: isCashCustomer ? null : customerId,
        customerName: sale.customer,
        customerPhone: sale.customerPhone || '',
        isCashCustomer,
        items,
        subtotal,
        discount: sale.discount || 0,
        discountType: 'amount',
        total,
        paymentMethod: paymentMethodEnglish,
        paymentDetails,
        notes: sale.notes || '',
        status: mapStatusToEnglish(sale.status),
      };

      const response = await saleService.createSale(saleData);

      if (response.success) {
        await Promise.all([
          loadSales(),
          loadCustomers(),
          loadServices(),
        ]);
        addNotification({
          title: 'عملية بيع جديدة',
          message: `تم إضافة عملية بيع بقيمة ${sale.amount} ج.م`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة عملية البيع بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding sale:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة عملية البيع');
      throw error;
    }
  };

  // Inventory functions
  const addInventoryItem = async (item: Omit<InventoryItem, 'id'>) => {
    try {
      const response = await inventoryService.createInventoryItem({
        name: item.name,
        nameEn: item.name,
        category: item.category,
        categoryEn: item.category,
        quantity: item.stock,
        price: item.price,
        unit: 'قطعة',
        unitEn: 'piece',
        minStock: item.minStock || 5,
        supplier: '',
        supplierPhone: '',
        notes: '',
        notesEn: '',
      });

      if (response.success) {
        await loadInventory();
        addNotification({
          title: 'منتج جديد في المخزون',
          message: `تم إضافة "${item.name}" إلى المخزون`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة المنتج بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding inventory item:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة المنتج');
      throw error;
    }
  };

  const updateInventoryItem = async (id: string, item: Partial<InventoryItem>) => {
    try {
      const updateData: any = {};
      if (item.name) {
        updateData.name = item.name;
        updateData.nameEn = item.name;
      }
      if (item.category) {
        updateData.category = item.category;
        updateData.categoryEn = item.category;
      }
      if (item.stock !== undefined) updateData.quantity = item.stock;
      if (item.price !== undefined) updateData.price = item.price;
      if (item.minStock !== undefined) updateData.minStock = item.minStock;

      const response = await inventoryService.updateInventoryItem(id, updateData);
      
      if (response.success) {
        await loadInventory();
        addNotification({
          title: 'تحديث مخزون',
          message: `تم تحديث بيانات المنتج "${item.name}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم تحديث المنتج بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating inventory item:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث المنتج');
      throw error;
    }
  };

  const deleteInventoryItem = async (id: string) => {
    try {
      const item = inventory.find((i) => i.id === id);
      const response = await inventoryService.deleteInventoryItem(id);
      
      if (response.success) {
        await loadInventory();
        addNotification({
          title: 'حذف منتج من المخزون',
          message: `تم حذف "${item?.name}" من المخزون`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف المنتج بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting inventory item:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف المنتج');
      throw error;
    }
  };

  const decreaseInventoryStock = (id: string, quantity: number) => {
    // Update locally first for immediate feedback
    setInventory(
      inventory.map((i) =>
        i.id === id ? { ...i, stock: i.stock - quantity } : i
      )
    );
    // The backend will handle this automatically when a sale is created
  };

  // Attendance functions
  const addAttendanceRecord = async (record: Omit<AttendanceRecord, 'id'>) => {
    try {
      const response = await attendanceService.checkIn({
        employeeId: record.employeeId,
        employeeName: record.name,
        position: record.position,
        checkIn: new Date().toISOString(),
        date: record.date,
        notes: record.notes,
      });

      if (response.success) {
        await loadAttendance();
        addNotification({
          title: 'تسجيل حضور',
          message: `تم تسجيل حضور "${record.name}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم تسجيل الحضور بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding attendance record:', error);
      toast.error(error.message || 'حدث خطأ أثناء تسجيل الحضور');
      throw error;
    }
  };

  const updateAttendanceRecord = async (id: string, record: Partial<AttendanceRecord>) => {
    try {
      if (record.checkOut) {
        // Check out
        const response = await attendanceService.checkOut(id, {
          checkOut: new Date().toISOString(),
        });
        
        if (response.success) {
          await loadAttendance();
          toast.success('تم تسجيل الانصراف بنجاح');
        }
      } else if (record.advance !== undefined) {
        // Add advance
        const response = await attendanceService.addAdvance(id, {
          amount: record.advance,
          notes: record.notes || '',
        });
        
        if (response.success) {
          await loadAttendance();
          toast.success('تم إضافة السلفة بنجاح');
        }
      }
    } catch (error: any) {
      console.error('Error updating attendance record:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث سجل الحضور');
      throw error;
    }
  };

  const deleteAttendanceRecord = (id: string) => {
    const record = attendanceRecords.find((r) => r.id === id);
    setAttendanceRecords(attendanceRecords.filter((r) => r.id !== id));
    addNotification({
      title: 'حذف سجل حضور',
      message: `تم حذف سجل حضور "${record?.name}"`,
      time: 'الآن',
      read: false,
    });
    toast.success('تم حذف سجل الحضور بنجاح');
  };

  // Specialists functions (Local only - no backend yet)
  const addSpecialist = (specialist: Omit<Specialist, 'id'>) => {
    const newSpecialist = {
      ...specialist,
      id: Date.now().toString(),
    };
    setSpecialists([...specialists, newSpecialist]);
    addNotification({
      title: 'أخصائية جديدة',
      message: `تم إضافة أخصائية "${specialist.name}"`,
      time: 'الآن',
      read: false,
    });
    toast.success('تم إضافة الأخصائية بنجاح');
  };

  const updateSpecialist = (id: string, specialist: Partial<Specialist>) => {
    setSpecialists(
      specialists.map((s) => (s.id === id ? { ...s, ...specialist } : s))
    );
    toast.success('تم تحديث الأخصائية بنجاح');
  };

  // Employees functions
  const addEmployee = async (employee: Omit<Employee, 'id'>) => {
    try {
      const response = await employeeService.createEmployee({
        name: employee.name,
        nameEn: employee.name,
        position: employee.position,
        positionEn: employee.position,
        phone: employee.phone,
        email: '',
        address: '',
        nationalId: '',
        hireDate: employee.hireDate,
        salary: employee.baseSalary,
        salaryType: employee.salaryType === 'شهري' ? 'monthly' : employee.salaryType === 'يومي' ? 'daily' : 'hourly',
        workingHours: employee.shiftHours,
        commission: employee.commission,
        isActive: employee.status === 'نشط',
      });

      if (response.success) {
        await loadEmployees();
        addNotification({
          title: 'موظف جديد',
          message: `تم إضافة موظف جديد "${employee.name}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة الموظف بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding employee:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة الموظف');
      throw error;
    }
  };

  const updateEmployee = async (id: string, employee: Partial<Employee>) => {
    try {
      const updateData: any = {};
      if (employee.name) {
        updateData.name = employee.name;
        updateData.nameEn = employee.name;
      }
      if (employee.position) {
        updateData.position = employee.position;
        updateData.positionEn = employee.position;
      }
      if (employee.phone) updateData.phone = employee.phone;
      if (employee.baseSalary !== undefined) updateData.salary = employee.baseSalary;
      if (employee.commission !== undefined) updateData.commission = employee.commission;
      if (employee.status) updateData.isActive = employee.status === 'نشط';

      const response = await employeeService.updateEmployee(id, updateData);
      
      if (response.success) {
        await loadEmployees();
        addNotification({
          title: 'تحديث موظف',
          message: `تم تحديث بيانات الموظف`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم تحديث الموظف بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating employee:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث الموظف');
      throw error;
    }
  };

  const deleteEmployee = async (id: string) => {
    try {
      const employee = employees.find((e) => e.id === id);
      const response = await employeeService.deleteEmployee(id);
      
      if (response.success) {
        await loadEmployees();
        addNotification({
          title: 'حذف موظف',
          message: `تم حذف الموظف "${employee?.name}"`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف الموظف بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting employee:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف الموظف');
      throw error;
    }
  };

  // Bonuses functions (Local only - no backend yet)
  const addBonus = (bonus: Omit<Bonus, 'id'>) => {
    const newBonus = {
      ...bonus,
      id: Date.now().toString(),
    };
    setBonuses([...bonuses, newBonus]);
    addNotification({
      title: 'مكافأة جديدة',
      message: `تم إضافة مكافأة بقيمة ${bonus.amount} ج.م لـ ${bonus.employeeName}`,
      time: 'الآن',
      read: false,
    });
    toast.success('تم إضافة المكافأة بنجاح');
  };

  const updateBonus = (id: string, bonus: Partial<Bonus>) => {
    setBonuses(
      bonuses.map((b) => (b.id === id ? { ...b, ...bonus } : b))
    );
    toast.success('تم تحديث المكافأة بنجاح');
  };

  const deleteBonus = (id: string) => {
    const bonus = bonuses.find((b) => b.id === id);
    setBonuses(bonuses.filter((b) => b.id !== id));
    addNotification({
      title: 'حذف مكافأة',
      message: `تم حذف مكافأة بقيمة ${bonus?.amount} ج.م لـ ${bonus?.employeeName}`,
      time: 'الآن',
      read: false,
    });
    toast.success('تم حذف المكافأة بنجاح');
  };

  // Expenses functions
  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const response = await expenseService.createExpense({
        description: expense.description,
        category: expense.category || 'عام',
        amount: expense.amount,
        date: expense.date,
        paymentMethod: mapPaymentMethodToEnglish(expense.paymentMethod),
        notes: expense.notes,
      });

      if (response.success) {
        await loadExpenses();
        addNotification({
          title: 'مصروف جديد',
          message: `تم إضافة مصروف بقيمة ${expense.amount} ج.م`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم إضافة المصروف بنجاح');
      }
    } catch (error: any) {
      console.error('Error adding expense:', error);
      toast.error(error.message || 'حدث خطأ أثناء إضافة المصروف');
      throw error;
    }
  };

  const updateExpense = async (id: string, expense: Partial<Expense>) => {
    try {
      const updateData: any = {};
      if (expense.description) updateData.title = expense.description;
      if (expense.category) updateData.category = expense.category;
      if (expense.amount !== undefined) updateData.amount = expense.amount;
      if (expense.date) updateData.date = expense.date;
      if (expense.paymentMethod) updateData.paymentMethod = mapPaymentMethodToEnglish(expense.paymentMethod);
      if (expense.notes) updateData.description = expense.notes;

      const response = await expenseService.updateExpense(id, updateData);
      
      if (response.success) {
        await loadExpenses();
        toast.success('تم تحديث المصروف بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating expense:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث المصروف');
      throw error;
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const expense = expenses.find((e) => e.id === id);
      const response = await expenseService.deleteExpense(id);
      
      if (response.success) {
        await loadExpenses();
        addNotification({
          title: 'حذف مصروف',
          message: `تم حذف مصروف بقيمة ${expense?.amount} ج.م`,
          time: 'الآن',
          read: false,
        });
        toast.success('تم حذف المصروف بنجاح');
      }
    } catch (error: any) {
      console.error('Error deleting expense:', error);
      toast.error(error.message || 'حدث خطأ أثناء حذف المصروف');
      throw error;
    }
  };

  // Shifts functions (Local only - no backend yet)
  const addShift = (shift: Omit<Shift, 'id'>) => {
    const newShift = {
      ...shift,
      id: Date.now().toString(),
    };
    setShifts([...shifts, newShift]);
    toast.success('تم إضافة الوردية بنجاح');
  };

  const updateShift = (id: string, shift: Partial<Shift>) => {
    setShifts(
      shifts.map((s) => (s.id === id ? { ...s, ...shift } : s))
    );
    toast.success('تم تحديث الوردية بنجاح');
  };

  const closeShift = (id: string) => {
    setShifts(
      shifts.map((s) =>
        s.id === id ? { ...s, status: 'closed' as const } : s
      )
    );
    toast.success('تم إغلاق الوردية بنجاح');
  };

  // Notifications functions
  const markNotificationAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const newNotification = {
      ...notification,
      id: Date.now().toString(),
    };
    setNotifications([newNotification, ...notifications]);
  };

  // Users functions (Local only)
  const addUser = (user: Omit<User, 'id'>) => {
    const newUser = {
      ...user,
      id: Date.now().toString(),
    };
    setUsers([...users, newUser]);
    toast.success('تم إضافة المستخدم بنجاح');
  };

  const updateUser = (id: string, user: Partial<User>) => {
    setUsers(
      users.map((u) => (u.id === id ? { ...u, ...user } : u))
    );
    toast.success('تم تحديث المستخدم بنجاح');
  };

  const deleteUser = (id: string) => {
    setUsers(users.filter((u) => u.id !== id));
    toast.success('تم حذف المستخدم بنجاح');
  };

  const updateCurrentUser = (user: Partial<User>) => {
    if (currentUser) {
      const updated = { ...currentUser, ...user };
      setCurrentUser(updated);
      setUsers(users.map((u) => (u.id === currentUser.id ? updated : u)));
    }
  };

  const loginUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setCurrentUser(user);
      toast.success(`مرحباً ${user.name}`);
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    toast.success('تم تسجيل الخروج بنجاح');
  };

  // System Settings functions
  const updateSystemSettings = async (settings: Partial<SystemSettings>) => {
    try {
      const response = await settingService.updateSettings({
        businessName: settings.shopName,
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
        currency: settings.currency,
        language: settings.language,
        workingHours: settings.workingHours,
        notifications: settings.notifications,
        darkMode: settings.darkMode,
        invoiceSettings: settings.invoiceSettings,
      });

      if (response.success) {
        setSystemSettings({ ...systemSettings, ...settings });
        await loadSettings();
        toast.success('تم تحديث الإعدادات بنجاح');
      }
    } catch (error: any) {
      console.error('Error updating settings:', error);
      toast.error(error.message || 'حدث خطأ أثناء تحديث الإعدادات');
      throw error;
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const value: AppContextType = {
    loading,
    services,
    addService,
    updateService,
    deleteService,
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getOrCreateCustomer,
    appointments,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    sales,
    addSale,
    inventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    decreaseInventoryStock,
    attendanceRecords,
    addAttendanceRecord,
    updateAttendanceRecord,
    deleteAttendanceRecord,
    specialists,
    addSpecialist,
    updateSpecialist,
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    bonuses,
    addBonus,
    updateBonus,
    deleteBonus,
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    shifts,
    addShift,
    updateShift,
    closeShift,
    notifications,
    markNotificationAsRead,
    addNotification,
    currentUser,
    users,
    addUser,
    updateUser,
    deleteUser,
    updateCurrentUser,
    loginUser,
    logoutUser,
    systemSettings,
    updateSystemSettings,
    darkMode,
    toggleDarkMode,
    searchQuery,
    setSearchQuery,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;