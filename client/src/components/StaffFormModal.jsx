import { Modal, TextInput, Group, Button } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function StaffFormModal({ opened, onClose, initialValues, onSubmit }) {
  const form = useForm({
    initialValues: {
      name: initialValues?.name || '',
      phone: initialValues?.phone || ''
    },
    validate: {
      name: (v) => (v.trim().length < 2 ? 'Tên tối thiểu 2 ký tự' : null),
      phone: (v) => (v.trim().length < 8 ? 'Số điện thoại không hợp lệ' : null)
    }
  });

  const handleSubmit = (values) => {
    onSubmit(values);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Nhân viên" centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Tên nhân viên" placeholder="Nhập tên" {...form.getInputProps('name')} />
        <TextInput label="Số điện thoại" mt="sm" placeholder="Nhập số điện thoại" {...form.getInputProps('phone')} />
        <Group justify="flex-end" mt="md">
          <Button variant="light" onClick={onClose}>Hủy</Button>
          <Button type="submit">Lưu</Button>
        </Group>
      </form>
    </Modal>
  );
}
