import { useState, useEffect } from 'react';
import type { Category, AccountRecord } from '../types';
import { getAllCategories, addRecord } from '../db/accountBookDB';

interface AddRecordProps {
  onSuccess: () => void;
}

const AddRecord: React.FC<AddRecordProps> = ({ onSuccess }) => {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadCategories();
  }, [type]);

  const loadCategories = async () => {
    const allCategories = await getAllCategories();
    setCategories(allCategories.filter(c => c.type === type));
    if (allCategories.filter(c => c.type === type).length > 0) {
      setCategory(allCategories.filter(c => c.type === type)[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('请输入有效金额');
      return;
    }

    const record: AccountRecord = {
      id: Date.now().toString(),
      type,
      category,
      amount: parseFloat(amount),
      description,
      date,
      createdAt: Date.now(),
    };

    await addRecord(record);
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setShowForm(false);
    onSuccess();
  };

  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <div className="add-record-container">
      {!showForm ? (
        <button className="add-btn" onClick={() => setShowForm(true)}>
          + 记一笔
        </button>
      ) : (
        <form className="record-form" onSubmit={handleSubmit}>
          <div className="form-header">
            <h3>添加记录</h3>
            <button type="button" className="close-btn" onClick={() => setShowForm(false)}>×</button>
          </div>
          
          <div className="type-toggle">
            <button 
              type="button"
              className={type === 'expense' ? 'active expense' : ''}
              onClick={() => setType('expense')}
            >
              支出
            </button>
            <button 
              type="button"
              className={type === 'income' ? 'active income' : ''}
              onClick={() => setType('income')}
            >
              收入
            </button>
          </div>

          <div className="form-group">
            <label>金额</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>分类</label>
            <div className="category-grid">
              {filteredCategories.map(c => (
                <button
                  type="button"
                  key={c.id}
                  className={`category-btn ${category === c.id ? 'selected' : ''}`}
                  onClick={() => setCategory(c.id)}
                >
                  <span className="icon">{c.icon}</span>
                  <span className="name">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>日期</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>备注</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="添加备注..."
            />
          </div>

          <button type="submit" className="submit-btn">
            保存
          </button>
        </form>
      )}
    </div>
  );
};

export default AddRecord;