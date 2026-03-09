import { useEffect, useRef, useState } from 'react';
import { Stack, Title, SimpleGrid, Group, Button } from '@mantine/core';
import { productsApi, salesApi, customersApi, discountsApi, staffApi } from '../services/api.js';
import SalesForm from '../components/SalesForm.jsx';
import CustomerFormModal from '../components/CustomerFormModal.jsx';
import InvoicePanel from '../components/InvoicePanel.jsx';
import { notifications } from '@mantine/notifications';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

export default function Sales() {
  const [products, setProducts] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [draftInvoice, setDraftInvoice] = useState(null);
  const [invoiceCollapsed, setInvoiceCollapsed] = useState(false);
  const retailCreatingRef = useRef(false);

  const normalizeName = (value) =>
    (value || '')
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const findRetailCustomerId = (list) => {
    const keywords = ['khach ban le', 'khach le', 'ban le'];
    const found = (list || []).find((c) => {
      const name = normalizeName(c?.name);
      return keywords.some((kw) => name.includes(kw));
    });
    return found?.id || '';
  };

  const ensureRetailCustomer = async (list) => {
    const existingId = findRetailCustomerId(list);
    if (existingId) return { id: existingId, list };
    if (retailCreatingRef.current) return { id: '', list };

    retailCreatingRef.current = true;
    try {
      const res = await customersApi.create({
        name: 'Khách bán lẻ',
        phone: '00000000',
        address: 'Khách lẻ'
      });
      const created = res.data;
      return { id: created.id, list: [created, ...(list || [])] };
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tạo khách bán lẻ mặc định' });
      return { id: '', list };
    } finally {
      retailCreatingRef.current = false;
    }
  };

  const loadProducts = async () => {
    const res = await productsApi.list({ page: 1, limit: 1000 });
    setProducts(res.data.items);
  };

  const loadCustomers = async () => {
    try {
      const res = await customersApi.list({ page: 1, limit: 1000 });
      const { id: retailId, list: nextList } = await ensureRetailCustomer(res.data.items);
      setCustomers(nextList);
      if (!selectedCustomerId && retailId) setSelectedCustomerId(retailId);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải khách hàng' });
    }
  };

  const loadDiscounts = async () => {
    try {
      const res = await discountsApi.list({ page: 1, limit: 1000 });
      setDiscounts(res.data.items);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải sản phẩm giảm giá' });
    }
  };

  const loadStaff = async () => {
    try {
      const res = await staffApi.list({ page: 1, limit: 1000 });
      setStaff(res.data.items);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải nhân viên' });
    }
  };

  useEffect(() => {
    loadProducts();
    loadCustomers();
    loadDiscounts();
    loadStaff();
  }, []);

  useEffect(() => {
    if (!selectedCustomerId && customers.length > 0) {
      const retailId = findRetailCustomerId(customers);
      if (retailId) setSelectedCustomerId(retailId);
    }
  }, [customers, selectedCustomerId]);

  const onSell = async (values) => {
    try {
      setLoading(true);
      const res = await salesApi.sell(values);
      notifications.show({ color: 'green', message: 'Bán hàng thành công' });
      loadProducts();
      loadDiscounts();
      setInvoice(res.data);
      return res.data;
    } catch (err) {
      const msg = err?.response?.data?.message || 'Bán hàng thất bại';
      notifications.show({ color: 'red', message: msg });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const onCreateCustomer = async (values) => {
    try {
      const res = await customersApi.create(values);
      notifications.show({ color: 'green', message: 'Thêm khách hàng thành công' });
      setSelectedCustomerId(res.data.id);
      setCustomerModalOpen(false);
      loadCustomers();
    } catch (err) {
      notifications.show({ color: 'red', message: 'Thêm khách hàng thất bại' });
    }
  };

  const onResetAll = () => {
    setSelectedCustomerId('');
    setDraftInvoice(null);
    setInvoice(null);
  };

  return (
    <Stack>
      <Group justify="space-between" align="center">
        <Title order={2}>Bán Hàng</Title>
        <Button
          size="xs"
          variant="light"
          onClick={() => setInvoiceCollapsed((value) => !value)}
          leftSection={invoiceCollapsed ? <IconChevronLeft size={14} /> : <IconChevronRight size={14} />}
        >
          {invoiceCollapsed ? 'Hiện hóa đơn' : 'Thu gọn hóa đơn'}
        </Button>
      </Group>
      <SimpleGrid cols={{ base: 1, md: invoiceCollapsed ? 1 : 2 }} spacing="md">
        <SalesForm
          products={products}
          discounts={discounts}
          customers={customers}
          staff={staff}
          customerId={selectedCustomerId}
          onAddCustomer={() => setCustomerModalOpen(true)}
          onDraftChange={setDraftInvoice}
          onResetAll={onResetAll}
          onSell={onSell}
          loading={loading}
        />
        {invoiceCollapsed ? null : <InvoicePanel data={draftInvoice || invoice} />}
      </SimpleGrid>
      <CustomerFormModal
        opened={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        initialValues={null}
        onSubmit={onCreateCustomer}
      />
    </Stack>
  );
}
