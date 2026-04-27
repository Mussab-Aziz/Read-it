import { Request, Response } from 'express';
import { FriendshipService } from '../../application/services/FriendshipService';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import pool from '../../../../shared/database/config';

export class FriendshipController {
  private service: FriendshipService;
  private notificationService: NotificationService;

  constructor() {
    this.service = new FriendshipService();
    this.notificationService = new NotificationService();
  }

  sendRequest = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { userId } = req.params;
      const friendship = await this.service.sendRequest(currentUserId, userId);

      // Notify recipient
      try {
        const userResult = await pool.query('SELECT name FROM users WHERE user_id = $1', [currentUserId]);
        const requesterName = userResult.rows[0]?.name || 'Someone';
        await this.notificationService.createFriendRequestNotification(userId, requesterName, currentUserId);
      } catch (_) { /* non-critical */ }

      res.status(201).json({ status: 'success', data: friendship });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  acceptRequest = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { friendshipId } = req.params;

      // Get friendship before accepting so we can find the requester
      const friendshipResult = await pool.query(
        'SELECT requester_id FROM friendships WHERE friendship_id = $1',
        [friendshipId]
      );
      const requesterId = friendshipResult.rows[0]?.requester_id;

      await this.service.acceptRequest(friendshipId, currentUserId);

      // Notify the original requester
      if (requesterId) {
        try {
          const userResult = await pool.query('SELECT name FROM users WHERE user_id = $1', [currentUserId]);
          const accepterName = userResult.rows[0]?.name || 'Someone';
          await this.notificationService.createFriendRequestAcceptedNotification(requesterId, accepterName, currentUserId);
        } catch (_) { /* non-critical */ }
      }

      res.status(200).json({ status: 'success', message: 'Friend request accepted' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  rejectRequest = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { friendshipId } = req.params;
      await this.service.rejectRequest(friendshipId, currentUserId);
      res.status(200).json({ status: 'success', message: 'Friend request rejected' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  removeFriend = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { friendshipId } = req.params;
      await this.service.removeFriend(friendshipId, currentUserId);
      res.status(200).json({ status: 'success', message: 'Friend removed' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getFriends = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const friends = await this.service.getFriends(currentUserId);
      res.status(200).json({ status: 'success', data: friends });
    } catch (error: any) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getPendingRequests = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const requests = await this.service.getPendingRequests(currentUserId);
      res.status(200).json({ status: 'success', data: requests });
    } catch (error: any) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getSentRequests = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const requests = await this.service.getSentRequests(currentUserId);
      res.status(200).json({ status: 'success', data: requests });
    } catch (error: any) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  searchUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const currentUserId = (req as any).user?.userId;
      if (!currentUserId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        res.status(400).json({ error: 'Search query is required' });
        return;
      }

      const users = await this.service.searchUsers(q, currentUserId);
      res.status(200).json({ status: 'success', data: users });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
