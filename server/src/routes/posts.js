import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as postsController from '../controllers/posts.controller.js';

export const posts = Router();
posts.use(requireAuth);

posts.get('/', postsController.feed);
posts.post('/', postsController.create);
posts.put('/:id', postsController.update);
posts.delete('/:id', postsController.remove);
posts.post('/:id/like', postsController.react);
posts.post('/:id/repost', postsController.repost);
posts.delete('/:id/repost', postsController.undoRepost);
posts.post('/:id/vote', postsController.vote);
posts.get('/:id/comments', postsController.comments);
posts.post('/:id/comments', postsController.addComment);
posts.post('/:id/comments/:commentId/like', postsController.likeComment);
posts.delete('/:id/comments/:commentId', postsController.deleteComment);
