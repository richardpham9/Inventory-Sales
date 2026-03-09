import { Card, Title, Text, Table, Group, Badge, Divider, Stack } from '@mantine/core';
import dayjs from 'dayjs';

export default function InvoicePanel({ data }) {
  if (!data) {
    return (
      <Card withBorder radius="lg" p="lg">
        <Title order={4}>Hóa đơn</Title>
        <Text c="dimmed" size="sm" mt="xs">
          Chưa có hóa đơn. Hãy bấm "Bán hàng" để lưu và hiển thị hóa đơn.
        </Text>
      </Card>
    );
  }

  return (
    <Card withBorder radius="lg" p="lg">
      <Group justify="space-between">
        <Group gap="xs">
          <Title order={4}>Hóa đơn</Title>
          {data.isDraft ? <Badge color="gray" variant="light">Tạm tính</Badge> : null}
        </Group>
        <Text size="sm" c="dimmed">{dayjs(data.createdAt).format('YYYY-MM-DD HH:mm')}</Text>
      </Group>

      <Divider my="sm" />

      <Stack gap={4}>
        <Text fw={600}>Khách hàng</Text>
        <Text size="sm">{data.customerName}</Text>
        <Text size="sm" c="dimmed">{data.customerPhone}</Text>
        <Text size="sm" c="dimmed">{data.customerAddress}</Text>
      </Stack>

      <Divider my="sm" />

      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Sản phẩm</Table.Th>
            <Table.Th>SL</Table.Th>
            <Table.Th>Đơn giá</Table.Th>
            <Table.Th>Thành tiền</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {data.items.map((it) => (
            <Table.Tr key={`${it.productId}-${it.lineTotal}`}>
              <Table.Td>
                <Group gap="xs">
                  <Text size="sm">{it.name}</Text>
                  {it.isAddon ? <Badge color="teal" variant="light">Giảm giá</Badge> : null}
                </Group>
              </Table.Td>
              <Table.Td>{it.quantity}</Table.Td>
              <Table.Td>{it.price.toLocaleString()}</Table.Td>
              <Table.Td>{it.lineTotal.toLocaleString()}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      <Divider my="sm" />

      <Stack gap={4}>
        <Text fw={600}>Nhân viên</Text>
        <Text size="sm">{data.staffName || 'Chưa chọn nhân viên'}</Text>
        {data.staffPhone ? <Text size="sm" c="dimmed">{data.staffPhone}</Text> : null}
      </Stack>

      {data.note ? (
        <>
          <Divider my="sm" />
          <Stack gap={4}>
            <Text fw={600}>Ghi chú</Text>
            <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{data.note}</Text>
          </Stack>
        </>
      ) : null}

      <Group justify="flex-end" mt="md">
        <Title order={4}>Tổng: {data.total.toLocaleString()}</Title>
      </Group>
    </Card>
  );
}
