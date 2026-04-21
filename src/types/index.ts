// 记账记录类型（使用 AccountRecord 避免与 TS 内置 Record 类型冲突）
export interface AccountRecord {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  createdAt: number;
}

// 分类类型
export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon?: string;
}

// 统计数据类型
export interface Statistics {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryBreakdown: Record<string, number>;
}

// 默认分类
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: '餐饮', type: 'expense', icon: '🍔' },
  { id: 'transport', name: '交通', type: 'expense', icon: '🚌' },
  { id: 'shopping', name: '购物', type: 'expense', icon: '🛒' },
  { id: 'entertainment', name: '娱乐', type: 'expense', icon: '🎮' },
  { id: 'medical', name: '医疗', type: 'expense', icon: '💊' },
  { id: 'education', name: '教育', type: 'expense', icon: '📚' },
  { id: 'other_expense', name: '其他支出', type: 'expense', icon: '📦' },
  { id: 'salary', name: '工资', type: 'income', icon: '💰' },
  { id: 'bonus', name: '奖金', type: 'income', icon: '🎁' },
  { id: 'investment', name: '投资收益', type: 'income', icon: '📈' },
  { id: 'other_income', name: '其他收入', type: 'income', icon: '💵' },
];