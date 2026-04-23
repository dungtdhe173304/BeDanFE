import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService, userService } from '../services/api';
import Layout from '../components/Layout';
import { ErrorAlert } from '../components/Alert';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';

export default function EditExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    try {
      setLoading(true);
      const response = await examService.getById(id);
      
      if (response.success) {
        setExam(response.data);
      } else {
        setError(response.message || 'Không tìm thấy lịch thi');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <ErrorAlert message={error} />
          <button
            onClick={() => navigate(-1)}
            className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Quay lại
          </button>
        </div>
      </Layout>
    );
  }

  return <ExamEditForm exam={exam} />;
}

function ExamEditForm({ exam }) {
  const navigate = useNavigate();
  const { isAdmin, isSupporter } = useAuth();
  const canManagePayment = isAdmin() || isSupporter();
  const [formData, setFormData] = useState({
    supporterId: exam?.supporterId || 0,
    subject: exam?.subject || '',
    examDate: exam?.examDate || '',
    slot: exam?.slot || '',
    spcode: exam?.spcode || '',
    paymentStatus: exam?.paymentStatus || '',
    contactInfo: exam?.contactInfo || '',
  });
  const [supporters, setSupporters] = useState([]);
  const [loadingSupporters, setLoadingSupporters] = useState(true);
  const [errors, setErrors] = useState({});
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchSupporters();
  }, []);

  const fetchSupporters = async () => {
    try {
      setLoadingSupporters(true);
      const response = await userService.getSupporters();
      if (response.success) {
        setSupporters(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching supporters:', err);
    } finally {
      setLoadingSupporters(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'supporterId' ? parseInt(value) || 0 : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.supporterId) {
      newErrors.supporterId = 'Vui lòng chọn người hỗ trợ';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Tên môn học là bắt buộc';
    }

    if (!formData.examDate) {
      newErrors.examDate = 'Ngày thi là bắt buộc';
    }

    if (!formData.slot.trim()) {
      newErrors.slot = 'Ca thi là bắt buộc';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlertMessage('');

    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await examService.update(exam.id, formData);

      if (result.success) {
        setAlertType('success');
        setAlertMessage('Cập nhật lịch thi thành công!');
        setTimeout(() => {
          navigate('/exams');
        }, 1500);
      } else {
        setAlertType('error');
        setAlertMessage(result.message || 'Cập nhật thất bại');
      }
    } catch (err) {
      setAlertType('error');
      setAlertMessage('Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Loading fullScreen text="Đang xử lý..." />;
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Sửa lịch thi</h1>
          <p className="text-gray-600 mt-1">Cập nhật thông tin lịch thi</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {alertMessage && (
            alertType === 'success' ? (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
                {alertMessage}
              </div>
            ) : (
              <ErrorAlert message={alertMessage} />
            )
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="supporterId" className="block text-sm font-medium text-gray-700 mb-1.5">
                Chọn người hỗ trợ <span className="text-red-500">*</span>
              </label>
              <select
                id="supporterId"
                name="supporterId"
                value={formData.supporterId}
                onChange={handleChange}
                disabled={loadingSupporters}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${
                  errors.supporterId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value={0}>
                  {loadingSupporters ? 'Đang tải...' : '-- Chọn Supporter --'}
                </option>
                {supporters.map((supporter) => (
                  <option key={supporter.id} value={supporter.id}>
                    {supporter.fullName} ({supporter.roleName})
                  </option>
                ))}
              </select>
              {errors.supporterId && (
                <p className="mt-1 text-sm text-red-500">{errors.supporterId}</p>
              )}
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1.5">
                Môn học <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${
                  errors.subject ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ví dụ: Toán cao cấp, Vật lý đại cương..."
              />
              {errors.subject && (
                <p className="mt-1 text-sm text-red-500">{errors.subject}</p>
              )}
            </div>

            <div>
              <label htmlFor="examDate" className="block text-sm font-medium text-gray-700 mb-1.5">
                Ngày thi <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="examDate"
                name="examDate"
                value={formData.examDate}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${
                  errors.examDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.examDate && (
                <p className="mt-1 text-sm text-red-500">{errors.examDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="slot" className="block text-sm font-medium text-gray-700 mb-1.5">
                Ca thi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="slot"
                name="slot"
                value={formData.slot}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${
                  errors.slot ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="VD: 7h30-9h00, 12h50-13h00,..."
              />
              {errors.slot && (
                <p className="mt-1 text-sm text-red-500">{errors.slot}</p>
              )}
            </div>

            <div>
              <label htmlFor="spcode" className="block text-sm font-medium text-gray-700 mb-1.5">
                Mã support
              </label>
              <input
                type="text"
                id="spcode"
                name="spcode"
                value={formData.spcode}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Nhập mã support..."
              />
            </div>

            {canManagePayment ? (
              <div>
                <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Trạng thái thanh toán
                </label>
                <select
                  id="paymentStatus"
                  name="paymentStatus"
                  value={formData.paymentStatus}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="">Chọn trạng thái</option>
                  <option value="Chua thanh toan">Chưa thanh toán</option>
                  <option value="Da thanh toan">Đã thanh toán</option>
                  <option value="Dang xu ly">Đang xử lý</option>
                </select>
              </div>
            ) : formData.paymentStatus ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Trạng thái thanh toán
                </label>
                <div className="px-4 py-2.5 bg-gray-100 border border-gray-300 rounded-lg text-gray-600">
                  {formData.paymentStatus === 'Da thanh toan' && 'Đã thanh toán'}
                  {formData.paymentStatus === 'Chua thanh toan' && 'Chưa thanh toán'}
                  {formData.paymentStatus === 'Dang xu ly' && 'Đang xử lý'}
                  {!['Da thanh toan', 'Chua thanh toan', 'Dang xu ly'].includes(formData.paymentStatus) && formData.paymentStatus}
                </div>
              </div>
            ) : null}

            <div>
              <label htmlFor="contactInfo" className="block text-sm font-medium text-gray-700 mb-1.5">
                Thông tin liên hệ
              </label>
              <textarea
                id="contactInfo"
                name="contactInfo"
                value={formData.contactInfo}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                placeholder="Số điện thoại, email hoặc thông tin liên hệ khác..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Đang xử lý...' : 'Cập nhật'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
