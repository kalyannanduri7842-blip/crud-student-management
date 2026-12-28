import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type {
  ApiEnvelope,
  AttendanceRecord,
  Department,
  DepartmentReportRow,
  Employee,
  LeaveSummaryReportRow,
  MonthlyAttendanceSummaryRow,
} from '../../types';
import { exportToCsv, exportToPdf, formatCurrency, formatTime } from '../../utils/format';

type ReportKind =
  | 'MONTHLY_ATTENDANCE'
  | 'EMPLOYEE_ATTENDANCE'
  | 'DEPARTMENT'
  | 'LEAVE_SUMMARY'
  | 'EMPLOYEE_DIRECTORY';

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState<ReportKind>('MONTHLY_ATTENDANCE');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<MonthlyAttendanceSummaryRow[]>([]);
  const [attRows, setAttRows] = useState<AttendanceRecord[]>([]);
  const [deptRows, setDeptRows] = useState<DepartmentReportRow[]>([]);
  const [leaveRows, setLeaveRows] = useState<LeaveSummaryReportRow[]>([]);
  const [dirRows, setDirRows] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<ApiEnvelope<Department[]>>('/api/departments'),
      api.get<ApiEnvelope<Employee[]>>('/api/employees/directory'),
    ])
      .then(([dRes, eRes]) => {
        setDepartments(dRes.data.data || []);
        setEmployees(eRes.data.data || []);
      })
      .catch(() => {});
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = {};
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;
      if (departmentId) params.departmentId = departmentId;
      if (employeeId) params.employeeId = employeeId;

      if (reportType === 'MONTHLY_ATTENDANCE') {
        const res = await api.get<ApiEnvelope<MonthlyAttendanceSummaryRow[]>>('/api/reports/monthly-attendance', { params });
        setMonthlyRows(res.data.data || []);
      } else if (reportType === 'EMPLOYEE_ATTENDANCE') {
        const res = await api.get<ApiEnvelope<AttendanceRecord[]>>('/api/attendance/all', { params });
        setAttRows(res.data.data || []);
      } else if (reportType === 'DEPARTMENT') {
        const res = await api.get<ApiEnvelope<DepartmentReportRow[]>>('/api/reports/departments');
        setDeptRows(res.data.data || []);
      } else if (reportType === 'LEAVE_SUMMARY') {
        const res = await api.get<ApiEnvelope<LeaveSummaryReportRow[]>>('/api/reports/leave-summary', { params });
        setLeaveRows(res.data.data || []);
      } else {
        const filtered = employees.filter(
          (e) =>
            (!departmentId || String(e.departmentId) === departmentId) &&
            (!employeeId || String(e.id) === employeeId)
        );
        setDirRows(filtered);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to generate report.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, employees]);

  const buildTableData = (): { title: string; headers: string[]; rows: (string | number)[][] } => {
    switch (reportType) {
      case 'MONTHLY_ATTENDANCE':
        return {
          title: 'Monthly Attendance Report',
          headers: ['Employee ID', 'Name', 'Department', 'Present Days', 'Late Days', 'Total Hours', 'Last Check-in'],
          rows: monthlyRows.map((r) => [
            r.employeeCode, r.employeeName, r.departmentName, r.presentDays, r.lateDays,
            Number(r.totalWorkingHours || 0).toFixed(2), r.lastAttendanceDate || '—',
          ]),
        };
      case 'EMPLOYEE_ATTENDANCE':
        return {
          title: 'Employee Attendance Report',
          headers: ['Date', 'Employee ID', 'Name', 'Department', 'Check In', 'Check Out', 'Hours', 'Status'],
          rows: attRows.map((r) => [
            r.attendanceDate, r.employeeCode, r.employeeName, r.departmentName,
            formatTime(r.checkInTime), formatTime(r.checkOutTime), Number(r.workingHours || 0).toFixed(2), r.status,
          ]),
        };
      case 'DEPARTMENT':
        return {
          title: 'Department-wise Employee Report',
          headers: ['Code', 'Department Name', 'Manager', 'Active', 'Total Staff', 'Active Staff', 'Avg Salary'],
          rows: deptRows.map((r) => [
            r.code, r.name, r.managerName || '—', r.active ? 'Yes' : 'No',
            r.totalEmployees, r.activeEmployees, formatCurrency(r.averageSalary),
          ]),
        };
      case 'LEAVE_SUMMARY':
        return {
          title: 'Leave Summary Report',
          headers: ['Employee ID', 'Name', 'Department', 'Total Requests', 'Approved', 'Pending', 'Rejected', 'Approved Days'],
          rows: leaveRows.map((r) => [
            r.employeeCode, r.employeeName, r.departmentName, r.totalRequests,
            r.approvedRequests, r.pendingRequests, r.rejectedRequests, r.approvedDays,
          ]),
        };
      case 'EMPLOYEE_DIRECTORY':
        return {
          title: 'Employee Directory Report',
          headers: ['Employee ID', 'Name', 'Email', 'Department', 'Designation', 'Joined', 'Type', 'Status'],
          rows: dirRows.map((e) => [
            e.employeeCode, e.fullName, e.email, e.departmentName, e.designation, e.joiningDate, e.employmentType, e.employmentStatus,
          ]),
        };
    }
  };

  const { title, headers, rows } = buildTableData();

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">HR Reports &amp; Exports</h2>
          <div className="text-muted small">Generate database-backed corporate reports and export as CSV or PDF.</div>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-staffora-outline d-inline-flex align-items-center gap-1"
            onClick={() => exportToCsv(`${reportType.toLowerCase()}.csv`, headers, rows)}
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-sm btn-staffora d-inline-flex align-items-center gap-1"
            onClick={() =>
              exportToPdf(
                `${reportType.toLowerCase()}.pdf`,
                title,
                `Generated on ${new Date().toLocaleDateString()} | Records: ${rows.length}`,
                headers,
                rows
              )
            }
          >
            <FileText size={14} />
            Export PDF
          </button>
        </div>
      </div>

      <div className="staffora-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small fw-medium mb-1">Report Type</label>
            <select className="form-select form-select-sm" value={reportType} onChange={(e) => setReportType(e.target.value as ReportKind)}>
              <option value="MONTHLY_ATTENDANCE">Monthly Attendance Report</option>
              <option value="EMPLOYEE_ATTENDANCE">Employee Attendance Report</option>
              <option value="DEPARTMENT">Department-wise Employee Report</option>
              <option value="LEAVE_SUMMARY">Leave Summary Report</option>
              <option value="EMPLOYEE_DIRECTORY">Employee Directory Report</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">From Date</label>
            <input type="date" className="form-control form-control-sm" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">To Date</label>
            <input type="date" className="form-control form-control-sm" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Department</label>
            <select className="form-select form-select-sm" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">All</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Employee</label>
            <select className="form-select form-select-sm" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              <option value="">All</option>
              {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.fullName}</option>)}
            </select>
          </div>
          <div className="col-md-1">
            <button type="button" className="btn btn-sm btn-staffora w-100" onClick={fetchReport}>Apply</button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

      <div className="staffora-card">
        <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
          <h3 className="h6 mb-0 fw-semibold">{title}</h3>
          <span className="small text-muted">{rows.length} row(s)</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={headers.length} className="text-center text-muted small py-4">Generating report...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={headers.length} className="text-center text-muted small py-4">No matching database records found.</td></tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={idx}>{r.map((cell, cIdx) => <td key={cIdx} className="small">{cell}</td>)}</tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
