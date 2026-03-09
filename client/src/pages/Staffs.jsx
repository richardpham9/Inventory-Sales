import { useEffect, useState } from 'react';
import { Stack, Group, Title, Button, TextInput, Pagination, Loader } from '@mantine/core';
import { IconPlus, IconDownload } from '@tabler/icons-react';
import { staffApi } from '../services/api.js';
import StaffTable from '../components/StaffTable.jsx';
import StaffFormModal from '../components/StaffFormModal.jsx';
import { notifications } from '@mantine/notifications';
import { exportToExcel } from '../utils/exportExcel.js';

export default function Staffs() {
  const [staff, setStaff] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState(false);
  const [editing, setEditing] = useState(null);
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await staffApi.list({ q: query, page, limit });
      setStaff(res.data.items);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải nhân viên' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [query, page]);

  const onSave = async (values) => {
    try {
      if (editing) {
        await staffApi.update(editing.id, values);
        notifications.show({ color: 'green', message: 'Cập nhật thành công' });
      } else {
        await staffApi.create(values);
        notifications.show({ color: 'green', message: 'Thêm nhân viên thành công' });
      }
      setOpened(false);
      setEditing(null);
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Lưu nhân viên thất bại' });
    }
  };

  const onDelete = async (item) => {
    try {
      await staffApi.remove(item.id);
      notifications.show({ color: 'green', message: 'Xóa thành công' });
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xóa thất bại' });
    }
  };

  const exportStaff = async () => {
    try {
      setExporting(true);
      const res = await staffApi.list({ q: query, page: 1, limit: 10000 });
      const rows = res.data.items.map((s) => ({
        'Tên nhân viên': s.name,
        'Số điện thoại': s.phone,
        'Tạo lúc': s.createdAt,
        'Cập nhật': s.updatedAt
      }));
      const ok = exportToExcel(rows, 'nhan-vien', 'NhanVien');
      if (!ok) notifications.show({ color: 'yellow', message: 'Không có dữ liệu để xuất' });
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xuất Excel thất bại' });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Nhân Viên Bán Hàng</Title>
        <Group gap="sm">
          <Button
            variant="light"
            leftSection={<IconDownload size={16} />}
            onClick={exportStaff}
            loading={exporting}
          >
            Xuất Excel
          </Button>
          <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
            Thêm nhân viên
          </Button>
        </Group>
      </Group>

      <TextInput
        placeholder="Tìm kiếm nhân viên"
        value={query}
        onChange={(e) => { setQuery(e.currentTarget.value); setPage(1); }}
      />

      {loading ? <Loader /> : <StaffTable data={staff} onEdit={(s) => { setEditing(s); setOpened(true); }} onDelete={onDelete} />}

      <Pagination value={page} onChange={setPage} total={totalPages} />

      <StaffFormModal
        opened={opened}
        onClose={() => { setOpened(false); setEditing(null); }}
        initialValues={editing}
        onSubmit={onSave}
      />
    </Stack>
  );
}
