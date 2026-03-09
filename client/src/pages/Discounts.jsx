import { useEffect, useState } from 'react';
import { Stack, Group, Title, Button, TextInput, Pagination, Loader } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { discountsApi } from '../services/api.js';
import DiscountTable from '../components/DiscountTable.jsx';
import DiscountFormModal from '../components/DiscountFormModal.jsx';
import { notifications } from '@mantine/notifications';

export default function Discounts() {
  const [discounts, setDiscounts] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await discountsApi.list({ q: query, page, limit });
      setDiscounts(res.data.items);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải sản phẩm giảm giá' });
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
        await discountsApi.update(editing.id, values);
        notifications.show({ color: 'green', message: 'Cập nhật thành công' });
      } else {
        await discountsApi.create(values);
        notifications.show({ color: 'green', message: 'Thêm sản phẩm giảm giá thành công' });
      }
      setOpened(false);
      setEditing(null);
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Lưu sản phẩm giảm giá thất bại' });
    }
  };

  const onDelete = async (product) => {
    try {
      await discountsApi.remove(product.id);
      notifications.show({ color: 'green', message: 'Xóa thành công' });
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xóa thất bại' });
    }
  };

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Sản Phẩm Giảm Giá</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
          Thêm sản phẩm
        </Button>
      </Group>

      <TextInput
        placeholder="Tìm kiếm sản phẩm giảm giá"
        value={query}
        onChange={(e) => { setQuery(e.currentTarget.value); setPage(1); }}
      />

      {loading ? <Loader /> : <DiscountTable data={discounts} onEdit={(p) => { setEditing(p); setOpened(true); }} onDelete={onDelete} />}

      <Pagination value={page} onChange={setPage} total={totalPages} />

      <DiscountFormModal
        opened={opened}
        onClose={() => { setOpened(false); setEditing(null); }}
        initialValues={editing}
        onSubmit={onSave}
      />
    </Stack>
  );
}
