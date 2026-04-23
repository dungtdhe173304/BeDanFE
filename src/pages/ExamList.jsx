import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import { examService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ExamList() {
  const { isAdmin, isSupporter, isUser } = useAuth();
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const filtered = exams.filter(exam => {
        const examDate = new Date(exam.examDate);
        const examDateStr = `${examDate.getFullYear()}-${String(examDate.getMonth() + 1).padStart(2, '0')}-${String(examDate.getDate()).padStart(2, '0')}`;
        return examDateStr === selectedDate;
      });
      setFilteredExams(filtered);
    } else {
      setFilteredExams(exams);
    }
  }, [selectedDate, exams]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      let response;

      if (isAdmin() || isSupporter()) {
        response = await examService.getAll();
      } else {
        response = await examService.getMyHistory();
      }

      if (response.success) {
        setExams(response.data || []);
      } else {
        setError(response.message || 'Không thể tải dữ liệu');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải dữ liệu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // For User view - Calculate week dates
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

  // For User view - Group exams by date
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

  // For Admin view - Get exam count by date
  const getExamCountByDate = (dateStr) => {
    return exams.filter(exam => {
      const examDate = new Date(exam.examDate);
      const examDateStr = `${examDate.getFullYear()}-${String(examDate.getMonth() + 1).padStart(2, '0')}-${String(examDate.getDate()).padStart(2, '0')}`;
      return examDateStr === dateStr;
    }).length;
  };

  // For Admin view - Calendar days
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const days = [];
    
    // Add days from previous month to fill the first week
    const firstDayOfWeek = firstDay.getDay();
    for (let i = 0; i < firstDayOfWeek; i++) {
      const date = new Date(year, month, -firstDayOfWeek + i + 1);
      days.push({ date, isCurrentMonth: false, isToday: false });
    }
    
    // Add days of current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      days.push({ 
        date, 
        isCurrentMonth: true, 
        isToday: date.getTime() === today.getTime() 
      });
    }
    
    // Add days from next month to fill the last week
    const remainingDays = 42 - days.length; // 6 weeks * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({ date, isCurrentMonth: false, isToday: false });
    }
    
    return days;
  }, [currentMonth]);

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

  const isAdminOrSupporter = isAdmin() || isSupporter();

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isAdminOrSupporter ? 'Danh sách lịch thi' : 'Lịch thi của tôi'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isAdminOrSupporter 
                ? `${filteredExams.length} / ${exams.length} lịch thi`
                : `${exams.length} lịch thi`
              }
            </p>
          </div>
          {isUser() && (
            <Link
              to="/exams/create"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              + Tạo lịch thi
            </Link>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Admin/Supporter: Excel-like Table with Date Filter */}
        {isAdminOrSupporter ? (
          <>
            {/* Date Filter Calendar */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => {
                    const newDate = new Date(currentMonth);
                    newDate.setMonth(newDate.getMonth() - 1);
                    setCurrentMonth(newDate);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentMonth.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
                </h3>
                <button
                  onClick={() => {
                    const newDate = new Date(currentMonth);
                    newDate.setMonth(newDate.getMonth() + 1);
                    setCurrentMonth(newDate);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
                {calendarDays.map((day, index) => {
                  const dateStr = `${day.date.getFullYear()}-${String(day.date.getMonth() + 1).padStart(2, '0')}-${String(day.date.getDate()).padStart(2, '0')}`;
                  const examCount = getExamCountByDate(dateStr);
                  const isSelected = selectedDate === dateStr;
                  const isToday = day.isToday;
                  const isCurrentMonth = day.isCurrentMonth;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`
                        p-2 rounded-lg text-sm relative transition-colors
                        ${!isCurrentMonth ? 'text-gray-300' : 'hover:bg-gray-100'}
                        ${isSelected ? 'bg-indigo-600 text-white hover:bg-indigo-700' : ''}
                        ${isToday && !isSelected ? 'bg-indigo-50 text-indigo-600 font-bold' : ''}
                      `}
                    >
                      <span className="block">{day.date.getDate()}</span>
                      {examCount > 0 && (
                        <span className={`
                          absolute top-0 right-0 w-5 h-5 rounded-full text-xs flex items-center justify-center
                          ${isSelected ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'}
                        `}>
                          {examCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => setSelectedDate('')}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Xem tất cả
                </button>
                {selectedDate && (
                  <span className="text-sm text-gray-600">
                    Đang xem: {(() => {
                      const [year, month, day] = selectedDate.split('-');
                      const date = new Date(year, month - 1, day);
                      const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
                      return `${weekdays[date.getDay()]}, ${day}/${month}/${year}`;
                    })()}
                  </span>
                )}
              </div>
            </div>

            {/* Excel-like Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">STT</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Khách</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Facebook</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Điện thoại</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Môn thi</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ngày thi</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ca</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Mã SP</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Thanh toán</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Trạng thái</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredExams.length === 0 ? (
                      <tr>
                        <td colSpan="11" className="px-4 py-12 text-center text-gray-500">
                          <p>Không có lịch thi nào</p>
                        </td>
                      </tr>
                    ) : (
                      filteredExams.map((exam, index) => (
                        <tr key={exam.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{exam.userFullName || '-'}</td>
                          <td className="px-4 py-3 text-sm text-blue-600">
                            {exam.userFacebook ? (
                              <a href={exam.userFacebook} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                Link
                              </a>
                            ) : '-'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{exam.userPhone || '-'}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{exam.subject}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{formatDate(exam.examDate)}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{exam.slot}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{exam.spcode || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{getPaymentDisplay(exam.paymentStatus)}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{exam.registrationStatusName || '-'}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleDelete(exam.id)}
                              className="text-red-600 hover:text-red-800 font-medium text-sm"
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* User: Weekly Calendar View */
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Week Navigation */}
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
        )}
      </div>
    </Layout>
  );
}
