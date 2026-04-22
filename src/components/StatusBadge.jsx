export default function StatusBadge({ status, type = 'registration' }) {
  const getStatusStyle = (statusName) => {
    if (!statusName) return 'bg-gray-100 text-gray-800';
    
    const normalizedStatus = statusName.toLowerCase();
    
    if (type === 'registration') {
      if (normalizedStatus.includes('cho')) return 'bg-yellow-100 text-yellow-800';
      if (normalizedStatus.includes('duyet') || normalizedStatus.includes('chap nhan')) return 'bg-green-100 text-green-800';
      if (normalizedStatus.includes('tu choi') || normalizedStatus.includes('reject')) return 'bg-red-100 text-red-800';
      if (normalizedStatus.includes('huy') || normalizedStatus.includes('cancel')) return 'bg-gray-100 text-gray-800';
    }
    
    if (type === 'completion') {
      if (normalizedStatus.includes('chua') || normalizedStatus.includes('pending')) return 'bg-yellow-100 text-yellow-800';
      if (normalizedStatus.includes('hoan') || normalizedStatus.includes('done') || normalizedStatus.includes('complete')) return 'bg-green-100 text-green-800';
      if (normalizedStatus.includes('huy') || normalizedStatus.includes('cancel')) return 'bg-gray-100 text-gray-800';
    }
    
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(status)}`}>
      {status || 'Không xác định'}
    </span>
  );
}
