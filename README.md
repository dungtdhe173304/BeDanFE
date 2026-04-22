# Quan ly Lich Thi - Frontend

Ung dung React cho he thong quan ly dang ky lich thi.

## Cau truc du an

```
frontend/
├── src/
│   ├── components/      # Cac component co the reuse
│   │   ├── Alert.jsx
│   │   ├── Layout.jsx
│   │   ├── Loading.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── StatusBadge.jsx
│   ├── context/         # React Context
│   │   └── AuthContext.jsx
│   ├── hooks/          # Custom hooks
│   │   └── useAuth.js
│   ├── pages/          # Cac trang chinh
│   │   ├── Dashboard.jsx
│   │   ├── EditExam.jsx
│   │   ├── ExamForm.jsx
│   │   ├── ExamList.jsx
│   │   ├── Login.jsx
│   │   ├── MyExams.jsx
│   │   ├── PendingExams.jsx
│   │   └── Register.jsx
│   ├── services/       # API service
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Cai dat

```bash
cd frontend
npm install
```

## Chay ung dung

```bash
npm run dev
```

Ung dung se chay tai http://localhost:5173

## Tinh nang

### Phan quyen

- **Admin**: Xem tat ca lich thi, sua, xoa, duyet lich
- **Supporter**: Xem lich thi cho duyet, duyet va danh dau hoan thanh
- **User**: Tao lich thi moi, xem lich su cua minh

### API Endpoints

Backend API chay tai http://localhost:5000

#### Auth
- POST /Auth/register
- POST /Auth/login
- GET /Auth/me

#### Exams
- GET /Exams - Tat ca lich thi
- POST /Exams - Tao lich thi moi
- GET /Exams/{id} - Chi tiet lich thi
- PUT /Exams/{id} - Cap nhat lich thi
- DELETE /Exams/{id} - Xoa lich thi
- GET /Exams/history/me - Lich su cua toi
- GET /Exams/pending - Lich thi cho duyet
- PUT /Exams/{id}/approve - Duyet lich thi
- PUT /Exams/{id}/complete - Danh dau hoan thanh

## Cong nghe su dung

- React 19
- Vite
- React Router DOM 7
- Axios
- TailwindCSS 3
