const { prisma } = require('../config/prisma');

async function listStorybooks(req, res) {
  try {
    const items = await prisma.storybook.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json({ success: true, statusCode: 200, data: items });
  } catch (error) {
    console.error('[LIST STORYBOOKS ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to load storybooks.' });
  }
}

async function createStorybook(req, res) {
  try {
    const { title, coverImageUrl, fileUrl, format } = req.body;
    if (!title || !fileUrl) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'title and fileUrl are required.' });
    }
    const item = await prisma.storybook.create({
      data: { title, coverImageUrl: coverImageUrl || null, fileUrl, format: format || null },
    });
    return res.status(201).json({ success: true, statusCode: 201, data: item });
  } catch (error) {
    console.error('[CREATE STORYBOOK ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to create storybook.' });
  }
}

async function deleteStorybook(req, res) {
  try {
    const { id } = req.params;
    await prisma.storybook.delete({ where: { id } });
    return res.status(200).json({ success: true, statusCode: 200, message: 'Storybook deleted.' });
  } catch (error) {
    console.error('[DELETE STORYBOOK ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to delete storybook.' });
  }
}

module.exports = { listStorybooks, createStorybook, deleteStorybook };