import { useState, useEffect } from 'react';
import { useAuth, ROLES } from '../context/AuthContext';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { Link } from 'react-router-dom';
import { examService } from '../services/api';

export default function Dashboard() {
  const { user, isAdmin, isSupporter, isUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentExams, setRecentExams] = useState([]);
  const [pendingExams, setPendingExams] = useState([]);
  const [myExams, setMyExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      if (isAdmin() || isSupporter()) {
        const [allExams, pending] = await Promise.all([
          examService.getAll(),
          examService.getPending(),
        ]);

        if (allExams.success) {
          setRecentExams(allExams.data.slice(0, 5));
          setStats({
            total: allExams.data.length,
            pending: pending.data?.length || 0,
            approved: allExams.data.filter(e => e.registrationStatusName?.toLowerCase().includes('duyet')).length,
            completed: allExams.data.filter(e => e.examCompletionStatusName?.toLowerCase().includes('hoan thanh')).length,
          });
        }
        if (pending.success) {
          setPendingExams(pending.data || []);
        }
      } else if (isUser()) {
        const history = await examService.getMyHistory();
        if (history.success) {
          setMyExams(history.data || []);
          setStats({
            total: history.data?.length || 0,
            pending: history.data?.filter(e => e.registrationStatusName?.toLowerCase().includes('cho')).length || 0,
            approved: history.data?.filter(e => e.registrationStatusName?.toLowerCase().includes('duyet')).length || 0,
            completed: history.data?.filter(e => e.examCompletionStatusName?.toLowerCase().includes('hoan thanh')).length || 0,
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Chào mừng, {user?.fullName || user?.username}!
          </h1>
          <p className="text-gray-600 mt-1">
            Đây là trang quản lý lịch thi của bạn
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng số lịch thi</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.total || 0}</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đang chờ duyệt</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">{stats?.pending || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã duyệt</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats?.approved || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Hoàn thành</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{stats?.completed || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {(isAdmin() || isSupporter()) && pendingExams.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Lịch thi chờ duyệt</h2>
                <Link to="/pending" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                  Xem tất cả
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khách</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Môn học</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày thi</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ca</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingExams.slice(0, 5).map((exam) => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{exam.userFullName || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{exam.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(exam.examDate)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{exam.slot}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={exam.registrationStatusName} type="registration" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {isUser() ? 'Lịch sử của tôi' : 'Lịch thi gần đây'}
              </h2>
              {isUser() && (
                <Link to="/my-exams" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                  Xem tất cả
                </Link>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {isUser() ? 'Supporter' : 'Khách'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Môn học</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ca</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái đăng ký</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái hoàn thành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(isUser() ? myExams : recentExams).length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      Chưa có lịch thi nào
                    </td>
                  </tr>
                ) : (
                  (isUser() ? myExams : recentExams).map((exam) => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {isUser() ? (exam.supporterFullName || '-') : (exam.userFullName || '-')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{exam.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(exam.examDate)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{exam.slot}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={exam.registrationStatusName} type="registration" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={exam.examCompletionStatusName} type="completion" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {isUser() && (
          <div className="flex justify-center">
            <Link
              to="/exams/create"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tạo lịch thi mới
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
