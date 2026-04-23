import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { ErrorAlert, SuccessAlert } from '../components/Alert';
import { examService } from '../services/api';

export default function PendingExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [registrationStatuses, setRegistrationStatuses] = useState([]);
  const [completionStatuses, setCompletionStatuses] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [actionType, setActionType] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingRes, regStatusRes, compStatusRes] = await Promise.all([
        examService.getPending(),
        examService.getRegistrationStatuses(),
        examService.getCompletionStatuses(),
      ]);

      if (pendingRes.success) {
        setExams(pendingRes.data || []);
      } else {
        setError(pendingRes.message || 'Không thể tải dữ liệu');
      }

      if (regStatusRes.success) {
        setRegistrationStatuses(regStatusRes.data || []);
      }

      if (compStatusRes.success) {
        setCompletionStatuses(compStatusRes.data || []);
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleApprove = async (examId, statusId) => {
    try {
      const response = await examService.approve(examId, statusId);
      if (response.success) {
        setSuccessMessage('Cập nhật trạng thái duyệt thành công!');
        setSelectedExam(null);
        setActionType(null);
        fetchData();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Cập nhật thất bại');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi cập nhật');
    }
  };

  const handleComplete = async (examId, statusId) => {
    try {
      const response = await examService.complete(examId, statusId);
      if (response.success) {
        setSuccessMessage('Cập nhật trạng thái hoàn thành thành công!');
        setSelectedExam(null);
        setActionType(null);
        fetchData();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Cập nhật thất bại');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi cập nhật');
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lịch thi chờ duyệt</h1>
          <p className="text-gray-600 mt-1">
            {exams.length} lịch thi đang chờ xử lý
          </p>
        </div>

        {error && <ErrorAlert message={error} onClose={() => setError('')} />}
        {successMessage && <SuccessAlert message={successMessage} />}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supporter</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khách</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Facebook</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điện thoại</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Môn học</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ca thi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exams.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center text-gray-500">
                      <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p>Không có lịch thi nào đang chờ duyệt</p>
                    </td>
                  </tr>
                ) : (
                  exams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{exam.supporterFullName || '-'}</td>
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
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <StatusBadge status={exam.registrationStatusName} type="registration" />
                          <StatusBadge status={exam.examCompletionStatusName} type="completion" />
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => {
                              setSelectedExam(exam);
                              setActionType('approve');
                            }}
                            className="text-indigo-600 hover:text-indigo-900 font-medium text-left"
                          >
                            Duyệt
                          </button>
                          <button
                            onClick={() => {
                              setSelectedExam(exam);
                              setActionType('complete');
                            }}
                            className="text-green-600 hover:text-green-900 font-medium text-left"
                          >
                            Hoàn thành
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

        {selectedExam && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {actionType === 'approve' ? 'Duyệt lịch thi' : 'Cập nhật hoàn thành'}
              </h3>
              <p className="text-gray-600 mb-4">
                <strong>{selectedExam.subject}</strong> - {formatDate(selectedExam.examDate)} - {selectedExam.slot}
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {actionType === 'approve' ? 'Trạng thái đăng ký' : 'Trạng thái hoàn thành'}
                </label>
                <select
                  id="statusSelect"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Chọn trạng thái</option>
                  {actionType === 'approve'
                    ? registrationStatuses.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.name}
                        </option>
                      ))
                    : completionStatuses.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.name}
                        </option>
                      ))
                  }
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedExam(null);
                    setActionType(null);
                  }}
                  className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={() => {
                    const select = document.getElementById('statusSelect');
                    const statusId = parseInt(select.value);
                    if (!statusId) {
                      alert('Vui lòng chọn trạng thái');
                      return;
                    }
                    if (actionType === 'approve') {
                      handleApprove(selectedExam.id, statusId);
                    } else {
                      handleComplete(selectedExam.id, statusId);
                    }
                  }}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
