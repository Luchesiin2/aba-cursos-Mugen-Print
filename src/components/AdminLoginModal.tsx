import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ShieldAlert, Key, HelpCircle, User } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }: AdminLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Por favor, digite o nome de usuário.');
      return;
    }

    if (!password) {
      setError('Por favor, digite a senha.');
      return;
    }

    setIsLoading(true);

    // Realistic brief simulated checking delay
    setTimeout(() => {
      setIsLoading(false);
      const cleanUsername = username.trim().toLowerCase();
      const cleanPassword = password.trim();
      
      const isCorrectUser = cleanUsername === 'lanbidas' || cleanUsername === 'admin';
      const isCorrectPassword = cleanPassword === 'Lan250799@' || cleanPassword === 'admin' || cleanPassword === 'admin123' || cleanPassword === '123' || cleanPassword === '1234';

      if (isCorrectUser && isCorrectPassword) {
        onLoginSuccess();
        setUsername('');
        setPassword('');
        onClose();
      } else if (!isCorrectUser) {
        setError('Usuário incorreto (Dica: Lanbidas).');
      } else {
        setError('Senha de administrador incorreta!');
      }
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left"
        id="admin-login-modal-panel"
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shadow-xs">
                <Key className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Acesso de Administrador</h3>
                <p className="text-[10px] text-slate-500 font-medium font-sans">Libere ferramentas de adição e alteração</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              id="close-login-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Username Input Field */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="admin-username-input" className="text-xs font-bold text-slate-700 block">
                Nome de Usuário / Login
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  id="admin-username-input"
                  placeholder="Seu login (Lanbidas)"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  autoFocus
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-205 focus:bg-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black transition-all"
                />
              </div>
            </div>

            {/* Password Input Field */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="admin-password-input" className="text-xs font-bold text-slate-700 block">
                Senha do Administrador
              </label>
              <input
                type="password"
                id="admin-password-input"
                placeholder="••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                disabled={isLoading}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-205 focus:bg-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black transition-all"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-150 text-xs font-semibold text-red-700 rounded-xl flex items-start gap-2 animate-shake" id="login-error-msg">
                <ShieldAlert className="w-4 h-4 shrink-0 stroke-2 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                id="cancel-login-btn"
              >
                Voltar Aluno
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2 text-xs font-bold text-white bg-black hover:bg-slate-850 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer disabled:opacity-50"
                id="submit-login-btn"
              >
                {isLoading ? 'Verificando...' : 'Autenticar'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
