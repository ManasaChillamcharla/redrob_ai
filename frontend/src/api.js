import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const uploadJobText = (body) => api.post('/upload/job/text', body)
export const uploadJobFile = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/upload/job', fd)
}
export const uploadCandidates = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/upload/candidates', fd)
}
export const runRanking = () => api.post('/rank')
export const getRankings = () => api.get('/rankings')
export const getCandidate = (id) => api.get(`/candidate/${id}`)
export const getAnalytics = () => api.get('/analytics')
export const downloadSubmission = () =>
  api.get('/download/submission', { responseType: 'blob' })
