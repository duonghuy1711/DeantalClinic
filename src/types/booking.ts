export interface AttachedService {
  id: string;
  name: string;
  description?: string;
  price?: number;
  duration?: number;
}

export interface ServicePromotion {
  id: string;
  name: string;
  description?: string;
  originalPrice?: number;
  promotionPrice?: number;
  discountPercent?: number;
  startDate?: string;
  endDate?: string;
}

export interface DentalService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  category: string;
  image: any;
  specialty_id?: number;
  attachedServices?: AttachedService[];
  promotions?: ServicePromotion[];
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  description?: string;
  isActive: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: number;
  rating: number;
  avatar: any;
  branchId?: string; // Thêm branchId để liên kết với chi nhánh
  availableSlots: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  date: string;
  time: string;
  isAvailable: boolean;
}

export interface BookingInfo {
  id: string;
  userId?: string;
  service: DentalService;
  doctor: Doctor;
  branch?: Branch; // Thêm thông tin chi nhánh
  date: string;
  time: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes?: string;
  status: number | string; // 0=BOOKED, 1=PENDING, 2=COMPLETED, 3=CANCEL, 4=NOT_ARRIVED
  createdAt: string;
}

export interface BookingFormData {
  serviceId: string;
  doctorId: string;
  branchId?: string; // Thêm branchId
  date: string;
  time: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes?: string;
}
