
import React from 'react';
import { Form, Input, Select, Button, Space, Col, Row } from 'antd';
import type { ColumnType } from './types';

interface SearchFormProps {
  columns: ColumnType[];
  onSearch: (values: any) => void;
  onReset: () => void;
}

const renderSearchItem = (col: ColumnType) => {
  const { formItemProps } = col;
  if (!formItemProps) return <Input placeholder={`请输入${col.title}`} />;

  switch (formItemProps.type) {
    case 'select':
      return <Select options={formItemProps.options} placeholder={`请选择${col.title}`} />;
    // 可以根据需要添加更多类型
    case 'input':
    default:
      return <Input placeholder={`请输入${col.title}`} />;
  }
};

const SearchForm: React.FC<SearchFormProps> = ({ columns, onSearch, onReset }) => {
  const [form] = Form.useForm();

  const searchColumns = columns.filter(col => col.search);

  const handleFinish = (values: any) => {
    onSearch(values);
  };

  const handleReset = () => {
    form.resetFields();
    onReset();
  };

  return (
    <Form form={form} onFinish={handleFinish} layout="horizontal">
      <Row gutter={24}>
        {searchColumns.map(col => (
          <Col span={6} key={col.dataIndex}>
            <Form.Item name={col.dataIndex} label={col.title}>
              {renderSearchItem(col)}
            </Form.Item>
          </Col>
        ))}
        <Col span={6}>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">搜索</Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default SearchForm;
