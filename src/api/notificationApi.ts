import axiosClient from './axiosClient';

export interface NotificationAttachment {
  id: number;
  notification_id: number;
  file_name: string;
  main_key: string;
  main_key_url: string;
  attachment_type: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  scheduled_send_date: string;
  sent_date: string;
  status: number;
  type: number;
  sender_user_id: number;
  created_date: string;
  updated_date: string;
  is_viewed: boolean;
  attachments: NotificationAttachment[];
}

export interface NotificationResponse {
  success: boolean;
  data: NotificationItem[];
  message: string;
}

const notificationApi = {
  // Lấy tất cả thông báo của user hiện tại
  getAllByCurrentUser: () =>
    axiosClient.get<NotificationResponse>('/api/v1/notification/get-all-by-current-user'),
};

export default notificationApi; 