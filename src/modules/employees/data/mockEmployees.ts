export type EmployeeStatus = 'active' | 'inactive' | 'deleted';

export type Employee = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  roleGroup: string;
  status: EmployeeStatus;
  createdAt: string;
};

export const mockEmployees: Employee[] = [
  { id: 'e-001', code: 'NV000001', name: 'Nguyễn Minh Anh', email: 'minhanh.nguyen@icorps.vn', phone: '090 333 3483', roleGroup: 'Quản trị hệ thống', status: 'active', createdAt: '12/11/2026' },
  { id: 'e-002', code: 'NV000002', name: 'Trần Hoàng Nam', email: 'nam.tran@icorps.vn', phone: '091 245 6721', roleGroup: 'Vận hành', status: 'active', createdAt: '10/11/2026' },
  { id: 'e-003', code: 'NV000003', name: 'Lê Thu Hà', email: 'ha.le@icorps.vn', phone: '098 762 1405', roleGroup: 'Kế toán', status: 'active', createdAt: '08/11/2026' },
  { id: 'e-004', code: 'NV000004', name: 'Phạm Quốc Bảo', email: 'bao.pham@icorps.vn', phone: '093 812 4470', roleGroup: 'Vận hành', status: 'inactive', createdAt: '05/11/2026' },
  { id: 'e-005', code: 'NV000005', name: 'Vũ Ngọc Lan', email: 'lan.vu@icorps.vn', phone: '097 408 1162', roleGroup: 'Chăm sóc khách hàng', status: 'active', createdAt: '02/11/2026' },
  { id: 'e-006', code: 'NV000006', name: 'Đặng Đức Huy', email: 'huy.dang@icorps.vn', phone: '090 574 9320', roleGroup: 'Quản trị hệ thống', status: 'active', createdAt: '29/10/2026' },
  { id: 'e-007', code: 'NV000007', name: 'Bùi Khánh Linh', email: 'linh.bui@icorps.vn', phone: '096 323 7781', roleGroup: 'Kế toán', status: 'inactive', createdAt: '25/10/2026' },
  { id: 'e-008', code: 'NV000008', name: 'Hoàng Gia Phúc', email: 'phuc.hoang@icorps.vn', phone: '094 661 8250', roleGroup: 'Vận hành', status: 'active', createdAt: '21/10/2026' },
  { id: 'e-009', code: 'NV000009', name: 'Đỗ Mai Phương', email: 'phuong.do@icorps.vn', phone: '091 705 4328', roleGroup: 'Chăm sóc khách hàng', status: 'active', createdAt: '18/10/2026' },
  { id: 'e-010', code: 'NV000010', name: 'Phan Tuấn Kiệt', email: 'kiet.phan@icorps.vn', phone: '098 230 5541', roleGroup: 'Vận hành', status: 'active', createdAt: '14/10/2026' },
  { id: 'e-011', code: 'NV000011', name: 'Ngô Hải Yến', email: 'yen.ngo@icorps.vn', phone: '090 812 4006', roleGroup: 'Kế toán', status: 'active', createdAt: '11/10/2026' },
  { id: 'e-012', code: 'NV000012', name: 'Dương Anh Tuấn', email: 'tuan.duong@icorps.vn', phone: '093 740 2185', roleGroup: 'Chăm sóc khách hàng', status: 'inactive', createdAt: '08/10/2026' },
];
