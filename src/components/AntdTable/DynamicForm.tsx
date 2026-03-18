
import React from 'react';
import { Form, Input, Select, DatePicker, TreeSelect, Radio, Button, Space } from 'antd';
import type { ColumnType } from './types';

interface DynamicFormProps {
  columns: ColumnType[];
  initialValues?: Record<string, any>;
  onFinish: (values: any) => void;
  onCancel: () => void;
}

const renderFormItem = (col: ColumnType) => {
  const { formItemProps } = col;
  if (!formItemProps) return <Input />;

  switch (formItemProps.type) {
    case 'select':
      return <Select options={formItemProps.options} />;
    case 'datepicker':
      return <DatePicker />;
    case 'treeselect':
      return <TreeSelect treeData={formItemProps.options} />;
    case 'radio':
      return <Radio.Group options={formItemProps.options} />;
    case 'custom':
      return formItemProps.component;
    case 'input':
    default:
      return <Input />;
  }
};

const DynamicForm: React.FC<DynamicFormProps> = ({ columns, initialValues, onFinish, onCancel }) => {
  const [form] = Form.useForm();
  const formData = Form.useWatch([], form);

  const formColumns = columns;

  return (
    <Form form={form} layout="vertical" initialValues={initialValues} onFinish={onFinish}>
      {formColumns.map(col => {
        // 表单联动控制
        if (col.controlShowFn && !col.controlShowFn(formData || initialValues)) {
          return null;
        }

        return (
          <Form.Item
            key={col.dataIndex}
            name={col.dataIndex}
            label={col.title}
            rules={col.formItemProps?.rules}
            {...col.formItemProps}
          >
            {renderFormItem(col)}
          </Form.Item>
        );
      })}
      <Form.Item style={{ textAlign: 'right' }}>
        <Space>
          <Button onClick={onCancel}>取消</Button>
          <Button type="primary" htmlType="submit">提交</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default DynamicForm;
