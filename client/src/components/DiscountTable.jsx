import { Table, Group, ActionIcon, Text } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';

export default function DiscountTable({ data, onEdit, onDelete }) {
  return (
    <Table striped highlightOnHover withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Tên</Table.Th>
          <Table.Th>Giá</Table.Th>
          <Table.Th>Tồn kho</Table.Th>
          <Table.Th></Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data.map((p) => (
          <Table.Tr key={p.id}>
            <Table.Td>
              <Text fw={600}>{p.name}</Text>
            </Table.Td>
            <Table.Td>{p.price.toLocaleString()}</Table.Td>
            <Table.Td>{p.quantity}</Table.Td>
            <Table.Td>
              <Group gap="xs">
                <ActionIcon variant="light" onClick={() => onEdit(p)}>
                  <IconPencil size={16} />
                </ActionIcon>
                <ActionIcon color="red" variant="light" onClick={() => onDelete(p)}>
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
