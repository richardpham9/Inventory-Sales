import { Group, Burger, Title, ActionIcon, Tooltip } from '@mantine/core';
import { IconSun, IconMoonStars, IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from '@tabler/icons-react';
import { useMantineColorScheme } from '@mantine/core';

export default function HeaderBar({ mobileOpened, toggleMobile, desktopCollapsed, toggleDesktop }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  return (
    <Group h="100%" px="md" justify="space-between">
      <Group>
        <Burger opened={mobileOpened} onClick={toggleMobile} hiddenFrom="md" size="sm" />
        <Tooltip label={desktopCollapsed ? 'M? menu' : 'Thu g?n menu'} openDelay={400}>
          <ActionIcon
            variant="light"
            size="lg"
            visibleFrom="md"
            onClick={toggleDesktop}
            aria-label={desktopCollapsed ? 'M? menu' : 'Thu g?n menu'}
          >
            {desktopCollapsed ? (
              <IconLayoutSidebarLeftExpand size={18} />
            ) : (
              <IconLayoutSidebarLeftCollapse size={18} />
            )}
          </ActionIcon>
        </Tooltip>
        <Title order={3}>Inventory & Sales</Title>
      </Group>
      <ActionIcon
        variant="light"
        size="lg"
        onClick={() => setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle color scheme"
      >
        {colorScheme === 'dark' ? <IconSun size={18} /> : <IconMoonStars size={18} />}
      </ActionIcon>
    </Group>
  );
}
