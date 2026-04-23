import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import { examService } from '../services/api';

export default function MyExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    fetchMyExams();
  }, []);

  const fetchMyExams = async () => {
    try {
      setLoading(true);
      const response = await examService.getMyHistory();
      
      if (response.success) {
        setExams(response.data || []);
      } else {
        setError(response.message || 'Không thể tải dữ liệu');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Calculate week dates
  const { weekStart, weekEnd, weekDates } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentWeekStart = new Date(today);
    currentWeekStart.setDate(today.getDate() - today.getDay() + (weekOffset * 7));
    
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(currentWeekStart.getDate() + 6);
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      dates.push(date);
    }
    
    return { weekStart: currentWeekStart, weekEnd, weekDates: dates };
  }, [weekOffset]);

  // Group exams by date for the current week
  const groupedExams = useMemo(() => {
    const grouped = {};
    weekDates.forEach(date => {
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      grouped[dateStr] = [];
    });
    
    exams.forEach(exam => {
      if (exam.examDate) {
        const examDate = new Date(exam.examDate);
        const examDateStr = `${examDate.getFullYear()}-${String(examDate.getMonth() + 1).padStart(2, '0')}-${String(examDate.getDate()).padStart(2, '0')}`;
        if (grouped[examDateStr]) {
          grouped[examDateStr].push(exam);
        }
      }
    });
    
    return grouped;
  }, [exams, weekDates]);

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa lịch thi này?')) return;

    try {
      const response = await examService.delete(id);
      if (response.success) {
        setExams((prev) => prev.filter((exam) => exam.id !== id));
      } else {
        alert(response.message || 'Xóa thất bại');
      }
    } catch (err) {
      alert('Có lỗi xảy ra khi xóa');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatDayName = (date) => {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return days[date.getDay()];
  };

  const formatWeekRange = () => {
    const options = { day: '2-digit', month: '2-digit' };
    return `${weekStart.toLocaleDateString('vi-VN', options)} - ${weekEnd.toLocaleDateString('vi-VN', options)}`;
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getPaymentDisplay = (status) => {
    if (!status) return '-';
    if (status === 'Da thanh toan') return 'Đã TT';
    if (status === 'Chua thanh toan') return 'Chưa TT';
    if (status === 'Dang xu ly') return 'Đang xử lý';
    return status;
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lịch thi của tôi</h1>
            <p className="text-gray-600 mt-1">
              {exams.length} lịch thi
            </p>
          </div>
          <Link
            to="/exams/create"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            + Tạo lịch thi
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Week Navigation */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <button
              onClick={() => setWeekOffset(prev => prev - 1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900">{formatWeekRange()}</div>
              <button
                onClick={() => setWeekOffset(0)}
                className="text-sm text-indigo-600 hover:text-indigo-700"
              >
                Quay về tuần này
              </button>
            </div>
            <button
              onClick={() => setWeekOffset(prev => prev + 1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Week Days Header */}
          <div className="grid grid-cols-7 border-b border-gray-200">
            {weekDates.map((date) => {
              const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              const examCount = groupedExams[dateStr]?.length || 0;
              return (
                <div
                  key={dateStr}
                  className={`p-3 text-center border-r border-gray-100 last:border-r-0 ${
                    isToday(date) ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className="text-xs text-gray-500">{formatDayName(date)}</div>
                  <div className={`text-lg font-bold ${isToday(date) ? 'text-indigo-600' : 'text-gray-900'}`}>
                    {date.getDate()}
                  </div>
                  <div className="text-xs text-gray-500">{examCount} lịch</div>
                </div>
              );
            })}
          </div>

          {/* Exams by Day */}
          <div className="grid grid-cols-7 min-h-[300px]">
            {weekDates.map((date) => {
              const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              const dayExams = groupedExams[dateStr] || [];
              return (
                <div
                  key={dateStr}
                  className={`p-2 border-r border-gray-100 last:border-r-0 ${
                    isToday(date) ? 'bg-indigo-50/30' : ''
                  }`}
                >
                  {dayExams.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <span className="text-xs text-gray-400">-</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayExams.map((exam) => (
                        <div
                          key={exam.id}
                          className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <div className="text-xs font-medium text-gray-900 truncate">{exam.supporterFullName || '-'}</div>
                          <div className="text-xs text-indigo-600 font-medium truncate">{exam.subject}</div>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-gray-500">{exam.slot}</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded ${
                              getPaymentDisplay(exam.paymentStatus) === 'Đã TT' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {getPaymentDisplay(exam.paymentStatus)}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(exam.id);
                            }}
                            className="mt-1 w-full text-xs text-red-500 hover:text-red-700 hover:bg-red-50 py-1 rounded transition-colors"
                          >
                            Xóa
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
