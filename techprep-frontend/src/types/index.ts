// API Request Types
export interface LoginRequest {
  userAccount: string;
  userPassword: string;
}

export interface RegisterRequest {
  userAccount: string;
  userPassword: string;
  checkPassword: string;
}

export interface PageRequest {
  current: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: string;
}

export interface UserQueryRequest extends PageRequest {
  id?: number;
  userName?: string;
  userRole?: string;
}

export interface QuestionBankQueryRequest extends PageRequest {
  id?: number;
  title?: string;
  searchText?: string;
  needQueryQuestionList?: boolean;
}

export interface QuestionQueryRequest extends PageRequest {
  id?: number;
  title?: string;
  content?: string;
  tags?: string[];
  searchText?: string;
  questionBankId?: number;
}

export interface UserAddRequest {
  userAccount: string;
  userName?: string;
  userAvatar?: string;
  userProfile?: string;
  userRole?: string;
}

export interface UserUpdateRequest extends UserAddRequest {
  id: number;
}

export interface QuestionBankAddRequest {
  title: string;
  description?: string;
  picture?: string;
}

export interface QuestionBankUpdateRequest extends QuestionBankAddRequest {
  id: number;
}

export interface QuestionAddRequest {
  title: string;
  content: string;
  tags?: string[];
  answer?: string;
}

export interface QuestionUpdateRequest extends QuestionAddRequest {
  id: number;
}

export interface DeleteRequest {
  id: number;
}

// API Response Types
export interface BaseResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface PageResponse<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// Entity Types
export interface User {
  id: number;
  userAccount: string;
  userName?: string;
  userAvatar?: string;
  userProfile?: string;
  userRole: string;
  createTime: string;
  updateTime: string;
}

export interface QuestionBank {
  id: number;
  title: string;
  description?: string;
  picture?: string;
  userId: number;
  createTime: string;
  updateTime: string;
  user?: User;
}

export interface Question {
  id: number;
  title: string;
  content: string;
  tags?: string;
  answer?: string;
  userId: number;
  createTime: string;
  updateTime: string;
  tagList?: string[];
  user?: User;
}

export interface QuestionBankVO extends QuestionBank {
  questionPage?: PageResponse<Question>;
}

// Constants
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  BAN: 'ban'
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];
