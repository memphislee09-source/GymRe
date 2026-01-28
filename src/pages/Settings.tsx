import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { differenceInYears } from 'date-fns';
import { Search, Plus, Dumbbell, User as UserIcon, Download, Upload, Trash2, ChevronRight, ArrowLeft, Pencil, X, Info } from 'lucide-react';
import type { MuscleGroup, Exercise, User } from '../types';
import clsx from 'clsx';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { useBackButton } from '../hooks/useBackButton';
import { PageTransition } from '../components/PageTransition';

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
  const { user, exercises, addExercise, updateExercise, deleteExercise, plans, records, importData, resetData, setUser } = useAppStore();
  
  // View State
  const [view, setView] = useState<'main' | 'library' | 'about'>('main');

  // Profile Edit State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<User>>({});

  // Exercise Library State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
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
      if (editingId) {
        // Update existing
        updateExercise({
          id: editingId,
          ...newExercise,
          // Keep existing properties if any, but spread newExercise over it. 
          // We need to cast carefully or ensure we have all fields.
          // Since newExercise is Partial, we need to merge with existing if needed, 
          // but typically we just overwrite the editable fields.
          // Let's find the original to be safe about ID and other potential props.
          ...(exercises.find(e => e.id === editingId) || {}), 
          ...newExercise,
        } as Exercise);
      } else {
        // Add new
        addExercise({
          id: Date.now().toString(),
          ...newExercise,
          isCustom: true,
        } as Exercise);
      }
      closeModal();
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setNewExercise({ nameZh: '', nameEn: '', muscleGroup: [], metValue: 3.5, isCustom: true });
    setShowAddForm(true);
  };

  const openEditModal = (ex: Exercise) => {
    setEditingId(ex.id);
    setNewExercise({
      nameZh: ex.nameZh,
      nameEn: ex.nameEn,
      muscleGroup: ex.muscleGroup,
      metValue: ex.metValue,
      isCustom: ex.isCustom
    });
    setShowAddForm(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`确定要删除动作 "${name}" 吗?`)) {
      deleteExercise(id);
    }
  };

  const closeModal = () => {
    setShowAddForm(false);
    setEditingId(null);
    setNewExercise({ nameZh: '', nameEn: '', muscleGroup: [], metValue: 3.5, isCustom: true });
  };

  // Handle Android Back Button
  // Priority: 1. Modals 2. Sub-views
  useBackButton(() => {
    if (showAddForm) {
      closeModal();
    } else if (showProfileModal) {
      setShowProfileModal(false);
    } else if (view === 'library') {
      setView('main');
    } else if (view === 'about') {
      setView('main');
    }
  }, showAddForm || showProfileModal || view === 'library' || view === 'about');

  const handleExport = async () => {
    const data = {
      user,
      exercises,
      plans,
      records,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const jsonString = JSON.stringify(data, null, 2);
    const fileName = `gymre-backup-${new Date().toISOString().split('T')[0]}.json`;

    if (Capacitor.isNativePlatform()) {
      try {
        // Write to cache directory first
        const writeResult = await Filesystem.writeFile({
          path: fileName,
          data: jsonString,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });

        // Share the file (triggers native share sheet)
        await Share.share({
          title: 'GYMRe 数据备份',
          text: `备份日期: ${new Date().toLocaleDateString()}`,
          url: writeResult.uri,
          dialogTitle: '保存备份文件',
        });
        
      } catch (error) {
        console.error('Export failed:', error);
        alert('导出失败，请重试');
      }
    } else {
      // Web implementation
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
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

  const handleEditProfile = () => {
    if (user) {
        setProfileForm({ ...user });
        setShowProfileModal(true);
    }
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user && profileForm.name && profileForm.gender && profileForm.birthDate && profileForm.weight) {
        // Merge existing user with form data to ensure no fields are lost
        setUser({ 
            ...user, 
            ...profileForm as User 
        });
        setShowProfileModal(false);
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置所有数据吗？此操作无法撤销！')) {
      resetData();
      alert('数据已重置');
    }
  };

  return (
    <PageTransition>
      <div className="p-4 pb-20 space-y-6">
        {view === 'library' ? (
        // === LIBRARY VIEW ===
        <div className="animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setView('main')}
                className="p-1 -ml-1 text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-xl font-bold">动作库管理</h2>
            </div>
            <button 
              onClick={openAddModal}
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
              <div key={ex.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center group">
                <div>
                  <h3 className="font-bold text-slate-900">{ex.nameZh}</h3>
                  <p className="text-xs text-slate-500">{ex.nameEn}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                   {/* Muscle Tags */}
                   <div className="flex gap-1">
                      {ex.muscleGroup.map((m: MuscleGroup) => (
                          <span key={m} className="px-2 py-0.5 bg-sky-50 text-sky-600 text-[10px] rounded-full">
                              {muscleGroups.find((mg) => mg.value === m)?.label}
                          </span>
                      ))}
                   </div>
                   
                   {/* MET Value */}
                   <span className="text-[10px] text-slate-400">MET: {ex.metValue}</span>

                   {/* Edit Actions - Only visible if view is library */}
                   <div className="flex gap-3 mt-2">
                      <button 
                        onClick={() => openEditModal(ex)}
                        className="text-slate-400 hover:text-sky-500 p-1"
                      >
                        <Pencil size={16} />
                      </button>
                      {ex.isCustom && (
                        <button 
                          onClick={() => handleDelete(ex.id, ex.nameZh)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                   </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add/Edit Exercise Modal */}
          {showAddForm && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                <h3 className="text-xl font-bold mb-4">{editingId ? '编辑动作' : '添加新动作'}</h3>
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
                      onClick={closeModal}
                      className="flex-1 py-2 text-slate-600 font-medium"
                    >
                      取消
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-2 bg-sky-500 text-white rounded-lg font-bold"
                    >
                      {editingId ? '保存修改' : '添加'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : view === 'about' ? (
        // === ABOUT VIEW ===
        <div className="animate-in slide-in-from-right duration-300">
           <div className="flex items-center gap-2 mb-6">
              <button 
                onClick={() => setView('main')}
                className="p-1 -ml-1 text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-xl font-bold">关于</h2>
            </div>
            
            <div className="flex flex-col items-center justify-center space-y-6 mt-10">
               <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-xl shadow-slate-200 overflow-hidden">
                  <img src="/icon.png" alt="App Icon" className="w-full h-full object-cover" />
               </div>
               
               <div className="text-center space-y-1">
                  <h3 className="text-2xl font-bold text-slate-900">健身记</h3>
                  <p className="text-sm text-slate-400 font-mono">v1.0.0</p>
               </div>

               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center max-w-xs">
                  <p className="text-slate-600 leading-relaxed mb-4">
                    专为力量训练者打造的<br/>
                    <span className="font-bold text-slate-800">极简记录工具</span>
                  </p>
                  <div className="space-y-2 text-xs text-slate-500">
                     <p>✓ 数据本地存储，隐私安全</p>
                     <p>✓ 无广告，无干扰，启动即用</p>
                     <p>✓ 专注核心训练数据分析</p>
                  </div>
               </div>

               <div className="text-xs text-slate-300 pt-10">
                 Designed for Lifters
               </div>
            </div>
        </div>
      ) : (
        // === MAIN SETTINGS VIEW ===
        <>
          <h1 className="text-2xl font-bold">设置</h1>

          {/* User Profile Card */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-4">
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
            <button 
                onClick={handleEditProfile}
                className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-full transition-colors"
            >
                <Pencil size={20} />
            </button>
          </div>

          {/* General Settings Group */}
          <div>
            <h2 className="text-lg font-bold mb-4">常规</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
               {/* Exercise Library Entry */}
               <button 
                onClick={() => setView('library')}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
                    <Dumbbell size={20} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-slate-900">动作库管理</div>
                    <div className="text-xs text-slate-500">查看、搜索或添加自定义动作</div>
                  </div>
                </div>
                <ChevronRight className="text-slate-300" size={20} />
              </button>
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

          {/* About Section */}
          <div>
            <h2 className="text-lg font-bold mb-4">关于</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
               <button 
                onClick={() => setView('about')}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
                    <Info size={20} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-slate-900">关于应用</div>
                    <div className="text-xs text-slate-500">版本信息与介绍</div>
                  </div>
                </div>
                <ChevronRight className="text-slate-300" size={20} />
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* Profile Edit Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">编辑个人信息</h3>
                    <button onClick={() => setShowProfileModal(false)} className="text-slate-400">
                        <X size={24} />
                    </button>
                </div>
                <form onSubmit={saveProfile} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">姓名</label>
                        <input
                            required
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            value={profileForm.name || ''}
                            onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">性别</label>
                        <div className="flex gap-4">
                            {['male', 'female'].map((g) => (
                                <button
                                    key={g}
                                    type="button"
                                    className={clsx(
                                        "flex-1 py-2 px-4 rounded-lg border transition-all",
                                        profileForm.gender === g
                                            ? "bg-sky-50 border-sky-500 text-sky-600"
                                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                    )}
                                    onClick={() => setProfileForm({ ...profileForm, gender: g as 'male' | 'female' })}
                                >
                                    {g === 'male' ? '男' : '女'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">出生日期</label>
                        <input
                            type="date"
                            required
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            value={profileForm.birthDate || ''}
                            onChange={(e) => setProfileForm({...profileForm, birthDate: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">体重 (kg)</label>
                            <input
                                type="number"
                                required
                                step="0.1"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                                value={profileForm.weight || ''}
                                onChange={(e) => setProfileForm({...profileForm, weight: parseFloat(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">身高 (cm)</label>
                            <input
                                type="number"
                                step="1"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                                value={profileForm.height || ''}
                                onChange={(e) => setProfileForm({...profileForm, height: parseFloat(e.target.value)})}
                            />
                        </div>
                    </div>

                    <button 
                        type="submit"
                        className="w-full mt-2 py-3 bg-sky-500 text-white rounded-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-600 active:scale-95 transition-all"
                    >
                        保存修改
                    </button>
                </form>
            </div>
        </div>
      )}
      </div>
    </PageTransition>
  );
};

export default Settings;
