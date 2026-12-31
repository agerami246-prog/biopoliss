import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';

interface LazyModalBoundaryProps {
  language: 'fa' | 'en';
  children: ReactNode;
}

interface LazyModalBoundaryState {
  hasError: boolean;
}

export class LazyModalBoundary extends Component<LazyModalBoundaryProps, LazyModalBoundaryState> {
  constructor(props: LazyModalBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): LazyModalBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error captured cleanly; fallback UI allows safe offline retry without white-screen crash.
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleClose = () => {
    this.setState({ hasError: false });
    v2ExpansionStore.closeV2Modal();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    const isFa = this.props.language === 'fa';
    return (
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
      >
        <div className="w-full max-w-sm rounded-2xl border border-rose-400/40 bg-slate-900 p-5 text-slate-100 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-rose-200">
              {isFa ? 'خطای موقت در بارگذاری ماژول' : 'Temporary Module Load Issue'}
            </h3>
            <button
              type="button"
              onClick={this.handleClose}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isFa
              ? 'باز کردن این بخش با خطای موقت مواجه شد. می‌توانید بدون از دست رفتن ذخیره بازی، دوباره تلاش کنید.'
              : 'This module encountered a temporary load error. You can safely retry without losing any saved progress.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-4 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
            >
              <RefreshCw className="h-4 w-4" />
              {isFa ? 'تلاش مجدد' : 'Retry'}
            </button>
            <button
              type="button"
              onClick={this.handleClose}
              className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-slate-200"
            >
              {isFa ? 'بازگشت' : 'Back'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default LazyModalBoundary;
