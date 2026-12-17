import prisma from '../config/prisma.js';

// Top-level categories with their children, in the taxonomy's order.
// The full tree is at GET /api/taxonomy.
const ORDER = [{ sortOrder: 'asc' }, { name: 'asc' }];

const list = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: ORDER,
      include: {
        children: { orderBy: ORDER },
      },
      where: {
        parentId: null, // Only fetch top-level categories; children will be included via the 'include' option
      },
    });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export { list };
