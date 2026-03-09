import { useEffect, useState } from 'react';
import { Stack, Group, Title, Loader } from '@mantine/core';
import { dashboardApi } from '../services/api.js';
import StatCards from '../components/StatCards.jsx';
import RevenueChart from '../components/RevenueChart.jsx';
import TopProductsChart from '../components/TopProductsChart.jsx';
import { notifications } from '@mantine/notifications';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await dashboardApi.get();
      setData(res.data);
    } catch (err) {
      notifications.show({ color: 'red', message: 'Không thể tải dashboard' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return <Loader />;
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Dashboard</Title>
      </Group>

      <StatCards stats={data} />
      <Group grow>
        <RevenueChart data={data.revenueByDate || []} />
        <TopProductsChart data={data.topProducts || []} />
      </Group>
    </Stack>
  );
}
