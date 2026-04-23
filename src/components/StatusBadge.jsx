export default function StatusBadge({ status, type = 'registration' }) {
  const getStatusStyle = (statusName) => {
    if (!statusName) return 'bg-gray-100 text-gray-800';

    const normalizedStatus = statusName.toLowerCase();

    if (type === 'registration') {
      if (normalizedStatus.includes('cho') && !normalizedStatus.includes('huy'))
        return 'bg-amber-100 text-amber-800 border border-amber-300';
      if (normalizedStatus.includes('duyet') || normalizedStatus.includes('chap nhan') || normalizedStatus.includes('accept'))
        return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
      if (normalizedStatus.includes('tu choi') || normalizedStatus.includes('reject') || normalizedStatus.includes('refuse'))
        return 'bg-rose-100 text-rose-800 border border-rose-300';
      if (normalizedStatus.includes('huy') || normalizedStatus.includes('cancel'))
        return 'bg-stone-100 text-stone-600 border border-stone-300';
    }

    if (type === 'completion') {
      if (normalizedStatus.includes('chua') || normalizedStatus.includes('pending') || normalizedStatus.includes('dang'))
        return 'bg-amber-100 text-amber-800 border border-amber-300';
      if (normalizedStatus.includes('hoan') || normalizedStatus.includes('done') || normalizedStatus.includes('complete'))
        return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
      if (normalizedStatus.includes('that bai') || normalizedStatus.includes('fail'))
        return 'bg-rose-100 text-rose-800 border border-rose-300';
      if (normalizedStatus.includes('huy') || normalizedStatus.includes('cancel'))
        return 'bg-stone-100 text-stone-600 border border-stone-300';
    }

    return 'bg-blue-100 text-blue-800 border border-blue-300';
  };

  const getIcon = (statusName) => {
    if (!statusName) return null;

    const normalizedStatus = statusName.toLowerCase();

    if (normalizedStatus.includes('cho'))
      return (
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
        </svg>
      );
    if (normalizedStatus.includes('duyet') || normalizedStatus.includes('chap nhan') || normalizedStatus.includes('hoan') || normalizedStatus.includes('done') || normalizedStatus.includes('complete'))
      return (
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      );
    if (normalizedStatus.includes('tu choi') || normalizedStatus.includes('reject') || normalizedStatus.includes('that bai'))
      return (
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      );
    if (normalizedStatus.includes('huy') || normalizedStatus.includes('cancel'))
      return (
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
      );

    return null;
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusStyle(status)}`}>
      {getIcon(status)}
      {status || 'Không xác định'}
    </span>
  );
}
