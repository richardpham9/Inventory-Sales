import { useEffect, useState } from 'react';
import { Stack, Title, Table, Text, Loader, Group, Button, ActionIcon } from '@mantine/core';
import { productsApi, transactionsApi } from '../services/api.js';
import TransactionFilter from '../components/TransactionFilter.jsx';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { IconTrash, IconDownload } from '@tabler/icons-react';
import InvoiceModal from '../components/InvoiceModal.jsx';
import { exportToExcel } from '../utils/exportExcel.js';

export default function Transactions() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ dateFrom: null, dateTo: null, productId: '' });
  const [data, setData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadProducts = async () => {
    const res = await productsApi.list({ page: 1, limit: 1000 });
    setProducts(res.data.items);
  };

  const loadTransactions = async (customFilters) => {
    try {
      setLoading(true);
      const f = customFilters || filters;
      const params = {
        dateFrom: f.dateFrom ? dayjs(f.dateFrom).format('YYYY-MM-DD') : undefined,
        dateTo: f.dateTo ? dayjs(f.dateTo).format('YYYY-MM-DD') : undefined,
        productId: f.productId || undefined
      };
      const res = await transactionsApi.list(params);
      setData(res.data.items);
      setTotalRevenue(res.data.totalRevenue);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải giao dịch' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadTransactions();
  }, []);

  const onReset = () => {
    const reset = { dateFrom: null, dateTo: null, productId: '' };
    setFilters(reset);
    loadTransactions(reset);
  };

  const exportTransactions = async () => {
    try {
      setExporting(true);
      const params = {
        dateFrom: filters.dateFrom ? dayjs(filters.dateFrom).format('YYYY-MM-DD') : undefined,
        dateTo: filters.dateTo ? dayjs(filters.dateTo).format('YYYY-MM-DD') : undefined,
        productId: filters.productId || undefined
      };
      const res = await transactionsApi.list(params);
      const rows = res.data.items.map((t) => ({
        'Ngày': dayjs(t.createdAt).format('YYYY-MM-DD HH:mm'),
        'Khách hàng': t.customerName || '',
        'SĐT khách hàng': t.customerPhone || '',
        'Nhân viên': t.staffName || '',
        'SĐT nhân viên': t.staffPhone || '',
        'Sản phẩm': (t.items || []).map((i) => `${i.isAddon ? '[Giảm]' : ''}${i.name} x${i.quantity}`).join(', '),
        'Tổng tiền': t.total
      }));
      const ok = exportToExcel(rows, 'lich-su-giao-dich', 'GiaoDich');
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
        <Title order={2}>Lịch Sử Giao Dịch</Title>
        <Group gap="sm">
          <Button
            variant="light"
            leftSection={<IconDownload size={16} />}
            onClick={exportTransactions}
            loading={exporting}
          >
            Xuất Excel
          </Button>
          <Button
            color="red"
            variant="light"
            onClick={async () => {
              if (!window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử giao dịch?')) return;
              try {
                setLoading(true);
                await transactionsApi.clearAll();
                notifications.show({ color: 'green', message: 'Đã xóa toàn bộ lịch sử' });
                await loadTransactions();
              } catch (err) {
                notifications.show({ color: 'red', message: 'Xóa lịch sử thất bại' });
              } finally {
                setLoading(false);
              }
            }}
          >
            Xóa tất cả
          </Button>
        </Group>
      </Group>

      <TransactionFilter
        products={products}
        filters={filters}
        setFilters={setFilters}
        onApply={() => loadTransactions()}
        onReset={onReset}
      />

      {loading ? <Loader /> : (
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Ngày</Table.Th>
              <Table.Th>Khách hàng</Table.Th>
              <Table.Th>Sản phẩm</Table.Th>
              <Table.Th>Tổng tiền</Table.Th>
              <Table.Th></Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.map((t) => (
              <Table.Tr
                key={t.id}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSelected(t);
                  setInvoiceOpen(true);
                }}
              >
                <Table.Td>{dayjs(t.createdAt).format('YYYY-MM-DD HH:mm')}</Table.Td>
                <Table.Td>
                  <Text size="sm">{t.customerName || 'N/A'}</Text>
                  {t.customerPhone ? <Text size="xs" c="dimmed">{t.customerPhone}</Text> : null}
                </Table.Td>
                <Table.Td>
                  {t.items.map((i) => (
                    <Text key={i.productId} size="sm">
                      {i.name} x{i.quantity}
                    </Text>
                  ))}
                </Table.Td>
                <Table.Td>{t.total.toLocaleString()}</Table.Td>
                <Table.Td>
                  <ActionIcon
                    color="red"
                    variant="light"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!window.confirm('Xóa giao dịch này?')) return;
                      try {
                        setLoading(true);
                        await transactionsApi.remove(t.id);
                        notifications.show({ color: 'green', message: 'Đã xóa giao dịch' });
                        await loadTransactions();
                      } catch (err) {
                        notifications.show({ color: 'red', message: 'Xóa giao dịch thất bại' });
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <Group justify="flex-end">
        <Text fw={700}>Tổng doanh thu: {totalRevenue.toLocaleString()}</Text>
      </Group>

      <InvoiceModal
        opened={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        data={selected}
      />
    </Stack>
  );
}
