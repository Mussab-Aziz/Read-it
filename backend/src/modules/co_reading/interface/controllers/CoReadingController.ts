import { Request, Response } from 'express';
import { CoReadingService } from '../../application/services/CoReadingService';
import {
  CreateSessionDTO,
  UpdateSessionStatusDTO,
  UpdateParticipantLocationDTO,
  CreateNoteDTO,
  CoReadingProgress,
} from '../../domain/entities/CoReadingSession';

export class CoReadingController {
  private service: CoReadingService;

  constructor() {
    this.service = new CoReadingService();
  }

  createSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_name, book_id, participant_ids } = req.body;

      if (!session_name || !book_id || !Array.isArray(participant_ids)) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      const data: CreateSessionDTO = {
        session_name,
        book_id,
        creator_id: user_id,
        participant_ids,
      };

      const session = await this.service.createSession(data);
      res.status(201).json(session);
    } catch (error: any) {
      console.error('Error creating co-reading session:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  };

  getSessionById = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;

      const session = await this.service.getSessionById(session_id, user_id);
      res.status(200).json(session);
    } catch (error: any) {
      console.error('Error fetching session:', error);
      
      if (error.message === 'Session not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      
      if (error.message === 'User is not a participant in this session') {
        res.status(403).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getUserActiveSessions = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const sessions = await this.service.getUserActiveSessions(user_id);
      res.status(200).json(sessions);
    } catch (error: any) {
      console.error('Error fetching active sessions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getUserCompletedSessions = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const sessions = await this.service.getUserCompletedSessions(user_id);
      res.status(200).json(sessions);
    } catch (error: any) {
      console.error('Error fetching completed sessions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateSessionStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const { status } = req.body;

      if (!status || !['active', 'paused', 'completed'].includes(status)) {
        res.status(400).json({ error: 'Invalid status' });
        return;
      }

      const data: UpdateSessionStatusDTO = { session_id, status };
      await this.service.updateSessionStatus(data, user_id);
      
      res.status(200).json({ message: 'Session status updated successfully' });
    } catch (error: any) {
      console.error('Error updating session status:', error);
      
      if (error.message.includes('Only the session creator')) {
        res.status(403).json({ error: error.message });
        return;
      }
      
      if (error.message.includes('Cannot transition')) {
        res.status(400).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  deleteSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;

      await this.service.deleteSession(session_id, user_id);
      res.status(200).json({ message: 'Session deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting session:', error);
      
      if (error.message.includes('Only the session creator')) {
        res.status(403).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  addParticipants = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const { user_ids } = req.body;

      if (!Array.isArray(user_ids) || user_ids.length === 0) {
        res.status(400).json({ error: 'Invalid user_ids' });
        return;
      }

      await this.service.addParticipants(session_id, user_ids, user_id);
      res.status(200).json({ message: 'Participants added successfully' });
    } catch (error: any) {
      console.error('Error adding participants:', error);
      
      if (error.message.includes('Only the session creator')) {
        res.status(403).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  leaveSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;

      await this.service.leaveSession(session_id, user_id);
      res.status(200).json({ message: 'Left session successfully' });
    } catch (error: any) {
      console.error('Error leaving session:', error);
      
      if (error.message.includes('creator cannot leave')) {
        res.status(400).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getSessionParticipants = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;

      const participants = await this.service.getSessionParticipants(session_id, user_id);
      res.status(200).json(participants);
    } catch (error: any) {
      console.error('Error fetching participants:', error);
      
      if (error.message === 'User is not a participant in this session') {
        res.status(403).json({ error: error.message });
        return;
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateParticipantLocation = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const { current_chapter, current_page } = req.body;

      if (current_chapter === undefined || current_page === undefined) {
        res.status(400).json({ error: 'Missing current_chapter or current_page' });
        return;
      }

      const data: UpdateParticipantLocationDTO = {
        session_id,
        user_id,
        current_chapter,
        current_page,
      };

      await this.service.updateParticipantLocation(data);
      res.status(200).json({ message: 'Location updated successfully' });
    } catch (error: any) {
      console.error('Error updating participant location:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  recordProgress = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const { chapter_number, page_number, reading_time_seconds } = req.body;

      if (chapter_number === undefined || page_number === undefined || reading_time_seconds === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      const progress: Partial<CoReadingProgress> = {
        session_id,
        user_id,
        chapter_number,
        page_number,
        reading_time_seconds,
      };

      await this.service.recordProgress(progress as CoReadingProgress);

      res.status(201).json({ message: 'Progress recorded successfully' });
    } catch (error: any) {
      console.error('Error recording progress:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getUserProgressInSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;

      const progress = await this.service.getUserProgressInSession(session_id, user_id);
      res.status(200).json(progress);
    } catch (error: any) {
      console.error('Error fetching user progress:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  createNote = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const { chapter_number, page_number, note_text, note_type, is_shared } = req.body;

      if (!note_text || !note_type) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      const data: CreateNoteDTO = {
        session_id,
        user_id,
        chapter_number,
        page_number,
        note_text,
        note_type,
        is_shared: is_shared ?? false,
      };

      const note = await this.service.createNote(data);
      res.status(201).json(note);
    } catch (error: any) {
      console.error('Error creating note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getSessionNotes = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { session_id } = req.params;
      const chapter_number = req.query.chapter_number 
        ? parseInt(req.query.chapter_number as string) 
        : undefined;

      const notes = await this.service.getSessionNotes(session_id, user_id, chapter_number);
      res.status(200).json(notes);
    } catch (error: any) {
      console.error('Error fetching notes:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  deleteNote = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      
      if (!user_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { note_id } = req.params;

      await this.service.deleteNote(note_id, user_id);
      res.status(200).json({ message: 'Note deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getPendingInvitations = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      if (!user_id) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const invitations = await this.service.getPendingInvitations(user_id);
      res.status(200).json({ data: invitations });
    } catch (error: any) {
      console.error('Error fetching invitations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  acceptInvitation = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      if (!user_id) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { invitation_id } = req.params;
      const session_id = await this.service.acceptInvitation(invitation_id, user_id);
      res.status(200).json({ message: 'Invitation accepted', session_id });
    } catch (error: any) {
      console.error('Error accepting invitation:', error);
      if (error.message === 'Invitation not found') { res.status(404).json({ error: error.message }); return; }
      if (error.message.includes('Not authorized') || error.message.includes('no longer pending')) {
        res.status(400).json({ error: error.message }); return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  declineInvitation = async (req: Request, res: Response): Promise<void> => {
    try {
      const user_id = (req as any).user?.userId;
      if (!user_id) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { invitation_id } = req.params;
      await this.service.declineInvitation(invitation_id, user_id);
      res.status(200).json({ message: 'Invitation declined' });
    } catch (error: any) {
      console.error('Error declining invitation:', error);
      if (error.message === 'Invitation not found') { res.status(404).json({ error: error.message }); return; }
      if (error.message.includes('Not authorized') || error.message.includes('no longer pending')) {
        res.status(400).json({ error: error.message }); return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
