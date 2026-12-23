import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { Badge, Card } from '@/components/ui';

export interface ModulePlaceholderProps {
  packageLabel: string;
  title: string;
  description: string;
  icon: LucideIcon;
  statsSummary: string;
  plannedFeatures: string[];
}

export const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({
  packageLabel,
  title,
  description,
  icon: Icon,
  statsSummary,
  plannedFeatures,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {title}
              </h1>
              <Badge variant="violet" size="sm">
                {packageLabel}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>

        <Badge variant="primary" size="md" className="self-start sm:self-center">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{statsSummary}</span>
        </Badge>
      </div>

      <Card padding="lg" className="border-dashed border-slate-300 dark:border-slate-700">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="warning" size="md">
            Trang Placeholder — Khung Gói 0
          </Badge>
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            Module &ldquo;{title}&rdquo; đã sẵn sàng kết nối dữ liệu
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Giao diện chi tiết và tương tác của phân hệ này sẽ được triển khai ở{' '}
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {packageLabel}
            </span>
            . Hợp đồng dữ liệu, localStorage và AppContext đã được cấu hình đầy đủ.
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left dark:bg-slate-800/60">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Phạm vi dự kiến trong {packageLabel}
            </p>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {plannedFeatures.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};
