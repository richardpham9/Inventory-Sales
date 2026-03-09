import { Table, Group, ActionIcon, Text } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';

export default function CustomerTable({ data, onEdit, onDelete }) {
  return (
    <Table striped highlightOnHover withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Tên</Table.Th>
          <Table.Th>Số điện thoại</Table.Th>
          <Table.Th>Địa chỉ</Table.Th>
          <Table.Th></Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data.map((c) => (
          <Table.Tr key={c.id}>
            <Table.Td>
              <Text fw={600}>{c.name}</Text>
            </Table.Td>
            <Table.Td>{c.phone}</Table.Td>
            <Table.Td>{c.address}</Table.Td>
            <Table.Td>
              <Group gap="xs">
                <ActionIcon variant="light" onClick={() => onEdit(c)}>
                  <IconPencil size={16} />
                </ActionIcon>
                <ActionIcon color="red" variant="light" onClick={() => onDelete(c)}>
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
