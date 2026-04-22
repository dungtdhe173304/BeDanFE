import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { examService } from '../services/api';

export default function ExamList({ title = 'Tất cả lịch thi', fetchFunction = 'all' }) {
  const [exams, setExams] = useState([]);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingDates, setLoadingDates] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDates();
    fetchExams();
  }, []);

  const fetchDates = async () => {
    try {
      setLoadingDates(true);
      const response = await examService.getDates();
      if (response.success) {
        setDates(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching dates:', err);
    } finally {
      setLoadingDates(false);
    }
  };

  const fetchExams = async () => {
    try {
      setLoading(true);
      let response;
      
      if (selectedDate) {
        response = await examService.getByDate(selectedDate);
      } else {
        switch (fetchFunction) {
          case 'pending':
            response = await examService.getPending();
            break;
          case 'my':
            response = await examService.getMyHistory();
            break;
          default:
            response = await examService.getAll();
        }
      }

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

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleSearchByDate = () => {
    fetchExams();
  };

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

  const formatDateForSelect = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-gray-600 mt-1">
              {selectedDate ? `Lịch thi ngày ${formatDate(selectedDate)}` : `${exams.length} lịch thi`}
            </p>
          </div>
          <Link
            to="/exams/create"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tạo lịch thi
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="font-medium text-gray-700">Chọn ngày:</label>
            <select
              value={selectedDate}
              onChange={handleDateChange}
              disabled={loadingDates}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="">Tất cả ngày</option>
              {dates.map((date) => (
                <option key={date} value={formatDateForSelect(date)}>
                  {formatDate(date)}
                </option>
              ))}
            </select>
            {selectedDate && (
              <button
                onClick={() => {
                  setSelectedDate('');
                  fetchExams();
                }}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Facebook</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điện thoại</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ca thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã support</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thanh toán</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Đăng ký</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hoàn thành</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exams.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="px-6 py-12 text-center text-gray-500">
                      <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <p>Chưa có lịch thi nào</p>
                    </td>
                  </tr>
                ) : (
                  exams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{exam.userFullName || '-'}</td>
                      <td className="px-6 py-4 text-sm text-blue-600">
                        {exam.userFacebook ? (
                          <a href={exam.userFacebook} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {exam.userFacebook}
                          </a>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{exam.userPhone || '-'}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{exam.subject}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{formatDate(exam.examDate)}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{exam.slot}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{exam.spcode || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{exam.paymentStatus || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={exam.registrationStatusName} type="registration" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={exam.examCompletionStatusName} type="completion" />
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/exams/edit/${exam.id}`}
                            className="text-indigo-600 hover:text-indigo-900 font-medium"
                          >
                            Sửa
                          </Link>
                          <button
                            onClick={() => handleDelete(exam.id)}
                            className="text-red-600 hover:text-red-900 font-medium"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
