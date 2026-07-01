import api from './axios'

export const authApi = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  me: () => api.get('/auth/me/'),
}

export const profileApi = {
  get: () => api.get('/profile/'),
  uploadResume: (file) => {
    const form = new FormData()
    form.append('resume', file)
    return api.post('/resume/upload/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const interviewApi = {
  start: (data) => api.post('/interview/start/', data),
  getQuestion: (interviewId, number) =>
    api.get('/interview/question/', { params: { interview_id: interviewId, number } }),
  submitAnswer: (formData) =>
    api.post('/interview/submit-answer/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000, // video processing can take a while
    }),
  skipQuestion: (data) => api.post('/interview/skip/', data),
  cancel: (interviewId) => api.post('/interview/cancel/', { interview_id: interviewId }),
  getResult: (interviewId) =>
    api.get('/interview/result/', { params: { interview_id: interviewId } }),
  getDetail: (interviewId) => api.get(`/interview/${interviewId}/`),
}

export const analyticsApi = {
  history: () => api.get('/history/'),
}
