export type Role = 'ADMIN' | 'EMPLOYEE';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'HALF_DAY';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface AuthUserView {
  userId: number;
  employeeId: number | null;
  employeeCode: string | null;
  fullName: string;
  email: string;
  role: Role;
  departmentName: string;
  designation: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthUserView;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  description: string | null;
  managerName: string | null;
  active: boolean;
  employeeCount: number;
  createdAt: string;
}

export interface Employee {
  id: number;
  userId: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  departmentId: number;
  departmentCode: string;
  departmentName: string;
  designation: string;
  joiningDate: string;
  employmentType: EmploymentType;
  salary: number;
  employmentStatus: EmploymentStatus;
  accountActive: boolean;
  createdAt: string;
}

export interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designation: string;
  attendanceDate: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  workingHours: number;
  status: AttendanceStatus;
  remarks: string | null;
}

export interface LeaveType {
  id: number;
  code: string;
  name: string;
  defaultAnnualDays: number;
  description: string;
}

export interface LeaveBalance {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeId: number;
  leaveTypeCode: string;
  leaveTypeName: string;
  leaveYear: number;
  allocatedDays: number;
  usedDays: number;
  remainingDays: number;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designation: string;
  leaveTypeId: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  decisionReason: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  category: string;
  targetRoute: string | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface AttendanceTrendPoint {
  date: string;
  present: number;
  late: number;
  absent: number;
}

export interface DepartmentCountPoint {
  departmentId: number;
  departmentName: string;
  employeeCount: number;
}

export interface AdminDashboardData {
  totalEmployees: number;
  activeEmployees: number;
  employeesOnLeave: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  pendingLeaveRequests: number;
  attendanceTrend: AttendanceTrendPoint[];
  departmentCounts: DepartmentCountPoint[];
  recentEmployees: Employee[];
  recentLeaveRequests: LeaveRequest[];
  todayAttendance: AttendanceRecord[];
}

export interface EmployeeDashboardData {
  profile: Employee;
  todayAttendance: AttendanceRecord | null;
  monthPresentDays: number;
  monthLateDays: number;
  monthWorkingHours: number;
  pendingLeaveCount: number;
  leaveBalances: LeaveBalance[];
  recentLeaveRequests: LeaveRequest[];
  recentNotifications: NotificationItem[];
}

export interface AuditLogItem {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string;
  createdAt: string;
}

export interface MonthlyAttendanceSummaryRow {
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  presentDays: number;
  lateDays: number;
  totalWorkingHours: number;
  lastAttendanceDate: string | null;
}

export interface DepartmentReportRow {
  departmentId: number;
  code: string;
  name: string;
  managerName: string | null;
  active: boolean;
  totalEmployees: number;
  activeEmployees: number;
  averageSalary: number;
}

export interface LeaveSummaryReportRow {
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  totalRequests: number;
  approvedRequests: number;
  pendingRequests: number;
  rejectedRequests: number;
  approvedDays: number;
}
