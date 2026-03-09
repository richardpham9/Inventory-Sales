import { Modal, TextInput, NumberInput, Group, Button } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function DiscountFormModal({ opened, onClose, initialValues, onSubmit }) {
  const form = useForm({
    initialValues: {
      name: initialValues?.name || '',
      price: initialValues?.price || 0,
      quantity: initialValues?.quantity || 0
    },
    validate: {
      name: (v) => (v.trim().length < 2 ? 'Tên sản phẩm tối thiểu 2 ký tự' : null),
      price: (v) => (v <= 0 ? 'Giá phải lớn hơn 0' : null),
      quantity: (v) => (v < 0 ? 'Số lượng phải >= 0' : null)
    }
  });

  const handleSubmit = (values) => {
    onSubmit(values);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Sản phẩm giảm giá" centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Tên sản phẩm" placeholder="Nhập tên" {...form.getInputProps('name')} />
        <NumberInput label="Giá bán" mt="sm" min={0} {...form.getInputProps('price')} />
        <NumberInput label="Số lượng" mt="sm" min={0} {...form.getInputProps('quantity')} />
        <Group justify="flex-end" mt="md">
          <Button variant="light" onClick={onClose}>Hủy</Button>
          <Button type="submit">Lưu</Button>
        </Group>
      </form>
    </Modal>
  );
}
