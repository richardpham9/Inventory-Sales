import { useEffect, useState } from 'react';
import { Stack, Group, Title, Button, TextInput, Pagination, Loader } from '@mantine/core';
import { IconPlus, IconDownload } from '@tabler/icons-react';
import { customersApi } from '../services/api.js';
import CustomerTable from '../components/CustomerTable.jsx';
import CustomerFormModal from '../components/CustomerFormModal.jsx';
import { notifications } from '@mantine/notifications';
import { exportToExcel } from '../utils/exportExcel.js';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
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
      const res = await customersApi.list({ q: query, page, limit });
      setCustomers(res.data.items);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải khách hàng' });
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
        await customersApi.update(editing.id, values);
        notifications.show({ color: 'green', message: 'Cập nhật thành công' });
      } else {
        await customersApi.create(values);
        notifications.show({ color: 'green', message: 'Thêm khách hàng thành công' });
      }
      setOpened(false);
      setEditing(null);
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Lưu khách hàng thất bại' });
    }
  };

  const onDelete = async (customer) => {
    try {
      await customersApi.remove(customer.id);
      notifications.show({ color: 'green', message: 'Xóa thành công' });
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xóa thất bại' });
    }
  };

  const exportCustomers = async () => {
    try {
      setExporting(true);
      const res = await customersApi.list({ q: query, page: 1, limit: 10000 });
      const rows = res.data.items.map((c) => ({
        'Tên khách hàng': c.name,
        'Số điện thoại': c.phone,
        'Địa chỉ': c.address,
        'Tạo lúc': c.createdAt,
        'Cập nhật': c.updatedAt
      }));
      const ok = exportToExcel(rows, 'khach-hang', 'KhachHang');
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
        <Title order={2}>Khách Hàng</Title>
        <Group gap="sm">
          <Button
            variant="light"
            leftSection={<IconDownload size={16} />}
            onClick={exportCustomers}
            loading={exporting}
          >
            Xuất Excel
          </Button>
          <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
            Thêm khách hàng
          </Button>
        </Group>
      </Group>

      <TextInput
        placeholder="Tìm kiếm khách hàng"
        value={query}
        onChange={(e) => { setQuery(e.currentTarget.value); setPage(1); }}
      />

      {loading ? <Loader /> : <CustomerTable data={customers} onEdit={(c) => { setEditing(c); setOpened(true); }} onDelete={onDelete} />}

      <Pagination value={page} onChange={setPage} total={totalPages} />

      <CustomerFormModal
        opened={opened}
        onClose={() => { setOpened(false); setEditing(null); }}
        initialValues={editing}
        onSubmit={onSave}
      />
    </Stack>
  );
}
