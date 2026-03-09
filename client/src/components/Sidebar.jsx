import { Stack, NavLink } from '@mantine/core';
import { IconLayoutDashboard, IconBox, IconCash, IconListCheck, IconUsers, IconUserStar } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Sidebar({ onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();

  const go = (path) => {
    navigate(path);
    if (onNavigate) onNavigate();
  };

  return (
    <Stack gap="xs">
      <NavLink
        label="Dashboard"
        leftSection={<IconLayoutDashboard size={18} />}
        active={location.pathname === '/'}
        onClick={() => go('/')}
      />
      <NavLink
        label="Quản Lý Kho"
        leftSection={<IconBox size={18} />}
        active={location.pathname === '/inventory'}
        onClick={() => go('/inventory')}
      />
      <NavLink
        label="Bán Hàng"
        leftSection={<IconCash size={18} />}
        active={location.pathname === '/sales'}
        onClick={() => go('/sales')}
      />
      <NavLink
        label="Khách Hàng"
        leftSection={<IconUsers size={18} />}
        active={location.pathname === '/customers'}
        onClick={() => go('/customers')}
      />
      <NavLink
        label="Nhân Viên"
        leftSection={<IconUserStar size={18} />}
        active={location.pathname === '/staff'}
        onClick={() => go('/staff')}
      />
      <NavLink
        label="Lịch Sử Giao Dịch"
        leftSection={<IconListCheck size={18} />}
        active={location.pathname === '/transactions'}
        onClick={() => go('/transactions')}
      />
    </Stack>
  );
}
