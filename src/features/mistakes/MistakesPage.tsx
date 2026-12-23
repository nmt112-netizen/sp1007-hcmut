import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ModulePlaceholder } from '@/components/ui/ModulePlaceholder';

export const MistakesPage: React.FC = () => {
  const { mistakeCount } = useApp();

  return (
    <ModulePlaceholder
      packageLabel="Gói 3"
      title="Sổ câu sai"
      description="Tổng hợp các câu hỏi đã làm sai kèm số lần sai và tiến độ ôn lại để xóa sạch lỗ hổng kiến thức."
      icon={AlertCircle}
      statsSummary={`${mistakeCount} câu cần ôn lại`}
      plannedFeatures={[
        'Hiển thị danh sách câu sai sắp theo số lần sai hoặc thời gian',
        'Phiên ôn tập chuyên biệt chỉ gồm các câu trong sổ sai',
        'Theo dõi số lần trả lời đúng liên tiếp (consecutiveCorrect)',
        'Gỡ câu khỏi sổ sai để mở khóa huy hiệu Sạch Sổ Câu Sai',
      ]}
    />
  );
};
