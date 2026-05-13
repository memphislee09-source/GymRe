import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { differenceInYears } from 'date-fns';
import type { User } from '../types';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { EditableNumberInput } from '../components/EditableNumberInput';

const Welcome: React.FC = () => {
  const { t, i18n } = useTranslation();
  const setUser = useAppStore((state) => state.setUser);
  
  // 0: Language Select, 1: Profile Setup
  const [step, setStep] = useState(0); 

  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    birthDate: '',
    weight: 70,
    gender: 'male',
  });

  // If language is already manually set in localStorage (e.g. from previous uninstall/reinstall if not cleared, or just to be safe), 
  // we might want to skip, but requirement says "first run prompt". 
  // Let's assume if user is null, we show this flow. 
  // We can default step to 0.

  const handleLanguageSelect = (lang: string) => {
    i18n.changeLanguage(lang);
    setStep(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.birthDate && formData.weight && formData.gender) {
      setUser(formData as User);
    }
  };

  const age = formData.birthDate 
    ? differenceInYears(new Date(), new Date(formData.birthDate)) 
    : null;

  if (step === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center space-y-8 animate-in zoom-in-95 duration-300">
             <div className="space-y-2">
               <h1 className="text-3xl font-bold text-sky-500">GymRe</h1>
               <p className="text-slate-400 text-sm">{t('welcome.selectLanguage')}</p>
             </div>
           
           <div className="grid gap-4">
             <button 
               onClick={() => handleLanguageSelect('zh')}
               className="p-4 rounded-xl border-2 border-slate-100 hover:border-sky-500 hover:bg-sky-50 transition-all group"
             >
               <div className="text-lg font-bold text-slate-800 group-hover:text-sky-600">中文</div>
               <div className="text-xs text-slate-400">Chinese</div>
             </button>
             
             <button 
               onClick={() => handleLanguageSelect('en')}
               className="p-4 rounded-xl border-2 border-slate-100 hover:border-sky-500 hover:bg-sky-50 transition-all group"
             >
               <div className="text-lg font-bold text-slate-800 group-hover:text-sky-600">English</div>
               <div className="text-xs text-slate-400">英文</div>
             </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 animate-in slide-in-from-right duration-300">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-sky-500 mb-2">{t('common.appName')}</h1>
          <p className="text-slate-500">{t('welcome.setupProfile')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('settings.name')}</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('settings.nameNative')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('settings.gender')}</label>
            <div className="flex gap-4">
              {['male', 'female'].map((g) => (
                <button
                  key={g}
                  type="button"
                  className={clsx(
                    "flex-1 py-2 px-4 rounded-lg border transition-all",
                    formData.gender === g
                      ? 'bg-sky-50 border-sky-500 text-sky-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  )}
                  onClick={() => setFormData({ ...formData, gender: g as 'male' | 'female' })}
                >
                  {g === 'male' ? t('settings.male') : t('settings.female')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('settings.birthDate')}</label>
            <input
              type="date"
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
            />
            {age !== null && (
              <p className="text-sm text-slate-500 mt-1 text-right">Age: {age}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('settings.weight')} (kg)</label>
            <EditableNumberInput
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
              value={formData.weight}
              onChange={(value) => setFormData({ ...formData, weight: value })}
              mode="decimal"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-sky-500 text-white font-bold py-3 rounded-xl hover:bg-sky-600 active:scale-[0.98] transition-all shadow-lg shadow-sky-200"
          >
            {t('welcome.getStarted')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Welcome;
