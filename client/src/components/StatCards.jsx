import { SimpleGrid, Card, Text, Title } from '@mantine/core';

export default function StatCards({ stats }) {
  const items = [
    { label: 'Tổng sản phẩm', value: stats.totalProducts },
    { label: 'Tổng tồn kho', value: stats.totalStock },
    { label: 'Tổng doanh thu', value: stats.totalRevenue?.toLocaleString() }
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
      {items.map((it) => (
        <Card key={it.label} withBorder radius="lg" p="lg">
          <Text c="dimmed" size="sm">{it.label}</Text>
          <Title order={2}>{it.value ?? 0}</Title>
        </Card>
      ))}
    </SimpleGrid>
  );
}
