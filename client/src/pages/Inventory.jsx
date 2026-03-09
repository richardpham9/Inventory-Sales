import { useEffect, useState } from 'react';
import { Stack, Group, Title, Button, TextInput, Pagination, Loader, Tabs } from '@mantine/core';
import { IconPlus, IconDownload } from '@tabler/icons-react';
import { productsApi, discountsApi } from '../services/api.js';
import ProductTable from '../components/ProductTable.jsx';
import ProductFormModal from '../components/ProductFormModal.jsx';
import DiscountTable from '../components/DiscountTable.jsx';
import DiscountFormModal from '../components/DiscountFormModal.jsx';
import { notifications } from '@mantine/notifications';
import { exportToExcel } from '../utils/exportExcel.js';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState(false);
  const [editing, setEditing] = useState(null);
  const [exportingProducts, setExportingProducts] = useState(false);

  const [discounts, setDiscounts] = useState([]);
  const [discountQuery, setDiscountQuery] = useState('');
  const [discountPage, setDiscountPage] = useState(1);
  const [discountLimit] = useState(6);
  const [discountTotalPages, setDiscountTotalPages] = useState(1);
  const [discountLoading, setDiscountLoading] = useState(false);
  const [discountOpened, setDiscountOpened] = useState(false);
  const [discountEditing, setDiscountEditing] = useState(null);
  const [exportingDiscounts, setExportingDiscounts] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await productsApi.list({ q: query, page, limit });
      setProducts(res.data.items);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải sản phẩm' });
    } finally {
      setLoading(false);
    }
  };

  const loadDiscounts = async () => {
    try {
      setDiscountLoading(true);
      const res = await discountsApi.list({ q: discountQuery, page: discountPage, limit: discountLimit });
      setDiscounts(res.data.items);
      setDiscountTotalPages(res.data.totalPages);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải sản phẩm giảm giá' });
    } finally {
      setDiscountLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [query, page]);

  useEffect(() => {
    loadDiscounts();
  }, [discountQuery, discountPage]);

  const onSave = async (values) => {
    try {
      if (editing) {
        await productsApi.update(editing.id, values);
        notifications.show({ color: 'green', message: 'Cập nhật thành công' });
      } else {
        await productsApi.create(values);
        notifications.show({ color: 'green', message: 'Thêm sản phẩm thành công' });
      }
      setOpened(false);
      setEditing(null);
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Lưu sản phẩm thất bại' });
    }
  };

  const onSaveDiscount = async (values) => {
    try {
      if (discountEditing) {
        await discountsApi.update(discountEditing.id, values);
        notifications.show({ color: 'green', message: 'Cập nhật thành công' });
      } else {
        await discountsApi.create(values);
        notifications.show({ color: 'green', message: 'Thêm sản phẩm giảm giá thành công' });
      }
      setDiscountOpened(false);
      setDiscountEditing(null);
      loadDiscounts();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Lưu sản phẩm giảm giá thất bại' });
    }
  };

  const onDelete = async (product) => {
    try {
      await productsApi.remove(product.id);
      notifications.show({ color: 'green', message: 'Xóa thành công' });
      load();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xóa thất bại' });
    }
  };

  const onDeleteDiscount = async (product) => {
    try {
      await discountsApi.remove(product.id);
      notifications.show({ color: 'green', message: 'Xóa thành công' });
      loadDiscounts();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xóa thất bại' });
    }
  };

  const exportProducts = async () => {
    try {
      setExportingProducts(true);
      const res = await productsApi.list({ q: query, page: 1, limit: 10000 });
      const rows = res.data.items.map((p) => ({
        'Tên sản phẩm': p.name,
        'Giá': p.price,
        'Tồn kho': p.quantity,
        'Tạo lúc': p.createdAt,
        'Cập nhật': p.updatedAt
      }));
      const ok = exportToExcel(rows, 'san-pham', 'SanPham');
      if (!ok) notifications.show({ color: 'yellow', message: 'Không có dữ liệu để xuất' });
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xuất Excel thất bại' });
    } finally {
      setExportingProducts(false);
    }
  };

  const exportDiscounts = async () => {
    try {
      setExportingDiscounts(true);
      const res = await discountsApi.list({ q: discountQuery, page: 1, limit: 10000 });
      const rows = res.data.items.map((p) => ({
        'Tên sản phẩm giảm giá': p.name,
        'Giá': p.price,
        'Tồn kho': p.quantity,
        'Tạo lúc': p.createdAt,
        'Cập nhật': p.updatedAt
      }));
      const ok = exportToExcel(rows, 'san-pham-giam-gia', 'GiamGia');
      if (!ok) notifications.show({ color: 'yellow', message: 'Không có dữ liệu để xuất' });
    } catch (err) {
      notifications.show({ color: 'red', message: 'Xuất Excel thất bại' });
    } finally {
      setExportingDiscounts(false);
    }
  };

  return (
    <Stack>
      <Title order={2}>Quản Lý Kho</Title>

      <Tabs defaultValue="products">
        <Tabs.List>
          <Tabs.Tab value="products">Sản phẩm</Tabs.Tab>
          <Tabs.Tab value="discounts">Sản phẩm giảm giá</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="products" pt="sm">
          <Group justify="space-between">
            <TextInput
              placeholder="Tìm kiếm sản phẩm"
              value={query}
              onChange={(e) => { setQuery(e.currentTarget.value); setPage(1); }}
              style={{ flex: 1 }}
            />
            <Group gap="sm">
              <Button
                variant="light"
                leftSection={<IconDownload size={16} />}
                onClick={exportProducts}
                loading={exportingProducts}
              >
                Xuất Excel
              </Button>
              <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
                Thêm sản phẩm
              </Button>
            </Group>
          </Group>

          {loading ? (
            <Loader mt="md" />
          ) : (
            <ProductTable
              data={products}
              onEdit={(p) => { setEditing(p); setOpened(true); }}
              onDelete={onDelete}
            />
          )}

          <Pagination value={page} onChange={setPage} total={totalPages} mt="md" />
        </Tabs.Panel>

        <Tabs.Panel value="discounts" pt="sm">
          <Group justify="space-between">
            <TextInput
              placeholder="Tìm kiếm sản phẩm giảm giá"
              value={discountQuery}
              onChange={(e) => { setDiscountQuery(e.currentTarget.value); setDiscountPage(1); }}
              style={{ flex: 1 }}
            />
            <Group gap="sm">
              <Button
                variant="light"
                leftSection={<IconDownload size={16} />}
                onClick={exportDiscounts}
                loading={exportingDiscounts}
              >
                Xuất Excel
              </Button>
              <Button leftSection={<IconPlus size={16} />} onClick={() => setDiscountOpened(true)}>
                Thêm sản phẩm giảm giá
              </Button>
            </Group>
          </Group>

          {discountLoading ? (
            <Loader mt="md" />
          ) : (
            <DiscountTable
              data={discounts}
              onEdit={(p) => { setDiscountEditing(p); setDiscountOpened(true); }}
              onDelete={onDeleteDiscount}
            />
          )}

          <Pagination value={discountPage} onChange={setDiscountPage} total={discountTotalPages} mt="md" />
        </Tabs.Panel>
      </Tabs>

      <ProductFormModal
        opened={opened}
        onClose={() => { setOpened(false); setEditing(null); }}
        initialValues={editing}
        onSubmit={onSave}
      />

      <DiscountFormModal
        opened={discountOpened}
        onClose={() => { setDiscountOpened(false); setDiscountEditing(null); }}
        initialValues={discountEditing}
        onSubmit={onSaveDiscount}
      />
    </Stack>
  );
}
