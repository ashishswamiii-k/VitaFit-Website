import { Router } from 'express';
import { prisma } from '../utilities/prisma.js';

export const catalogRouter = Router();

catalogRouter.get('/settings', async (_req, res) => {
  const settings = await prisma.websiteSetting.findUnique({ where: { id: 1 } });
  res.json({ settings });
});

catalogRouter.get('/products', async (req, res) => {
  const includeArchived = req.query.includeArchived === 'true' && req.currentUser?.role === 'admin';
  const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';
  const demoFilter = req.query.demo;

  const products = await prisma.product.findMany({
    where: {
      ...(includeArchived ? {} : { status: { not: 'archived' } }),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(demoFilter === 'true' ? { isDemoRecord: true } : demoFilter === 'false' ? { isDemoRecord: false } : {}),
    },
    include: {
      variants: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        include: { inventory: true },
      },
      images: { orderBy: { sortOrder: 'asc' } },
      ingredients: {
        orderBy: { displayOrder: 'asc' },
        include: { ingredient: true },
      },
    },
    orderBy: [{ isDemoRecord: 'asc' }, { createdAt: 'asc' }],
  });

  const filtered = search
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search) ||
          p.ingredients.some(
            (pi) =>
              pi.ingredient.traditionalName.toLowerCase().includes(search) ||
              pi.ingredient.commonName.toLowerCase().includes(search)
          )
      )
    : products;

  res.json({ products: filtered });
});

catalogRouter.get('/products/:slug', async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: {
      variants: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        include: { inventory: true },
      },
      images: { orderBy: { sortOrder: 'asc' } },
      ingredients: {
        orderBy: { displayOrder: 'asc' },
        include: { ingredient: true },
      },
    },
  });

  if (!product || (product.status === 'archived' && req.currentUser?.role !== 'admin')) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const approvedReviews = await prisma.review.findMany({
    where: { productId: product.id, moderationStatus: 'approved', consentPublic: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ product, reviews: approvedReviews });
});

catalogRouter.get('/ingredients', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const variant = typeof req.query.variant === 'string' ? req.query.variant : '';

  const ingredients = await prisma.ingredient.findMany({
    include: {
      products: {
        include: {
          product: { select: { id: true, slug: true, name: true, isDemoRecord: true } },
        },
      },
    },
    orderBy: { traditionalName: 'asc' },
  });

  const filtered = ingredients.filter((ing) => {
    const matchesVariant =
      !variant ||
      variant === 'all' ||
      ing.products.some((p) => p.product.slug === variant);
    const matchesSearch =
      !q ||
      ing.traditionalName.toLowerCase().includes(q) ||
      ing.commonName.toLowerCase().includes(q) ||
      (ing.botanicalName ?? '').toLowerCase().includes(q) ||
      ing.category.toLowerCase().includes(q);
    return matchesVariant && matchesSearch;
  });

  res.json({ ingredients: filtered });
});

catalogRouter.get('/journal', async (_req, res) => {
  const posts = await prisma.journalPost.findMany({
    where: { status: 'published' },
    orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
  });
  res.json({ posts });
});

catalogRouter.get('/journal/:slug', async (req, res) => {
  const post = await prisma.journalPost.findUnique({ where: { slug: req.params.slug } });
  if (!post || (post.status !== 'published' && req.currentUser?.role !== 'admin')) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ post });
});
