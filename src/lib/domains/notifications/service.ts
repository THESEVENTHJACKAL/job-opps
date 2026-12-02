import { notificationRepository } from "@/lib/repositories/memory";

export const notificationService = {
  async create(userId: string, type: string, title: string, body: string) {
    return notificationRepository.create({ userId, type, title, body });
  },

  listForUser(userId: string) {
    return notificationRepository.listForUser(userId);
  },

  markRead(id: string, userId: string) {
    return notificationRepository.markRead(id, userId);
  },
};
