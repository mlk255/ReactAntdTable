
import React from 'react';
import AntdTable from './components/AntdTable';
import type { AntdTableProps } from './components/AntdTable/types';
import './App.css';

// 模拟API请求
const mockApi = (params: any) => {
  console.log('Request params:', params);
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = {
        list: [
          { id: 1, name: 'John Brown', age: 32, address: 'New York No. 1 Lake Park' },
          { id: 2, name: 'Jim Green', age: 42, address: 'London No. 1 Lake Park' },
          { id: 3, name: 'Joe Black', age: 32, address: 'Sidney No. 1 Lake Park' },
          { id: 4, name: 'Jim Red', age: 32, address: 'London No. 2 Lake Park' },
        ],
        total: 4,
      };
      resolve(data);
    }, 1000);
  });
};

function App() {

  const columns: AntdTableProps['columns'] = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    {
      title: 'Name',
      dataIndex: 'name',
      addDisplay: true,
      editDisplay: true,
      search: true,
      formItemProps: { type: 'input', rules: [{ required: true, message: 'Please input name!' }] },
    },
    {
      title: 'Age',
      dataIndex: 'age',
      addDisplay: true,
      editDisplay: true,
      formItemProps: { type: 'input' },
      render(text, record, index) {
        return text ? <button>{text}</button> : '-';
      },
    },
    {
      title: 'Address',
      dataIndex: 'address',
      addDisplay: true,
      editDisplay: true,
      formItemProps: { type: 'input' },
    },
  ];

  const options: AntdTableProps['options'] = {
    api: mockApi,
    add: { show: true, api: async (data) => console.log('Add:', data) },
    edit: { api: async (data) => console.log('Edit:', data) },
    delete: { show: true, api: async (ids) => console.log('Delete:', ids) },
    deleteAll: { show: true, api: async (ids) => console.log('Delete all:', ids) },
    beforeRequest(params) {
      params.test = 'test'
      return params;
    },
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>AntdTable Component Demo</h1>
      <AntdTable columns={columns} options={options} />
    </div>
  );
}

export default App;
