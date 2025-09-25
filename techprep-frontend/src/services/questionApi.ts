import api from './api';

export const questionApi = {
  // Public APIs
  getQuestionList: (params: any): Promise<any> => {
    return api.post('/question/list/page/vo', params).then(res => res.data);
  },

  getQuestionById: (id: number): Promise<any> => {
    return api.get(`/question/get/vo?id=${id}`).then(res => res.data);
  },

  // Admin APIs
  getQuestionListForAdmin: (params: any): Promise<any> => {
    return api.post('/question/list/page', params).then(res => res.data);
  },

  addQuestion: (data: any): Promise<any> => {
    return api.post('/question/add', data).then(res => res.data);
  },

  updateQuestion: (data: any): Promise<any> => {
    return api.post('/question/update', data).then(res => res.data);
  },

  deleteQuestion: (data: any): Promise<any> => {
    return api.post('/question/delete', data).then(res => res.data);
  },
};
