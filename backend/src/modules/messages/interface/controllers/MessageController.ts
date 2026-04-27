import { Request, Response } from 'express';
import { MessageService } from '../../application/MessageService';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import pool from '../../../../shared/database/config';

const messageService = new MessageService();
const notificationService = new NotificationService();

export class MessageController {
  
  static async getConversations(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Provided by auth middleware
      const conversations = await messageService.getConversations(userId);
      res.status(200).json({ success: true, data: conversations });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getConversationId(req: Request, res: Response): Promise<void> {
    try {
      const userId1 = (req as any).user.userId;
      const userId2 = req.params.userId;
      
      const conversationId = await messageService.startOrGetConversation(userId1, userId2);
      res.status(200).json({ success: true, data: { conversationId } });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getMessages(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const conversationId = req.params.conversationId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const messages = await messageService.getMessages(conversationId, userId, limit, offset);
      res.status(200).json({ success: true, data: messages });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const senderId = (req as any).user.userId;
      const conversationId = req.params.conversationId;
      const { content } = req.body;
      
      const message = await messageService.sendMessage(conversationId, senderId, content);

      // Notify recipient (non-critical)
      try {
        const recipientResult = await pool.query(
          'SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id != $2',
          [conversationId, senderId]
        );
        const recipientId = recipientResult.rows[0]?.user_id;
        if (recipientId) {
          const senderResult = await pool.query('SELECT name FROM users WHERE user_id = $1', [senderId]);
          const senderName = senderResult.rows[0]?.name || 'Someone';
          await notificationService.createMessageNotification(recipientId, senderName, senderId);
        }
      } catch (_) { /* non-critical */ }

      res.status(201).json({ success: true, data: message });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async searchUsersToChat(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const query = req.query.q as string;
      
      const users = await messageService.searchUsersToChat(query, userId);
      res.status(200).json({ success: true, data: users });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getSuggestedUsers(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      console.log('Fetching suggested users for userId:', userId);
      const users = await messageService.getSuggestedUsers(userId);
      console.log(`Found ${users.length} suggested users`);
      res.status(200).json({ success: true, data: users });
    } catch (error: any) {
      console.error('Error fetching suggested users:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMessageRequests(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const requests = await messageService.getMessageRequests(userId);
      res.status(200).json({ success: true, data: requests });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async acceptMessageRequest(req: Request, res: Response): Promise<void> {
    try {
      const { requestId } = req.params;
      await messageService.acceptMessageRequest(requestId);
      res.status(200).json({ success: true, message: 'Message request accepted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async rejectMessageRequest(req: Request, res: Response): Promise<void> {
    try {
      const { requestId } = req.params;
      await messageService.rejectMessageRequest(requestId);
      res.status(200).json({ success: true, message: 'Message request rejected' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
