import type { AccountRecord, Category } from '../types';
import { deleteRecord } from '../db/accountBookDB';

interface RecordListProps {
  records: AccountRecord[];
  categories: Category[];
  onDelete: () => void;
}

const RecordList: React.FC<RecordListProps> = ({ records, categories, onDelete }) => {
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  const handleDelete = async (id: string) => {
    if (confirm('确定删除这条记录吗？')) {
      await deleteRecord(id);
      onDelete();
    }
  };

  // 按日期分组
  const groupedRecords = records.reduce((groups: Record<string, AccountRecord[]>, record: AccountRecord) => {
    const date = record.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(record);
    return groups;
  }, {});

  // 按日期排序（最新在前）
  const sortedDates = Object.keys(groupedRecords).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  if (records.length === 0) {
    return (
      <div className="empty-state">
        <p>暂无记账记录</p>
        <p>点击上方按钮开始记账</p>
      </div>
    );
  }

  return (
    <div className="record-list">
      {sortedDates.map(date => (
        <div key={date} className="date-group">
          <div className="date-header">
            <span className="date-text">{date}</span>
            <span className="date-summary">
              收入: ¥{groupedRecords[date]
                .filter(r => r.type === 'income')
                .reduce((sum, r) => sum + r.amount, 0)
                .toFixed(2)}
              {' | '}
              支出: ¥{groupedRecords[date]
                .filter(r => r.type === 'expense')
                .reduce((sum, r) => sum + r.amount, 0)
                .toFixed(2)}
            </span>
          </div>
          {groupedRecords[date].map(record => (
            <div key={record.id} className={`record-item ${record.type}`}>
              <div className="record-icon">
                {categoryMap.get(record.category)?.icon || '💰'}
              </div>
              <div className="record-info">
                <span className="record-category">
                  {categoryMap.get(record.category)?.name || record.category}
                </span>
                <span className="record-desc">{record.description || '无备注'}</span>
              </div>
              <div className="record-amount">
                <span className={record.type}>
                  {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
                </span>
              </div>
              <button 
                className="delete-btn"
                onClick={() => handleDelete(record.id)}
                title="删除"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default RecordList;