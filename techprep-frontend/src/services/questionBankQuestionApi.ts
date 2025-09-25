import api from './api';

export const questionBankQuestionApi = {
  addQuestionToBank: (data: { questionBankId: number; questionId: number }): Promise<any> => {
    return api.post('/questionBankQuestion/add', data).then(res => res.data);
  },

  removeQuestionFromBank: (data: { questionBankId: number; questionId: number }): Promise<any> => {
    return api.post('/questionBankQuestion/remove', data).then(res => res.data);
  },
};