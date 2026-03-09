import { Card, Title } from '@mantine/core';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function RevenueChart({ data }) {
  return (
    <Card withBorder radius="lg" p="lg">
      <Title order={4} mb="md">Doanh thu theo ngày</Title>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="revenue" stroke="#4c6ef5" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
