import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { differenceInYears } from 'date-fns';
import type { User } from '../types';

const Welcome: React.FC = () => {
  const setUser = useAppStore((state) => state.setUser);
  
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    birthDate: '',
    weight: 70,
    gender: 'male',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.birthDate && formData.weight && formData.gender) {
      setUser(formData as User);
    }
  };

  const age = formData.birthDate 
    ? differenceInYears(new Date(), new Date(formData.birthDate)) 
    : null;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-sky-500 mb-2">GYMRe</h1>
          <p className="text-slate-500">开始你的健身之旅</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="请输入您的姓名"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">性别</label>
            <div className="flex gap-4">
              {['male', 'female'].map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`flex-1 py-2 px-4 rounded-lg border transition-all ${
                    formData.gender === g
                      ? 'bg-sky-50 border-sky-500 text-sky-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  onClick={() => setFormData({ ...formData, gender: g as 'male' | 'female' })}
                >
                  {g === 'male' ? '男' : '女'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">出生日期</label>
            <input
              type="date"
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
            />
            {age !== null && (
              <p className="text-sm text-slate-500 mt-1 text-right">年龄: {age} 岁</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">体重 (kg)</label>
            <input
              type="number"
              required
              step="0.1"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-sky-500 text-white font-bold py-3 rounded-xl hover:bg-sky-600 active:scale-[0.98] transition-all shadow-lg shadow-sky-200"
          >
            开启 GYMRe
          </button>
        </form>
      </div>
    </div>
  );
};

export default Welcome;
