import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, Select, NumberInput, Group, Button, Text, Stack, Divider, ActionIcon, Box, Grid, Textarea, Modal } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconPlus, IconTrash, IconTag } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { modals } from '@mantine/modals';
import { BrowserMultiFormatReader } from '@zxing/browser';

const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

const safeNumber = (value, fallback) => {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  return fallback;
};

const createMainItem = () => ({
  id: makeId(),
  productId: '',
  quantity: 1,
  addons: []
});

const createAddonItem = () => ({
  id: makeId(),
  productId: '',
  quantity: 1
});

export default function SalesForm({
  products,
  discounts = [],
  customers = [],
  staff = [],
  onSell,
  onAddCustomer,
  loading,
  customerId,
  onDraftChange,
  onResetAll
}) {
  const form = useForm({
    initialValues: {
      customerId: customerId || null,
      staffId: null,
      note: ''
    },
    validate: {
      customerId: (v) => (!v ? 'Vui lòng chọn khách hàng' : null),
      staffId: (v) => (!v ? 'Vui lòng chọn nhân viên' : null)
    }
  });

  const [items, setItems] = useState([createMainItem()]);
  const [showResetButton, setShowResetButton] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const videoRef = useRef(null);
  const scanControlsRef = useRef(null);
  const scanReaderRef = useRef(null);
  const mediaStreamRef = useRef(null);

  useEffect(() => {
    form.setFieldValue('customerId', customerId || null);
  }, [customerId]);

  const productOptions = useMemo(
    () => products.map((p) => ({ value: p.id, label: `${p.name} (${p.quantity} tồn)` })),
    [products]
  );

  const discountOptions = useMemo(
    () => discounts.map((p) => ({ value: p.id, label: `${p.name} (${p.quantity} tồn)` })),
    [discounts]
  );

  const staffOptions = useMemo(
    () => staff.map((s) => ({ value: s.id, label: `${s.name} - ${s.phone}` })),
    [staff]
  );

  const buildDraftInvoice = () => {
    const customer = customers.find((c) => c.id === form.values.customerId);
    const staffItem = staff.find((s) => s.id === form.values.staffId);
    const draftItems = [];

    items.forEach((it) => {
      const product = products.find((p) => p.id === it.productId);
      if (product) {
        draftItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: it.quantity,
          isAddon: false,
          lineTotal: product.price * it.quantity
        });
      }

      it.addons.forEach((ad) => {
        const discountProduct = discounts.find((p) => p.id === ad.productId);
        if (discountProduct) {
          draftItems.push({
            productId: discountProduct.id,
            name: discountProduct.name,
            price: discountProduct.price,
            quantity: ad.quantity,
            isAddon: true,
            lineTotal: discountProduct.price * ad.quantity
          });
        }
      });
    });

    if (!customer && !staffItem && draftItems.length === 0) return null;

    const total = draftItems.reduce((sum, it) => sum + it.lineTotal, 0);
    return {
      isDraft: true,
      createdAt: new Date().toISOString(),
      customerName: customer?.name || 'Chưa chọn khách hàng',
      customerPhone: customer?.phone || '',
      customerAddress: customer?.address || '',
      staffName: staffItem?.name || 'Chưa chọn nhân viên',
      staffPhone: staffItem?.phone || '',
      note: form.values.note?.trim() || '',
      items: draftItems,
      total
    };
  };

  useEffect(() => {
    if (!onDraftChange) return;
    onDraftChange(buildDraftInvoice());
  }, [
    items,
    form.values.customerId,
    form.values.staffId,
    form.values.note,
    products,
    discounts,
    customers,
    staff
  ]);

  const updateMainItem = (id, patch) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const updateAddonItem = (mainId, addonId, patch) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== mainId) return it;
        return {
          ...it,
          addons: it.addons.map((ad) => (ad.id === addonId ? { ...ad, ...patch } : ad))
        };
      })
    );
  };

  const addMainItem = () => setItems((prev) => [...prev, createMainItem()]);

  const removeMainItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addAddonItem = (mainId) => {
    setItems((prev) =>
      prev.map((it) => (it.id === mainId ? { ...it, addons: [...it.addons, createAddonItem()] } : it))
    );
  };

  const removeAddonItem = (mainId, addonId) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === mainId ? { ...it, addons: it.addons.filter((ad) => ad.id !== addonId) } : it
      )
    );
  };

  const mainTotal = items.reduce((sum, it) => {
    const product = products.find((p) => p.id === it.productId);
    if (!product) return sum;
    return sum + product.price * it.quantity;
  }, 0);

  const addonsTotal = items.reduce((sum, it) => {
    const addSum = it.addons.reduce((acc, ad) => {
      const product = discounts.find((p) => p.id === ad.productId);
      if (!product) return acc;
      return acc + product.price * ad.quantity;
    }, 0);
    return sum + addSum;
  }, 0);

  const total = mainTotal + addonsTotal;

  const resetOrder = () => {
    setItems([createMainItem()]);
    form.setValues({ customerId: null, staffId: null, note: '' });
    if (onDraftChange) onDraftChange(null);
    setShowResetButton(false);
  };

  const resetAll = () => {
    resetOrder();
    if (onResetAll) onResetAll();
  };

  const normalizeName = (value) =>
    (value || '')
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const findProductByScan = (rawValue) => {
    const text = normalizeName(rawValue);
    if (!text) return null;

    const exact = products.find((p) => normalizeName(p.name) === text);
    if (exact) return exact;

    return (
      products.find((p) => normalizeName(p.name).includes(text)) ||
      products.find((p) => text.includes(normalizeName(p.name))) ||
      null
    );
  };

  const applyScannedProduct = (rawValue) => {
    if (!products.length) {
      notifications.show({ color: 'red', message: 'Danh sách sản phẩm chưa sẵn sàng' });
      return;
    }

    const text = normalizeName(rawValue);
    if (!text) {
      notifications.show({ color: 'red', message: 'QR không hợp lệ' });
      return;
    }

    const product = findProductByScan(rawValue);
    if (!product) {
      notifications.show({
        color: 'red',
        message: `Không tìm thấy sản phẩm khớp với QR: ${rawValue}`
      });
      return;
    }

    setItems((prev) => {
      const existingIndex = prev.findIndex((it) => it.productId === product.id);
      if (existingIndex !== -1) {
        return prev.map((it, idx) =>
          idx === existingIndex ? { ...it, quantity: it.quantity + 1 } : it
        );
      }

      const emptyIndex = prev.findIndex((it) => !it.productId);
      if (emptyIndex !== -1) {
        return prev.map((it, idx) => (idx === emptyIndex ? { ...it, productId: product.id } : it));
      }

      return [...prev, { ...createMainItem(), productId: product.id }];
    });
  };

  const stopScanner = () => {
    try {
      scanControlsRef.current?.stop?.();
    } catch (err) {
      // ignore
    }
    scanControlsRef.current = null;
    try {
      scanReaderRef.current?.reset?.();
    } catch (err) {
      // ignore
    }
    scanReaderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch (err) {
        // ignore
      }
    }
  };

  useEffect(() => {
    if (!scanOpen) {
      stopScanner();
      return;
    }

    let cancelled = false;

    const startScanner = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          notifications.show({ color: 'red', message: 'Trình duyệt không hỗ trợ camera' });
          setScanOpen(false);
          return;
        }

        if (mediaStreamRef.current || scanControlsRef.current) return;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false
        });
        mediaStreamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const reader = new BrowserMultiFormatReader();
        scanReaderRef.current = reader;
        const controls = await reader.decodeFromVideoElement(videoRef.current, (result) => {
          if (result) {
            const text = typeof result.getText === 'function' ? result.getText() : `${result}`;
            applyScannedProduct(text);
            controls?.stop?.();
            setScanOpen(false);
          }
        });
        scanControlsRef.current = controls;
      } catch (err) {
        if (!cancelled) {
          notifications.show({
            color: 'red',
            message: 'Không thể mở camera để quét QR. Hãy kiểm tra quyền truy cập camera.'
          });
          setScanOpen(false);
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [scanOpen, products]);

  const validateBeforeSubmit = () => {
    const errors = [];
    if (!form.values.customerId) errors.push('Vui lòng chọn khách hàng');
    if (!form.values.staffId) errors.push('Vui lòng chọn nhân viên');

    if (items.length === 0) errors.push('Vui lòng thêm sản phẩm');

    items.forEach((it, idx) => {
      if (!it.productId) errors.push(`Sản phẩm #${idx + 1} chưa chọn`);
      if (it.quantity <= 0) errors.push(`Số lượng sản phẩm #${idx + 1} không hợp lệ`);
      it.addons.forEach((ad, adIdx) => {
        if (!ad.productId) errors.push(`Sản phẩm giảm giá #${adIdx + 1} (sp #${idx + 1}) chưa chọn`);
        if (ad.quantity <= 0) errors.push(`Số lượng giảm giá #${adIdx + 1} (sp #${idx + 1}) không hợp lệ`);
      });
    });

    if (errors.length > 0) {
      notifications.show({ color: 'red', message: errors[0] });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateBeforeSubmit()) return;

    const payloadItems = [];
    items.forEach((it) => {
      payloadItems.push({
        productId: it.productId,
        quantity: it.quantity,
        isAddon: false
      });
      it.addons.forEach((ad) => {
        payloadItems.push({
          productId: ad.productId,
          quantity: ad.quantity,
          isAddon: true
        });
      });
    });

    const result = await onSell({
      customerId: form.values.customerId,
      staffId: form.values.staffId,
      items: payloadItems,
      note: form.values.note?.trim() || ''
    });
    if (result) {
      modals.openConfirmModal({
        title: 'Đã lưu dữ liệu',
        children: 'Lưu dữ liệu thành công.',
        labels: { confirm: 'Tiếp tục', cancel: 'Đóng' },
        onConfirm: () => {
          modals.openConfirmModal({
            title: 'Giữ dữ liệu?',
            children: 'Bạn có muốn giữ dữ liệu hiện tại không?',
            labels: { confirm: 'Giữ lại', cancel: 'Reset' },
            cancelProps: { color: 'red' },
            onConfirm: () => setShowResetButton(true),
            onCancel: () => resetAll()
          });
        }
      });
    }
  };

  const handleResetWithConfirm = () => {
    modals.openConfirmModal({
      title: 'Xác nhận reset',
      children: 'Bạn có chắc muốn reset dữ liệu về mặc định?',
      labels: { confirm: 'Reset', cancel: 'Giữ lại' },
      confirmProps: { color: 'red' },
      onConfirm: () => resetAll()
    });
  };

  const handleCancel = () => {
    resetOrder();
  };

  return (
    <Card withBorder radius="lg" p="lg">
      <Stack>
        <Grid align="end" gutter="sm">
          <Grid.Col span={12}>
            <Select
              label="Khách hàng"
              placeholder="Chọn khách hàng"
              data={customers.map((c) => ({ value: c.id, label: `${c.name} - ${c.phone}` }))}
              searchable
              nothingFoundMessage="Không tìm thấy"
              {...form.getInputProps('customerId')}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Button fullWidth variant="light" onClick={onAddCustomer}>
              Thêm khách hàng
            </Button>
          </Grid.Col>
        </Grid>

        <Select
          label="Nhân viên bán hàng"
          placeholder="Chọn nhân viên"
          data={staffOptions}
          searchable
          nothingFoundMessage="Không tìm thấy"
          {...form.getInputProps('staffId')}
        />

        <Divider my="xs" />

        <Button variant="light" onClick={() => setScanOpen(true)} disabled={loading}>
          Quét QR sản phẩm
        </Button>

        <Stack gap="md">
          {items.map((it, idx) => (
            <Box key={it.id} style={{ border: '1px solid var(--mantine-color-gray-3)', borderRadius: 10, padding: 12 }}>
              <Stack gap={4}>
                <Text fw={600}>Sản phẩm #{idx + 1}</Text>
                {items.length > 1 ? (
                  <Group justify="flex-end">
                    <ActionIcon color="red" variant="light" onClick={() => removeMainItem(it.id)}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                ) : null}
              </Stack>

              <Grid align="end" mt="sm" gutter="sm">
                <Grid.Col span={12}>
                  <Select
                    label="Chọn sản phẩm"
                    placeholder="Chọn sản phẩm"
                    data={productOptions}
                    searchable
                    value={it.productId}
                    onChange={(v) => updateMainItem(it.id, { productId: v || '' })}
                  />
                </Grid.Col>
                <Grid.Col span={12}>
                  <NumberInput
                    label="Số lượng"
                    min={1}
                    value={it.quantity}
                    onChange={(v) => updateMainItem(it.id, { quantity: Math.max(1, Math.floor(safeNumber(v, 1))) })}
                  />
                </Grid.Col>
                <Grid.Col span={12}>
                  <Button
                    fullWidth
                    variant="light"
                    leftSection={<IconTag size={16} />}
                    onClick={() => addAddonItem(it.id)}
                  >
                    Thêm giảm giá
                  </Button>
                </Grid.Col>
              </Grid>

              {it.addons.length > 0 ? (
                <Stack mt="sm" gap="sm">
                  {it.addons.map((ad, adIdx) => (
                    <Box
                      key={ad.id}
                      style={{
                        border: '1px dashed var(--mantine-color-gray-3)',
                        borderRadius: 8,
                        padding: 10
                      }}
                    >
                      <Stack gap={4} mb="xs">
                        <Text size="sm" fw={600}>Giảm giá #{adIdx + 1}</Text>
                        <Group justify="flex-end">
                          <ActionIcon color="red" variant="light" onClick={() => removeAddonItem(it.id, ad.id)}>
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Group>
                      </Stack>

                      <Grid align="end" gutter="sm">
                        <Grid.Col span={12}>
                          <Select
                            label="Sản phẩm giảm giá"
                            placeholder="Chọn sản phẩm giảm giá"
                            data={discountOptions}
                            searchable
                            value={ad.productId}
                            onChange={(v) => updateAddonItem(it.id, ad.id, { productId: v || '' })}
                          />
                        </Grid.Col>
                        <Grid.Col span={12}>
                          <NumberInput
                            label="Số lượng"
                            min={1}
                            value={ad.quantity}
                            onChange={(v) =>
                              updateAddonItem(it.id, ad.id, { quantity: Math.max(1, Math.floor(safeNumber(v, 1))) })
                            }
                          />
                        </Grid.Col>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              ) : null}
            </Box>
          ))}
        </Stack>

        <Button variant="default" leftSection={<IconPlus size={16} />} onClick={addMainItem}>
          Thêm sản phẩm
        </Button>

        <Textarea
          label="Ghi chú"
          placeholder="Nhập ghi chú cho đơn hàng"
          autosize
          minRows={2}
          {...form.getInputProps('note')}
        />

        <Grid align="center" gutter="sm" mt="sm">
          <Grid.Col span={12}>
            <Text fw={700}>Tổng tiền: {total.toLocaleString()}</Text>
          </Grid.Col>
          <Grid.Col span={12}>
            <Grid gutter="sm">
              <Grid.Col span={12}>
                <Button fullWidth variant="light" color="red" onClick={handleCancel} disabled={loading}>
                  Hủy đơn
                </Button>
              </Grid.Col>
              {showResetButton ? (
                <Grid.Col span={12}>
                  <Button fullWidth variant="outline" color="yellow" onClick={handleResetWithConfirm} disabled={loading}>
                    Reset
                  </Button>
                </Grid.Col>
              ) : null}
              <Grid.Col span={12}>
                <Button fullWidth onClick={handleSubmit} loading={loading}>
                  Bán hàng
                </Button>
              </Grid.Col>
            </Grid>
          </Grid.Col>
        </Grid>
      </Stack>

      <Modal opened={scanOpen} onClose={() => setScanOpen(false)} title="Quét QR sản phẩm" centered>
        <Stack>
          <Text size="sm" c="dimmed">
            Hướng camera vào QR chứa tên sản phẩm.
          </Text>
          <Box
            style={{
              border: '1px solid var(--mantine-color-gray-3)',
              borderRadius: 8,
              overflow: 'hidden',
              background: 'black'
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', aspectRatio: '4 / 3', display: 'block' }}
            />
          </Box>
          <Button variant="default" onClick={() => setScanOpen(false)}>
            Đóng
          </Button>
        </Stack>
      </Modal>
    </Card>
  );
}
