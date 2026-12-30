import { Request, Response } from 'express';
import * as blogsService from './blogs.service';

export async function listPublic(_req: Request, res: Response) {
  const data = await blogsService.listPublicBlogs();
  res.json({ success: true, data });
}

export async function getBySlug(req: Request, res: Response) {
  const data = await blogsService.getPublicBlogBySlug(String(req.params.slug));
  res.json({ success: true, data });
}

export async function listAdmin(_req: Request, res: Response) {
  const data = await blogsService.listAllBlogsAdmin();
  res.json({ success: true, data });
}

export async function create(req: Request, res: Response) {
  const data = await blogsService.createBlog(req.body);
  res.status(201).json({ success: true, data });
}

export async function update(req: Request, res: Response) {
  const data = await blogsService.updateBlog(String(req.params.id), req.body);
  res.json({ success: true, data });
}

export async function remove(req: Request, res: Response) {
  const data = await blogsService.deleteBlog(String(req.params.id));
  res.json({ success: true, data });
}
