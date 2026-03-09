import { Table, Group, ActionIcon, Text } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';

export default function StaffTable({ data, onEdit, onDelete }) {
  return (
    <Table striped highlightOnHover withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Tên</Table.Th>
          <Table.Th>Số điện thoại</Table.Th>
          <Table.Th></Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data.map((s) => (
          <Table.Tr key={s.id}>
            <Table.Td>
              <Text fw={600}>{s.name}</Text>
            </Table.Td>
            <Table.Td>{s.phone}</Table.Td>
            <Table.Td>
              <Group gap="xs">
                <ActionIcon variant="light" onClick={() => onEdit(s)}>
                  <IconPencil size={16} />
                </ActionIcon>
                <ActionIcon color="red" variant="light" onClick={() => onDelete(s)}>
                  <IconTrash size={16} />
                </ActionIcon>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
