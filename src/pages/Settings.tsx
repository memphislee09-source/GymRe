import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { differenceInYears } from 'date-fns';
import { Search, Plus, Dumbbell, User as UserIcon, Download, Upload, Trash2 } from 'lucide-react';
import type { MuscleGroup, Exercise } from '../types';
import clsx from 'clsx';

const muscleGroups: { value: MuscleGroup; label: string }[] = [
  { value: 'chest', label: '胸部' },
  { value: 'back', label: '背部' },
  { value: 'legs', label: '腿部' },
  { value: 'shoulders', label: '肩部' },
  { value: 'arms', label: '手臂' },
  { value: 'core', label: '核心' },
  { value: 'cardio', label: '有氧' },
];

const Settings: React.FC = () => {
  const { user, exercises, addExercise, plans, records, importData, resetData } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // New Exercise State
  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    nameZh: '',
    nameEn: '',
    muscleGroup: [],
    metValue: 3.5,
    isCustom: true,
  });

  const age = user?.birthDate 
    ? differenceInYears(new Date(), new Date(user.birthDate)) 
    : '--';

  const filteredExercises = exercises.filter((ex: Exercise) => {
    const matchesSearch = ex.nameZh.includes(searchTerm) || ex.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscle = selectedMuscle === 'all' || ex.muscleGroup.includes(selectedMuscle);
    return matchesSearch && matchesMuscle;
  });

  const handleAddExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (newExercise.nameZh && newExercise.muscleGroup?.length) {
      addExercise({
        id: Date.now().toString(),
        ...newExercise,
        isCustom: true,
      } as Exercise);
      setShowAddForm(false);
      setNewExercise({ nameZh: '', nameEn: '', muscleGroup: [], metValue: 3.5, isCustom: true });
    }
  };

  const handleExport = () => {
    const data = {
      user,
      exercises,
      plans,
      records,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymre-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm('确定要导入数据吗？这将覆盖当前的所有数据。')) {
          importData(data);
          alert('数据导入成功！');
        }
      } catch (error) {
        alert('导入失败：文件格式错误');
        console.error(error);
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置所有数据吗？此操作无法撤销！')) {
      resetData();
      alert('数据已重置');
    }
  };

  return (
    <div className="p-4 pb-20 space-y-6">
      <h1 className="text-2xl font-bold">设置</h1>

      {/* User Profile Card */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
        <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center text-sky-500">
          <UserIcon size={32} />
        </div>
        <div>
          <h2 className="text-xl font-bold">{user?.name}</h2>
          <p className="text-sm text-slate-500">
            {age}岁 · {user?.gender === 'male' ? '男' : '女'} · {user?.weight}kg
          </p>
        </div>
      </div>

      {/* Action Library Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Dumbbell size={20} />
            动作库
          </h2>
          <button 
            onClick={() => setShowAddForm(true)}
            className="p-2 bg-sky-500 text-white rounded-full shadow-lg hover:bg-sky-600 transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="space-y-3 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="搜索动作..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedMuscle('all')}
              className={clsx(
                "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                selectedMuscle === 'all' ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
              )}
            >
              全部
            </button>
            {muscleGroups.map((group) => (
              <button
                key={group.value}
                onClick={() => setSelectedMuscle(group.value)}
                className={clsx(
                  "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                  selectedMuscle === group.value ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
                )}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exercise List */}
        <div className="grid gap-3">
          {filteredExercises.map((ex: Exercise) => (
            <div key={ex.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900">{ex.nameZh}</h3>
                <p className="text-xs text-slate-500">{ex.nameEn}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <div className="flex gap-1">
                    {ex.muscleGroup.map((m: MuscleGroup) => (
                        <span key={m} className="px-2 py-0.5 bg-sky-50 text-sky-600 text-[10px] rounded-full">
                            {muscleGroups.find((mg) => mg.value === m)?.label}
                        </span>
                    ))}
                 </div>
                 <span className="text-[10px] text-slate-400">MET: {ex.metValue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Management Section */}
      <div>
        <h2 className="text-lg font-bold mb-4">数据管理</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <button 
            onClick={handleExport}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <Download size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold text-slate-900">导出数据</div>
                <div className="text-xs text-slate-500">备份所有计划和记录</div>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Upload size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold text-slate-900">导入数据</div>
                <div className="text-xs text-slate-500">恢复之前的备份</div>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImport}
              accept=".json"
              className="hidden"
            />
          </button>

          <button 
            onClick={handleReset}
            className="w-full flex items-center justify-between p-4 hover:bg-red-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                <Trash2 size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold text-red-600">重置应用</div>
                <div className="text-xs text-red-400">清除所有本地数据</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Add Exercise Modal (Simple Overlay) */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-xl font-bold mb-4">添加新动作</h3>
            <form onSubmit={handleAddExercise} className="space-y-4">
              <input
                placeholder="中文名称"
                required
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                value={newExercise.nameZh}
                onChange={(e) => setNewExercise({...newExercise, nameZh: e.target.value})}
                onFocus={(e) => e.target.select()}
              />
              <input
                placeholder="英文名称 (可选)"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                value={newExercise.nameEn}
                onChange={(e) => setNewExercise({...newExercise, nameEn: e.target.value})}
                onFocus={(e) => e.target.select()}
              />
              <div>
                <label className="block text-sm text-slate-500 mb-2">主要肌肉群</label>
                <div className="flex flex-wrap gap-2">
                  {muscleGroups.map((group) => (
                    <button
                      key={group.value}
                      type="button"
                      onClick={() => {
                        const current = newExercise.muscleGroup || [];
                        const exists = current.includes(group.value);
                        setNewExercise({
                          ...newExercise,
                          muscleGroup: exists 
                            ? current.filter((m) => m !== group.value)
                            : [...current, group.value]
                        });
                      }}
                      className={clsx(
                        "px-3 py-1 rounded-full text-xs border transition-colors",
                        newExercise.muscleGroup?.includes(group.value)
                          ? "bg-sky-500 text-white border-sky-500"
                          : "border-slate-200 text-slate-600"
                      )}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                placeholder="MET 值 (卡路里系数, 默认3.5)"
                step="0.1"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                value={newExercise.metValue}
                onChange={(e) => setNewExercise({...newExercise, metValue: parseFloat(e.target.value)})}
                onFocus={(e) => e.target.select()}
              />
              
              <div className="flex gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2 text-slate-600 font-medium"
                >
                  取消
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 bg-sky-500 text-white rounded-lg font-bold"
                >
                  添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
