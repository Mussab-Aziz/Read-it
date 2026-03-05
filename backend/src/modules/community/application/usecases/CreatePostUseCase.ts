import { ICommunityRepository } from '../../domain/repositories/ICommunityRepository';
import { CommunityPost, CreatePostDTO } from '../../domain/entities/Community';
import { ValidationError, NotFoundError, UnauthorizedError } from '../../../../shared/utils/AppError';

export class CreatePostUseCase {
  constructor(private communityRepository: ICommunityRepository) {}

  async execute(data: CreatePostDTO): Promise<CommunityPost> {
    this.validateInput(data);

    // Verify community exists and is active
    const community = await this.communityRepository.findById(data.community_id);
    if (!community || !community.is_active) {
      throw new NotFoundError('Community not found');
    }

    // Verify user is a member of the community
    const member = await this.communityRepository.getMember(data.community_id, data.user_id);
    if (!member) {
      throw new UnauthorizedError('You must be a member of this community to post');
    }

    return this.communityRepository.createPost(data);
  }

  private validateInput(data: CreatePostDTO): void {
    if (!data.title || data.title.trim().length === 0) {
      throw new ValidationError('Post title is required');
    }

    if (data.title.length > 255) {
      throw new ValidationError('Post title must be 255 characters or less');
    }

    if (!data.body || data.body.trim().length === 0) {
      throw new ValidationError('Post body is required');
    }

    if (data.body.length > 5000) {
      throw new ValidationError('Post body must be 5000 characters or less');
    }
  }
}
