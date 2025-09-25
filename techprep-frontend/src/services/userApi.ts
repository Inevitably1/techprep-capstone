import api from './api';

export const userApi = {
  // User authentication
  login: (data: any): Promise<any> => {
    return api.post('/user/login', data).then(res => res.data);
  },

  register: (data: any): Promise<any> => {
    return api.post('/user/register', data).then(res => res.data);
  },

  logout: (): Promise<any> => {
    return api.post('/user/logout').then(res => res.data);
  },

  getCurrentUser: (): Promise<any> => {
    return api.get('/user/get/login').then(res => res.data);
  },

  // User management (Admin only)
  getUserList: (params: any): Promise<any> => {
    return api.post('/user/list/page', params).then(res => res.data);
  },

  addUser: (data: any): Promise<any> => {
    return api.post('/user/add', data).then(res => res.data);
  },

  updateUser: (data: any): Promise<any> => {
    return api.post('/user/update', data).then(res => res.data);
  },

  deleteUser: (data: any): Promise<any> => {
    return api.post('/user/delete', data).then(res => res.data);
  },

  getUserById: (id: number): Promise<any> => {
    return api.get(`/user/get?id=${id}`).then(res => res.data);
  },
};
