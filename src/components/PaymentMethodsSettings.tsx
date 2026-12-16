import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Plus, Save, ShieldCheck, Trash2, Wallet } from "lucide-react";

type PaymentMethod = {
  id: string;
  provider: string;
  displayName: string;
  accountDetails: string;
  instructions: string;
  logoUrl: string;
  verified: boolean;
  enabled: boolean;
};

const STORAGE_KEY = "sas_payment_methods_v1";
const DEFAULT_METHODS: PaymentMethod[] = [
  { id: "qicard", provider: "QiCard", displayName: "", accountDetails: "", instructions: "", logoUrl: "", verified: false, enabled: false },
  { id: "fib", provider: "FIB", displayName: "", accountDetails: "", instructions: "", logoUrl: "", verified: false, enabled: false },
  { id: "fastpay", provider: "FastPay", displayName: "", accountDetails: "", instructions: "", logoUrl: "", verified: false, enabled: false }
];

export default function PaymentMethodsSettings() {
  const [methods, setMethods] = useState<PaymentMethod[]>(DEFAULT_METHODS);
  const [saved, setSaved] = useState(false);
  const [newProvider, setNewProvider] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const stored = parsed.filter((item) => item && typeof item.id === "string");
        const merged = DEFAULT_METHODS.map((base) => {
          const existing = stored.find((item) => item.id === base.id);
          return existing ? { ...base, ...existing } : base;
        });
        const custom = stored.filter((item) => !DEFAULT_METHODS.some((base) => base.id === item.id));
        setMethods([...merged, ...custom]);
      }
    } catch (error) {
      console.error("Could not load payment method settings:", error);
    }
  }, []);

  const readyCount = useMemo(
    () => methods.filter((method) => method.enabled && method.verified && method.accountDetails.trim()).length,
    [methods]
  );

  const updateMethod = (id: string, changes: Partial<PaymentMethod>) => {
    setSaved(false);
    setMethods((current) => current.map((method) => {
      if (method.id !== id) return method;
      const next = { ...method, ...changes };
      if (changes.verified === false) next.enabled = false;
      if (changes.accountDetails !== undefined && !changes.accountDetails.trim()) next.enabled = false;
      return next;
    }));
  };

  const addProvider = () => {
    const provider = newProvider.trim();
    if (!provider) return;
    const id = `custom-${Date.now()}`;
    setMethods((current) => [...current, {
      id, provider, displayName: "", accountDetails: "", instructions: "", logoUrl: "", verified: false, enabled: false
    }]);
    setNewProvider("");
    setSaved(false);
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(methods));
      setSaved(true);
    } catch (error) {
      console.error("Could not save payment method settings:", error);
      setSaved(false);
    }
  };

  return (
    <section className="bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="text-emerald-400" size={20} />
            <h3 className="text-lg font-black text-white">Payment Methods &amp; E-Wallets</h3>
          </div>
          <p className="text-xs text-slate-400 mt-2">بەڕێوەبردنی QiCard، FIB، FastPay و هەر خزمەتگوزارییەکی داهاتوو.</p>
        </div>
        <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">
          {readyCount} شێوازی چالاک
        </span>
      </div>

      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-200 leading-6">
        ئەم بەشە لە ئێستادا تەنها ڕێکخستنی ناوخۆیی ئەم وێبگەڕەیە؛ پارە وەرناگرێت و بە Supabase یان سیستەمی پارەدان نەبەستراوە. زانیارییە ڕاستەقینەکان تەنها دوای ئامادەکردنی پاشەکەوتکردنی پارێزراوی سێرڤەر زیاد بکە.
        هیچ شێوازێک بە بنەڕەت چالاک نییە و هیچ ژمارەیەکی ساختە نیشان نادرێت.
      </div>

      <div className="space-y-4">
        {methods.map((method) => (
          <div key={method.id} className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 md:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-white">{method.provider}</h4>
                <p className="text-[10px] text-slate-500 mt-1">{method.id.startsWith("custom-") ? "شێوازی زیادکراوی خاوەن پلاتفۆرم" : "شێوازی ئامادەکراو؛ پێویستی بە پشتڕاستکردنەوە هەیە"}</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={method.verified}
                    onChange={(event) => updateMethod(method.id, { verified: event.target.checked })}
                    className="accent-emerald-500"
                  />
                  پشتڕاستم کردووەتەوە
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={method.enabled}
                    disabled={!method.verified || !method.accountDetails.trim()}
                    onChange={(event) => updateMethod(method.id, { enabled: event.target.checked })}
                    className="accent-emerald-500"
                  />
                  چالاک
                </label>
                {method.id.startsWith("custom-") && (
                  <button type="button" onClick={() => { setMethods((current) => current.filter((item) => item.id !== method.id)); setSaved(false); }} className="text-rose-400 hover:text-rose-300 p-1" aria-label={`سڕینەوەی ${method.provider}`}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-slate-400">
                ناوی پیشاندانی بۆ کڕیار
                <input value={method.displayName} onChange={(event) => updateMethod(method.id, { displayName: event.target.value })} placeholder="بەتاڵ بهێڵە تا دیاری دەکرێت" className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="space-y-1 text-xs text-slate-400">
                ژمارەی هەژمار / مۆبایل / Merchant ID
                <input value={method.accountDetails} onChange={(event) => updateMethod(method.id, { accountDetails: event.target.value })} placeholder="هیچ زانیارییەک دانەنراوە" className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="space-y-1 text-xs text-slate-400 md:col-span-2">
                ڕێنمایی پارەدان بۆ کڕیار
                <textarea value={method.instructions} onChange={(event) => updateMethod(method.id, { instructions: event.target.value })} rows={2} placeholder="ڕێنمایی پارەدان لێرە بنووسە..." className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white outline-none focus:border-emerald-500 resize-y" />
              </label>
              <label className="space-y-1 text-xs text-slate-400 md:col-span-2">
                لینکی لۆگۆ (ئارەزوومەندانە)
                <input value={method.logoUrl} onChange={(event) => updateMethod(method.id, { logoUrl: event.target.value })} placeholder="https://..." className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white text-left outline-none focus:border-emerald-500" dir="ltr" />
              </label>
            </div>
            {method.enabled && (
              <p className="flex items-center gap-2 text-xs text-emerald-300"><ShieldCheck size={14} /> ئەم شێوازە لە ڕێکخستنی ئەم وێبگەڕەدا چالاکە؛ هێشتا پارەدان بە پلاتفۆرمەوە نەبەستراوە.</p>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input value={newProvider} onChange={(event) => setNewProvider(event.target.value)} placeholder="ناوی وۆڵێتی نوێ..." className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-white outline-none focus:border-emerald-500" />
        <button type="button" onClick={addProvider} disabled={!newProvider.trim()} className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-2">
          <Plus size={14} /> زیادکردنی وۆڵێت
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 pt-4">
        <p className="text-[10px] text-slate-500">گۆڕانکارییەکان پاشەکەوت بکە؛ هیچ شێوازێک بەبێ پشتڕاستکردنەوە چالاک نابێت.</p>
        <button type="button" onClick={saveSettings} className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black flex items-center gap-2">
          {saved ? <CheckCircle2 size={14} /> : <Save size={14} />}
          {saved ? "پاشەکەوت کرا" : "پاشەکەوتکردن"}
        </button>
      </div>
    </section>
  );
}
