import { useEffect } from 'react';
import { Modal, TextInput, Group, Button } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function CustomerFormModal({ opened, onClose, initialValues, onSubmit }) {
  const form = useForm({
    initialValues: {
      name: initialValues?.name || '',
      phone: initialValues?.phone || '',
      address: initialValues?.address || ''
    },
    validate: {
      name: (v) => (v.trim().length < 2 ? 'Tên tối thiểu 2 ký tự' : null),
      phone: (v) => (v.trim().length < 8 ? 'Số điện thoại không hợp lệ' : null),
      address: (v) => (v.trim().length < 5 ? 'Địa chỉ tối thiểu 5 ký tự' : null)
    }
  });

  useEffect(() => {
    form.setValues({
      name: initialValues?.name || '',
      phone: initialValues?.phone || '',
      address: initialValues?.address || ''
    });
  }, [initialValues]);

  const handleSubmit = (values) => {
    onSubmit(values);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Khách hàng" centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Tên khách hàng" placeholder="Nhập tên" {...form.getInputProps('name')} />
        <TextInput label="Số điện thoại" mt="sm" placeholder="Nhập số điện thoại" {...form.getInputProps('phone')} />
        <TextInput label="Địa chỉ" mt="sm" placeholder="Nhập địa chỉ" {...form.getInputProps('address')} />
        <Group justify="flex-end" mt="md">
          <Button variant="light" onClick={onClose}>Hủy</Button>
          <Button type="submit">Lưu</Button>
        </Group>
      </form>
    </Modal>
  );
}
