import { AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import HeaderBar from '../components/HeaderBar.jsx';

export default function MainLayout() {
  const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 260,
        breakpoint: 'md',
        collapsed: { mobile: !mobileOpened, desktop: desktopCollapsed }
      }}
      padding="md"
    >
      <AppShell.Header>
        <HeaderBar
          mobileOpened={mobileOpened}
          toggleMobile={toggleMobile}
          desktopCollapsed={desktopCollapsed}
          toggleDesktop={() => setDesktopCollapsed((value) => !value)}
        />
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Sidebar onNavigate={toggleMobile} />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
