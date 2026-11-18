import { PushNotification } from '../types';

export const INITIAL_PUSH_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'push-1',
    title: 'Daily Inspiration',
    message: 'Success is not a good teacher failure makes you humble and resilient.',
    type: 'breaking',
    timestamp: 'Just now',
    isPriority: true,
    linkView: 'home',
    category: 'Inspiration',
  },
];
