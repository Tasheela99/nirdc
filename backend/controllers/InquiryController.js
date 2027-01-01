const mongoose = require('mongoose');
const Inquiry = require('../schemas/InquirySchema');
const logger = require('../utils/LoggerUtil');
const validator = require('validator');

const VALID_STATUSES = ['PENDING', 'REVIEWED', 'RESPONDED'];

const devErrorField = (error) => (
  process.env.NODE_ENV === 'development' ? { error: error.message } : {}
);

const createInquiry = async (req, res) => {
  try {
    const { name, email, subject, message, submissionMethod } = req.body;
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      return res.status(400).json({
        status: false,
        message: 'Name, email, subject, and message are all required fields.'
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      return res.status(400).json({
        status: false,
        message: 'Name, email, subject, and message are all required fields.'
      });
    }

    if (trimmedName.length > 120) {
      return res.status(400).json({ status: false, message: 'Name must not exceed 120 characters.' });
    }

    if (trimmedEmail.length > 254 || !validator.isEmail(trimmedEmail)) {
      return res.status(400).json({
        status: false,
        message: 'A valid email address is required.'
      });
    }

    if (trimmedSubject.length > 200) {
      return res.status(400).json({ status: false, message: 'Subject must not exceed 200 characters.' });
    }

    if (trimmedMessage.length > 5000) {
      return res.status(400).json({ status: false, message: 'Message must not exceed 5000 characters.' });
    }

    const inquiry = new Inquiry({
      name: trimmedName,
      email: trimmedEmail,
      subject: trimmedSubject,
      message: trimmedMessage,
      submissionMethod: submissionMethod === 'EMAIL_CLIENT' ? 'EMAIL_CLIENT' : 'APP'
    });

    await inquiry.save();
    logger.info('New contact inquiry submitted', { id: inquiry._id, email: inquiry.email });

    return res.status(201).json({
      status: true,
      message: 'Inquiry submitted successfully.',
      data: inquiry
    });
  } catch (error) {
    logger.error('Error submitting inquiry:', { error: error.message });
    return res.status(500).json({
      status: false,
      message: 'Failed to submit inquiry.',
      ...devErrorField(error)
    });
  }
};

const getInquiries = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [inquiries, total] = await Promise.all([
      Inquiry.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Inquiry.countDocuments()
    ]);

    return res.status(200).json({
      status: true,
      data: inquiries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching inquiries:', { error: error.message });
    return res.status(500).json({
      status: false,
      message: 'Failed to fetch inquiries.',
      ...devErrorField(error)
    });
  }
};

const updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ status: false, message: 'Invalid inquiry ID' });
    }
    const { status } = req.body;
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ status: false, message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    const updated = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });
    if (!updated) {
      return res.status(404).json({ status: false, message: 'Inquiry not found' });
    }
    return res.status(200).json({ status: true, data: updated });
  } catch (error) {
    logger.error('Error updating inquiry status:', { error: error.message });
    return res.status(500).json({
      status: false,
      message: 'Failed to update status',
      ...devErrorField(error)
    });
  }
};

const deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ status: false, message: 'Invalid inquiry ID' });
    }
    const deleted = await Inquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ status: false, message: 'Inquiry not found' });
    }
    return res.status(200).json({ status: true, message: 'Inquiry deleted successfully' });
  } catch (error) {
    logger.error('Error deleting inquiry:', { error: error.message });
    return res.status(500).json({
      status: false,
      message: 'Failed to delete inquiry',
      ...devErrorField(error)
    });
  }
};

module.exports = {
  createInquiry,
  getInquiries,
  updateInquiryStatus,
  deleteInquiry
};
