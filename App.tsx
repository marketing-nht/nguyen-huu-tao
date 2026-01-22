
import React, { useState, useEffect, useCallback } from 'react';
import { Search, Calculator, FileText, Settings, Info, Loader2, AlertCircle, Copy, Check } from 'lucide-react';
import { searchPricing } from './services/geminiService';
import { PricingItem, SearchState } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<SearchState>({
    isSearching: false,
    query: '',
    results: [],
    error: null,
  });
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!state.query.trim()) return;

    setState(prev => ({ ...prev, isSearching: true, error: null }));
    try {
      const data = await searchPricing(state.query);
      setState(prev => ({ ...prev, results: data, isSearching: false }));
    } catch (err) {
      setState(prev => ({ ...prev, error: 'Đã có lỗi xảy ra khi tra cứu. Vui lòng thử lại.', isSearching: false }));
    }
  };

  const copyToClipboard = (json: string, index: number) => {
    navigator.clipboard.writeText(json);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      {/* Sidebar - Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <Calculator size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800">PGL AI</h1>
            <p className="text-xs text-slate-500 font-medium">Pricing Assistant v2.1</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <NavItem icon={<Search size={18} />} label="Tra cứu báo giá" active />
          <NavItem icon={<FileText size={18} />} label="Lịch sử yêu cầu" />
          <NavItem icon={<Settings size={18} />} label="Cấu hình hệ thống" />
          <NavItem icon={<Info size={18} />} label="Hướng dẫn sử dụng" />
        </nav>

        <div className="mt-auto bg-blue-50 p-4 rounded-xl border border-blue-100">
          <h3 className="text-sm font-semibold text-blue-800 mb-1">Ghi chú quan trọng</h3>
          <p className="text-xs text-blue-600 leading-relaxed">
            Dữ liệu cập nhật 02/01/2026. Mọi báo giá chưa bao gồm 5% VAT.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider">
            Bảng điều khiển / Tra cứu báo giá
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400">Cập nhật lần cuối: 02/01/2026</span>
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300"></div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-8">
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-slate-800 mb-4">Tra cứu báo giá dịch vụ</h1>
            <p className="text-slate-500 max-w-2xl leading-relaxed">
              Nhập tên sản phẩm (ví dụ: "Smartphone", "Pin Lithium", "Điều hòa") để AI trích xuất báo giá chính xác từ cơ sở dữ liệu PGL 2026.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Nhập tên thiết bị cần tra..."
                  className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-slate-800 shadow-sm"
                  value={state.query}
                  onChange={(e) => setState(prev => ({ ...prev, query: e.target.value }))}
                />
              </div>
              <button
                disabled={state.isSearching || !state.query.trim()}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 min-w-[160px]"
              >
                {state.isSearching ? <Loader2 className="animate-spin" size={20} /> : 'Tìm kiếm AI'}
              </button>
            </form>
          </div>

          {state.error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 animate-in fade-in duration-300">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{state.error}</p>
            </div>
          )}

          {state.isSearching ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
              <div className="relative">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <Calculator size={20} />
                </div>
              </div>
              <p className="text-sm animate-pulse font-medium">AI đang tra cứu dữ liệu PGL 2026...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {state.results.length > 0 ? (
                state.results.map((item, idx) => (
                  <PricingCard
                    key={idx}
                    item={item}
                    isCopied={copiedIndex === idx}
                    onCopy={() => copyToClipboard(JSON.stringify(item, null, 2), idx)}
                  />
                ))
              ) : state.query && !state.isSearching ? (
                <div className="py-20 text-center text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                  <Calculator size={48} className="mx-auto mb-4 opacity-10" />
                  <p className="text-lg font-medium">Không tìm thấy báo giá phù hợp</p>
                  <p className="text-sm">Hãy thử từ khóa như "Smartphone", "LED", hoặc "Multi".</p>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean }> = ({ icon, label, active }) => (
  <button className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
    {icon}
    <span className="text-sm">{label}</span>
  </button>
);

const PricingCard: React.FC<{ item: PricingItem; isCopied: boolean; onCopy: () => void }> = ({ item, isCopied, onCopy }) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
      <div className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div className="space-y-1">
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 text-[10px] font-bold uppercase rounded-full tracking-wider mb-2">
              {item.category}
            </span>
            <h3 className="text-xl font-bold text-slate-800 leading-tight">{item.product_name}</h3>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              <FileText size={14} /> {item.regulation}
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-1">
            <div className="text-2xl font-black text-blue-600">
              {item.price_vnd.toLocaleString('vi-VN')} VNĐ
            </div>
            {item.price_usd > 0 && (
              <div className="text-sm font-medium text-slate-400">
                ~ {item.price_usd} USD
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 py-6 border-y border-slate-100">
          <DetailItem label="Thời gian thực hiện" value={item.execution_time || "Liên hệ PGL"} />
          <DetailItem label="Mẫu yêu cầu" value={item.sample_required || "N/A"} />
          <DetailItem label="VAT (5%)" value="Chưa bao gồm" />
        </div>

        <div className="mt-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Ghi chú chi tiết</h4>
          <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl italic">
            "{item.notes}"
          </p>
        </div>
      </div>

      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-medium">Báo giá 2026 • PGL Lab</span>
        <button
          onClick={onCopy}
          className={`flex items-center gap-2 text-xs font-bold transition-all px-4 py-2 rounded-full border ${isCopied ? 'bg-green-100 border-green-200 text-green-600' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
        >
          {isCopied ? <Check size={14} /> : <Copy size={14} />}
          {isCopied ? 'Đã sao chép' : 'Copy JSON'}
        </button>
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="space-y-1">
    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
    <p className="text-sm font-semibold text-slate-700">{value}</p>
  </div>
);

export default App;
