import api from './api';

export const questionBankApi = {
  // Public APIs
  getQuestionBankList: (params: any): Promise<any> => {
    return api.post('/questionBank/list/page/vo', params).then(res => res.data);
  },

  getQuestionBankById: (id: number, needQueryQuestionList = false): Promise<any> => {
    const params: any = { id, needQueryQuestionList };
    // When fetching question list, use larger page size to get all questions
    if (needQueryQuestionList) {
      params.pageSize = 1000;
      params.current = 1;
    }
    return api.get('/questionBank/get/vo', {
      params
    }).then(res => res.data);
  },

  // Admin APIs
  getQuestionBankListForAdmin: (params: any): Promise<any> => {
    return api.post('/questionBank/list/page', params).then(res => res.data);
  },

  addQuestionBank: (data: any): Promise<any> => {
    return api.post('/questionBank/add', data).then(res => res.data);
  },

  updateQuestionBank: (data: any): Promise<any> => {
    return api.post('/questionBank/update', data).then(res => res.data);
  },

  deleteQuestionBank: (data: any): Promise<any> => {
    return api.post('/questionBank/delete', data).then(res => res.data);
  },
};
