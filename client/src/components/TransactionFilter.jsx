import { Card, Group, Select, Button } from '@mantine/core';
import { DateInput } from '@mantine/dates';

export default function TransactionFilter({ products, filters, setFilters, onApply, onReset }) {
  return (
    <Card withBorder radius="lg" p="md">
      <Group grow>
        <DateInput
          label="Từ ngày"
          value={filters.dateFrom}
          onChange={(v) => setFilters((f) => ({ ...f, dateFrom: v }))}
          placeholder="Chọn ngày"
          clearable
        />
        <DateInput
          label="Đến ngày"
          value={filters.dateTo}
          onChange={(v) => setFilters((f) => ({ ...f, dateTo: v }))}
          placeholder="Chọn ngày"
          clearable
        />
        <Select
          label="Sản phẩm"
          data={[
            { value: '', label: 'Tất cả' },
            ...products.map((p) => ({ value: p.id, label: p.name }))
          ]}
          value={filters.productId}
          onChange={(v) => setFilters((f) => ({ ...f, productId: v || '' }))}
        />
      </Group>

      <Group justify="flex-end" mt="md">
        <Button variant="light" onClick={onReset}>Reset</Button>
        <Button onClick={onApply}>Lọc</Button>
      </Group>
    </Card>
  );
}
